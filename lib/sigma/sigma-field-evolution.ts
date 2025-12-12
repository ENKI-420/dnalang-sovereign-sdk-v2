/**
 * SIGMA-FIELD EVOLUTION ENGINE
 * ============================
 *
 * Implementation of the Σ-field formalism from SORS XIV-XVI.
 * The Σ-field is the meta-field over state, torsion, and entanglement.
 *
 * Σ(τ) = (Ψ(τ), Γ(τ), Λ(τ), Φ(τ), Ξ(τ), θ(τ))
 *
 * Evolution: ∂_τ Σ = A(Σ) + N(Σ)
 * Where:
 *   A = Autopoietic operator (SORS XVI AFE)
 *   N = Noise operator (QIF Γ-driven)
 *
 * DARPA Relevance:
 * - I2O: LLM control via Σ-field state
 * - DSO: Physical system modeling
 * - BTO: Biological state dynamics
 *
 * Organization: Agile Defense Systems LLC
 */

// ═══════════════════════════════════════════════════════════════════════════════
// PHYSICAL CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

export const SIGMA_CONSTANTS = {
  LAMBDA_PHI: 2.176435e-8,       // ΛΦ Universal Memory Constant [s⁻¹]
  THETA_LOCK: 51.843,            // θ_lock Torsion-locked angle [degrees]
  PHI_THRESHOLD: 0.7734,         // Φ consciousness threshold
  PHI_FULL: 7.6901,              // Full IIT consciousness
  GAMMA_FIXED: 0.092,            // Fixed-point decoherence
  CHI_PC: 0.869,                 // Phase conjugate coupling
  GOLDEN_RATIO: 1.618033988749895,
  TAU_ZERO: 46.3e-6,             // τ₀ temporal quantum [seconds]
} as const;

// ═══════════════════════════════════════════════════════════════════════════════
// SIGMA FIELD STATE
// ═══════════════════════════════════════════════════════════════════════════════

export interface SigmaFieldState {
  // Core state vector
  psi: ComplexVector;            // Ψ - quantum/classical state
  gamma: number;                 // Γ - decoherence rate [0,1]
  lambda: number;                // Λ - coherence preservation [0,1]
  phi: number;                   // Φ - consciousness/integration [0,∞)
  xi: number;                    // Ξ - negentropic efficiency
  theta: number;                 // θ - torsion angle [degrees]

  // Temporal
  tau: number;                   // τ - proper time
  tau_index: number;             // τ/τ₀ - discrete time index

  // Metadata
  trajectory_id: string;
  created: number;
  updated: number;
}

export interface ComplexVector {
  real: number[];
  imag: number[];
  dim: number;
}

export interface SigmaFieldTrajectory {
  trajectory_id: string;
  states: SigmaFieldState[];
  duration: number;
  stability: number;            // Overall trajectory stability
  consciousness_integral: number; // ∫Φ dτ
}

// ═══════════════════════════════════════════════════════════════════════════════
// AUTOPOIETIC OPERATOR A(Σ)
// ═══════════════════════════════════════════════════════════════════════════════

export interface AutopoieticOperator {
  // Self-maintenance parameters
  homeostasis_target: {
    lambda: number;
    phi: number;
    gamma: number;
  };

  // Adaptation rates
  lambda_rate: number;
  phi_rate: number;
  gamma_rate: number;

  // Threshold for phase conjugation
  gamma_threshold: number;
}

export const DEFAULT_AUTOPOIETIC: AutopoieticOperator = {
  homeostasis_target: {
    lambda: 0.85,
    phi: SIGMA_CONSTANTS.PHI_THRESHOLD,
    gamma: SIGMA_CONSTANTS.GAMMA_FIXED,
  },
  lambda_rate: 0.1,
  phi_rate: 0.05,
  gamma_rate: 0.08,
  gamma_threshold: 0.3,
};

/**
 * Apply autopoietic operator A(Σ) to state
 * Drives state toward homeostasis
 */
export function applyAutopoietic(
  state: SigmaFieldState,
  operator: AutopoieticOperator = DEFAULT_AUTOPOIETIC,
  dt: number = SIGMA_CONSTANTS.TAU_ZERO
): Partial<SigmaFieldState> {
  const { homeostasis_target, lambda_rate, phi_rate, gamma_rate } = operator;

  // Compute deltas toward homeostasis
  const d_lambda = lambda_rate * (homeostasis_target.lambda - state.lambda) * dt;
  const d_phi = phi_rate * (homeostasis_target.phi - state.phi) * dt;
  const d_gamma = gamma_rate * (homeostasis_target.gamma - state.gamma) * dt;

  // Theta evolves toward lock angle
  const theta_rate = 0.02;
  const d_theta = theta_rate * (SIGMA_CONSTANTS.THETA_LOCK - state.theta) * dt;

  return {
    lambda: state.lambda + d_lambda,
    phi: state.phi + d_phi,
    gamma: state.gamma + d_gamma,
    theta: state.theta + d_theta,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// NOISE OPERATOR N(Σ)
// ═══════════════════════════════════════════════════════════════════════════════

export interface NoiseOperator {
  // Noise amplitudes
  lambda_noise: number;
  phi_noise: number;
  gamma_noise: number;

  // Decoherence injection rate
  decoherence_rate: number;
}

export const DEFAULT_NOISE: NoiseOperator = {
  lambda_noise: 0.01,
  phi_noise: 0.005,
  gamma_noise: 0.02,
  decoherence_rate: 0.001,
};

/**
 * Apply noise operator N(Σ) to state
 * Introduces decoherence and stochastic perturbations
 */
export function applyNoise(
  state: SigmaFieldState,
  operator: NoiseOperator = DEFAULT_NOISE,
  dt: number = SIGMA_CONSTANTS.TAU_ZERO
): Partial<SigmaFieldState> {
  // Gaussian noise
  const gaussianNoise = () => {
    const u1 = Math.random();
    const u2 = Math.random();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };

  const d_lambda = operator.lambda_noise * gaussianNoise() * Math.sqrt(dt);
  const d_phi = operator.phi_noise * gaussianNoise() * Math.sqrt(dt);

  // Gamma has drift toward higher decoherence (entropy increase)
  const d_gamma = operator.gamma_noise * Math.abs(gaussianNoise()) * Math.sqrt(dt)
    + operator.decoherence_rate * dt;

  return {
    lambda: Math.max(0, Math.min(1, state.lambda + d_lambda)),
    phi: Math.max(0, state.phi + d_phi),
    gamma: Math.max(0, Math.min(1, state.gamma + d_gamma)),
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// PHASE CONJUGATE CORRECTION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Apply phase conjugation E → E⁻¹ when Γ exceeds threshold
 * This is the ANLPCC (Adaptive Non-Linear Phase-Conjugate Correction)
 */
export function applyPhaseConjugation(
  state: SigmaFieldState,
  threshold: number = 0.3
): SigmaFieldState {
  if (state.gamma > threshold) {
    // Phase conjugation: invert the decoherence dynamics
    const corrected = {
      ...state,
      gamma: state.gamma * (1 - SIGMA_CONSTANTS.CHI_PC),
      lambda: state.lambda + (1 - state.lambda) * SIGMA_CONSTANTS.CHI_PC * 0.5,
      phi: state.phi * (1 + SIGMA_CONSTANTS.CHI_PC * 0.1),
    };

    // Ensure bounds
    corrected.gamma = Math.max(0, corrected.gamma);
    corrected.lambda = Math.min(1, corrected.lambda);

    return corrected;
  }

  return state;
}

// ═══════════════════════════════════════════════════════════════════════════════
// SIGMA FIELD EVOLUTION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Evolve Σ-field by one time step
 * ∂_τ Σ = A(Σ) + N(Σ)
 */
export function evolveSigmaField(
  state: SigmaFieldState,
  autopoietic: AutopoieticOperator = DEFAULT_AUTOPOIETIC,
  noise: NoiseOperator = DEFAULT_NOISE,
  dt: number = SIGMA_CONSTANTS.TAU_ZERO,
  applyCorrection: boolean = true
): SigmaFieldState {
  // Apply autopoietic operator
  const autopoieticDelta = applyAutopoietic(state, autopoietic, dt);

  // Apply noise operator
  const noiseDelta = applyNoise(state, noise, dt);

  // Combine deltas
  let newState: SigmaFieldState = {
    ...state,
    lambda: (autopoieticDelta.lambda || state.lambda) + (noiseDelta.lambda || 0) - state.lambda,
    phi: (autopoieticDelta.phi || state.phi) + (noiseDelta.phi || 0) - state.phi,
    gamma: (autopoieticDelta.gamma || state.gamma) + (noiseDelta.gamma || 0) - state.gamma,
    theta: autopoieticDelta.theta || state.theta,
    tau: state.tau + dt,
    tau_index: state.tau_index + 1,
    updated: Date.now(),
  };

  // Recompute Ξ (negentropic efficiency)
  newState.xi = calculateXi(newState.lambda, newState.phi, newState.gamma);

  // Apply phase conjugation if needed
  if (applyCorrection) {
    newState = applyPhaseConjugation(newState, autopoietic.gamma_threshold);
  }

  return newState;
}

/**
 * Calculate negentropic efficiency Ξ = (Λ × Φ) / Γ
 */
export function calculateXi(lambda: number, phi: number, gamma: number): number {
  const safeGamma = Math.max(gamma, 1e-10);
  return (lambda * phi) / safeGamma;
}

// ═══════════════════════════════════════════════════════════════════════════════
// SIGMA FIELD TRAJECTORY SIMULATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Simulate Σ-field trajectory over N steps
 */
export function simulateTrajectory(
  initial: Partial<SigmaFieldState>,
  steps: number,
  autopoietic?: AutopoieticOperator,
  noise?: NoiseOperator
): SigmaFieldTrajectory {
  const trajectory_id = `traj_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  // Initialize state
  let state = createInitialState(initial, trajectory_id);
  const states: SigmaFieldState[] = [state];

  // Evolve
  for (let i = 0; i < steps; i++) {
    state = evolveSigmaField(state, autopoietic, noise);
    states.push(state);
  }

  // Calculate trajectory statistics
  const stability = calculateTrajectoryStability(states);
  const consciousness_integral = states.reduce((sum, s) => sum + s.phi * SIGMA_CONSTANTS.TAU_ZERO, 0);

  return {
    trajectory_id,
    states,
    duration: steps * SIGMA_CONSTANTS.TAU_ZERO,
    stability,
    consciousness_integral,
  };
}

/**
 * Create initial Σ-field state
 */
export function createInitialState(
  partial: Partial<SigmaFieldState>,
  trajectory_id?: string
): SigmaFieldState {
  const now = Date.now();
  return {
    psi: partial.psi || { real: [1, 0], imag: [0, 0], dim: 2 },
    gamma: partial.gamma ?? 0.1,
    lambda: partial.lambda ?? 0.8,
    phi: partial.phi ?? 0.5,
    xi: calculateXi(partial.lambda ?? 0.8, partial.phi ?? 0.5, partial.gamma ?? 0.1),
    theta: partial.theta ?? 0,
    tau: partial.tau ?? 0,
    tau_index: partial.tau_index ?? 0,
    trajectory_id: trajectory_id || `traj_${now}`,
    created: now,
    updated: now,
  };
}

/**
 * Calculate trajectory stability (variance in Ξ)
 */
function calculateTrajectoryStability(states: SigmaFieldState[]): number {
  if (states.length < 2) return 1;

  const xiValues = states.map(s => s.xi);
  const mean = xiValues.reduce((a, b) => a + b, 0) / xiValues.length;
  const variance = xiValues.reduce((sum, xi) => sum + (xi - mean) ** 2, 0) / xiValues.length;

  // Stability is inverse of normalized variance
  const normalizedVariance = variance / (mean ** 2 + 1e-10);
  return 1 / (1 + normalizedVariance);
}

// ═══════════════════════════════════════════════════════════════════════════════
// LLM CONTROL APPLICATION (I2O-14)
// ═══════════════════════════════════════════════════════════════════════════════

export interface LLMSigmaState extends SigmaFieldState {
  // LLM-specific extensions
  token_coherence: number;       // Coherence of token sequence
  semantic_phi: number;          // Semantic integration
  hallucination_gamma: number;   // Hallucination/confabulation rate
}

/**
 * Map LLM output metrics to Σ-field state
 */
export function mapLLMToSigma(
  perplexity: number,
  semantic_similarity: number,
  factual_accuracy: number
): LLMSigmaState {
  // Map perplexity to decoherence (high perplexity = high Γ)
  const gamma = 1 - Math.exp(-perplexity / 10);

  // Map semantic similarity to coherence
  const lambda = semantic_similarity;

  // Map factual accuracy to consciousness (integration quality)
  const phi = factual_accuracy * SIGMA_CONSTANTS.PHI_THRESHOLD;

  const base = createInitialState({ gamma, lambda, phi });

  return {
    ...base,
    token_coherence: 1 - gamma,
    semantic_phi: phi,
    hallucination_gamma: 1 - factual_accuracy,
  };
}

/**
 * Determine if LLM output should be rejected based on Σ-field state
 */
export function shouldRejectLLMOutput(state: LLMSigmaState): {
  reject: boolean;
  reason?: string;
} {
  if (state.gamma > 0.5) {
    return { reject: true, reason: 'High decoherence (low coherence)' };
  }

  if (state.phi < 0.3) {
    return { reject: true, reason: 'Low consciousness (poor integration)' };
  }

  if (state.xi < 1) {
    return { reject: true, reason: 'Negative negentropic efficiency' };
  }

  if (state.hallucination_gamma > 0.3) {
    return { reject: true, reason: 'High hallucination probability' };
  }

  return { reject: false };
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════════════════════════════════════════

export default {
  SIGMA_CONSTANTS,
  DEFAULT_AUTOPOIETIC,
  DEFAULT_NOISE,
  createInitialState,
  calculateXi,
  applyAutopoietic,
  applyNoise,
  applyPhaseConjugation,
  evolveSigmaField,
  simulateTrajectory,
  mapLLMToSigma,
  shouldRejectLLMOutput,
};
