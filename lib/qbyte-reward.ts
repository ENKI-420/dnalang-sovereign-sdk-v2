/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * QBYTE REWARD ENGINE - PROOF OF COHERENCE
 * 
 * Calculates mining rewards based on the canonical formula:
 *   R_raw = α·Λ + β·Φ + γ·(1-Γ) + δ·log(1+Ξ)
 *   R_final = R_raw × e^(-k·W₂) × v
 *   qBYTE_award = round(s × R_final)
 * 
 * Where:
 *   Λ (lambda)  = coherence fidelity [0,1]
 *   Φ (phi)     = consciousness phase [0,1]
 *   Γ (gamma)   = decoherence rate [0,1]
 *   Ξ (xi)      = negentropy (CCCE measure)
 *   W₂          = Wasserstein-2 distance to reference distribution
 *   v           = verification score [0,1]
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { LAMBDA_PHI, PHI_THRESHOLD, GAMMA_FIXED } from './constants';

// ═══════════════════════════════════════════════════════════════════════════════
// PROTOCOL HYPERPARAMETERS (tunable at protocol level)
// ═══════════════════════════════════════════════════════════════════════════════

export const REWARD_CONFIG = {
  // Fitness function weights
  ALPHA: 0.35,     // λ weight (coherence)
  BETA: 0.25,      // φ weight (consciousness)
  GAMMA_WEIGHT: 0.25, // (1-γ) weight (stability)
  DELTA: 0.15,     // log(1+ξ) weight (negentropy)
  
  // W₂ penalty severity
  K_W2: 2.0,       // Higher = harsher W₂ penalties
  
  // Global scaling factor (qBYTE per unit fitness)
  SCALE: 1000,     // Base qBYTE per perfect fitness
  
  // Bonus multipliers
  HIGH_COHERENCE_BONUS: 1.25,    // λ > 0.9
  PERFECT_STABILITY_BONUS: 1.15, // γ < 0.05
  ANOMALY_BONUS: 1.5,            // Unexpected physics discovery
  
  // Thresholds
  MIN_LAMBDA_FOR_REWARD: 0.3,    // Must achieve at least 30% coherence
  MAX_GAMMA_FOR_REWARD: 0.5,     // Decoherence must be under 50%
  MIN_VERIFICATION_SCORE: 0.5,   // Must have 50% verification
  
  // Conversion rate
  QBYTE_TO_USD: 0.000001,        // 1M qBYTE = $1
  MIN_PAYOUT_QBYTE: 20_000_000,  // $20 minimum payout
};

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface MiningMetrics {
  lambda: number;      // Coherence [0,1]
  phi: number;         // Consciousness [0,1]
  gamma: number;       // Decoherence [0,1]
  xi: number;          // Negentropy / CCCE
  w2Score?: number;    // Wasserstein-2 distance (lower = better)
}

export interface RewardCalculation {
  rawFitness: number;
  w2Penalty: number;
  verificationMultiplier: number;
  bonusMultiplier: number;
  finalFitness: number;
  qbyteReward: number;
  breakdown: {
    lambdaContribution: number;
    phiContribution: number;
    gammaContribution: number;
    xiContribution: number;
    bonuses: string[];
  };
  eligible: boolean;
  ineligibleReason?: string;
}

export interface JobDifficulty {
  baseMultiplier: number;
  stepsPenalty: number;
  constraintBonus: number;
  finalDifficulty: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// CORE REWARD CALCULATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate raw fitness from metrics
 * R_raw = α·Λ + β·Φ + γ_w·(1-Γ) + δ·log(1+Ξ)
 */
export function calculateRawFitness(metrics: MiningMetrics): number {
  const { lambda, phi, gamma, xi } = metrics;
  const { ALPHA, BETA, GAMMA_WEIGHT, DELTA } = REWARD_CONFIG;
  
  const lambdaTerm = ALPHA * Math.max(0, Math.min(1, lambda));
  const phiTerm = BETA * Math.max(0, Math.min(1, phi));
  const gammaTerm = GAMMA_WEIGHT * (1 - Math.max(0, Math.min(1, gamma)));
  const xiTerm = DELTA * Math.log(1 + Math.max(0, xi));
  
  return lambdaTerm + phiTerm + gammaTerm + xiTerm;
}

/**
 * Calculate W₂ penalty factor
 * e^(-k·W₂) where lower W₂ = higher multiplier
 */
export function calculateW2Penalty(w2Score: number): number {
  if (w2Score === undefined || w2Score === null) return 1.0;
  return Math.exp(-REWARD_CONFIG.K_W2 * Math.max(0, w2Score));
}

/**
 * Determine bonus multipliers based on exceptional performance
 */
export function calculateBonusMultiplier(metrics: MiningMetrics): {
  multiplier: number;
  bonuses: string[];
} {
  let multiplier = 1.0;
  const bonuses: string[] = [];
  
  // High coherence bonus
  if (metrics.lambda > 0.9) {
    multiplier *= REWARD_CONFIG.HIGH_COHERENCE_BONUS;
    bonuses.push('High Coherence (Λ > 0.9)');
  }
  
  // Perfect stability bonus
  if (metrics.gamma < 0.05) {
    multiplier *= REWARD_CONFIG.PERFECT_STABILITY_BONUS;
    bonuses.push('Perfect Stability (Γ < 0.05)');
  }
  
  // CCCE threshold bonus (consciousness coupling)
  const ccce = (metrics.lambda * metrics.phi) / (metrics.gamma + 0.001);
  if (ccce > PHI_THRESHOLD * 10) {
    multiplier *= 1.1;
    bonuses.push('CCCE Excellence');
  }
  
  return { multiplier, bonuses };
}

/**
 * Check if result is eligible for rewards
 */
export function checkEligibility(
  metrics: MiningMetrics,
  verificationScore: number
): { eligible: boolean; reason?: string } {
  if (metrics.lambda < REWARD_CONFIG.MIN_LAMBDA_FOR_REWARD) {
    return { eligible: false, reason: `Coherence too low: ${metrics.lambda.toFixed(3)} < ${REWARD_CONFIG.MIN_LAMBDA_FOR_REWARD}` };
  }
  
  if (metrics.gamma > REWARD_CONFIG.MAX_GAMMA_FOR_REWARD) {
    return { eligible: false, reason: `Decoherence too high: ${metrics.gamma.toFixed(3)} > ${REWARD_CONFIG.MAX_GAMMA_FOR_REWARD}` };
  }
  
  if (verificationScore < REWARD_CONFIG.MIN_VERIFICATION_SCORE) {
    return { eligible: false, reason: `Verification too low: ${verificationScore.toFixed(3)} < ${REWARD_CONFIG.MIN_VERIFICATION_SCORE}` };
  }
  
  return { eligible: true };
}

/**
 * Full reward calculation
 * R_final = R_raw × e^(-k·W₂) × v × bonuses
 * qBYTE = round(s × R_final)
 */
export function calculateReward(
  metrics: MiningMetrics,
  verificationScore: number = 1.0,
  difficulty: number = 1.0
): RewardCalculation {
  // Check eligibility
  const eligibility = checkEligibility(metrics, verificationScore);
  
  // Calculate components
  const rawFitness = calculateRawFitness(metrics);
  const w2Penalty = calculateW2Penalty(metrics.w2Score || 0);
  const { multiplier: bonusMultiplier, bonuses } = calculateBonusMultiplier(metrics);
  
  // Final fitness
  const finalFitness = rawFitness * w2Penalty * verificationScore * bonusMultiplier;
  
  // Scale by difficulty (harder jobs = more reward)
  const difficultyBonus = 1 + Math.log(1 + difficulty) * 0.1;
  
  // Convert to qBYTE
  const qbyteReward = eligibility.eligible
    ? Math.round(REWARD_CONFIG.SCALE * finalFitness * difficultyBonus)
    : 0;
  
  return {
    rawFitness,
    w2Penalty,
    verificationMultiplier: verificationScore,
    bonusMultiplier,
    finalFitness,
    qbyteReward,
    breakdown: {
      lambdaContribution: REWARD_CONFIG.ALPHA * metrics.lambda,
      phiContribution: REWARD_CONFIG.BETA * metrics.phi,
      gammaContribution: REWARD_CONFIG.GAMMA_WEIGHT * (1 - metrics.gamma),
      xiContribution: REWARD_CONFIG.DELTA * Math.log(1 + metrics.xi),
      bonuses,
    },
    eligible: eligibility.eligible,
    ineligibleReason: eligibility.reason,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// JOB DIFFICULTY CALCULATION
// ═══════════════════════════════════════════════════════════════════════════════

export interface JobParams {
  steps: number;
  expectedBounds?: {
    lambdaRange?: [number, number];
    gammaMax?: number;
    phiMin?: number;
  };
  organismComplexity?: number;
}

/**
 * Calculate job difficulty based on parameters
 * Higher difficulty = higher potential rewards
 */
export function calculateJobDifficulty(params: JobParams): JobDifficulty {
  const { steps, expectedBounds, organismComplexity = 1.0 } = params;
  
  // Base multiplier from steps (256 = 1.0)
  const baseMultiplier = steps / 256;
  
  // Penalty for more steps (diminishing returns)
  const stepsPenalty = 1 / Math.sqrt(baseMultiplier);
  
  // Bonus for tight constraints
  let constraintBonus = 1.0;
  if (expectedBounds) {
    if (expectedBounds.lambdaRange) {
      const range = expectedBounds.lambdaRange[1] - expectedBounds.lambdaRange[0];
      constraintBonus *= 1 + (1 - range) * 0.2; // Tighter range = more bonus
    }
    if (expectedBounds.gammaMax && expectedBounds.gammaMax < 0.3) {
      constraintBonus *= 1.1; // Strict decoherence limit
    }
  }
  
  const finalDifficulty = baseMultiplier * stepsPenalty * constraintBonus * organismComplexity;
  
  return {
    baseMultiplier,
    stepsPenalty,
    constraintBonus,
    finalDifficulty,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// VERIFICATION UTILITIES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Compute verification score based on redundant executions
 * If multiple nodes ran the same job, compare their results
 */
export function computeVerificationScore(
  results: MiningMetrics[],
  tolerance: number = 0.05
): number {
  if (results.length < 2) return 0.8; // Single result = baseline trust
  
  // Compare each pair of results
  let agreements = 0;
  let comparisons = 0;
  
  for (let i = 0; i < results.length; i++) {
    for (let j = i + 1; j < results.length; j++) {
      comparisons++;
      const a = results[i];
      const b = results[j];
      
      // Check if metrics are within tolerance
      const lambdaMatch = Math.abs(a.lambda - b.lambda) <= tolerance;
      const phiMatch = Math.abs(a.phi - b.phi) <= tolerance;
      const gammaMatch = Math.abs(a.gamma - b.gamma) <= tolerance;
      
      if (lambdaMatch && phiMatch && gammaMatch) {
        agreements++;
      }
    }
  }
  
  return comparisons > 0 ? agreements / comparisons : 0.5;
}

/**
 * Generate deterministic seed chain for job reproducibility
 */
export function generateSeedChain(baseSeed: string, count: number): string[] {
  const seeds: string[] = [baseSeed];
  let current = baseSeed;
  
  for (let i = 1; i < count; i++) {
    // Simple hash chaining (in production use SHA-256)
    let hash = 0;
    for (let j = 0; j < current.length; j++) {
      hash = ((hash << 5) - hash) + current.charCodeAt(j);
      hash = hash & hash;
    }
    current = `0x${Math.abs(hash).toString(16).padStart(16, '0')}`;
    seeds.push(current);
  }
  
  return seeds;
}

// ═══════════════════════════════════════════════════════════════════════════════
// CONVERSION & PAYOUT UTILITIES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Convert qBYTE to USD
 */
export function qbyteToUsd(qbyte: number): number {
  return qbyte * REWARD_CONFIG.QBYTE_TO_USD;
}

/**
 * Check if user can request payout
 */
export function canRequestPayout(qbyteBalance: number): {
  eligible: boolean;
  usdValue: number;
  reason?: string;
} {
  const usdValue = qbyteToUsd(qbyteBalance);
  
  if (qbyteBalance < REWARD_CONFIG.MIN_PAYOUT_QBYTE) {
    return {
      eligible: false,
      usdValue,
      reason: `Minimum ${REWARD_CONFIG.MIN_PAYOUT_QBYTE.toLocaleString()} qBYTE required ($${(REWARD_CONFIG.MIN_PAYOUT_QBYTE * REWARD_CONFIG.QBYTE_TO_USD).toFixed(2)})`,
    };
  }
  
  return { eligible: true, usdValue };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ORGANISM FITNESS (for marketplace ranking)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate organism quality score for marketplace
 * Based on average performance across all runs
 */
export function calculateOrganismScore(stats: {
  avgLambda: number;
  avgGamma: number;
  totalRuns: number;
  successRate: number;
}): number {
  const coherenceScore = stats.avgLambda * 40;
  const stabilityScore = (1 - stats.avgGamma) * 30;
  const popularityScore = Math.log10(stats.totalRuns + 1) * 15;
  const reliabilityScore = stats.successRate * 15;
  
  return coherenceScore + stabilityScore + popularityScore + reliabilityScore;
}
