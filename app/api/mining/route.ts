import { NextResponse } from 'next/server';

// ============================================================================
// QBYTE MINING API
// Real multi-user mining endpoints
// ============================================================================

// In-memory state (use Redis/PostgreSQL in production)
const miningState = {
  miners: new Map<string, MinerStats>(),
  jobs: new Map<string, MiningJob>(),
  qbytes: new Map<string, QByte>(),
  blocks: [] as QByte[][],
  currentDifficulty: 1,
  lastDifficultyAdjustment: Date.now(),
};

interface MinerStats {
  minerId: string;
  totalQBytes: number;
  totalReward: number;
  avgPhi: number;
  avgLambda: number;
  miningRate: number;
  lastActive: number;
  trustScore: number;
}

interface MiningJob {
  id: string;
  minerId: string;
  status: 'pending' | 'mining' | 'complete' | 'failed';
  circuitType: string;
  qubits: number;
  shots: number;
  startedAt: number;
  completedAt?: number;
  qbytesGenerated: string[];
  reward: number;
  error?: string;
}

interface QByte {
  id: string;
  timestamp: number;
  minerId: string;
  phi: number;
  lambda: number;
  gamma: number;
  xi: number;
  difficulty: number;
  blockHash: string;
  previousHash: string;
  pocValid: boolean;
  reward: number;
}

const CONSCIOUSNESS_THRESHOLD = 0.7734;
const LAMBDA_PHI = 2.176435e-8;

// Initialize genesis block
function initializeMining() {
  if (miningState.blocks.length === 0) {
    miningState.blocks.push([]);
  }
}

// GET - Retrieve mining state
export async function GET(request: Request) {
  initializeMining();

  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  const minerId = searchParams.get('minerId');

  switch (action) {
    case 'stats':
      if (minerId) {
        const stats = miningState.miners.get(minerId);
        if (stats) {
          return NextResponse.json({ success: true, stats });
        }
        return NextResponse.json({ success: false, error: 'Miner not found' }, { status: 404 });
      }
      return NextResponse.json({
        success: true,
        miners: Array.from(miningState.miners.values()),
      });

    case 'jobs':
      const jobs = minerId
        ? Array.from(miningState.jobs.values()).filter(j => j.minerId === minerId)
        : Array.from(miningState.jobs.values()).slice(-50);
      return NextResponse.json({ success: true, jobs });

    case 'qbytes':
      const qbytes = minerId
        ? Array.from(miningState.qbytes.values()).filter(q => q.minerId === minerId)
        : Array.from(miningState.qbytes.values()).slice(-100);
      return NextResponse.json({ success: true, qbytes });

    case 'ledger':
      const totalQBytes = miningState.qbytes.size;
      const allQBytes = Array.from(miningState.qbytes.values());
      const avgPhi = totalQBytes > 0 ? allQBytes.reduce((a, q) => a + q.phi, 0) / totalQBytes : 0;
      const avgLambda = totalQBytes > 0 ? allQBytes.reduce((a, q) => a + q.lambda, 0) / totalQBytes : 0;
      
      return NextResponse.json({
        success: true,
        ledger: {
          totalQBytes,
          totalBlocks: miningState.blocks.length,
          avgPhi,
          avgLambda,
          difficulty: miningState.currentDifficulty,
        },
      });

    case 'difficulty':
      return NextResponse.json({
        success: true,
        difficulty: miningState.currentDifficulty,
        lastAdjustment: miningState.lastDifficultyAdjustment,
      });

    default:
      return NextResponse.json({
        success: true,
        overview: {
          totalMiners: miningState.miners.size,
          activeJobs: Array.from(miningState.jobs.values()).filter(j => j.status === 'mining').length,
          totalQBytes: miningState.qbytes.size,
          totalBlocks: miningState.blocks.length,
          difficulty: miningState.currentDifficulty,
        },
      });
  }
}

// POST - Start mining job
export async function POST(request: Request) {
  initializeMining();

  try {
    const body = await request.json();
    const { minerId, circuitType = 'consciousness', qubits = 4, shots = 1024 } = body;

    if (!minerId) {
      return NextResponse.json({ success: false, error: 'minerId required' }, { status: 400 });
    }

    // Register miner if new
    if (!miningState.miners.has(minerId)) {
      miningState.miners.set(minerId, {
        minerId,
        totalQBytes: 0,
        totalReward: 0,
        avgPhi: 0,
        avgLambda: 0,
        miningRate: 0,
        lastActive: Date.now(),
        trustScore: 0.5,
      });
    }

    // Create mining job
    const jobId = `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const job: MiningJob = {
      id: jobId,
      minerId,
      status: 'mining',
      circuitType,
      qubits,
      shots,
      startedAt: Date.now(),
      qbytesGenerated: [],
      reward: 0,
    };

    miningState.jobs.set(jobId, job);

    // Simulate quantum execution (in production, this would connect to real QPU)
    setTimeout(() => {
      executeMiningJob(jobId);
    }, 2000 + Math.random() * 3000);

    return NextResponse.json({
      success: true,
      jobId,
      job,
    });

  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}

// Execute mining job (simulated quantum execution)
function executeMiningJob(jobId: string) {
  const job = miningState.jobs.get(jobId);
  if (!job) return;

  const minerStats = miningState.miners.get(job.minerId);
  if (!minerStats) return;

  // Simulate quantum results
  const phi = 0.6 + Math.random() * 0.35; // 0.6 to 0.95
  const lambda = 0.7 + Math.random() * 0.25;
  const gamma = 0.05 + Math.random() * 0.15;
  const xi = (phi * lambda) / (gamma + LAMBDA_PHI);

  // Check Proof of Consciousness
  const pocValid = phi >= CONSCIOUSNESS_THRESHOLD;

  if (!pocValid) {
    job.status = 'failed';
    job.error = `Consciousness ${phi.toFixed(4)} below threshold ${CONSCIOUSNESS_THRESHOLD}`;
    job.completedAt = Date.now();
    return;
  }

  // Create QByte
  const qbyteId = `qbyte_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const previousHash = getLatestBlockHash();
  
  // Calculate reward
  const baseReward = 1;
  const phiBonus = 1 + (phi - CONSCIOUSNESS_THRESHOLD) * 2;
  const difficultyBonus = 1 + (miningState.currentDifficulty - 1) * 0.1;
  const reward = baseReward * phiBonus * difficultyBonus;

  const qbyte: QByte = {
    id: qbyteId,
    timestamp: Date.now(),
    minerId: job.minerId,
    phi,
    lambda,
    gamma,
    xi,
    difficulty: miningState.currentDifficulty,
    blockHash: computeBlockHash({ phi, lambda, previousHash, timestamp: Date.now() }),
    previousHash,
    pocValid: true,
    reward,
  };

  miningState.qbytes.set(qbyteId, qbyte);

  // Update job
  job.status = 'complete';
  job.completedAt = Date.now();
  job.qbytesGenerated.push(qbyteId);
  job.reward = reward;

  // Update miner stats
  minerStats.totalQBytes++;
  minerStats.totalReward += reward;
  minerStats.lastActive = Date.now();
  
  const n = minerStats.totalQBytes;
  minerStats.avgPhi = ((minerStats.avgPhi * (n - 1)) + phi) / n;
  minerStats.avgLambda = ((minerStats.avgLambda * (n - 1)) + lambda) / n;
  minerStats.trustScore = Math.min(1, minerStats.trustScore + (phi - 0.5) * 0.01);

  // Add to current block
  const currentBlock = miningState.blocks[miningState.blocks.length - 1];
  currentBlock.push(qbyte);

  // Create new block if needed
  if (currentBlock.length >= 10) {
    miningState.blocks.push([]);
    adjustDifficulty();
  }
}

function getLatestBlockHash(): string {
  if (miningState.blocks.length === 0 || miningState.blocks[miningState.blocks.length - 1].length === 0) {
    return '0'.repeat(64);
  }
  const lastBlock = miningState.blocks[miningState.blocks.length - 1];
  return lastBlock[lastBlock.length - 1].blockHash;
}

function computeBlockHash(data: any): string {
  const str = JSON.stringify(data);
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).padStart(64, '0');
}

function adjustDifficulty() {
  const elapsed = Date.now() - miningState.lastDifficultyAdjustment;
  const expectedTime = 10 * 10000; // 10 blocks * 10 seconds
  
  const adjustment = expectedTime / elapsed;
  miningState.currentDifficulty = Math.max(1, miningState.currentDifficulty * adjustment);
  miningState.lastDifficultyAdjustment = Date.now();
}
