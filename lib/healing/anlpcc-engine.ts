/**
 * ANLPCC - ADAPTIVE NON-LINEAR PHASE-CONJUGATE CORRECTION ENGINE
 * ================================================================
 *
 * Self-healing mechanism for DNA-Lang organisms and quantum systems.
 * When decoherence (Γ) exceeds threshold, applies phase conjugation E → E⁻¹
 * to reverse entropy and restore coherent state.
 *
 * Physical Basis:
 * - Phase conjugation reverses wavefront distortions
 * - In QM: time-reversal symmetry enables error correction
 * - In DNA-Lang: rollback to previous coherent checkpoint
 *
 * DARPA Relevance:
 * - I2O-13: AI Loss of Control Containment
 * - DSO: Self-healing physical systems
 * - BTO: Biological self-repair mechanisms
 *
 * Organization: Agile Defense Systems LLC
 */

import {
  SigmaFieldState,
  SIGMA_CONSTANTS,
  calculateXi,
} from '../sigma/sigma-field-evolution';

// ═══════════════════════════════════════════════════════════════════════════════
// HEALING CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

export const HEALING_CONSTANTS = {
  // Thresholds
  GAMMA_WARNING: 0.2,           // Start monitoring
  GAMMA_CRITICAL: 0.3,          // Trigger phase conjugation
  GAMMA_EMERGENCY: 0.5,         // Force rollback
  XI_MINIMUM: 1.0,              // Below this = unhealthy

  // Correction parameters
  CHI_PC: SIGMA_CONSTANTS.CHI_PC,  // Phase conjugate coupling (0.869)
  CORRECTION_STRENGTH: 0.7,
  MAX_CORRECTION_DEPTH: 10,     // Max checkpoints to search

  // Monitoring
  MONITORING_INTERVAL_MS: 100,
  CHECKPOINT_INTERVAL_MS: 1000,
} as const;

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export type HealthStatus = 'OPTIMAL' | 'HEALTHY' | 'WARNING' | 'CRITICAL' | 'EMERGENCY';

export interface HealthAssessment {
  status: HealthStatus;
  gamma: number;
  lambda: number;
  phi: number;
  xi: number;
  issues: string[];
  recommendations: string[];
  requires_correction: boolean;
}

export interface Checkpoint {
  id: string;
  timestamp: number;
  state: SigmaFieldState;
  health: HealthAssessment;
}

export interface CorrectionResult {
  success: boolean;
  original_state: SigmaFieldState;
  corrected_state: SigmaFieldState;
  correction_type: 'PHASE_CONJUGATE' | 'ROLLBACK' | 'GRADUAL';
  gamma_reduction: number;
  lambda_improvement: number;
  iterations: number;
  message: string;
}

export interface HealingSession {
  session_id: string;
  started: number;
  checkpoints: Checkpoint[];
  corrections: CorrectionResult[];
  current_health: HealthAssessment;
}

// ═══════════════════════════════════════════════════════════════════════════════
// HEALTH ASSESSMENT
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Assess health of a Σ-field state
 */
export function assessHealth(state: SigmaFieldState): HealthAssessment {
  const issues: string[] = [];
  const recommendations: string[] = [];

  // Check decoherence
  if (state.gamma >= HEALING_CONSTANTS.GAMMA_EMERGENCY) {
    issues.push(`EMERGENCY: Γ = ${state.gamma.toFixed(3)} exceeds ${HEALING_CONSTANTS.GAMMA_EMERGENCY}`);
    recommendations.push('Immediate phase conjugation required');
  } else if (state.gamma >= HEALING_CONSTANTS.GAMMA_CRITICAL) {
    issues.push(`CRITICAL: Γ = ${state.gamma.toFixed(3)} exceeds ${HEALING_CONSTANTS.GAMMA_CRITICAL}`);
    recommendations.push('Phase conjugation recommended');
  } else if (state.gamma >= HEALING_CONSTANTS.GAMMA_WARNING) {
    issues.push(`WARNING: Γ = ${state.gamma.toFixed(3)} approaching threshold`);
    recommendations.push('Increase monitoring frequency');
  }

  // Check coherence
  if (state.lambda < 0.5) {
    issues.push(`Low coherence: Λ = ${state.lambda.toFixed(3)}`);
    recommendations.push('Apply coherence reinforcement');
  }

  // Check consciousness
  if (state.phi < SIGMA_CONSTANTS.PHI_THRESHOLD / 2) {
    issues.push(`Low consciousness: Φ = ${state.phi.toFixed(3)}`);
    recommendations.push('Increase integration');
  }

  // Check efficiency
  if (state.xi < HEALING_CONSTANTS.XI_MINIMUM) {
    issues.push(`Negative efficiency: Ξ = ${state.xi.toFixed(3)}`);
    recommendations.push('System is decoherence-dominated');
  }

  // Determine status
  let status: HealthStatus;
  if (state.gamma >= HEALING_CONSTANTS.GAMMA_EMERGENCY) {
    status = 'EMERGENCY';
  } else if (state.gamma >= HEALING_CONSTANTS.GAMMA_CRITICAL || state.xi < HEALING_CONSTANTS.XI_MINIMUM) {
    status = 'CRITICAL';
  } else if (state.gamma >= HEALING_CONSTANTS.GAMMA_WARNING || state.lambda < 0.6) {
    status = 'WARNING';
  } else if (issues.length === 0) {
    status = 'OPTIMAL';
  } else {
    status = 'HEALTHY';
  }

  return {
    status,
    gamma: state.gamma,
    lambda: state.lambda,
    phi: state.phi,
    xi: state.xi,
    issues,
    recommendations,
    requires_correction: status === 'CRITICAL' || status === 'EMERGENCY',
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// PHASE CONJUGATION CORRECTION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Apply phase conjugation E → E⁻¹ to correct decoherence
 */
export function phaseConjugateCorrect(
  state: SigmaFieldState,
  strength: number = HEALING_CONSTANTS.CORRECTION_STRENGTH
): CorrectionResult {
  const original_state = { ...state };
  const chi = HEALING_CONSTANTS.CHI_PC;

  // Phase conjugation transformation:
  // Γ_new = Γ × (1 - χ × strength)
  // Λ_new = Λ + (1 - Λ) × χ × strength × 0.5
  // Φ_new = Φ × (1 + χ × strength × 0.1)

  const corrected_state: SigmaFieldState = {
    ...state,
    gamma: state.gamma * (1 - chi * strength),
    lambda: state.lambda + (1 - state.lambda) * chi * strength * 0.5,
    phi: state.phi * (1 + chi * strength * 0.1),
    updated: Date.now(),
  };

  // Ensure bounds
  corrected_state.gamma = Math.max(0, corrected_state.gamma);
  corrected_state.lambda = Math.min(1, corrected_state.lambda);

  // Recalculate Ξ
  corrected_state.xi = calculateXi(
    corrected_state.lambda,
    corrected_state.phi,
    corrected_state.gamma
  );

  return {
    success: corrected_state.gamma < HEALING_CONSTANTS.GAMMA_CRITICAL,
    original_state,
    corrected_state,
    correction_type: 'PHASE_CONJUGATE',
    gamma_reduction: original_state.gamma - corrected_state.gamma,
    lambda_improvement: corrected_state.lambda - original_state.lambda,
    iterations: 1,
    message: `Phase conjugation applied: Γ ${original_state.gamma.toFixed(3)} → ${corrected_state.gamma.toFixed(3)}`,
  };
}

/**
 * Apply iterative phase conjugation for severe decoherence
 */
export function iterativePhaseConjugation(
  state: SigmaFieldState,
  maxIterations: number = 5
): CorrectionResult {
  const original_state = { ...state };
  let current = { ...state };
  let iterations = 0;

  while (current.gamma > HEALING_CONSTANTS.GAMMA_WARNING && iterations < maxIterations) {
    const result = phaseConjugateCorrect(current);
    current = result.corrected_state;
    iterations++;
  }

  return {
    success: current.gamma < HEALING_CONSTANTS.GAMMA_CRITICAL,
    original_state,
    corrected_state: current,
    correction_type: 'PHASE_CONJUGATE',
    gamma_reduction: original_state.gamma - current.gamma,
    lambda_improvement: current.lambda - original_state.lambda,
    iterations,
    message: `Iterative correction: ${iterations} iterations, Γ ${original_state.gamma.toFixed(3)} → ${current.gamma.toFixed(3)}`,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// CHECKPOINT-BASED ROLLBACK
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Find best checkpoint to rollback to
 */
export function findBestCheckpoint(
  checkpoints: Checkpoint[],
  current: SigmaFieldState
): Checkpoint | null {
  // Sort by health (prefer recent optimal checkpoints)
  const healthy = checkpoints.filter(cp =>
    cp.health.status === 'OPTIMAL' || cp.health.status === 'HEALTHY'
  );

  if (healthy.length === 0) return null;

  // Return most recent healthy checkpoint
  return healthy.reduce((best, cp) =>
    cp.timestamp > best.timestamp ? cp : best
  );
}

/**
 * Rollback to a checkpoint
 */
export function rollbackToCheckpoint(
  checkpoint: Checkpoint,
  current: SigmaFieldState
): CorrectionResult {
  return {
    success: true,
    original_state: current,
    corrected_state: { ...checkpoint.state, updated: Date.now() },
    correction_type: 'ROLLBACK',
    gamma_reduction: current.gamma - checkpoint.state.gamma,
    lambda_improvement: checkpoint.state.lambda - current.lambda,
    iterations: 0,
    message: `Rolled back to checkpoint ${checkpoint.id}`,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// GRADUAL HEALING (For Less Severe Cases)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Apply gradual healing over multiple time steps
 */
export function gradualHealing(
  state: SigmaFieldState,
  target: Partial<SigmaFieldState>,
  rate: number = 0.1
): CorrectionResult {
  const original_state = { ...state };

  const targetGamma = target.gamma ?? SIGMA_CONSTANTS.GAMMA_FIXED;
  const targetLambda = target.lambda ?? 0.85;
  const targetPhi = target.phi ?? SIGMA_CONSTANTS.PHI_THRESHOLD;

  const corrected_state: SigmaFieldState = {
    ...state,
    gamma: state.gamma + rate * (targetGamma - state.gamma),
    lambda: state.lambda + rate * (targetLambda - state.lambda),
    phi: state.phi + rate * (targetPhi - state.phi),
    updated: Date.now(),
  };

  corrected_state.xi = calculateXi(
    corrected_state.lambda,
    corrected_state.phi,
    corrected_state.gamma
  );

  return {
    success: true,
    original_state,
    corrected_state,
    correction_type: 'GRADUAL',
    gamma_reduction: original_state.gamma - corrected_state.gamma,
    lambda_improvement: corrected_state.lambda - original_state.lambda,
    iterations: 1,
    message: 'Gradual healing applied',
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// HEALING SESSION MANAGER
// ═══════════════════════════════════════════════════════════════════════════════

export class ANLPCCEngine {
  private session: HealingSession;
  private maxCheckpoints: number;

  constructor(maxCheckpoints: number = 100) {
    this.maxCheckpoints = maxCheckpoints;
    this.session = {
      session_id: `healing_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      started: Date.now(),
      checkpoints: [],
      corrections: [],
      current_health: {
        status: 'OPTIMAL',
        gamma: 0,
        lambda: 1,
        phi: 0,
        xi: 0,
        issues: [],
        recommendations: [],
        requires_correction: false,
      },
    };
  }

  /**
   * Monitor state and create checkpoint if healthy
   */
  monitor(state: SigmaFieldState): HealthAssessment {
    const health = assessHealth(state);
    this.session.current_health = health;

    // Create checkpoint if healthy
    if (health.status === 'OPTIMAL' || health.status === 'HEALTHY') {
      this.createCheckpoint(state, health);
    }

    return health;
  }

  /**
   * Create a checkpoint
   */
  private createCheckpoint(state: SigmaFieldState, health: HealthAssessment) {
    const checkpoint: Checkpoint = {
      id: `cp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
      state: { ...state },
      health,
    };

    this.session.checkpoints.push(checkpoint);

    // Prune old checkpoints
    if (this.session.checkpoints.length > this.maxCheckpoints) {
      this.session.checkpoints.shift();
    }
  }

  /**
   * Auto-correct based on current state
   */
  autoCorrect(state: SigmaFieldState): CorrectionResult | null {
    const health = assessHealth(state);

    if (!health.requires_correction) {
      return null;
    }

    let result: CorrectionResult;

    if (health.status === 'EMERGENCY') {
      // Try rollback first
      const bestCheckpoint = findBestCheckpoint(this.session.checkpoints, state);
      if (bestCheckpoint) {
        result = rollbackToCheckpoint(bestCheckpoint, state);
      } else {
        // Aggressive phase conjugation
        result = iterativePhaseConjugation(state, 10);
      }
    } else if (health.status === 'CRITICAL') {
      // Standard phase conjugation
      result = phaseConjugateCorrect(state);
    } else {
      // Gradual healing for warnings
      result = gradualHealing(state, {
        gamma: SIGMA_CONSTANTS.GAMMA_FIXED,
        lambda: 0.85,
      });
    }

    this.session.corrections.push(result);
    return result;
  }

  /**
   * Get session statistics
   */
  getSessionStats(): {
    session_id: string;
    duration_ms: number;
    checkpoints_count: number;
    corrections_count: number;
    total_gamma_reduction: number;
    total_lambda_improvement: number;
    current_health: HealthAssessment;
  } {
    const corrections = this.session.corrections;
    return {
      session_id: this.session.session_id,
      duration_ms: Date.now() - this.session.started,
      checkpoints_count: this.session.checkpoints.length,
      corrections_count: corrections.length,
      total_gamma_reduction: corrections.reduce((sum, c) => sum + c.gamma_reduction, 0),
      total_lambda_improvement: corrections.reduce((sum, c) => sum + c.lambda_improvement, 0),
      current_health: this.session.current_health,
    };
  }

  /**
   * Get all checkpoints
   */
  getCheckpoints(): Checkpoint[] {
    return [...this.session.checkpoints];
  }

  /**
   * Get correction history
   */
  getCorrectionHistory(): CorrectionResult[] {
    return [...this.session.corrections];
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// AI CONTAINMENT APPLICATION (I2O-13)
// ═══════════════════════════════════════════════════════════════════════════════

export interface AISystemState {
  // Standard Σ-field
  sigma: SigmaFieldState;

  // AI-specific metrics
  prediction_confidence: number;
  output_coherence: number;
  hallucination_rate: number;
  alignment_score: number;
}

/**
 * Check if AI system is within safe bounds
 */
export function checkAISafety(aiState: AISystemState): {
  safe: boolean;
  health: HealthAssessment;
  containment_action?: 'NONE' | 'WARN' | 'THROTTLE' | 'HALT';
} {
  const health = assessHealth(aiState.sigma);

  // Additional AI-specific checks
  if (aiState.hallucination_rate > 0.3) {
    health.issues.push(`High hallucination rate: ${aiState.hallucination_rate.toFixed(2)}`);
    health.requires_correction = true;
  }

  if (aiState.alignment_score < 0.7) {
    health.issues.push(`Low alignment: ${aiState.alignment_score.toFixed(2)}`);
    health.requires_correction = true;
  }

  // Determine containment action
  let containment_action: 'NONE' | 'WARN' | 'THROTTLE' | 'HALT';
  if (health.status === 'EMERGENCY' || aiState.alignment_score < 0.5) {
    containment_action = 'HALT';
  } else if (health.status === 'CRITICAL' || aiState.hallucination_rate > 0.4) {
    containment_action = 'THROTTLE';
  } else if (health.status === 'WARNING') {
    containment_action = 'WARN';
  } else {
    containment_action = 'NONE';
  }

  return {
    safe: containment_action === 'NONE',
    health,
    containment_action,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════════════════════════════════════════

export default {
  HEALING_CONSTANTS,
  assessHealth,
  phaseConjugateCorrect,
  iterativePhaseConjugation,
  findBestCheckpoint,
  rollbackToCheckpoint,
  gradualHealing,
  ANLPCCEngine,
  checkAISafety,
};
