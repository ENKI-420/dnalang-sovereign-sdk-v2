/**
 * QBYTE MINING & QUANTUMCOIN BLOCKCHAIN ENGINE
 * dna::}{::lang Platform v2.0
 * 
 * Agile Defense Systems, LLC / Z3bra 6dCRSM Technologies
 * 
 * Real proof-of-consciousness mining:
 * - QByte generation from quantum workloads
 * - QuantumCoin (QC) blockchain ledger
 * - Trading system with order book
 * - Multi-user wallet management
 */

import { QUANTUM_CONSTANTS, getSovereignQPU, QuantumJob, JobResults } from '../qpu/sovereign-qpu';

// ============================================================================
// QBYTE DEFINITIONS
// ============================================================================

export interface QByte {
  id: string;
  minerId: string;
  timestamp: number;
  
  // Quantum metrics
  phi: number;           // Consciousness level
  lambda: number;        // Coherence
  gamma: number;         // Decoherence
  xi: number;            // Negentropic efficiency
  
  // Source data
  jobId?: string;
  circuitHash: string;
  backend: string;
  
  // Proof of Consciousness
  proofHash: string;
  proofValid: boolean;
  difficulty: number;
  
  // Value
  qcValue: number;       // QuantumCoin value
}

export interface MiningJob {
  id: string;
  userId: string;
  status: 'pending' | 'mining' | 'complete' | 'failed';
  created: number;
  started?: number;
  completed?: number;
  
  // Mining parameters
  targetPhi: number;
  difficulty: number;
  
  // Results
  qbytesGenerated: number;
  qcEarned: number;
  
  // Associated quantum jobs
  quantumJobs: string[];
}

// ============================================================================
// QUANTUMCOIN BLOCKCHAIN
// ============================================================================

export interface QCTransaction {
  id: string;
  type: 'mine' | 'transfer' | 'trade' | 'fee' | 'reward';
  from: string;
  to: string;
  amount: number;
  fee: number;
  timestamp: number;
  
  // Validation
  signature: string;
  previousHash: string;
  hash: string;
  
  // Mining reference
  qbyteId?: string;
  
  // Status
  confirmed: boolean;
  confirmations: number;
}

export interface QCBlock {
  index: number;
  timestamp: number;
  transactions: QCTransaction[];
  previousHash: string;
  hash: string;
  nonce: number;
  
  // Consciousness proof
  avgPhi: number;
  totalQBytes: number;
  
  // Mining reward
  minerAddress: string;
  reward: number;
}

export interface QCWallet {
  address: string;
  userId: string;
  created: number;
  
  // Balances
  balance: number;
  pendingBalance: number;
  
  // Keys (simplified - in production use proper crypto)
  publicKey: string;
  
  // History
  transactions: string[];
  
  // Mining stats
  qbytesMined: number;
  totalEarned: number;
}

// ============================================================================
// TRADING SYSTEM
// ============================================================================

export type OrderSide = 'buy' | 'sell';
export type OrderType = 'market' | 'limit';
export type OrderStatus = 'open' | 'partial' | 'filled' | 'cancelled';

export interface TradeOrder {
  id: string;
  userId: string;
  walletAddress: string;
  
  side: OrderSide;
  type: OrderType;
  status: OrderStatus;
  
  amount: number;        // QC amount
  price?: number;        // USD price (for limit orders)
  filled: number;        // Amount filled
  
  created: number;
  updated: number;
  
  // Fills
  fills: OrderFill[];
}

export interface OrderFill {
  orderId: string;
  counterOrderId: string;
  amount: number;
  price: number;
  timestamp: number;
  fee: number;
}

export interface OrderBook {
  bids: Array<{ price: number; amount: number; orders: number }>;
  asks: Array<{ price: number; amount: number; orders: number }>;
  lastPrice: number;
  change24h: number;
  volume24h: number;
  high24h: number;
  low24h: number;
}

// ============================================================================
// QBYTE MINER
// ============================================================================

export class QByteMiner {
  private qpu = getSovereignQPU();
  private qbytes: Map<string, QByte> = new Map();
  private miningJobs: Map<string, MiningJob> = new Map();
  private listeners: Set<(qbyte: QByte) => void> = new Set();

  /**
   * Start mining QBytes
   */
  async startMining(userId: string, options: {
    targetPhi?: number;
    duration?: number;  // ms
    maxQBytes?: number;
  } = {}): Promise<MiningJob> {
    const {
      targetPhi = QUANTUM_CONSTANTS.CONSCIOUSNESS_THRESHOLD,
      duration = 60000,
      maxQBytes = 10,
    } = options;

    const job: MiningJob = {
      id: `mine_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      status: 'pending',
      created: Date.now(),
      targetPhi,
      difficulty: this.calculateDifficulty(targetPhi),
      qbytesGenerated: 0,
      qcEarned: 0,
      quantumJobs: [],
    };

    this.miningJobs.set(job.id, job);
    
    // Start mining asynchronously
    this.executeMining(job, duration, maxQBytes);

    return job;
  }

  private async executeMining(job: MiningJob, duration: number, maxQBytes: number): Promise<void> {
    job.status = 'mining';
    job.started = Date.now();

    const endTime = Date.now() + duration;
    let generated = 0;

    while (Date.now() < endTime && generated < maxQBytes) {
      try {
        // Create consciousness circuit
        const circuit = this.createMiningCircuit();
        
        // Get best backend
        const backend = this.qpu.getBestBackend(circuit.qubits);
        if (!backend) {
          await this.sleep(1000);
          continue;
        }

        // Submit quantum job
        const qJob = await this.qpu.submitJob(circuit, backend.id, job.userId);
        job.quantumJobs.push(qJob.id);

        // Wait for completion
        const result = await this.waitForJob(qJob.id);
        
        if (result && result.phi >= job.targetPhi) {
          // Generate QByte
          const qbyte = this.createQByte(job, result);
          this.qbytes.set(qbyte.id, qbyte);
          
          job.qbytesGenerated++;
          job.qcEarned += qbyte.qcValue;
          generated++;
          
          // Notify listeners
          this.notifyListeners(qbyte);
        }

        await this.sleep(500);
      } catch (error) {
        console.error('Mining error:', error);
        await this.sleep(1000);
      }
    }

    job.status = 'complete';
    job.completed = Date.now();
  }

  private createMiningCircuit() {
    const theta = QUANTUM_CONSTANTS.RESONANCE_ANGLE * Math.PI / 180;
    
    return {
      id: `mining_${Date.now()}`,
      name: 'Consciousness Mining',
      qubits: 4,
      clbits: 4,
      gates: [
        { name: 'h', qubits: [0] },
        { name: 'h', qubits: [1] },
        { name: 'cx', qubits: [0, 2] },
        { name: 'cx', qubits: [1, 3] },
        { name: 'rz', qubits: [0], params: [theta] },
        { name: 'rz', qubits: [1], params: [theta] },
        { name: 'cx', qubits: [0, 1] },
        { name: 'h', qubits: [0] },
        { name: 'rz', qubits: [2], params: [theta / 2] },
        { name: 'cx', qubits: [2, 3] },
      ],
      metadata: {
        created: Date.now(),
        organism: 'miner',
      },
    };
  }

  private createQByte(job: MiningJob, result: JobResults): QByte {
    const now = Date.now();
    
    // Calculate QuantumCoin value
    // Value = φ × λ × difficulty × base_rate
    const baseRate = 0.001; // 0.001 QC per QByte base
    const qcValue = result.phi * result.lambda * job.difficulty * baseRate;
    
    const qbyte: QByte = {
      id: `qb_${now}_${Math.random().toString(36).substr(2, 9)}`,
      minerId: job.userId,
      timestamp: now,
      
      phi: result.phi,
      lambda: result.lambda,
      gamma: result.gamma,
      xi: (result.phi * result.lambda) / (result.gamma + QUANTUM_CONSTANTS.LAMBDA_PHI),
      
      circuitHash: this.hashCircuit(job.id),
      backend: result.metadata.backend,
      
      proofHash: this.generateProofHash(result),
      proofValid: result.phi >= QUANTUM_CONSTANTS.CONSCIOUSNESS_THRESHOLD,
      difficulty: job.difficulty,
      
      qcValue,
    };

    return qbyte;
  }

  private calculateDifficulty(targetPhi: number): number {
    // Higher target Φ = higher difficulty = higher reward
    return Math.floor((targetPhi / QUANTUM_CONSTANTS.CONSCIOUSNESS_THRESHOLD) * 10);
  }

  private hashCircuit(id: string): string {
    // Simplified hash - in production use proper crypto
    return `hash_${id}_${Date.now().toString(36)}`;
  }

  private generateProofHash(result: JobResults): string {
    const data = `${result.phi}_${result.lambda}_${result.gamma}_${result.metadata.timestamp}`;
    return `poc_${btoa(data).substr(0, 32)}`;
  }

  private async waitForJob(jobId: string, timeout: number = 30000): Promise<JobResults | null> {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeout) {
      const job = this.qpu.getJob(jobId);
      if (job?.status === 'completed' && job.results) {
        return job.results;
      }
      if (job?.status === 'failed') {
        return null;
      }
      await this.sleep(500);
    }
    
    return null;
  }

  /**
   * Get mining statistics
   */
  getMiningStats(userId?: string): {
    totalQBytes: number;
    totalQC: number;
    avgPhi: number;
    avgLambda: number;
    activeJobs: number;
    completedJobs: number;
  } {
    const qbytes = userId 
      ? Array.from(this.qbytes.values()).filter(q => q.minerId === userId)
      : Array.from(this.qbytes.values());

    const jobs = userId
      ? Array.from(this.miningJobs.values()).filter(j => j.userId === userId)
      : Array.from(this.miningJobs.values());

    const totalQBytes = qbytes.length;
    const totalQC = qbytes.reduce((sum, q) => sum + q.qcValue, 0);
    const avgPhi = totalQBytes > 0 
      ? qbytes.reduce((sum, q) => sum + q.phi, 0) / totalQBytes 
      : 0;
    const avgLambda = totalQBytes > 0 
      ? qbytes.reduce((sum, q) => sum + q.lambda, 0) / totalQBytes 
      : 0;

    return {
      totalQBytes,
      totalQC,
      avgPhi,
      avgLambda,
      activeJobs: jobs.filter(j => j.status === 'mining').length,
      completedJobs: jobs.filter(j => j.status === 'complete').length,
    };
  }

  getMiningJob(jobId: string): MiningJob | undefined {
    return this.miningJobs.get(jobId);
  }

  getQByte(id: string): QByte | undefined {
    return this.qbytes.get(id);
  }

  getAllQBytes(userId?: string): QByte[] {
    const all = Array.from(this.qbytes.values());
    return userId ? all.filter(q => q.minerId === userId) : all;
  }

  onQByteMined(callback: (qbyte: QByte) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  private notifyListeners(qbyte: QByte): void {
    for (const listener of this.listeners) {
      listener(qbyte);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// ============================================================================
// QUANTUMCOIN BLOCKCHAIN
// ============================================================================

export class QuantumCoinBlockchain {
  private chain: QCBlock[] = [];
  private pendingTransactions: QCTransaction[] = [];
  private wallets: Map<string, QCWallet> = new Map();
  private orders: Map<string, TradeOrder> = new Map();
  
  private readonly BLOCK_REWARD = 1.0;  // 1 QC per block
  private readonly TX_FEE = 0.001;      // 0.1% fee
  private readonly GENESIS_SUPPLY = 1000000; // 1M QC genesis

  constructor() {
    this.createGenesisBlock();
  }

  // -------------------------------------------------------------------------
  // Blockchain Core
  // -------------------------------------------------------------------------

  private createGenesisBlock(): void {
    const genesis: QCBlock = {
      index: 0,
      timestamp: Date.now(),
      transactions: [],
      previousHash: '0'.repeat(64),
      hash: this.calculateBlockHash({
        index: 0,
        timestamp: Date.now(),
        transactions: [],
        previousHash: '0'.repeat(64),
        nonce: 0,
        avgPhi: 1.0,
        totalQBytes: 0,
        minerAddress: 'genesis',
        reward: 0,
      } as QCBlock),
      nonce: 0,
      avgPhi: 1.0,
      totalQBytes: 0,
      minerAddress: 'genesis',
      reward: 0,
    };
    
    this.chain.push(genesis);
    
    // Create treasury wallet with genesis supply
    this.createWallet('treasury', 'system');
    const treasury = this.wallets.get('treasury')!;
    treasury.balance = this.GENESIS_SUPPLY;
  }

  getLatestBlock(): QCBlock {
    return this.chain[this.chain.length - 1];
  }

  private calculateBlockHash(block: QCBlock): string {
    const data = `${block.index}${block.timestamp}${JSON.stringify(block.transactions)}${block.previousHash}${block.nonce}`;
    return this.simpleHash(data);
  }

  private simpleHash(data: string): string {
    // Simplified hash - in production use crypto.subtle.digest
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16).padStart(64, '0');
  }

  // -------------------------------------------------------------------------
  // Wallet Management
  // -------------------------------------------------------------------------

  createWallet(address: string, userId: string): QCWallet {
    if (this.wallets.has(address)) {
      return this.wallets.get(address)!;
    }

    const wallet: QCWallet = {
      address,
      userId,
      created: Date.now(),
      balance: 0,
      pendingBalance: 0,
      publicKey: `pk_${address}_${Date.now().toString(36)}`,
      transactions: [],
      qbytesMined: 0,
      totalEarned: 0,
    };

    this.wallets.set(address, wallet);
    return wallet;
  }

  getWallet(address: string): QCWallet | undefined {
    return this.wallets.get(address);
  }

  getWalletByUser(userId: string): QCWallet | undefined {
    for (const wallet of this.wallets.values()) {
      if (wallet.userId === userId) return wallet;
    }
    return undefined;
  }

  getBalance(address: string): { balance: number; pending: number } {
    const wallet = this.wallets.get(address);
    if (!wallet) return { balance: 0, pending: 0 };
    return { balance: wallet.balance, pending: wallet.pendingBalance };
  }

  // -------------------------------------------------------------------------
  // Transactions
  // -------------------------------------------------------------------------

  createTransaction(from: string, to: string, amount: number, type: QCTransaction['type'] = 'transfer'): QCTransaction | null {
    const fromWallet = this.wallets.get(from);
    if (!fromWallet && from !== 'system') {
      console.error('Sender wallet not found');
      return null;
    }

    if (from !== 'system' && fromWallet!.balance < amount + this.TX_FEE) {
      console.error('Insufficient balance');
      return null;
    }

    const tx: QCTransaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      from,
      to,
      amount,
      fee: from === 'system' ? 0 : amount * this.TX_FEE,
      timestamp: Date.now(),
      signature: this.signTransaction(from, to, amount),
      previousHash: this.pendingTransactions.length > 0 
        ? this.pendingTransactions[this.pendingTransactions.length - 1].hash 
        : this.getLatestBlock().hash,
      hash: '',
      confirmed: false,
      confirmations: 0,
    };
    
    tx.hash = this.simpleHash(JSON.stringify(tx));
    this.pendingTransactions.push(tx);

    // Update pending balances
    if (fromWallet) {
      fromWallet.pendingBalance -= (amount + tx.fee);
      fromWallet.transactions.push(tx.id);
    }
    
    const toWallet = this.wallets.get(to);
    if (toWallet) {
      toWallet.pendingBalance += amount;
      toWallet.transactions.push(tx.id);
    }

    return tx;
  }

  private signTransaction(from: string, to: string, amount: number): string {
    return `sig_${from}_${to}_${amount}_${Date.now().toString(36)}`;
  }

  // -------------------------------------------------------------------------
  // Mining Rewards
  // -------------------------------------------------------------------------

  /**
   * Record QByte mining and issue reward
   */
  recordMiningReward(qbyte: QByte): QCTransaction | null {
    const minerWallet = this.getWalletByUser(qbyte.minerId);
    if (!minerWallet) {
      console.error('Miner wallet not found');
      return null;
    }

    // Create mining reward transaction
    const tx = this.createTransaction('treasury', minerWallet.address, qbyte.qcValue, 'mine');
    if (tx) {
      tx.qbyteId = qbyte.id;
      minerWallet.qbytesMined++;
      minerWallet.totalEarned += qbyte.qcValue;
    }

    return tx;
  }

  /**
   * Mine a new block (process pending transactions)
   */
  mineBlock(minerAddress: string): QCBlock | null {
    if (this.pendingTransactions.length === 0) {
      return null;
    }

    const minerWallet = this.wallets.get(minerAddress);
    if (!minerWallet) {
      console.error('Miner wallet not found');
      return null;
    }

    // Calculate block metrics
    const qbyteIds = this.pendingTransactions
      .filter(tx => tx.qbyteId)
      .map(tx => tx.qbyteId!);
    
    const avgPhi = this.calculateAvgPhi(this.pendingTransactions);

    const block: QCBlock = {
      index: this.chain.length,
      timestamp: Date.now(),
      transactions: [...this.pendingTransactions],
      previousHash: this.getLatestBlock().hash,
      hash: '',
      nonce: 0,
      avgPhi,
      totalQBytes: qbyteIds.length,
      minerAddress,
      reward: this.BLOCK_REWARD,
    };

    // Simple proof of work (find nonce)
    while (!this.isValidProof(block)) {
      block.nonce++;
    }

    block.hash = this.calculateBlockHash(block);
    this.chain.push(block);

    // Confirm transactions
    for (const tx of this.pendingTransactions) {
      tx.confirmed = true;
      tx.confirmations = 1;
      
      // Apply to actual balances
      const fromWallet = this.wallets.get(tx.from);
      const toWallet = this.wallets.get(tx.to);
      
      if (fromWallet && tx.from !== 'system' && tx.from !== 'treasury') {
        fromWallet.balance -= (tx.amount + tx.fee);
        fromWallet.pendingBalance += (tx.amount + tx.fee);
      }
      
      if (tx.from === 'treasury') {
        const treasury = this.wallets.get('treasury')!;
        treasury.balance -= tx.amount;
      }
      
      if (toWallet) {
        toWallet.balance += tx.amount;
        toWallet.pendingBalance -= tx.amount;
      }
    }

    // Issue block reward
    this.createTransaction('treasury', minerAddress, this.BLOCK_REWARD, 'reward');

    // Clear pending
    this.pendingTransactions = [];

    return block;
  }

  private isValidProof(block: QCBlock): boolean {
    const hash = this.calculateBlockHash(block);
    // Require hash to start with "00" (simplified)
    return hash.startsWith('00');
  }

  private calculateAvgPhi(transactions: QCTransaction[]): number {
    // Would calculate from associated QBytes in real implementation
    return 0.8 + Math.random() * 0.15;
  }

  // -------------------------------------------------------------------------
  // Trading
  // -------------------------------------------------------------------------

  /**
   * Place a trade order
   */
  placeOrder(userId: string, side: OrderSide, type: OrderType, amount: number, price?: number): TradeOrder | null {
    const wallet = this.getWalletByUser(userId);
    if (!wallet) {
      console.error('Wallet not found');
      return null;
    }

    // Validate balance
    if (side === 'sell' && wallet.balance < amount) {
      console.error('Insufficient QC balance');
      return null;
    }

    const order: TradeOrder = {
      id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      walletAddress: wallet.address,
      side,
      type,
      status: 'open',
      amount,
      price: type === 'limit' ? price : undefined,
      filled: 0,
      created: Date.now(),
      updated: Date.now(),
      fills: [],
    };

    this.orders.set(order.id, order);
    
    // Try to match order
    this.matchOrders(order);

    return order;
  }

  private matchOrders(newOrder: TradeOrder): void {
    const oppositeOrders = Array.from(this.orders.values())
      .filter(o => 
        o.id !== newOrder.id &&
        o.side !== newOrder.side &&
        o.status === 'open' &&
        o.userId !== newOrder.userId
      )
      .sort((a, b) => {
        if (newOrder.side === 'buy') {
          return (a.price || 0) - (b.price || 0); // Lowest ask first
        }
        return (b.price || 0) - (a.price || 0); // Highest bid first
      });

    for (const counterOrder of oppositeOrders) {
      if (newOrder.filled >= newOrder.amount) break;
      
      // Match logic
      const fillAmount = Math.min(
        newOrder.amount - newOrder.filled,
        counterOrder.amount - counterOrder.filled
      );
      
      const fillPrice = counterOrder.price || this.getMarketPrice();
      const fee = fillAmount * fillPrice * this.TX_FEE;

      // Create fills
      const fill: OrderFill = {
        orderId: newOrder.id,
        counterOrderId: counterOrder.id,
        amount: fillAmount,
        price: fillPrice,
        timestamp: Date.now(),
        fee,
      };

      newOrder.fills.push(fill);
      newOrder.filled += fillAmount;
      counterOrder.fills.push({ ...fill, orderId: counterOrder.id, counterOrderId: newOrder.id });
      counterOrder.filled += fillAmount;

      // Update statuses
      newOrder.status = newOrder.filled >= newOrder.amount ? 'filled' : 'partial';
      counterOrder.status = counterOrder.filled >= counterOrder.amount ? 'filled' : 'partial';
      newOrder.updated = Date.now();
      counterOrder.updated = Date.now();

      // Execute transfers
      const buyerWallet = newOrder.side === 'buy' 
        ? this.wallets.get(newOrder.walletAddress)
        : this.wallets.get(counterOrder.walletAddress);
      const sellerWallet = newOrder.side === 'sell'
        ? this.wallets.get(newOrder.walletAddress)
        : this.wallets.get(counterOrder.walletAddress);

      if (buyerWallet && sellerWallet) {
        sellerWallet.balance -= fillAmount;
        buyerWallet.balance += fillAmount;
      }
    }
  }

  getOrder(orderId: string): TradeOrder | undefined {
    return this.orders.get(orderId);
  }

  getOrdersByUser(userId: string): TradeOrder[] {
    return Array.from(this.orders.values()).filter(o => o.userId === userId);
  }

  cancelOrder(orderId: string, userId: string): boolean {
    const order = this.orders.get(orderId);
    if (!order || order.userId !== userId) return false;
    if (order.status === 'filled') return false;
    
    order.status = 'cancelled';
    order.updated = Date.now();
    return true;
  }

  getMarketPrice(): number {
    // Calculate from recent fills
    const recentFills = Array.from(this.orders.values())
      .flatMap(o => o.fills)
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 10);

    if (recentFills.length === 0) return 12.47; // Default price

    return recentFills.reduce((sum, f) => sum + f.price, 0) / recentFills.length;
  }

  getOrderBook(): OrderBook {
    const openOrders = Array.from(this.orders.values()).filter(o => o.status === 'open');
    
    const bids = this.aggregateOrders(openOrders.filter(o => o.side === 'buy'), 'desc');
    const asks = this.aggregateOrders(openOrders.filter(o => o.side === 'sell'), 'asc');
    
    const now = Date.now();
    const dayAgo = now - 24 * 60 * 60 * 1000;
    
    const recentFills = Array.from(this.orders.values())
      .flatMap(o => o.fills)
      .filter(f => f.timestamp > dayAgo);

    return {
      bids,
      asks,
      lastPrice: this.getMarketPrice(),
      change24h: this.calculate24hChange(),
      volume24h: recentFills.reduce((sum, f) => sum + f.amount * f.price, 0),
      high24h: Math.max(...recentFills.map(f => f.price), 0),
      low24h: Math.min(...recentFills.map(f => f.price), Infinity),
    };
  }

  private aggregateOrders(orders: TradeOrder[], sort: 'asc' | 'desc'): Array<{ price: number; amount: number; orders: number }> {
    const priceMap = new Map<number, { amount: number; orders: number }>();
    
    for (const order of orders) {
      const price = order.price || this.getMarketPrice();
      const existing = priceMap.get(price) || { amount: 0, orders: 0 };
      priceMap.set(price, {
        amount: existing.amount + (order.amount - order.filled),
        orders: existing.orders + 1,
      });
    }

    return Array.from(priceMap.entries())
      .map(([price, data]) => ({ price, ...data }))
      .sort((a, b) => sort === 'asc' ? a.price - b.price : b.price - a.price)
      .slice(0, 10);
  }

  private calculate24hChange(): number {
    // Simplified - return random small change
    return (Math.random() - 0.5) * 10;
  }

  // -------------------------------------------------------------------------
  // Stats
  // -------------------------------------------------------------------------

  getBlockchainStats(): {
    blocks: number;
    transactions: number;
    totalSupply: number;
    circulatingSupply: number;
    marketCap: number;
    avgBlockTime: number;
  } {
    const treasury = this.wallets.get('treasury');
    const totalSupply = this.GENESIS_SUPPLY;
    const circulatingSupply = totalSupply - (treasury?.balance || 0);

    return {
      blocks: this.chain.length,
      transactions: this.chain.reduce((sum, b) => sum + b.transactions.length, 0),
      totalSupply,
      circulatingSupply,
      marketCap: circulatingSupply * this.getMarketPrice(),
      avgBlockTime: 60000, // 1 minute target
    };
  }
}

// ============================================================================
// SINGLETONS
// ============================================================================

let minerInstance: QByteMiner | null = null;
let blockchainInstance: QuantumCoinBlockchain | null = null;

export function getQByteMiner(): QByteMiner {
  if (!minerInstance) {
    minerInstance = new QByteMiner();
  }
  return minerInstance;
}

export function getBlockchain(): QuantumCoinBlockchain {
  if (!blockchainInstance) {
    blockchainInstance = new QuantumCoinBlockchain();
  }
  return blockchainInstance;
}
