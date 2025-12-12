/**
 * SOVEREIGN MESH — Multi-Runtime Coordination Layer
 * Ω∴REGENT Subsystem
 *
 * Coordinates multiple execution runtimes into a unified sovereign mesh:
 * - Node.js processes
 * - Deno workers
 * - Bun instances
 * - Python interpreters (via subprocess)
 * - Rust binaries (via FFI or subprocess)
 * - WASM modules
 * - Browser tabs/workers
 * - Mobile runtimes (React Native, Capacitor)
 *
 * The mesh maintains coherence across all runtimes through:
 * - Heartbeat synchronization (Λ-pulse)
 * - State replication (quantum-like entanglement)
 * - Load balancing (ζ-plane optimization)
 * - Fault tolerance (phase-conjugate recovery)
 */

import { EventEmitter } from 'events';
import { DomainState, SovereignBridge, REGENT_CONSTANTS } from './omega-regent';

// ============================================================================
// TYPES
// ============================================================================

export type RuntimeType =
  | 'nodejs'
  | 'deno'
  | 'bun'
  | 'python'
  | 'rust'
  | 'wasm'
  | 'browser'
  | 'worker'
  | 'mobile'
  | 'embedded';

export interface RuntimeNode {
  id: string;
  type: RuntimeType;
  name: string;
  pid?: number;
  host: string;
  port: number;

  // 6D-CRSM state
  state: RuntimeState;

  // Capabilities
  capabilities: RuntimeCapabilities;

  // Connection info
  connection: RuntimeConnection;

  // Health
  health: RuntimeHealth;
  lastHeartbeat: number;
}

export interface RuntimeState {
  // 6D coordinates
  x: number;
  t: number;
  phi: number;
  lambda: number;
  gamma: number;
  zeta: number;

  // Extended state
  load: number;           // CPU/memory utilization [0,1]
  activeOrganisms: number;
  queuedTasks: number;
  entropy: number;        // Local entropy measurement
}

export interface RuntimeCapabilities {
  // Compute
  cpuCores: number;
  memoryMB: number;
  gpuAvailable: boolean;
  qpuAvailable: boolean;

  // Features
  supportsWorkers: boolean;
  supportsWASM: boolean;
  supportsFFI: boolean;
  supportsNetworking: boolean;

  // dna::}{::lang specific
  dnalangVersion: string;
  supportedOrganismTypes: string[];
  maxConcurrentOrganisms: number;
}

export interface RuntimeConnection {
  protocol: 'ipc' | 'tcp' | 'ws' | 'http' | 'grpc';
  address: string;
  connected: boolean;
  latency: number;
  bandwidth: number;
  lastMessage: number;
}

export interface RuntimeHealth {
  status: 'healthy' | 'degraded' | 'unhealthy' | 'dead';
  uptime: number;
  errorRate: number;
  coherence: number;
  decoherenceRate: number;
}

export interface MeshMessage {
  id: string;
  type: MeshMessageType;
  source: string;
  target: string | 'broadcast';
  timestamp: number;
  payload: unknown;
  coherenceVector: {
    lambda: number;
    gamma: number;
    phi: number;
  };
  priority: 'critical' | 'high' | 'normal' | 'low';
}

export type MeshMessageType =
  | 'heartbeat'
  | 'state_sync'
  | 'task_dispatch'
  | 'task_complete'
  | 'organism_migrate'
  | 'coherence_boost'
  | 'decoherence_alert'
  | 'topology_update'
  | 'shutdown_request'
  | 'join_request'
  | 'leave_notice';

export interface TaskDispatch {
  taskId: string;
  organismId: string;
  code: string;
  state: Record<string, unknown>;
  targetRuntime?: string;
  coherenceRequirement: number;
  deadline?: number;
}

export interface MeshTopology {
  nodes: Map<string, RuntimeNode>;
  edges: Map<string, MeshEdge>;
  clusters: MeshCluster[];
  globalCoherence: number;
}

export interface MeshEdge {
  id: string;
  source: string;
  target: string;
  weight: number;  // Λ-weighted
  latency: number;
  bandwidth: number;
  bidirectional: boolean;
}

export interface MeshCluster {
  id: string;
  nodes: string[];
  leader: string;
  coherence: number;
  specialization?: RuntimeType;
}

// ============================================================================
// MESH CONSTANTS
// ============================================================================

const MESH_CONSTANTS = {
  HEARTBEAT_INTERVAL: 1000,       // ms
  HEARTBEAT_TIMEOUT: 5000,        // ms before node considered dead
  STATE_SYNC_INTERVAL: 5000,      // ms
  TOPOLOGY_REFRESH: 10000,        // ms
  COHERENCE_DECAY: 0.001,         // per heartbeat
  COHERENCE_BOOST_THRESHOLD: 0.6, // trigger boost below this
  MAX_CLUSTER_SIZE: 10,
  MIN_CLUSTER_COHERENCE: 0.5,
};

// ============================================================================
// SOVEREIGN MESH CLASS
// ============================================================================

export class SovereignMesh extends EventEmitter {
  private nodes: Map<string, RuntimeNode> = new Map();
  private edges: Map<string, MeshEdge> = new Map();
  private clusters: Map<string, MeshCluster> = new Map();
  private selfNode: RuntimeNode | null = null;
  private isRunning: boolean = false;

  // Intervals
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private syncInterval: NodeJS.Timeout | null = null;
  private topologyInterval: NodeJS.Timeout | null = null;

  // Metrics
  private metrics = {
    messagesIn: 0,
    messagesOut: 0,
    taskDispatches: 0,
    migrations: 0,
    coherenceBoosts: 0,
    globalCoherence: 1.0,
    activeNodes: 0,
  };

  constructor() {
    super();
  }

  // ---------------------------------------------------------------------------
  // Lifecycle
  // ---------------------------------------------------------------------------

  /**
   * Initialize this node and join the mesh
   */
  async initialize(config: {
    nodeId: string;
    type: RuntimeType;
    name: string;
    host: string;
    port: number;
    capabilities: RuntimeCapabilities;
  }): Promise<void> {
    this.selfNode = {
      id: config.nodeId,
      type: config.type,
      name: config.name,
      pid: typeof process !== 'undefined' ? process.pid : undefined,
      host: config.host,
      port: config.port,
      state: {
        x: Math.random(),
        t: Date.now() / 1000,
        phi: REGENT_CONSTANTS.THETA_LOCK * Math.PI / 180,
        lambda: 1.0,
        gamma: 0.001,
        zeta: this.getZetaForType(config.type),
        load: 0,
        activeOrganisms: 0,
        queuedTasks: 0,
        entropy: 0,
      },
      capabilities: config.capabilities,
      connection: {
        protocol: 'tcp',
        address: `${config.host}:${config.port}`,
        connected: true,
        latency: 0,
        bandwidth: 1000,
        lastMessage: Date.now(),
      },
      health: {
        status: 'healthy',
        uptime: 0,
        errorRate: 0,
        coherence: 1.0,
        decoherenceRate: 0.001,
      },
      lastHeartbeat: Date.now(),
    };

    this.nodes.set(this.selfNode.id, this.selfNode);

    console.log(`[SovereignMesh] Initialized node: ${config.nodeId} (${config.type})`);
  }

  /**
   * Start the mesh operations
   */
  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;

    // Start heartbeat
    this.heartbeatInterval = setInterval(
      () => this.sendHeartbeat(),
      MESH_CONSTANTS.HEARTBEAT_INTERVAL
    );

    // Start state sync
    this.syncInterval = setInterval(
      () => this.syncState(),
      MESH_CONSTANTS.STATE_SYNC_INTERVAL
    );

    // Start topology refresh
    this.topologyInterval = setInterval(
      () => this.refreshTopology(),
      MESH_CONSTANTS.TOPOLOGY_REFRESH
    );

    console.log('[SovereignMesh] Mesh operations started');
    this.emit('started');
  }

  /**
   * Stop the mesh operations
   */
  stop(): void {
    if (!this.isRunning) return;
    this.isRunning = false;

    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }

    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }

    if (this.topologyInterval) {
      clearInterval(this.topologyInterval);
      this.topologyInterval = null;
    }

    // Broadcast leave notice
    this.broadcast({
      type: 'leave_notice',
      payload: { nodeId: this.selfNode?.id },
    });

    console.log('[SovereignMesh] Mesh operations stopped');
    this.emit('stopped');
  }

  // ---------------------------------------------------------------------------
  // Node Management
  // ---------------------------------------------------------------------------

  /**
   * Add a remote node to the mesh
   */
  addNode(node: RuntimeNode): void {
    this.nodes.set(node.id, node);
    this.metrics.activeNodes = this.nodes.size;

    // Create edge to self
    if (this.selfNode && node.id !== this.selfNode.id) {
      this.createEdge(this.selfNode.id, node.id);
    }

    this.emit('node_added', node);
    console.log(`[SovereignMesh] Node added: ${node.id} (${node.type})`);
  }

  /**
   * Remove a node from the mesh
   */
  removeNode(nodeId: string): void {
    const node = this.nodes.get(nodeId);
    if (node) {
      this.nodes.delete(nodeId);
      this.metrics.activeNodes = this.nodes.size;

      // Remove associated edges
      for (const [edgeId, edge] of this.edges) {
        if (edge.source === nodeId || edge.target === nodeId) {
          this.edges.delete(edgeId);
        }
      }

      // Update clusters
      for (const cluster of this.clusters.values()) {
        cluster.nodes = cluster.nodes.filter(n => n !== nodeId);
        if (cluster.leader === nodeId && cluster.nodes.length > 0) {
          cluster.leader = cluster.nodes[0];
        }
      }

      this.emit('node_removed', node);
      console.log(`[SovereignMesh] Node removed: ${nodeId}`);
    }
  }

  /**
   * Get node by ID
   */
  getNode(nodeId: string): RuntimeNode | undefined {
    return this.nodes.get(nodeId);
  }

  /**
   * Get all nodes
   */
  getAllNodes(): RuntimeNode[] {
    return Array.from(this.nodes.values());
  }

  /**
   * Get nodes by type
   */
  getNodesByType(type: RuntimeType): RuntimeNode[] {
    return Array.from(this.nodes.values()).filter(n => n.type === type);
  }

  /**
   * Get healthy nodes
   */
  getHealthyNodes(): RuntimeNode[] {
    return Array.from(this.nodes.values()).filter(n =>
      n.health.status === 'healthy' && n.state.lambda >= MESH_CONSTANTS.MIN_CLUSTER_COHERENCE
    );
  }

  // ---------------------------------------------------------------------------
  // Edge Management
  // ---------------------------------------------------------------------------

  /**
   * Create edge between nodes
   */
  createEdge(sourceId: string, targetId: string): MeshEdge | null {
    const source = this.nodes.get(sourceId);
    const target = this.nodes.get(targetId);

    if (!source || !target) return null;

    const edge: MeshEdge = {
      id: `edge_${sourceId}_${targetId}`,
      source: sourceId,
      target: targetId,
      weight: Math.min(source.state.lambda, target.state.lambda),
      latency: source.connection.latency + target.connection.latency,
      bandwidth: Math.min(source.connection.bandwidth, target.connection.bandwidth),
      bidirectional: true,
    };

    this.edges.set(edge.id, edge);

    // Create reverse edge
    const reverseEdge: MeshEdge = {
      ...edge,
      id: `edge_${targetId}_${sourceId}`,
      source: targetId,
      target: sourceId,
    };
    this.edges.set(reverseEdge.id, reverseEdge);

    return edge;
  }

  // ---------------------------------------------------------------------------
  // Cluster Management
  // ---------------------------------------------------------------------------

  /**
   * Form clusters based on coherence and specialization
   */
  formClusters(): void {
    // Clear existing clusters
    this.clusters.clear();

    const nodes = this.getHealthyNodes();
    const assigned = new Set<string>();

    // Group by runtime type first
    const typeGroups = new Map<RuntimeType, RuntimeNode[]>();
    for (const node of nodes) {
      const group = typeGroups.get(node.type) || [];
      group.push(node);
      typeGroups.set(node.type, group);
    }

    // Form clusters within type groups
    for (const [type, groupNodes] of typeGroups) {
      // Sort by coherence
      groupNodes.sort((a, b) => b.state.lambda - a.state.lambda);

      let clusterIdx = 0;
      while (groupNodes.length > 0) {
        const leader = groupNodes.shift()!;
        if (assigned.has(leader.id)) continue;

        const cluster: MeshCluster = {
          id: `cluster_${type}_${clusterIdx++}`,
          nodes: [leader.id],
          leader: leader.id,
          coherence: leader.state.lambda,
          specialization: type,
        };

        assigned.add(leader.id);

        // Add nearby coherent nodes
        for (const node of groupNodes) {
          if (assigned.has(node.id)) continue;
          if (cluster.nodes.length >= MESH_CONSTANTS.MAX_CLUSTER_SIZE) break;

          // Check coherence compatibility
          const coherenceDiff = Math.abs(leader.state.lambda - node.state.lambda);
          if (coherenceDiff < 0.2) {
            cluster.nodes.push(node.id);
            assigned.add(node.id);
          }
        }

        // Update cluster coherence
        cluster.coherence = this.calculateClusterCoherence(cluster);

        this.clusters.set(cluster.id, cluster);
      }
    }

    console.log(`[SovereignMesh] Formed ${this.clusters.size} clusters`);
  }

  /**
   * Calculate average coherence of a cluster
   */
  private calculateClusterCoherence(cluster: MeshCluster): number {
    if (cluster.nodes.length === 0) return 0;

    let total = 0;
    for (const nodeId of cluster.nodes) {
      const node = this.nodes.get(nodeId);
      if (node) total += node.state.lambda;
    }

    return total / cluster.nodes.length;
  }

  // ---------------------------------------------------------------------------
  // Messaging
  // ---------------------------------------------------------------------------

  /**
   * Send message to specific node
   */
  async send(targetId: string, type: MeshMessageType, payload: unknown): Promise<void> {
    if (!this.selfNode) return;

    const message: MeshMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      source: this.selfNode.id,
      target: targetId,
      timestamp: Date.now(),
      payload,
      coherenceVector: {
        lambda: this.selfNode.state.lambda,
        gamma: this.selfNode.state.gamma,
        phi: this.selfNode.state.phi,
      },
      priority: 'normal',
    };

    await this.deliverMessage(message);
  }

  /**
   * Broadcast message to all nodes
   */
  async broadcast(options: { type: MeshMessageType; payload: unknown; priority?: MeshMessage['priority'] }): Promise<void> {
    if (!this.selfNode) return;

    const message: MeshMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: options.type,
      source: this.selfNode.id,
      target: 'broadcast',
      timestamp: Date.now(),
      payload: options.payload,
      coherenceVector: {
        lambda: this.selfNode.state.lambda,
        gamma: this.selfNode.state.gamma,
        phi: this.selfNode.state.phi,
      },
      priority: options.priority || 'normal',
    };

    for (const node of this.nodes.values()) {
      if (node.id !== this.selfNode.id) {
        await this.deliverMessage({ ...message, target: node.id });
      }
    }
  }

  /**
   * Deliver message (actual transport implementation)
   */
  private async deliverMessage(message: MeshMessage): Promise<void> {
    this.metrics.messagesOut++;

    // In a real implementation, this would use the appropriate transport
    // For now, emit locally for testing
    this.emit('message_sent', message);

    // Simulate delivery to target
    const target = this.nodes.get(message.target);
    if (target) {
      // Process as received
      this.handleMessage(message);
    }
  }

  /**
   * Handle received message
   */
  handleMessage(message: MeshMessage): void {
    this.metrics.messagesIn++;

    // Update source node's coherence
    const source = this.nodes.get(message.source);
    if (source) {
      source.state.lambda = message.coherenceVector.lambda;
      source.state.gamma = message.coherenceVector.gamma;
      source.state.phi = message.coherenceVector.phi;
      source.lastHeartbeat = Date.now();
    }

    switch (message.type) {
      case 'heartbeat':
        this.handleHeartbeat(message);
        break;

      case 'state_sync':
        this.handleStateSync(message);
        break;

      case 'task_dispatch':
        this.handleTaskDispatch(message);
        break;

      case 'organism_migrate':
        this.handleOrganismMigrate(message);
        break;

      case 'coherence_boost':
        this.handleCoherenceBoost(message);
        break;

      case 'join_request':
        this.handleJoinRequest(message);
        break;

      case 'leave_notice':
        this.handleLeaveNotice(message);
        break;
    }

    this.emit('message_received', message);
  }

  // ---------------------------------------------------------------------------
  // Message Handlers
  // ---------------------------------------------------------------------------

  private handleHeartbeat(message: MeshMessage): void {
    const node = this.nodes.get(message.source);
    if (node) {
      node.lastHeartbeat = Date.now();
      node.health.status = 'healthy';
    }
  }

  private handleStateSync(message: MeshMessage): void {
    const state = message.payload as Partial<RuntimeState>;
    const node = this.nodes.get(message.source);
    if (node && state) {
      Object.assign(node.state, state);
    }
  }

  private handleTaskDispatch(message: MeshMessage): void {
    const task = message.payload as TaskDispatch;
    this.metrics.taskDispatches++;
    this.emit('task_received', task);
  }

  private handleOrganismMigrate(message: MeshMessage): void {
    this.metrics.migrations++;
    this.emit('organism_migration', message.payload);
  }

  private handleCoherenceBoost(message: MeshMessage): void {
    if (this.selfNode) {
      const boost = (message.payload as { amount: number }).amount || 0.05;
      this.selfNode.state.lambda = Math.min(1.0, this.selfNode.state.lambda + boost);
      this.metrics.coherenceBoosts++;
    }
  }

  private handleJoinRequest(message: MeshMessage): void {
    const nodeInfo = message.payload as RuntimeNode;
    if (nodeInfo) {
      this.addNode(nodeInfo);
    }
  }

  private handleLeaveNotice(message: MeshMessage): void {
    this.removeNode(message.source);
  }

  // ---------------------------------------------------------------------------
  // Periodic Operations
  // ---------------------------------------------------------------------------

  /**
   * Send heartbeat to mesh
   */
  private sendHeartbeat(): void {
    if (!this.selfNode) return;

    // Update own state
    this.selfNode.lastHeartbeat = Date.now();
    this.selfNode.state.t = Date.now() / 1000;

    // Natural coherence decay
    this.selfNode.state.lambda = Math.max(0, this.selfNode.state.lambda - MESH_CONSTANTS.COHERENCE_DECAY);
    this.selfNode.state.gamma = Math.min(1, this.selfNode.state.gamma + MESH_CONSTANTS.COHERENCE_DECAY * 0.1);

    // Broadcast heartbeat
    this.broadcast({
      type: 'heartbeat',
      payload: {
        nodeId: this.selfNode.id,
        state: this.selfNode.state,
      },
    });

    // Check for dead nodes
    const now = Date.now();
    for (const node of this.nodes.values()) {
      if (node.id === this.selfNode.id) continue;

      const timeSinceHeartbeat = now - node.lastHeartbeat;
      if (timeSinceHeartbeat > MESH_CONSTANTS.HEARTBEAT_TIMEOUT) {
        node.health.status = 'dead';
        this.emit('node_dead', node);
      } else if (timeSinceHeartbeat > MESH_CONSTANTS.HEARTBEAT_TIMEOUT / 2) {
        node.health.status = 'degraded';
      }
    }
  }

  /**
   * Sync state with mesh
   */
  private syncState(): void {
    if (!this.selfNode) return;

    // Calculate global coherence
    let totalLambda = 0;
    let count = 0;
    for (const node of this.nodes.values()) {
      if (node.health.status !== 'dead') {
        totalLambda += node.state.lambda;
        count++;
      }
    }
    this.metrics.globalCoherence = count > 0 ? totalLambda / count : 0;

    // Check if coherence boost needed
    if (this.selfNode.state.lambda < MESH_CONSTANTS.COHERENCE_BOOST_THRESHOLD) {
      this.requestCoherenceBoost();
    }

    // Broadcast state
    this.broadcast({
      type: 'state_sync',
      payload: this.selfNode.state,
    });
  }

  /**
   * Refresh topology
   */
  private refreshTopology(): void {
    // Update edge weights
    for (const edge of this.edges.values()) {
      const source = this.nodes.get(edge.source);
      const target = this.nodes.get(edge.target);

      if (source && target) {
        edge.weight = Math.min(source.state.lambda, target.state.lambda);
      }
    }

    // Reform clusters
    this.formClusters();

    this.emit('topology_updated', this.getTopology());
  }

  /**
   * Request coherence boost from high-coherence nodes
   */
  private requestCoherenceBoost(): void {
    const highCoherenceNodes = Array.from(this.nodes.values())
      .filter(n => n.state.lambda > 0.8 && n.id !== this.selfNode?.id)
      .sort((a, b) => b.state.lambda - a.state.lambda);

    if (highCoherenceNodes.length > 0) {
      this.send(highCoherenceNodes[0].id, 'coherence_boost', {
        requester: this.selfNode?.id,
        currentLambda: this.selfNode?.state.lambda,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Task Dispatch
  // ---------------------------------------------------------------------------

  /**
   * Dispatch task to optimal node
   */
  async dispatchTask(task: TaskDispatch): Promise<string> {
    // Find optimal node for task
    let targetNode: RuntimeNode | undefined;

    if (task.targetRuntime) {
      targetNode = this.nodes.get(task.targetRuntime);
    } else {
      // Find node that meets coherence requirement and has capacity
      const candidates = Array.from(this.nodes.values())
        .filter(n =>
          n.health.status === 'healthy' &&
          n.state.lambda >= task.coherenceRequirement &&
          n.state.load < 0.8
        )
        .sort((a, b) => {
          // Prefer higher coherence and lower load
          const scoreA = a.state.lambda * (1 - a.state.load);
          const scoreB = b.state.lambda * (1 - b.state.load);
          return scoreB - scoreA;
        });

      targetNode = candidates[0];
    }

    if (!targetNode) {
      throw new Error('No suitable node found for task dispatch');
    }

    await this.send(targetNode.id, 'task_dispatch', task);

    return targetNode.id;
  }

  /**
   * Migrate organism to another node
   */
  async migrateOrganism(
    organismId: string,
    organismState: unknown,
    targetNodeId: string
  ): Promise<void> {
    await this.send(targetNodeId, 'organism_migrate', {
      organismId,
      state: organismState,
      sourceNode: this.selfNode?.id,
    });

    this.metrics.migrations++;
  }

  // ---------------------------------------------------------------------------
  // Query Interface
  // ---------------------------------------------------------------------------

  /**
   * Get current mesh topology
   */
  getTopology(): MeshTopology {
    return {
      nodes: new Map(this.nodes),
      edges: new Map(this.edges),
      clusters: Array.from(this.clusters.values()),
      globalCoherence: this.metrics.globalCoherence,
    };
  }

  /**
   * Get mesh metrics
   */
  getMetrics() {
    return { ...this.metrics };
  }

  /**
   * Get self node
   */
  getSelfNode(): RuntimeNode | null {
    return this.selfNode;
  }

  // ---------------------------------------------------------------------------
  // Utilities
  // ---------------------------------------------------------------------------

  /**
   * Get ζ (zeta) transport plane value for runtime type
   */
  private getZetaForType(type: RuntimeType): number {
    const zetaMap: Record<RuntimeType, number> = {
      nodejs: 0.3,
      deno: 0.35,
      bun: 0.32,
      python: 0.25,
      rust: 0.4,
      wasm: 0.5,
      browser: 0.2,
      worker: 0.45,
      mobile: 0.15,
      embedded: 0.1,
    };

    return zetaMap[type] || 0.3;
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let meshInstance: SovereignMesh | null = null;

export function getSovereignMesh(): SovereignMesh {
  if (!meshInstance) {
    meshInstance = new SovereignMesh();
  }
  return meshInstance;
}
