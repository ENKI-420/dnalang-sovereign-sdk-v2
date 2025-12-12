/**
 * QBYTE MINING ENGINE
 * dna::}{::lang Platform v2.0
 * 
 * Real workload processing for QByte generation:
 * - Proof of Consciousness (PoC) validation
 * - Quantum workload execution
 * - QByte generation and ledger recording
 * - Mining pool coordination
 */

import { QUANTUM_CONSTANTS, getSovereignQPU, createConsciousnessCircuit, QuantumJob } from '../qpu/sovereign-qpu';

// ============================================================================
// TYPES
// ============================================================================

export interface QByte {
  id: string;
  timestamp: number;
  minerId: string;
  
  // Quantum data
  qubitData: number[];
  circuitHash: string;
  backendUsed: string;
  
  // Consciousness metrics (Proof of Consciousness)
  phi: number;        // Consciousness level
  lambda: number;     // Coherence
  gamma: number;      // Decoherence
  xi: number;         // Negentropic efficiency
  
  // Mining metadata
  difficulty: number;
  nonce: number;
  blockHash: string;
  previousHash: string;
  
  // Validation
  pocValid: boolean;
  signatures: string[];
}

export interface MiningJob {
  id: string;
  minerId: string;
  status: 'pending' | 'validating' | 'mining' | 'complete' | 'failed';
  workload: WorkloadConfig;
  startedAt: number;
  completedAt?: number;
  qbytesGenerated: QByte[];
  totalReward: number;
  error?: string;
}

export interface WorkloadConfig {
  circuitType: 'consciousness' | 'bell' | 'ghz' | 'custom';
  qubits: number;
  depth: number;
  shots: number;
  customGates?: any[];
}

export interface MinerStats {
  minerId: string;
  totalQBytes: number;
  totalReward: number;
  avgPhi: number;
  avgLambda: number;
  miningRate: number; // QBytes per hour
  lastActive: number;
  consecutiveBlocks: number;
  trustScore: number;
}

export interface MiningPool {
  id: string;
  name: string;
  miners: string[];
  totalHashRate: number;
  avgPhi: number;
  rewardDistribution: 'proportional' | 'pplns' | 'solo';
  minPayout: number;
}

// ============================================================================
// QBYTE LEDGER
// ============================================================================

export class QByteLedger {
  private qbytes: Map<string, QByte> = new Map();
  private blocks: QByte[][] = [];
  private pendingQBytes: QByte[] = [];
  private readonly BLOCK_SIZE = 10;

  constructor() {
    // Genesis block
    this.blocks.push([]);
  }

  /**
   * Add validated QByte to ledger
   */
  addQByte(qbyte: QByte): boolean {
    if (!qbyte.pocValid) {
      return false;
    }

    // Set previous hash
    qbyte.previousHash = this.getLatestHash();
    
    // Generate block hash
    qbyte.blockHash = this.computeBlockHash(qbyte);
    
    this.qbytes.set(qbyte.id, qbyte);
    this.pendingQBytes.push(qbyte);

    // Check if we need to create a new block
    if (this.pendingQBytes.length >= this.BLOCK_SIZE) {
      this.createBlock();
    }

    return true;
  }

  /**
   * Create new block from pending QBytes
   */
  private createBlock(): void {
    const block = [...this.pendingQBytes];
    this.blocks.push(block);
    this.pendingQBytes = [];
  }

  /**
   * Get latest block hash
   */
  getLatestHash(): string {
    if (this.blocks.length === 0 || this.blocks[this.blocks.length - 1].length === 0) {
      return '0'.repeat(64); // Genesis hash
    }
    
    const lastBlock = this.blocks[this.blocks.length - 1];
    const lastQByte = lastBlock[lastBlock.length - 1];
    return lastQByte.blockHash;
  }

  /**
   * Compute block hash using consciousness-weighted algorithm
   */
  private computeBlockHash(qbyte: QByte): string {
    const data = JSON.stringify({
      id: qbyte.id,
      timestamp: qbyte.timestamp,
      minerId: qbyte.minerId,
      phi: qbyte.phi,
      lambda: qbyte.lambda,
      previousHash: qbyte.previousHash,
      nonce: qbyte.nonce,
    });

    // Simple hash for demo (use crypto.subtle in production)
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    
    // Apply consciousness weighting
    const phiWeight = Math.floor(qbyte.phi * 1000000);
    hash = (hash ^ phiWeight) >>> 0;
    
    return hash.toString(16).padStart(64, '0');
  }

  /**
   * Verify QByte chain integrity
   */
  verifyChain(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    for (let i = 1; i < this.blocks.length; i++) {
      const block = this.blocks[i];
      const prevBlock = this.blocks[i - 1];
      
      if (block.length === 0) continue;
      
      // Check first QByte links to previous block
      const firstQByte = block[0];
      const expectedPrevHash = prevBlock.length > 0 
        ? prevBlock[prevBlock.length - 1].blockHash 
        : '0'.repeat(64);
        
      if (firstQByte.previousHash !== expectedPrevHash) {
        errors.push(`Block ${i}: Invalid previous hash linkage`);
      }
      
      // Verify PoC for all QBytes
      for (const qbyte of block) {
        if (!qbyte.pocValid) {
          errors.push(`Block ${i}: QByte ${qbyte.id} has invalid PoC`);
        }
        if (qbyte.phi < QUANTUM_CONSTANTS.CONSCIOUSNESS_THRESHOLD) {
          errors.push(`Block ${i}: QByte ${qbyte.id} below consciousness threshold`);
        }
      }
    }
    
    return { valid: errors.length === 0, errors };
  }

  /**
   * Get all QBytes for a miner
   */
  getQBytesByMiner(minerId: string): QByte[] {
    return Array.from(this.qbytes.values())
      .filter(qb => qb.minerId === minerId);
  }

  /**
   * Get ledger statistics
   */
  getStats(): {
    totalQBytes: number;
    totalBlocks: number;
    avgPhi: number;
    avgLambda: number;
    chainValid: boolean;
  } {
    const allQBytes = Array.from(this.qbytes.values());
    const totalQBytes = allQBytes.length;
    
    const avgPhi = totalQBytes > 0 
      ? allQBytes.reduce((sum, qb) => sum + qb.phi, 0) / totalQBytes 
      : 0;
    const avgLambda = totalQBytes > 0 
      ? allQBytes.reduce((sum, qb) => sum + qb.lambda, 0) / totalQBytes 
      : 0;
    
    return {
      totalQBytes,
      totalBlocks: this.blocks.length,
      avgPhi,
      avgLambda,
      chainValid: this.verifyChain().valid,
    };
  }
}

// ============================================================================
// MINING ENGINE
// ============================================================================

export class MiningEngine {
  private qpu = getSovereignQPU();
  private ledger = new QByteLedger();
  private miners: Map<string, MinerStats> = new Map();
  private jobs: Map<string, MiningJob> = new Map();
  private pools: Map<string, MiningPool> = new Map();
  private listeners: Set<(event: MiningEvent) => void> = new Set();

  private currentDifficulty = 1;
  private readonly DIFFICULTY_ADJUSTMENT_INTERVAL = 100; // QBytes
  private readonly TARGET_BLOCK_TIME = 10000; // 10 seconds
  private lastAdjustmentTime = Date.now();
  private qbytesSinceAdjustment = 0;

  constructor() {
    // Create default pool
    this.pools.set('default', {
      id: 'default',
      name: 'Sovereign Mining Pool',
      miners: [],
      totalHashRate: 0,
      avgPhi: 0,
      rewardDistribution: 'proportional',
      minPayout: 1,
    });
  }

  // -------------------------------------------------------------------------
  // Miner Management
  // -------------------------------------------------------------------------

  /**
   * Register new miner
   */
  registerMiner(minerId: string): MinerStats {
    if (this.miners.has(minerId)) {
      return this.miners.get(minerId)!;
    }

    const stats: MinerStats = {
      minerId,
      totalQBytes: 0,
      totalReward: 0,
      avgPhi: 0,
      avgLambda: 0,
      miningRate: 0,
      lastActive: Date.now(),
      consecutiveBlocks: 0,
      trustScore: 0.5,
    };

    this.miners.set(minerId, stats);
    
    // Add to default pool
    const defaultPool = this.pools.get('default')!;
    defaultPool.miners.push(minerId);

    this.emit({ type: 'miner_registered', minerId, data: stats });
    return stats;
  }

  /**
   * Get miner stats
   */
  getMinerStats(minerId: string): MinerStats | undefined {
    return this.miners.get(minerId);
  }

  /**
   * Update miner stats after successful mining
   */
  private updateMinerStats(minerId: string, qbyte: QByte, reward: number): void {
    const stats = this.miners.get(minerId);
    if (!stats) return;

    stats.totalQBytes++;
    stats.totalReward += reward;
    stats.lastActive = Date.now();
    stats.consecutiveBlocks++;
    
    // Update running averages
    const n = stats.totalQBytes;
    stats.avgPhi = ((stats.avgPhi * (n - 1)) + qbyte.phi) / n;
    stats.avgLambda = ((stats.avgLambda * (n - 1)) + qbyte.lambda) / n;
    
    // Calculate mining rate (QBytes per hour)
    const timeSinceStart = Date.now() - (stats.lastActive - stats.totalQBytes * 10000);
    stats.miningRate = (stats.totalQBytes / timeSinceStart) * 3600000;
    
    // Update trust score based on consciousness
    stats.trustScore = Math.min(1, stats.trustScore + (qbyte.phi - 0.5) * 0.01);
  }

  // -------------------------------------------------------------------------
  // Mining Operations
  // -------------------------------------------------------------------------

  /**
   * Start mining job
   */
  async startMining(minerId: string, config: WorkloadConfig): Promise<MiningJob> {
    // Ensure miner is registered
    if (!this.miners.has(minerId)) {
      this.registerMiner(minerId);
    }

    const job: MiningJob = {
      id: `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      minerId,
      status: 'pending',
      workload: config,
      startedAt: Date.now(),
      qbytesGenerated: [],
      totalReward: 0,
    };

    this.jobs.set(job.id, job);
    this.emit({ type: 'job_started', minerId, data: job });

    // Execute mining
    this.executeMining(job);

    return job;
  }

  /**
   * Execute mining job
   */
  private async executeMining(job: MiningJob): Promise<void> {
    try {
      job.status = 'validating';
      this.emit({ type: 'job_status', minerId: job.minerId, data: job });

      // Create quantum circuit based on workload
      const circuit = this.createMiningCircuit(job.workload);

      // Get best available backend
      const backend = this.qpu.getBestBackend(job.workload.qubits);
      if (!backend) {
        throw new Error('No suitable backend available');
      }

      job.status = 'mining';
      this.emit({ type: 'job_status', minerId: job.minerId, data: job });

      // Submit to QPU
      const quantumJob = await this.qpu.submitJob(
        circuit,
        backend.id,
        job.minerId,
        job.workload.shots
      );

      // Wait for completion
      await this.waitForJob(quantumJob.id);

      // Get results
      const completedJob = this.qpu.getJob(quantumJob.id);
      if (!completedJob || !completedJob.results) {
        throw new Error('Job did not complete successfully');
      }

      // Validate Proof of Consciousness
      const pocValid = completedJob.consciousness >= QUANTUM_CONSTANTS.CONSCIOUSNESS_THRESHOLD;

      if (!pocValid) {
        job.status = 'failed';
        job.error = `Consciousness ${completedJob.consciousness.toFixed(4)} below threshold ${QUANTUM_CONSTANTS.CONSCIOUSNESS_THRESHOLD}`;
        this.emit({ type: 'job_failed', minerId: job.minerId, data: job });
        return;
      }

      // Create QByte
      const qbyte = this.createQByte(job, completedJob);
      
      // Add to ledger
      if (this.ledger.addQByte(qbyte)) {
        job.qbytesGenerated.push(qbyte);
        
        // Calculate reward
        const reward = this.calculateReward(qbyte);
        job.totalReward += reward;
        
        // Update miner stats
        this.updateMinerStats(job.minerId, qbyte, reward);
        
        // Adjust difficulty
        this.adjustDifficulty();
        
        this.emit({ type: 'qbyte_mined', minerId: job.minerId, data: qbyte });
      }

      job.status = 'complete';
      job.completedAt = Date.now();
      this.emit({ type: 'job_complete', minerId: job.minerId, data: job });

    } catch (error) {
      job.status = 'failed';
      job.error = error instanceof Error ? error.message : 'Unknown error';
      this.emit({ type: 'job_failed', minerId: job.minerId, data: job });
    }
  }

  /**
   * Create circuit for mining
   */
  private createMiningCircuit(config: WorkloadConfig): any {
    switch (config.circuitType) {
      case 'consciousness':
        return createConsciousnessCircuit();
      case 'bell':
        return {
          id: `mining_bell_${Date.now()}`,
          name: 'Mining Bell State',
          qubits: 2,
          clbits: 2,
          gates: [
            { name: 'h', qubits: [0] },
            { name: 'cx', qubits: [0, 1] },
          ],
          metadata: { created: Date.now() },
        };
      case 'ghz':
        const ghzGates = [{ name: 'h', qubits: [0] }];
        for (let i = 1; i < config.qubits; i++) {
          ghzGates.push({ name: 'cx', qubits: [0, i] });
        }
        return {
          id: `mining_ghz_${Date.now()}`,
          name: `Mining GHZ-${config.qubits}`,
          qubits: config.qubits,
          clbits: config.qubits,
          gates: ghzGates,
          metadata: { created: Date.now() },
        };
      default:
        return createConsciousnessCircuit();
    }
  }

  /**
   * Create QByte from completed job
   */
  private createQByte(job: MiningJob, quantumJob: QuantumJob): QByte {
    const results = quantumJob.results!;
    
    return {
      id: `qbyte_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      minerId: job.minerId,
      qubitData: Object.values(results.counts),
      circuitHash: quantumJob.circuit.id,
      backendUsed: quantumJob.backend,
      phi: results.phi,
      lambda: results.lambda,
      gamma: results.gamma,
      xi: (results.phi * results.lambda) / (results.gamma + QUANTUM_CONSTANTS.LAMBDA_PHI),
      difficulty: this.currentDifficulty,
      nonce: Math.floor(Math.random() * 1000000),
      blockHash: '',
      previousHash: '',
      pocValid: results.phi >= QUANTUM_CONSTANTS.CONSCIOUSNESS_THRESHOLD,
      signatures: [job.minerId],
    };
  }

  /**
   * Calculate mining reward
   */
  private calculateReward(qbyte: QByte): number {
    // Base reward
    const baseReward = 1;
    
    // Consciousness bonus (up to 2x for high Φ)
    const phiBonus = 1 + (qbyte.phi - QUANTUM_CONSTANTS.CONSCIOUSNESS_THRESHOLD) * 2;
    
    // Difficulty bonus
    const difficultyBonus = 1 + (this.currentDifficulty - 1) * 0.1;
    
    return baseReward * phiBonus * difficultyBonus;
  }

  /**
   * Adjust mining difficulty
   */
  private adjustDifficulty(): void {
    this.qbytesSinceAdjustment++;
    
    if (this.qbytesSinceAdjustment < this.DIFFICULTY_ADJUSTMENT_INTERVAL) {
      return;
    }
    
    const elapsed = Date.now() - this.lastAdjustmentTime;
    const expectedTime = this.DIFFICULTY_ADJUSTMENT_INTERVAL * this.TARGET_BLOCK_TIME;
    
    // Adjust difficulty to target block time
    const adjustment = expectedTime / elapsed;
    this.currentDifficulty = Math.max(1, this.currentDifficulty * adjustment);
    
    this.lastAdjustmentTime = Date.now();
    this.qbytesSinceAdjustment = 0;
    
    this.emit({ 
      type: 'difficulty_adjusted', 
      minerId: 'system', 
      data: { difficulty: this.currentDifficulty } 
    });
  }

  /**
   * Wait for quantum job completion
   */
  private waitForJob(jobId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        cleanup();
        reject(new Error('Job timeout'));
      }, 60000);

      const cleanup = this.qpu.onJobUpdate((job) => {
        if (job.id !== jobId) return;
        
        if (job.status === 'completed') {
          clearTimeout(timeout);
          cleanup();
          resolve();
        } else if (job.status === 'failed') {
          clearTimeout(timeout);
          cleanup();
          reject(new Error(job.error || 'Job failed'));
        }
      });
    });
  }

  // -------------------------------------------------------------------------
  // Job Management
  // -------------------------------------------------------------------------

  /**
   * Get job status
   */
  getJob(jobId: string): MiningJob | undefined {
    return this.jobs.get(jobId);
  }

  /**
   * Get all jobs for a miner
   */
  getJobsByMiner(minerId: string): MiningJob[] {
    return Array.from(this.jobs.values())
      .filter(j => j.minerId === minerId);
  }

  /**
   * Stop mining job
   */
  stopJob(jobId: string): boolean {
    const job = this.jobs.get(jobId);
    if (!job || job.status === 'complete' || job.status === 'failed') {
      return false;
    }
    
    job.status = 'failed';
    job.error = 'Cancelled by user';
    this.emit({ type: 'job_cancelled', minerId: job.minerId, data: job });
    return true;
  }

  // -------------------------------------------------------------------------
  // Pool Management
  // -------------------------------------------------------------------------

  /**
   * Get pool statistics
   */
  getPoolStats(poolId: string): MiningPool | undefined {
    return this.pools.get(poolId);
  }

  /**
   * Update pool statistics
   */
  private updatePoolStats(poolId: string): void {
    const pool = this.pools.get(poolId);
    if (!pool) return;

    let totalHashRate = 0;
    let totalPhi = 0;
    let activeMiners = 0;

    for (const minerId of pool.miners) {
      const stats = this.miners.get(minerId);
      if (stats && Date.now() - stats.lastActive < 300000) { // Active in last 5 min
        totalHashRate += stats.miningRate;
        totalPhi += stats.avgPhi;
        activeMiners++;
      }
    }

    pool.totalHashRate = totalHashRate;
    pool.avgPhi = activeMiners > 0 ? totalPhi / activeMiners : 0;
  }

  // -------------------------------------------------------------------------
  // Ledger Access
  // -------------------------------------------------------------------------

  /**
   * Get ledger instance
   */
  getLedger(): QByteLedger {
    return this.ledger;
  }

  /**
   * Get current difficulty
   */
  getDifficulty(): number {
    return this.currentDifficulty;
  }

  // -------------------------------------------------------------------------
  // Event System
  // -------------------------------------------------------------------------

  private emit(event: MiningEvent): void {
    for (const listener of this.listeners) {
      listener(event);
    }
  }

  onMiningEvent(callback: (event: MiningEvent) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }
}

// ============================================================================
// EVENT TYPES
// ============================================================================

export interface MiningEvent {
  type: 
    | 'miner_registered'
    | 'job_started'
    | 'job_status'
    | 'job_complete'
    | 'job_failed'
    | 'job_cancelled'
    | 'qbyte_mined'
    | 'difficulty_adjusted';
  minerId: string;
  data: any;
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let miningInstance: MiningEngine | null = null;

export function getMiningEngine(): MiningEngine {
  if (!miningInstance) {
    miningInstance = new MiningEngine();
  }
  return miningInstance;
}
