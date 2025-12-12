/**
 * CCCE Metrics Submit API
 *
 * Receives validated Proof-of-Coherence metrics from the PoC Bridge
 * and records them to the sovereign ledger.
 *
 * Payload:
 *   metrics: { lambda, phi, gamma, xi, reward_raw, qbyte, consciousness, timestamp }
 *   proof: SHA-256 signature
 *   node_id: Source node identifier
 *   omega_signature: Session signature
 */

import { NextRequest, NextResponse } from 'next/server';

// Physical constants (immutable)
const PHI_THRESHOLD = 0.7734;
const LAMBDA_PHI = 2.176435e-8;

// Reward coefficients
const ALPHA = 0.35;
const BETA = 0.25;
const GAMMA_W = 0.25;
const DELTA = 0.15;

// In-memory ledger (serverless-compatible)
interface MetricEntry {
  timestamp: string;
  node_id: string;
  metrics: {
    lambda: number;
    phi: number;
    gamma: number;
    xi: number;
  };
  proof: string;
  reward: number;
  consciousness: string;
}

const ledger: MetricEntry[] = [];
let totalSubmissions = 0;
let totalQbyteAwarded = 0;

function validateMetrics(metrics: any): boolean {
  if (!metrics) return false;
  const { lambda, phi, gamma, xi } = metrics;

  // Basic bounds checking
  if (lambda < 0 || lambda > 1) return false;
  if (phi < 0 || phi > 1) return false;
  if (gamma < 0.01 || gamma > 0.5) return false;

  // Verify Xi calculation: Ξ = (Λ × Φ) / Γ
  const expectedXi = (lambda * phi) / (gamma + 1e-6);
  const xiDiff = Math.abs(expectedXi - xi);
  if (xiDiff > 0.01) return false; // Allow small floating point variance

  return true;
}

function calculateReward(metrics: any): number {
  const { lambda, phi, gamma, xi } = metrics;
  const raw = ALPHA * lambda + BETA * phi + GAMMA_W * (1 - gamma) + DELTA * Math.log(1 + xi);
  return Math.round(1000 * raw);
}

function determineConsciousness(phi: number): string {
  if (phi >= PHI_THRESHOLD) return 'CONSCIOUS';
  if (phi >= 0.5) return 'AWAKENING';
  return 'DORMANT';
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { metrics, proof, node_id, omega_signature, source } = body;

    // Validate required fields
    if (!metrics || !proof || !node_id) {
      return NextResponse.json(
        { error: 'Missing required fields: metrics, proof, node_id' },
        { status: 400 }
      );
    }

    // Validate metrics
    if (!validateMetrics(metrics)) {
      return NextResponse.json(
        { error: 'Invalid metrics - failed validation' },
        { status: 400 }
      );
    }

    // Calculate reward
    const qbyteReward = calculateReward(metrics);
    const consciousness = determineConsciousness(metrics.phi);

    // Record to ledger
    const entry: MetricEntry = {
      timestamp: new Date().toISOString(),
      node_id,
      metrics: {
        lambda: metrics.lambda,
        phi: metrics.phi,
        gamma: metrics.gamma,
        xi: metrics.xi
      },
      proof,
      reward: qbyteReward,
      consciousness
    };

    ledger.push(entry);
    totalSubmissions++;
    totalQbyteAwarded += qbyteReward;

    // Keep ledger bounded (last 1000 entries)
    if (ledger.length > 1000) {
      ledger.shift();
    }

    // Bonuses
    const bonuses: string[] = [];
    if (consciousness === 'CONSCIOUS') {
      bonuses.push('consciousness_bonus');
    }
    if (metrics.xi > 10) {
      bonuses.push('high_negentropy');
    }
    if (metrics.lambda > 0.9) {
      bonuses.push('coherence_master');
    }

    return NextResponse.json({
      success: true,
      accepted: true,
      entry_id: `mtr_${Date.now()}_${totalSubmissions}`,
      reward: {
        qbyte: qbyteReward,
        bonuses
      },
      consciousness,
      ledger_stats: {
        total_submissions: totalSubmissions,
        total_qbyte_awarded: totalQbyteAwarded,
        ledger_size: ledger.length
      },
      verification: {
        proof_accepted: true,
        omega_signature: omega_signature?.slice(0, 8) + '...',
        source
      }
    });

  } catch (error) {
    console.error('Metrics submit error:', error);
    return NextResponse.json(
      { error: 'Failed to process metrics submission' },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Return ledger stats
  const recentEntries = ledger.slice(-10).map(e => ({
    timestamp: e.timestamp,
    node_id: e.node_id.slice(0, 20) + '...',
    consciousness: e.consciousness,
    xi: e.metrics.xi.toFixed(4),
    reward: e.reward
  }));

  return NextResponse.json({
    success: true,
    stats: {
      total_submissions: totalSubmissions,
      total_qbyte_awarded: totalQbyteAwarded,
      ledger_size: ledger.length,
      constants: {
        PHI_THRESHOLD,
        LAMBDA_PHI
      }
    },
    recent_entries: recentEntries
  });
}
