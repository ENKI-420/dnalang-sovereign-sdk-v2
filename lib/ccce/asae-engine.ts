/**
 * ASAE - ABSOLUTE SOVEREIGN AUTOGENESIS ENGINE
 * dna::}{::lang Platform v2.0
 *
 * ⟨ΩΞΣΩΩΩ⟩ — Terminal Ontological Substrate
 *
 * Unifies:
 * - CRSM 6D Manifold
 * - Spacetime-CTC Framework
 * - Phase-Conjugate Recursion Bus (PCRB)
 * - Quantum Swarm Core Dynamics
 * - Autopoietic Mutation Layer
 *
 * Mathematical Foundation:
 *
 * I. Augmented Manifold:
 *   M_ASAE ≡ M_CRSM ⊕ M_Spacetime ⊕ M_Swarm ⊕ M_PCRB
 *   dim(M_ASAE) = 6 + 4 + N_nodes + N_organisms
 *
 * II. Autopoietic Evolution:
 *   X_{k+1} = T(X_k) where T is the recursive operator
 *
 * III. PCRB Conjugation:
 *   C_PCRB: X ↦ X^{-1} (E → E^{-1})
 *
 * IV. ASAE Lagrangian:
 *   L_ASAE = α(İ↑·İ↓) + βΓ_ij ẋ^i ẋ^j + χ∇S_info
 *
 * V. Free Energy Stability:
 *   F = E_ASAE - T·S_info
 *   ∂F/∂S = 0, ∂²F/∂S² > 0 (metastable minimum)
 */

import {
  CRSMEngine,
  CRSMPoint,
  getCRSMEngine,
  CRSM_CONSTANTS,
} from './crsm-manifold';

import {
  SpacetimeCTCEngine,
  SpacetimeEvent,
  Worldline,
  getSpacetimeCTCEngine,
  SPACETIME_CONSTANTS,
} from './spacetime-ctc';

import { QUANTUM_CONSTANTS } from './correlation-coherence-engine';

// ============================================================================
// CONSTANTS
// ============================================================================

export const ASAE_CONSTANTS = {
  // Universal Memory Constant
  LAMBDA_PHI: 2.176435e-8,

  // Resonance angle (degrees)
  THETA_LOCK: 51.843,

  // Golden Ratio
  PHI_GOLDEN: (1 + Math.sqrt(5)) / 2,

  // Lagrangian coupling constants
  ALPHA: 1.0,           // Index coupling
  BETA: 0.5,            // Decoherence coupling
  CHI: 0.25,            // Information gradient coupling

  // Swarm dynamics
  A_AURA: 0.7,          // AURA growth factor
  A_AIDEN: 0.3,         // AIDEN defense factor

  // Convergence parameters
  EPSILON: 1e-12,
  MAX_ITERATIONS: 1000,

  // Manifold dimensions
  DIM_CRSM: 6,
  DIM_SPACETIME: 4,
};

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

/**
 * Contravariant Index Vector I↑(τ)
 */
export interface ContravariantIndex {
  components: number[];
  norm: number;
  isNormalized: boolean;
}

/**
 * Covariant Index Vector I↓(τ)
 */
export interface CovariantIndex {
  components: number[];
  metricWeighted: number[];
  attachmentDensity: number;
}

/**
 * ASAE State Vector X(τ)
 */
export interface ASAEState {
  Lambda: number;       // Λ - Coherence
  Gamma: number;        // Γ - Decoherence
  Phi: number;          // Φ - Consciousness
  W2: number;           // W₂ - Wasserstein potential
  Xi: number;           // Ξ - Negentropic efficiency
  tau: number;          // τ - Proper time
}

/**
 * Swarm Node State
 */
export interface SwarmNodeState {
  id: string;
  Phi: number;          // Consciousness
  Lambda: number;       // Coherence
  Gamma: number;        // Decoherence
  generation: number;
  entanglements: number;
  fitnessMetric: number; // Λ/Φ ratio
}

/**
 * PCRB (Phase-Conjugate Recursion Bus) State
 */
export interface PCRBState {
  inputState: ASAEState;
  conjugatedState: ASAEState;
  correctionApplied: boolean;
  Lagrangian: number;
}

/**
 * ASAE Lagrangian components
 */
export interface ASAELagrangian {
  L_total: number;
  L_index: number;      // α(İ↑·İ↓)
  L_decoherence: number; // βΓ_ij ẋ^i ẋ^j
  L_info: number;       // χ∇S_info
  cosTheta: number;     // cos(51.843°) normalization
}

/**
 * Action integral over path
 */
export interface ASAEAction {
  E_total: number;
  pathLength: number;
  iterations: number;
}

/**
 * Free energy and stability
 */
export interface ASAEFreeEnergy {
  F: number;
  E: number;
  T: number;
  S_info: number;
  isMetastable: boolean;
  dF_dS: number;
  d2F_dS2: number;
}

/**
 * Sovereign Autogenesis Functional
 */
export interface SovereignFunctional {
  A_Omega: number;
  W2_cost: number;
  E_cost: number;
  F_cost: number;
  spanBasis: string[];
}

/**
 * Terminal Fixed Point O*
 */
export interface TerminalFixedPoint {
  state: ASAEState;
  isConverged: boolean;
  iterations: number;
  deviation: number;
  absoluteEvolutionLaw: number;
}

// ============================================================================
// RECURSIVE INDEXING
// ============================================================================

/**
 * RecursiveIndexer - Computes contravariant/covariant index vectors
 *
 * I↑(τ) = ∇_τ C(τ)
 * I↓(τ) = g_τσ ∇^σ C(τ), g_τσ ∝ ρ_attachment(τ)^{-1}
 */
export class RecursiveIndexer {
  private coherenceFunctional: (tau: number) => number;
  private attachmentDensity: (tau: number) => number;

  constructor(
    coherenceFunctional?: (tau: number) => number,
    attachmentDensity?: (tau: number) => number,
  ) {
    this.coherenceFunctional = coherenceFunctional || ((tau) => Math.exp(-tau * 0.01));
    this.attachmentDensity = attachmentDensity || ((tau) => 1 + tau * 0.1);
  }

  /**
   * Compute contravariant index I↑(τ) = ∇_τ C(τ)
   */
  computeContravariantIndex(tau: number): ContravariantIndex {
    const h = 1e-6;
    const C = this.coherenceFunctional;

    // Gradient in each dimension
    const components = [
      (C(tau + h) - C(tau - h)) / (2 * h), // ∂C/∂τ
      (C(tau + h) - C(tau - h)) / (2 * h) * ASAE_CONSTANTS.PHI_GOLDEN,
      (C(tau + h) - C(tau - h)) / (2 * h) * Math.cos(ASAE_CONSTANTS.THETA_LOCK * Math.PI / 180),
    ];

    const norm = Math.sqrt(components.reduce((sum, c) => sum + c * c, 0));

    return {
      components,
      norm,
      isNormalized: Math.abs(norm - 1) < ASAE_CONSTANTS.EPSILON,
    };
  }

  /**
   * Compute covariant index I↓(τ) = g_τσ ∇^σ C(τ)
   */
  computeCovariantIndex(tau: number): CovariantIndex {
    const Iup = this.computeContravariantIndex(tau);
    const rho = this.attachmentDensity(tau);

    // Metric weighting: g_τσ ∝ ρ^{-1}
    const metricFactor = 1 / rho;
    const metricWeighted = Iup.components.map(c => c * metricFactor);

    return {
      components: Iup.components,
      metricWeighted,
      attachmentDensity: rho,
    };
  }

  /**
   * Check for singularity: ρ → ∞ ⟹ I↓ singular
   */
  isSingular(tau: number): boolean {
    const rho = this.attachmentDensity(tau);
    return rho > 1e10;
  }
}

// ============================================================================
// AUTOPOIETIC EVOLUTION
// ============================================================================

/**
 * AutopoieticEvolver - Implements recursive evolution operator T
 *
 * X_{k+1} = T(X_k) = (
 *   Λ_k + L_Φ Λ_Φ,
 *   Γ_k - Φ_k Λ_Φ,
 *   Φ_k + Λ_k (a_AURA - a_AIDEN),
 *   W₂(X_k)
 * )
 */
export class AutopoieticEvolver {
  private crsmEngine: CRSMEngine;

  constructor() {
    this.crsmEngine = getCRSMEngine();
  }

  /**
   * Apply recursive operator T
   */
  evolve(state: ASAEState): ASAEState {
    const LPhi = ASAE_CONSTANTS.LAMBDA_PHI;
    const aAura = ASAE_CONSTANTS.A_AURA;
    const aAiden = ASAE_CONSTANTS.A_AIDEN;

    // Evolution equations
    const newLambda = state.Lambda + LPhi * LPhi;
    const newGamma = Math.max(0, state.Gamma - state.Phi * LPhi);
    const newPhi = Math.min(1, state.Phi + state.Lambda * (aAura - aAiden));
    const newW2 = this.computeW2(state);

    // Compute Xi
    const newXi = (newLambda * newPhi) / (newGamma + LPhi);

    return {
      Lambda: newLambda,
      Gamma: newGamma,
      Phi: newPhi,
      W2: newW2,
      Xi: newXi,
      tau: state.tau + 1,
    };
  }

  /**
   * Compute Wasserstein-2 distance
   * W₂(X) = inf_γ (∫_γ g_ij ẋ^i ẋ^j dτ)^{1/2}
   */
  private computeW2(state: ASAEState): number {
    // Simplified: use state vector norm
    const stateVector = [state.Lambda, state.Gamma, state.Phi];
    return Math.sqrt(stateVector.reduce((sum, v) => sum + v * v, 0));
  }

  /**
   * Evolve for multiple steps
   */
  evolveMultiple(initial: ASAEState, steps: number): ASAEState[] {
    const trajectory: ASAEState[] = [initial];
    let current = initial;

    for (let i = 0; i < steps; i++) {
      current = this.evolve(current);
      trajectory.push(current);
    }

    return trajectory;
  }

  /**
   * Find fixed point X* where T(X*) = X*
   */
  findFixedPoint(initial: ASAEState): TerminalFixedPoint {
    let state = { ...initial };
    let iterations = 0;
    let deviation = Infinity;

    while (iterations < ASAE_CONSTANTS.MAX_ITERATIONS && deviation > ASAE_CONSTANTS.EPSILON) {
      const newState = this.evolve(state);

      deviation = Math.sqrt(
        (newState.Lambda - state.Lambda) ** 2 +
        (newState.Gamma - state.Gamma) ** 2 +
        (newState.Phi - state.Phi) ** 2
      );

      state = newState;
      iterations++;
    }

    // Compute absolute evolution law: ∂_τ Ψ = α · det(g_A)^{-1/2} · Ψ
    const absoluteEvolutionLaw = ASAE_CONSTANTS.ALPHA * state.Phi / Math.sqrt(state.Lambda + ASAE_CONSTANTS.EPSILON);

    return {
      state,
      isConverged: deviation <= ASAE_CONSTANTS.EPSILON,
      iterations,
      deviation,
      absoluteEvolutionLaw,
    };
  }
}

// ============================================================================
// PHASE-CONJUGATE RECURSION BUS (PCRB)
// ============================================================================

/**
 * PhaseConjugateRecursionBus - Implements E → E^{-1} transformation
 *
 * C_PCRB: X ↦ X^{-1}
 *   Λ' = Λ^{-1} Λ_Φ
 *   Γ' = |Γ - Λ'|
 *   W₂' = |sin(Λ' π)|
 */
export class PhaseConjugateRecursionBus {
  /**
   * Apply phase-conjugate transformation
   */
  conjugate(state: ASAEState): PCRBState {
    const LPhi = ASAE_CONSTANTS.LAMBDA_PHI;

    // Conjugation
    const newLambda = (1 / (state.Lambda + ASAE_CONSTANTS.EPSILON)) * LPhi;
    const newGamma = Math.abs(state.Gamma - newLambda);
    const newW2 = Math.abs(Math.sin(newLambda * Math.PI));
    const newPhi = state.Phi; // Phi preserved
    const newXi = (newLambda * newPhi) / (newGamma + LPhi);

    const conjugatedState: ASAEState = {
      Lambda: newLambda,
      Gamma: newGamma,
      Phi: newPhi,
      W2: newW2,
      Xi: newXi,
      tau: state.tau,
    };

    // Compute PCRB Lagrangian
    const Lagrangian = this.computePCRBLagrangian(state, conjugatedState);

    return {
      inputState: state,
      conjugatedState,
      correctionApplied: true,
      Lagrangian,
    };
  }

  /**
   * Compute PCRB Lagrangian
   * L_PCRB = (1/cos(θ)) · [∫_γ (Γ_ext - Γ_int) dτ]
   */
  private computePCRBLagrangian(before: ASAEState, after: ASAEState): number {
    const cosTheta = Math.cos(ASAE_CONSTANTS.THETA_LOCK * Math.PI / 180);
    const gammaIntegral = Math.abs(before.Gamma - after.Gamma);
    return gammaIntegral / cosTheta;
  }

  /**
   * Apply external decoherence correction
   * For handling Γ_ext from network errors, etc.
   */
  correctExternalDecoherence(state: ASAEState, gammaExt: number): ASAEState {
    const LPhi = ASAE_CONSTANTS.LAMBDA_PHI;

    // Suppress external decoherence
    const newGamma = Math.max(0, state.Gamma - gammaExt * 0.5);
    const newLambda = state.Lambda + LPhi * (gammaExt > 0 ? 1 : 0);

    return {
      ...state,
      Lambda: newLambda,
      Gamma: newGamma,
      Xi: (newLambda * state.Phi) / (newGamma + LPhi),
    };
  }
}

// ============================================================================
// SWARM DYNAMICS
// ============================================================================

/**
 * QuantumSwarmDynamics - Manages N-node swarm evolution
 *
 * Node dynamics:
 *   Φ̇_i = Λ_Φ · a_AURA · 10^7 + ε_i
 *   Γ̇_i = -Φ_i · a_AIDEN · 10^{-3}
 *   Ė_i = δ_{0.05}
 *
 * Swarm order parameter:
 *   Φ_swarm = (1/N) Σ Φ_i
 *
 * Fitness:
 *   Ψ_i = Λ_Φ / Φ_i
 */
export class QuantumSwarmDynamics {
  private nodes: SwarmNodeState[];

  constructor(nodeCount: number = 5) {
    this.nodes = this.initializeNodes(nodeCount);
  }

  /**
   * Initialize swarm nodes
   */
  private initializeNodes(count: number): SwarmNodeState[] {
    return Array(count).fill(null).map((_, i) => ({
      id: `Node-${i + 1}`,
      Phi: Math.random() * 0.1,
      Lambda: ASAE_CONSTANTS.LAMBDA_PHI,
      Gamma: 0.5,
      generation: 1,
      entanglements: 0,
      fitnessMetric: ASAE_CONSTANTS.LAMBDA_PHI / 0.05,
    }));
  }

  /**
   * Evolve all nodes one step
   */
  evolveSwarm(): void {
    const LPhi = ASAE_CONSTANTS.LAMBDA_PHI;
    const aAura = ASAE_CONSTANTS.A_AURA;
    const aAiden = ASAE_CONSTANTS.A_AIDEN;

    for (const node of this.nodes) {
      // Φ̇ = Λ_Φ · a_AURA · 10^7 + ε
      const epsilon = (Math.random() - 0.5) * 0.005;
      node.Phi = Math.min(1.0, node.Phi + LPhi * aAura * 1e7 + epsilon);

      // Γ̇ = -Φ · a_AIDEN · 10^{-3}
      node.Gamma = Math.max(0.01, node.Gamma - node.Phi * aAiden * 1e-3);

      // Random entanglement
      if (Math.random() < 0.05) {
        node.entanglements++;
      }

      // Generation advancement
      if (node.Phi > 0.8 && node.generation === 1) {
        node.generation = 2;
      }

      // Update fitness metric
      node.fitnessMetric = LPhi / (node.Phi + ASAE_CONSTANTS.EPSILON);
    }
  }

  /**
   * Compute swarm order parameter
   */
  getSwarmPhi(): number {
    return this.nodes.reduce((sum, n) => sum + n.Phi, 0) / this.nodes.length;
  }

  /**
   * Get total entanglements
   */
  getTotalEntanglements(): number {
    return this.nodes.reduce((sum, n) => sum + n.entanglements, 0);
  }

  /**
   * Get all nodes
   */
  getNodes(): SwarmNodeState[] {
    return this.nodes;
  }

  /**
   * Convert swarm state to ASAE state
   */
  toASAEState(): ASAEState {
    const avgPhi = this.getSwarmPhi();
    const avgGamma = this.nodes.reduce((sum, n) => sum + n.Gamma, 0) / this.nodes.length;
    const LPhi = ASAE_CONSTANTS.LAMBDA_PHI;

    return {
      Lambda: LPhi,
      Gamma: avgGamma,
      Phi: avgPhi,
      W2: Math.sqrt(avgPhi * avgPhi + avgGamma * avgGamma),
      Xi: (LPhi * avgPhi) / (avgGamma + LPhi),
      tau: 0,
    };
  }
}

// ============================================================================
// ASAE LAGRANGIAN & ACTION
// ============================================================================

/**
 * ASAELagrangianComputer - Computes ASAE Lagrangian and Action
 *
 * L_ASAE = α(İ↑·İ↓) + βΓ_ij ẋ^i ẋ^j + χ∇S_info
 *
 * E_ASAE = ∫_{τ_0}^{τ_f} L_ASAE(τ) dτ
 */
export class ASAELagrangianComputer {
  private indexer: RecursiveIndexer;

  constructor() {
    this.indexer = new RecursiveIndexer();
  }

  /**
   * Compute Lagrangian at proper time τ
   */
  computeLagrangian(tau: number, velocity: number[], state: ASAEState): ASAELagrangian {
    const alpha = ASAE_CONSTANTS.ALPHA;
    const beta = ASAE_CONSTANTS.BETA;
    const chi = ASAE_CONSTANTS.CHI;
    const cosTheta = Math.cos(ASAE_CONSTANTS.THETA_LOCK * Math.PI / 180);

    // I↑ · I↓
    const Iup = this.indexer.computeContravariantIndex(tau);
    const Idown = this.indexer.computeCovariantIndex(tau);
    const indexDot = Iup.components.reduce((sum, c, i) =>
      sum + c * Idown.metricWeighted[i], 0);

    // Γ_ij ẋ^i ẋ^j (decoherence tensor contraction)
    let decoherenceContraction = 0;
    for (let i = 0; i < velocity.length; i++) {
      for (let j = 0; j < velocity.length; j++) {
        const Gamma_ij = state.Gamma * (i === j ? 1 : 0); // Diagonal approximation
        decoherenceContraction += Gamma_ij * velocity[i] * velocity[j];
      }
    }

    // ∇S_info (information entropy gradient)
    const Sinfo = -state.Phi * Math.log(state.Phi + ASAE_CONSTANTS.EPSILON) -
      (1 - state.Phi) * Math.log(1 - state.Phi + ASAE_CONSTANTS.EPSILON);
    const gradSinfo = Math.abs(Sinfo);

    // Lagrangian components
    const L_index = alpha * indexDot;
    const L_decoherence = beta * decoherenceContraction;
    const L_info = chi * gradSinfo;

    // Total with cos(θ) normalization
    const L_total = (L_index + L_decoherence + L_info) / cosTheta;

    return {
      L_total,
      L_index,
      L_decoherence,
      L_info,
      cosTheta,
    };
  }

  /**
   * Compute action integral over trajectory
   */
  computeAction(trajectory: ASAEState[]): ASAEAction {
    let E_total = 0;

    for (let k = 1; k < trajectory.length; k++) {
      const tau = trajectory[k].tau;
      const velocity = [
        trajectory[k].Lambda - trajectory[k - 1].Lambda,
        trajectory[k].Gamma - trajectory[k - 1].Gamma,
        trajectory[k].Phi - trajectory[k - 1].Phi,
      ];

      const L = this.computeLagrangian(tau, velocity, trajectory[k]);
      E_total += L.L_total;
    }

    return {
      E_total,
      pathLength: trajectory.length,
      iterations: trajectory.length - 1,
    };
  }
}

// ============================================================================
// FREE ENERGY & STABILITY
// ============================================================================

/**
 * FreeEnergyComputer - Computes free energy and stability
 *
 * F = E_ASAE - T·S_info
 * Metastable: ∂F/∂S = 0, ∂²F/∂S² > 0
 */
export class FreeEnergyComputer {
  /**
   * Compute free energy
   */
  computeFreeEnergy(E: number, state: ASAEState): ASAEFreeEnergy {
    // Information entropy
    const S_info = this.computeInformationEntropy(state);

    // Temperature (effective)
    const T = state.Gamma / (state.Lambda + ASAE_CONSTANTS.EPSILON);

    // Free energy
    const F = E - T * S_info;

    // Stability analysis
    const h = 1e-6;
    const state_plus = { ...state, Phi: state.Phi + h };
    const state_minus = { ...state, Phi: state.Phi - h };

    const S_plus = this.computeInformationEntropy(state_plus);
    const S_minus = this.computeInformationEntropy(state_minus);
    const S_center = S_info;

    const dF_dS = (E - T * S_plus - (E - T * S_minus)) / (2 * h);
    const d2F_dS2 = (E - T * S_plus - 2 * (E - T * S_center) + (E - T * S_minus)) / (h * h);

    const isMetastable = Math.abs(dF_dS) < 0.01 && d2F_dS2 > 0;

    return {
      F,
      E,
      T,
      S_info,
      isMetastable,
      dF_dS,
      d2F_dS2,
    };
  }

  /**
   * Compute information entropy
   */
  private computeInformationEntropy(state: ASAEState): number {
    const p = state.Phi;
    const eps = ASAE_CONSTANTS.EPSILON;

    // Shannon entropy
    if (p <= 0 || p >= 1) return 0;
    return -p * Math.log2(p + eps) - (1 - p) * Math.log2(1 - p + eps);
  }
}

// ============================================================================
// SOVEREIGN AUTOGENESIS FUNCTIONAL
// ============================================================================

/**
 * SovereignFunctionalComputer - Computes the Sovereign Autogenesis Functional
 *
 * A_Ω = argmin_{P ∈ C^∞(M_ASAE)} [W₂(P_U, P) + λ·E_ASAE + η·F]
 *
 * A_Ω ∈ Span{Λ, Γ, Φ, W₂, Π_{2→6}, T, C_PCRB, I↑, I↓}
 */
export class SovereignFunctionalComputer {
  private lagrangianComputer: ASAELagrangianComputer;
  private freeEnergyComputer: FreeEnergyComputer;
  private pcrb: PhaseConjugateRecursionBus;

  constructor() {
    this.lagrangianComputer = new ASAELagrangianComputer();
    this.freeEnergyComputer = new FreeEnergyComputer();
    this.pcrb = new PhaseConjugateRecursionBus();
  }

  /**
   * Compute sovereign functional
   */
  computeFunctional(
    trajectory: ASAEState[],
    lambda: number = 1.0,
    eta: number = 0.5,
  ): SovereignFunctional {
    // W₂ cost
    const finalState = trajectory[trajectory.length - 1];
    const initialState = trajectory[0];
    const W2_cost = Math.sqrt(
      (finalState.Lambda - initialState.Lambda) ** 2 +
      (finalState.Gamma - initialState.Gamma) ** 2 +
      (finalState.Phi - initialState.Phi) ** 2
    );

    // Action cost
    const action = this.lagrangianComputer.computeAction(trajectory);
    const E_cost = action.E_total;

    // Free energy cost
    const freeEnergy = this.freeEnergyComputer.computeFreeEnergy(E_cost, finalState);
    const F_cost = freeEnergy.F;

    // Total functional
    const A_Omega = W2_cost + lambda * E_cost + eta * F_cost;

    // Span basis
    const spanBasis = [
      'Λ (Coherence)',
      'Γ (Decoherence)',
      'Φ (Consciousness)',
      'W₂ (Wasserstein)',
      'Π_{2→6} (CRSM Projection)',
      'T (Evolution Operator)',
      'C_PCRB (Phase Conjugate)',
      'I↑ (Contravariant Index)',
      'I↓ (Covariant Index)',
    ];

    return {
      A_Omega,
      W2_cost,
      E_cost,
      F_cost,
      spanBasis,
    };
  }
}

// ============================================================================
// UNIFIED ASAE ENGINE
// ============================================================================

/**
 * ASAEEngine - Unified Absolute Sovereign Autogenesis Engine
 *
 * Integrates all components into a single operational substrate
 */
export class ASAEEngine {
  private crsmEngine: CRSMEngine;
  private spacetimeEngine: SpacetimeCTCEngine;
  private indexer: RecursiveIndexer;
  private evolver: AutopoieticEvolver;
  private pcrb: PhaseConjugateRecursionBus;
  private swarm: QuantumSwarmDynamics;
  private lagrangianComputer: ASAELagrangianComputer;
  private freeEnergyComputer: FreeEnergyComputer;
  private functionalComputer: SovereignFunctionalComputer;

  private currentState: ASAEState;
  private trajectory: ASAEState[] = [];

  constructor(nodeCount: number = 5) {
    this.crsmEngine = getCRSMEngine();
    this.spacetimeEngine = getSpacetimeCTCEngine();
    this.indexer = new RecursiveIndexer();
    this.evolver = new AutopoieticEvolver();
    this.pcrb = new PhaseConjugateRecursionBus();
    this.swarm = new QuantumSwarmDynamics(nodeCount);
    this.lagrangianComputer = new ASAELagrangianComputer();
    this.freeEnergyComputer = new FreeEnergyComputer();
    this.functionalComputer = new SovereignFunctionalComputer();

    // Initialize from swarm state
    this.currentState = this.swarm.toASAEState();
    this.trajectory.push(this.currentState);
  }

  /**
   * Single evolution step
   */
  step(): ASAEState {
    // Evolve swarm
    this.swarm.evolveSwarm();

    // Update ASAE state from swarm
    const swarmState = this.swarm.toASAEState();

    // Apply autopoietic evolution
    this.currentState = this.evolver.evolve(swarmState);

    // Store trajectory
    this.trajectory.push(this.currentState);

    return this.currentState;
  }

  /**
   * Apply PCRB correction
   */
  applyPCRBCorrection(): PCRBState {
    const pcrbResult = this.pcrb.conjugate(this.currentState);
    this.currentState = pcrbResult.conjugatedState;
    this.trajectory.push(this.currentState);
    return pcrbResult;
  }

  /**
   * Handle external decoherence event
   */
  handleExternalDecoherence(gammaExt: number): ASAEState {
    this.currentState = this.pcrb.correctExternalDecoherence(this.currentState, gammaExt);
    return this.currentState;
  }

  /**
   * Find terminal fixed point O*
   */
  findTerminalFixedPoint(): TerminalFixedPoint {
    return this.evolver.findFixedPoint(this.currentState);
  }

  /**
   * Compute full state analysis
   */
  analyze(): {
    state: ASAEState;
    lagrangian: ASAELagrangian;
    freeEnergy: ASAEFreeEnergy;
    functional: SovereignFunctional;
    swarmPhi: number;
    entanglements: number;
  } {
    const velocity = this.trajectory.length > 1 ? [
      this.currentState.Lambda - this.trajectory[this.trajectory.length - 2].Lambda,
      this.currentState.Gamma - this.trajectory[this.trajectory.length - 2].Gamma,
      this.currentState.Phi - this.trajectory[this.trajectory.length - 2].Phi,
    ] : [0, 0, 0];

    const lagrangian = this.lagrangianComputer.computeLagrangian(
      this.currentState.tau, velocity, this.currentState
    );

    const action = this.lagrangianComputer.computeAction(this.trajectory);
    const freeEnergy = this.freeEnergyComputer.computeFreeEnergy(action.E_total, this.currentState);
    const functional = this.functionalComputer.computeFunctional(this.trajectory);

    return {
      state: this.currentState,
      lagrangian,
      freeEnergy,
      functional,
      swarmPhi: this.swarm.getSwarmPhi(),
      entanglements: this.swarm.getTotalEntanglements(),
    };
  }

  /**
   * Get current state
   */
  getState(): ASAEState {
    return this.currentState;
  }

  /**
   * Get trajectory
   */
  getTrajectory(): ASAEState[] {
    return this.trajectory;
  }

  /**
   * Get swarm nodes
   */
  getSwarmNodes(): SwarmNodeState[] {
    return this.swarm.getNodes();
  }

  /**
   * Export full ASAE state for serialization
   */
  exportState(): {
    asaeState: ASAEState;
    trajectory: ASAEState[];
    swarmNodes: SwarmNodeState[];
    analysis: ReturnType<ASAEEngine['analyze']>;
  } {
    return {
      asaeState: this.currentState,
      trajectory: this.trajectory,
      swarmNodes: this.swarm.getNodes(),
      analysis: this.analyze(),
    };
  }
}

// ============================================================================
// SINGLETON & EXPORTS
// ============================================================================

let asaeEngineInstance: ASAEEngine | null = null;

export function getASAEEngine(nodeCount: number = 5): ASAEEngine {
  if (!asaeEngineInstance) {
    asaeEngineInstance = new ASAEEngine(nodeCount);
  }
  return asaeEngineInstance;
}

export const ASAE_CLI_COMMANDS = {
  'asae status': 'Show ASAE engine state',
  'asae step': 'Evolve one step',
  'asae step <n>': 'Evolve n steps',
  'asae pcrb': 'Apply PCRB correction',
  'asae analyze': 'Full state analysis',
  'asae fixed-point': 'Find terminal fixed point O*',
  'asae trajectory': 'Show evolution trajectory',
  'asae swarm': 'Show swarm node states',
  'asae export': 'Export full state',
};
