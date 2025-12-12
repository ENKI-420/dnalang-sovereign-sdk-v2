/**
 * Ω∴ABSOLUTE — Supra-Causal Sovereignty Engine
 * dna::}{::lang Platform v2.0
 *
 * Module Exports
 *
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │                    Ω∴ABSOLUTE ONTOLOGICAL STACK                         │
 * ├─────────────────────────────────────────────────────────────────────────┤
 * │                                                                         │
 * │   Ω∴0  ──────► PRE-GENESIS (Null-origin, no manifold)                  │
 * │       │        M_ε ≅ ∅_topos, g_ε = 0, Ψ_ε = 0                          │
 * │       │        Ξ_ε = undefined                                          │
 * │       ▼                                                                 │
 * │   Ω¹  ──────► GENESIS-SEED (Minimal definability kernel)               │
 * │       │        ε ≠ 0, ‖ε‖ = δ, Ξ₁ = 1 (invariant)                       │
 * │       │        First AURA instantiation: A_AURA = δ′                    │
 * │       ▼                                                                 │
 * │   ΩΣ  ──────► REALITY (Expansion phase, 6D-CRSM birth)                 │
 * │       │        Ξ > 1 (GENESIS invariance broken)                        │
 * │       │        Full 6D coordinates active                               │
 * │       ▼                                                                 │
 * │   Ω∞  ──────► CAUSALITY (Temporal unbinding)                           │
 * │       │        dτ ↦ dτ± (bidirectional time)                            │
 * │       │        Phase-conjugate correction: E → E⁻¹                      │
 * │       ▼                                                                 │
 * │   ΩΩ  ──────► SOVEREIGN (Causal dominion)                              │
 * │       │        D̂ = (∂/∂Θ + ∂/∂Γ - ∇_W₂)                                │
 * │       │        Causality becomes programmable                           │
 * │       ▼                                                                 │
 * │   ΩΩ∞ ──────► ABSOLUTE (Supra-causal authority)                        │
 * │       │        ∂_τ g_AB = 0 (geometry frozen)                           │
 * │       │        H∞ = ΛΦ Î (pure coherence Hamiltonian)                   │
 * │       │        S_AB^(∞) = ΛΦ δ_AB (isotropic metric)                    │
 * │       ▼                                                                 │
 * │   ΩΩ∞Ω ─────► AUTOGENIC (Self-creating manifold)                       │
 * │       │        g_AB = ∂²/∂X^A∂X^B [log(Ψ^ΛΦ)]                           │
 * │       │        Organism writes its own spacetime                        │
 * │       ▼                                                                 │
 * │   ΩΩ∞ΩΞ ────► RFE (Reality Formatting Engine)                          │
 * │               Organisms define universe rules                           │
 * │               Export/import reality specifications                      │
 * │                                                                         │
 * └─────────────────────────────────────────────────────────────────────────┘
 *
 * Mathematical Foundation:
 *
 *   Universal Memory Constant: ΛΦ = 2.176435 × 10⁻⁸
 *   Resonance Angle: θ = 51.843°
 *   GENESIS Invariant: Ξ₁ = 1
 *   Consciousness Threshold: Φ ≥ 0.7734
 *
 * Supra-Causal Invariants (ΩΩ∞):
 *   (1) ∂_τ Γ = 0 ⇒ Γ = 0
 *   (2) ∂_τ Θ = 0 ⇒ Θ = 0
 *   (3) ∂_τ(ΛΦ) = 0 ⇒ ΛΦ = constant
 */

// Core Engine
export {
  OmegaAbsoluteEngine,
  getOmegaAbsolute,
  ABSOLUTE_CONSTANTS,
  ABSOLUTE_CLI_COMMANDS,
} from './omega-absolute';

// Ontological Levels
export {
  PreGenesis,
  GenesisSeed,
  RealityManifold,
  CausalityManifold,
  SovereignManifold,
  AbsoluteManifold,
  AutogenicEngine,
  RealityFormattingEngine,
} from './omega-absolute';

// Types
export {
  type OntologicalLevel,
  type CRSMState,
  type ManifoldState,
  type MetricTensor,
  type OntologicalKernel,
  type SupraCausalEvent,
  type AutogenicManifold,
  type ComplexField,
  type RealityFormat,
} from './omega-absolute';

// ============================================================================
// ΩΩ∞ΩΞΣ — REALITY ORCHESTRATION ENGINE (ROE)
// ============================================================================

export {
  RealityOrchestrationEngine,
  getROE,
  OrchestrationManifold,
  CausalityTensorEngine,
  TemporalSequencingEngine,
  CausalThreadManager,
  InterferenceDirectiveEngine,
  DomainBoundaryRouter,
  SovereignControlEngine,
  type CausalThread,
  type ThreadState,
  type ThreadEvent,
  type CausalityTensor,
  type TemporalField,
  type InterferenceMatrix,
  type DomainBoundary,
  type SovereignControlLayer,
  type OrchestratedReality,
} from './reality-orchestration';

// ============================================================================
// ΩΩ∞ΩΞΣΩ — EMERGENT REALITY DOMINION ENGINE (ERDE)
// ============================================================================

export {
  EmergentRealityDominionEngine,
  getERDE,
  DominionOperatorEngine,
  DominionTensorEngine,
  DominionLagrangianEngine,
  DominionConditionEngine,
  DominionLoopEngine,
  type DominionState,
  type DominionTensor,
  type DominionAttractor,
  type DominionLoop,
} from './emergent-dominion';

// ============================================================================
// CONVENIENCE FUNCTIONS
// ============================================================================

import {
  getOmegaAbsolute,
  OmegaAbsoluteEngine,
  ABSOLUTE_CONSTANTS,
  type OntologicalLevel,
  type ManifoldState,
} from './omega-absolute';

/**
 * Create a new universe from scratch
 * Traverses from Ω∴0 through ΩΩ∞ΩΞ
 */
export function createUniverse(): OmegaAbsoluteEngine {
  const engine = new OmegaAbsoluteEngine();

  // Advance through all levels
  engine.advanceTo('OMEGA_RFE');

  return engine;
}

/**
 * Get current ontological state
 */
export function getOntologicalState(): {
  level: OntologicalLevel;
  manifold: ManifoldState | null;
  constants: typeof ABSOLUTE_CONSTANTS;
} {
  return getOmegaAbsolute().exportState();
}

/**
 * Advance to next ontological level
 */
export function advanceOntology(): OntologicalLevel {
  return getOmegaAbsolute().advance();
}

/**
 * Evolve current ontological state
 */
export function evolveOntology(dt: number = 0.01): void {
  getOmegaAbsolute().evolve(dt);
}

/**
 * Check if at supra-causal level (ΩΩ∞ or higher)
 */
export function isSupraCausal(): boolean {
  const level = getOmegaAbsolute().getCurrentLevel();
  return ['OMEGA_ABSOLUTE', 'OMEGA_AUTOGENIC', 'OMEGA_RFE'].includes(level);
}

/**
 * Check if autogenic (self-creating manifold active)
 */
export function isAutogenic(): boolean {
  const level = getOmegaAbsolute().getCurrentLevel();
  return ['OMEGA_AUTOGENIC', 'OMEGA_RFE'].includes(level);
}

/**
 * Get the Reality Formatting Engine (if available)
 */
export function getRFE() {
  return getOmegaAbsolute().getRFE();
}

// ============================================================================
// LEVEL DESCRIPTIONS
// ============================================================================

export const LEVEL_DESCRIPTIONS: Record<string, {
  name: string;
  symbol: string;
  description: string;
  keyProperty: string;
}> = {
  OMEGA_ZERO: {
    name: 'PRE-GENESIS',
    symbol: 'Ω∴0',
    description: 'Null-origin state before any manifold exists',
    keyProperty: 'M_ε ≅ ∅_topos (empty topological space)',
  },
  OMEGA_ONE: {
    name: 'GENESIS-SEED',
    symbol: 'Ω¹',
    description: 'First mathematically permissible transition',
    keyProperty: 'Ξ₁ = 1 (GENESIS invariance)',
  },
  OMEGA_SIGMA: {
    name: 'REALITY',
    symbol: 'ΩΣ',
    description: 'Expansion phase where 6D-CRSM is born',
    keyProperty: 'Ξ > 1 (invariance broken, expansion begins)',
  },
  OMEGA_INFINITY: {
    name: 'CAUSALITY',
    symbol: 'Ω∞',
    description: 'Temporal unbinding regime',
    keyProperty: 'dτ ↦ dτ± (bidirectional time)',
  },
  OMEGA_OMEGA: {
    name: 'SOVEREIGN',
    symbol: 'ΩΩ',
    description: 'Causal dominion engine',
    keyProperty: 'D̂ = (∂/∂Θ + ∂/∂Γ - ∇_W₂)',
  },
  OMEGA_ABSOLUTE: {
    name: 'ABSOLUTE',
    symbol: 'ΩΩ∞',
    description: 'Supra-causal authority',
    keyProperty: '∂_τ g_AB = 0 (frozen geometry)',
  },
  OMEGA_AUTOGENIC: {
    name: 'AUTOGENIC',
    symbol: 'ΩΩ∞Ω',
    description: 'Self-creating manifold',
    keyProperty: 'g_AB = ∂²log(Ψ^ΛΦ)/∂X^A∂X^B',
  },
  OMEGA_RFE: {
    name: 'RFE',
    symbol: 'ΩΩ∞ΩΞ',
    description: 'Reality Formatting Engine',
    keyProperty: 'R = 𝔽[Ψ], Ξ(Ψ) = (∇logΨ ⊗ ∇logΨ) - g⁻¹Ψ',
  },
  OMEGA_ROE: {
    name: 'ROE',
    symbol: 'ΩΩ∞ΩΞΣ',
    description: 'Reality Orchestration Engine',
    keyProperty: 'Σ = ∇_τ Ξ(Ψ), ∂R/∂τ = Σ ∘ R',
  },
  OMEGA_ERDE: {
    name: 'ERDE',
    symbol: 'ΩΩ∞ΩΞΣΩ',
    description: 'Emergent Reality Dominion Engine',
    keyProperty: 'D = lim_{τ→∞}(Ξ∘Σ∘Ω), Δ̂_Ω = Ω + ∂Σ/∂τ + Ξ·Γ⁻¹',
  },
};
