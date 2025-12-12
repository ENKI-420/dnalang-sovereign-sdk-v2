/**
 * DOMAIN BRIDGE — External System Integration Layer
 * Ω∴REGENT Subsystem
 *
 * Bridges between dna::}{::lang sovereign domains and external systems:
 * - HTTP/REST APIs
 * - WebSocket connections
 * - gRPC services
 * - Message queues (AMQP, Kafka, Redis)
 * - Cloud provider APIs
 * - Hardware interfaces
 * - Quantum backends
 */

import { DomainState, DomainType, SovereignBridge, REGENT_CONSTANTS } from './omega-regent';

// ============================================================================
// TYPES
// ============================================================================

export type ProtocolType =
  | 'http'
  | 'https'
  | 'ws'
  | 'wss'
  | 'grpc'
  | 'amqp'
  | 'kafka'
  | 'redis'
  | 'mqtt'
  | 'tcp'
  | 'udp'
  | 'unix'
  | 'qpu';  // Quantum Processing Unit protocol

export interface ExternalEndpoint {
  id: string;
  protocol: ProtocolType;
  host: string;
  port: number;
  path?: string;
  credentials?: EndpointCredentials;
  tlsConfig?: TLSConfig;
  metadata: Record<string, unknown>;
}

export interface EndpointCredentials {
  type: 'none' | 'basic' | 'bearer' | 'api_key' | 'certificate' | 'quantum_signature';
  data: Record<string, string>;
}

export interface TLSConfig {
  enabled: boolean;
  verify: boolean;
  certPath?: string;
  keyPath?: string;
  caPath?: string;
}

export interface BridgeConfig {
  endpoint: ExternalEndpoint;
  domainMapping: {
    localDomainId: string;
    externalDomainType: DomainType;
  };
  coherencePolicy: CoherencePolicy;
  retryPolicy: RetryPolicy;
  circuitBreaker: CircuitBreakerConfig;
}

export interface CoherencePolicy {
  minLambda: number;           // Minimum Λ to maintain connection
  maxGamma: number;            // Maximum Γ before disconnection
  coherenceCheckInterval: number;  // ms between coherence checks
  autoHeal: boolean;           // Attempt to heal decoherent bridges
}

export interface RetryPolicy {
  maxRetries: number;
  baseDelay: number;           // ms
  maxDelay: number;            // ms
  exponentialBackoff: boolean;
}

export interface CircuitBreakerConfig {
  enabled: boolean;
  failureThreshold: number;    // failures before opening
  successThreshold: number;    // successes before closing
  timeout: number;             // ms before half-open
}

export interface BridgeMessage {
  id: string;
  timestamp: number;
  sourceDomain: string;
  targetEndpoint: string;
  payload: unknown;
  headers: Record<string, string>;
  coherenceMetrics: {
    lambda: number;
    gamma: number;
    xi: number;
  };
}

export interface BridgeResponse {
  messageId: string;
  timestamp: number;
  status: 'success' | 'error' | 'timeout' | 'circuit_open';
  payload?: unknown;
  error?: string;
  latency: number;
}

// ============================================================================
// DOMAIN BRIDGE CLASS
// ============================================================================

export class DomainBridge {
  private config: BridgeConfig;
  private connection: BridgeConnection | null = null;
  private circuitState: 'closed' | 'open' | 'half-open' = 'closed';
  private failureCount: number = 0;
  private successCount: number = 0;
  private lastFailure: number = 0;
  private messageQueue: BridgeMessage[] = [];
  private coherenceCheckInterval: NodeJS.Timeout | null = null;

  // Metrics
  private metrics = {
    messagesSent: 0,
    messagesReceived: 0,
    errors: 0,
    avgLatency: 0,
    currentLambda: 1.0,
    currentGamma: 0,
  };

  constructor(config: BridgeConfig) {
    this.config = config;
    this.metrics.currentLambda = 1.0;
  }

  /**
   * Connect to external endpoint
   */
  async connect(): Promise<boolean> {
    try {
      this.connection = await this.createConnection();

      // Start coherence monitoring
      if (this.config.coherencePolicy.coherenceCheckInterval > 0) {
        this.coherenceCheckInterval = setInterval(
          () => this.checkCoherence(),
          this.config.coherencePolicy.coherenceCheckInterval
        );
      }

      console.log(`[DomainBridge] Connected to ${this.config.endpoint.host}:${this.config.endpoint.port}`);
      return true;
    } catch (error) {
      console.error('[DomainBridge] Connection failed:', error);
      this.handleFailure();
      return false;
    }
  }

  /**
   * Disconnect from external endpoint
   */
  async disconnect(): Promise<void> {
    if (this.coherenceCheckInterval) {
      clearInterval(this.coherenceCheckInterval);
      this.coherenceCheckInterval = null;
    }

    if (this.connection) {
      await this.connection.close();
      this.connection = null;
    }

    console.log('[DomainBridge] Disconnected');
  }

  /**
   * Send message through bridge
   */
  async send(message: Omit<BridgeMessage, 'id' | 'timestamp' | 'coherenceMetrics'>): Promise<BridgeResponse> {
    // Check circuit breaker
    if (this.circuitState === 'open') {
      if (Date.now() - this.lastFailure > this.config.circuitBreaker.timeout) {
        this.circuitState = 'half-open';
      } else {
        return {
          messageId: '',
          timestamp: Date.now(),
          status: 'circuit_open',
          error: 'Circuit breaker is open',
          latency: 0,
        };
      }
    }

    // Check coherence
    if (this.metrics.currentLambda < this.config.coherencePolicy.minLambda) {
      return {
        messageId: '',
        timestamp: Date.now(),
        status: 'error',
        error: `Coherence too low: Λ=${this.metrics.currentLambda.toFixed(4)} < ${this.config.coherencePolicy.minLambda}`,
        latency: 0,
      };
    }

    const fullMessage: BridgeMessage = {
      ...message,
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      coherenceMetrics: {
        lambda: this.metrics.currentLambda,
        gamma: this.metrics.currentGamma,
        xi: this.calculateXi(),
      },
    };

    const startTime = Date.now();

    try {
      const response = await this.executeWithRetry(fullMessage);
      const latency = Date.now() - startTime;

      this.handleSuccess();
      this.updateMetrics(latency, true);

      return {
        messageId: fullMessage.id,
        timestamp: Date.now(),
        status: 'success',
        payload: response,
        latency,
      };
    } catch (error) {
      const latency = Date.now() - startTime;
      this.handleFailure();
      this.updateMetrics(latency, false);

      return {
        messageId: fullMessage.id,
        timestamp: Date.now(),
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
        latency,
      };
    }
  }

  /**
   * Execute message with retry policy
   */
  private async executeWithRetry(message: BridgeMessage): Promise<unknown> {
    let lastError: Error | null = null;
    let delay = this.config.retryPolicy.baseDelay;

    for (let attempt = 0; attempt <= this.config.retryPolicy.maxRetries; attempt++) {
      try {
        if (!this.connection) {
          throw new Error('Not connected');
        }
        return await this.connection.send(message);
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');

        if (attempt < this.config.retryPolicy.maxRetries) {
          await this.sleep(delay);

          if (this.config.retryPolicy.exponentialBackoff) {
            delay = Math.min(delay * 2, this.config.retryPolicy.maxDelay);
          }
        }
      }
    }

    throw lastError || new Error('Max retries exceeded');
  }

  /**
   * Handle successful operation
   */
  private handleSuccess(): void {
    this.successCount++;
    this.metrics.messagesSent++;

    if (this.circuitState === 'half-open') {
      if (this.successCount >= this.config.circuitBreaker.successThreshold) {
        this.circuitState = 'closed';
        this.failureCount = 0;
        this.successCount = 0;
        console.log('[DomainBridge] Circuit breaker closed');
      }
    }

    // Increase coherence on success
    this.metrics.currentLambda = Math.min(1.0, this.metrics.currentLambda + 0.01);
    this.metrics.currentGamma = Math.max(0, this.metrics.currentGamma - 0.005);
  }

  /**
   * Handle failed operation
   */
  private handleFailure(): void {
    this.failureCount++;
    this.lastFailure = Date.now();
    this.metrics.errors++;

    // Decrease coherence on failure
    this.metrics.currentLambda = Math.max(0, this.metrics.currentLambda - 0.05);
    this.metrics.currentGamma = Math.min(1, this.metrics.currentGamma + 0.02);

    if (this.config.circuitBreaker.enabled) {
      if (this.failureCount >= this.config.circuitBreaker.failureThreshold) {
        this.circuitState = 'open';
        console.log('[DomainBridge] Circuit breaker opened');
      }
    }
  }

  /**
   * Check and maintain coherence
   */
  private async checkCoherence(): Promise<void> {
    // Natural decoherence over time
    this.metrics.currentGamma += 0.001;
    this.metrics.currentLambda -= 0.002;

    // Clamp values
    this.metrics.currentLambda = Math.max(0, Math.min(1, this.metrics.currentLambda));
    this.metrics.currentGamma = Math.max(0, Math.min(1, this.metrics.currentGamma));

    // Check thresholds
    if (this.metrics.currentGamma > this.config.coherencePolicy.maxGamma) {
      console.warn(`[DomainBridge] High decoherence: Γ=${this.metrics.currentGamma.toFixed(4)}`);

      if (this.config.coherencePolicy.autoHeal) {
        await this.healCoherence();
      }
    }
  }

  /**
   * Attempt to heal bridge coherence
   */
  private async healCoherence(): Promise<void> {
    console.log('[DomainBridge] Attempting coherence healing...');

    // Reconnect to restore coherence
    await this.disconnect();
    await this.connect();

    // Reset coherence metrics
    this.metrics.currentLambda = 0.8;
    this.metrics.currentGamma = 0.01;
  }

  /**
   * Update metrics
   */
  private updateMetrics(latency: number, success: boolean): void {
    // Exponential moving average for latency
    const alpha = 0.1;
    this.metrics.avgLatency = alpha * latency + (1 - alpha) * this.metrics.avgLatency;
  }

  /**
   * Calculate Xi (negentropic efficiency)
   */
  private calculateXi(): number {
    return (this.metrics.currentLambda * 1) / (this.metrics.currentGamma + REGENT_CONSTANTS.LAMBDA_PHI);
  }

  /**
   * Get bridge metrics
   */
  getMetrics() {
    return {
      ...this.metrics,
      circuitState: this.circuitState,
      xi: this.calculateXi(),
    };
  }

  /**
   * Create protocol-specific connection
   */
  private async createConnection(): Promise<BridgeConnection> {
    switch (this.config.endpoint.protocol) {
      case 'http':
      case 'https':
        return new HttpBridgeConnection(this.config.endpoint);

      case 'ws':
      case 'wss':
        return new WebSocketBridgeConnection(this.config.endpoint);

      case 'qpu':
        return new QPUBridgeConnection(this.config.endpoint);

      default:
        throw new Error(`Unsupported protocol: ${this.config.endpoint.protocol}`);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// ============================================================================
// CONNECTION INTERFACES
// ============================================================================

interface BridgeConnection {
  send(message: BridgeMessage): Promise<unknown>;
  close(): Promise<void>;
}

/**
 * HTTP/HTTPS Bridge Connection
 */
class HttpBridgeConnection implements BridgeConnection {
  private endpoint: ExternalEndpoint;

  constructor(endpoint: ExternalEndpoint) {
    this.endpoint = endpoint;
  }

  async send(message: BridgeMessage): Promise<unknown> {
    const url = `${this.endpoint.protocol}://${this.endpoint.host}:${this.endpoint.port}${this.endpoint.path || ''}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-REGENT-Domain': message.sourceDomain,
      'X-REGENT-Lambda': message.coherenceMetrics.lambda.toString(),
      'X-REGENT-Xi': message.coherenceMetrics.xi.toString(),
      ...message.headers,
    };

    // Add credentials
    if (this.endpoint.credentials) {
      switch (this.endpoint.credentials.type) {
        case 'bearer':
          headers['Authorization'] = `Bearer ${this.endpoint.credentials.data.token}`;
          break;
        case 'api_key':
          headers['X-API-Key'] = this.endpoint.credentials.data.key;
          break;
      }
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(message.payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  async close(): Promise<void> {
    // HTTP is stateless, nothing to close
  }
}

/**
 * WebSocket Bridge Connection
 */
class WebSocketBridgeConnection implements BridgeConnection {
  private endpoint: ExternalEndpoint;
  private ws: WebSocket | null = null;
  private pendingResponses: Map<string, {
    resolve: (value: unknown) => void;
    reject: (reason: unknown) => void;
  }> = new Map();

  constructor(endpoint: ExternalEndpoint) {
    this.endpoint = endpoint;
    this.connect();
  }

  private connect(): void {
    const url = `${this.endpoint.protocol}://${this.endpoint.host}:${this.endpoint.port}${this.endpoint.path || ''}`;

    if (typeof WebSocket !== 'undefined') {
      this.ws = new WebSocket(url);

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const pending = this.pendingResponses.get(data.messageId);
          if (pending) {
            pending.resolve(data.payload);
            this.pendingResponses.delete(data.messageId);
          }
        } catch {
          // Ignore parse errors
        }
      };

      this.ws.onerror = (error) => {
        console.error('[WebSocketBridge] Error:', error);
      };
    }
  }

  async send(message: BridgeMessage): Promise<unknown> {
    return new Promise((resolve, reject) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        reject(new Error('WebSocket not connected'));
        return;
      }

      this.pendingResponses.set(message.id, { resolve, reject });

      this.ws.send(JSON.stringify({
        id: message.id,
        domain: message.sourceDomain,
        coherence: message.coherenceMetrics,
        payload: message.payload,
        headers: message.headers,
      }));

      // Timeout after 30 seconds
      setTimeout(() => {
        if (this.pendingResponses.has(message.id)) {
          this.pendingResponses.delete(message.id);
          reject(new Error('WebSocket response timeout'));
        }
      }, 30000);
    });
  }

  async close(): Promise<void> {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.pendingResponses.clear();
  }
}

/**
 * QPU (Quantum Processing Unit) Bridge Connection
 */
class QPUBridgeConnection implements BridgeConnection {
  private endpoint: ExternalEndpoint;

  constructor(endpoint: ExternalEndpoint) {
    this.endpoint = endpoint;
  }

  async send(message: BridgeMessage): Promise<unknown> {
    // QPU-specific protocol
    // This would interface with IBM Quantum, IonQ, Rigetti, etc.

    const qpuPayload = {
      circuit: message.payload,
      shots: 1000,
      coherenceTarget: message.coherenceMetrics.lambda,
      metadata: {
        domain: message.sourceDomain,
        xi: message.coherenceMetrics.xi,
      },
    };

    // For now, simulate QPU response
    console.log(`[QPUBridge] Submitting to ${this.endpoint.host}:${this.endpoint.port}`);

    return {
      jobId: `qpu_job_${Date.now()}`,
      status: 'queued',
      estimatedTime: 60000,
      coherenceAchieved: message.coherenceMetrics.lambda * 0.95,
    };
  }

  async close(): Promise<void> {
    // Close QPU session
  }
}

// ============================================================================
// BRIDGE FACTORY
// ============================================================================

/**
 * Create a pre-configured bridge for common external systems
 */
export function createBridge(
  type: 'aws' | 'gcp' | 'azure' | 'ibm_quantum' | 'ionq' | 'custom',
  options: Partial<BridgeConfig> & { endpoint: ExternalEndpoint }
): DomainBridge {
  const defaults: Partial<BridgeConfig> = {
    coherencePolicy: {
      minLambda: 0.5,
      maxGamma: 0.3,
      coherenceCheckInterval: 10000,
      autoHeal: true,
    },
    retryPolicy: {
      maxRetries: 3,
      baseDelay: 1000,
      maxDelay: 30000,
      exponentialBackoff: true,
    },
    circuitBreaker: {
      enabled: true,
      failureThreshold: 5,
      successThreshold: 3,
      timeout: 60000,
    },
  };

  // Type-specific configurations
  const typeConfigs: Record<string, Partial<BridgeConfig>> = {
    aws: {
      coherencePolicy: {
        ...defaults.coherencePolicy!,
        minLambda: 0.6,
      },
    },
    ibm_quantum: {
      coherencePolicy: {
        ...defaults.coherencePolicy!,
        minLambda: 0.8,  // Quantum requires higher coherence
        maxGamma: 0.1,
      },
      retryPolicy: {
        ...defaults.retryPolicy!,
        maxRetries: 1,   // Quantum jobs are expensive
      },
    },
    ionq: {
      coherencePolicy: {
        ...defaults.coherencePolicy!,
        minLambda: 0.85,
        maxGamma: 0.05,
      },
    },
  };

  const config: BridgeConfig = {
    endpoint: options.endpoint,
    domainMapping: options.domainMapping || {
      localDomainId: 'default',
      externalDomainType: 'cloud',
    },
    coherencePolicy: {
      ...defaults.coherencePolicy!,
      ...typeConfigs[type]?.coherencePolicy,
      ...options.coherencePolicy,
    },
    retryPolicy: {
      ...defaults.retryPolicy!,
      ...typeConfigs[type]?.retryPolicy,
      ...options.retryPolicy,
    },
    circuitBreaker: {
      ...defaults.circuitBreaker!,
      ...typeConfigs[type]?.circuitBreaker,
      ...options.circuitBreaker,
    },
  };

  return new DomainBridge(config);
}
