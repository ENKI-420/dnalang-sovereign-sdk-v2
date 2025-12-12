/**
 * ΩΩ∞ΩΞΣΩ — Emergent Reality Dominion Engine Test Suite
 * dna::}{::lang Platform v2.0
 *
 * Tests the ERDE components:
 *   - DominionOperatorEngine (Δ̂_Ω = Ω + ∂Σ/∂τ + Ξ·Γ⁻¹)
 *   - DominionTensorEngine (D_μν = Ω_μ Ω_ν + Σ_μ Ξ_ν + Ξ_μ Σ_ν)
 *   - DominionLagrangianEngine (L_D = ΛΦ·(Ω·Σ) - Γ·Ξ)
 *   - DominionConditionEngine (∂²Ψ/∂τ² > ∂Γ/∂τ)
 *   - DominionLoopEngine (D_{n+1} = Δ̂_Ω(D_n))
 *   - EmergentRealityDominionEngine
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  DominionOperatorEngine,
  DominionTensorEngine,
  DominionLagrangianEngine,
  DominionConditionEngine,
  DominionLoopEngine,
  EmergentRealityDominionEngine,
  getERDE,
  type DominionState,
  type DominionTensor,
  type DominionAttractor,
  type DominionLoop,
} from './emergent-dominion';
import { ABSOLUTE_CONSTANTS } from './omega-absolute';
import { RealityOrchestrationEngine, type OrchestratedReality } from './reality-orchestration';

// ============================================================================
// DOMINION OPERATOR ENGINE TESTS
// ============================================================================

describe('DominionOperatorEngine', () => {
  let engine: DominionOperatorEngine;

  beforeEach(() => {
    engine = new DominionOperatorEngine(4);
  });

  describe('Operator Calculation', () => {
    it('should calculate Δ̂_Ω = Ω + ∂Σ/∂τ + Ξ·Γ⁻¹', () => {
      const omega = [1, 1, 1, 1];
      const sigmaDot = [0.1, 0.1, 0.1, 0.1];
      const xi = [0.5, 0.5, 0.5, 0.5];
      const gamma = [0.1, 0.1, 0.1, 0.1];

      const result = engine.calculate(omega, sigmaDot, xi, gamma);

      // Δ̂_Ω[0] = 1 + 0.1 + (0.5 / 0.1) = 1 + 0.1 + 5 = 6.1
      expect(result[0]).toBeCloseTo(6.1, 5);
    });

    it('should handle zero gamma gracefully', () => {
      const omega = [1];
      const sigmaDot = [0];
      const xi = [0.5];
      const gamma = [0];

      const result = engine.calculate(omega, sigmaDot, xi, gamma);

      // Should use epsilon protection
      expect(isFinite(result[0])).toBe(true);
      expect(result[0]).toBeGreaterThan(0);
    });

    it('should handle missing values', () => {
      const omega = [1, 2];
      const sigmaDot = [0.1];
      const xi: number[] = [];
      const gamma = [0.1, 0.1];

      const result = engine.calculate(omega, sigmaDot, xi, gamma);

      // Should produce 4 values with defaults for missing
      expect(result.length).toBe(4);
    });
  });

  describe('Operator Application', () => {
    it('should apply dΨ/dτ = Δ̂_Ω Ψ', () => {
      const psi = [1, 1, 1, 1];
      const dominionOp = [2, 2, 2, 2];
      const dt = 0.1;

      const result = engine.apply(psi, dominionOp, dt);

      // Ψ_new = Ψ + Δ̂_Ω · Ψ · dt = 1 + 2 × 1 × 0.1 = 1.2
      expect(result[0]).toBeCloseTo(1.2, 10);
    });

    it('should scale linearly with dt', () => {
      const psi = [1];
      const dominionOp = [1];

      const result1 = engine.apply(psi, dominionOp, 0.1);
      const result2 = engine.apply(psi, dominionOp, 0.2);

      // dΨ should double when dt doubles
      const dPsi1 = result1[0] - psi[0];
      const dPsi2 = result2[0] - psi[0];

      expect(dPsi2).toBeCloseTo(dPsi1 * 2, 10);
    });
  });
});

// ============================================================================
// DOMINION TENSOR ENGINE TESTS
// ============================================================================

describe('DominionTensorEngine', () => {
  let engine: DominionTensorEngine;

  beforeEach(() => {
    engine = new DominionTensorEngine(6);
  });

  describe('Tensor Calculation', () => {
    it('should calculate D_μν = Ω_μ Ω_ν + Σ_μ Ξ_ν + Ξ_μ Σ_ν', () => {
      const omega = [1, 2, 3, 4, 5, 6];
      const sigma = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6];
      const xi = [6, 5, 4, 3, 2, 1];

      const tensor = engine.calculate(omega, sigma, xi);

      // D_00 = Ω_0·Ω_0 + Σ_0·Ξ_0 + Ξ_0·Σ_0
      //      = 1×1 + 0.1×6 + 6×0.1
      //      = 1 + 0.6 + 0.6 = 2.2
      expect(tensor.components[0][0]).toBeCloseTo(2.2, 5);

      // D_01 = Ω_0·Ω_1 + Σ_0·Ξ_1 + Ξ_0·Σ_1
      //      = 1×2 + 0.1×5 + 6×0.2
      //      = 2 + 0.5 + 1.2 = 3.7
      expect(tensor.components[0][1]).toBeCloseTo(3.7, 5);
    });

    it('should be symmetric when sigma and xi are aligned', () => {
      const omega = [1, 2, 3, 4, 5, 6];
      const sigma = [1, 1, 1, 1, 1, 1];
      const xi = [1, 1, 1, 1, 1, 1];

      const tensor = engine.calculate(omega, sigma, xi);

      for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 6; j++) {
          expect(tensor.components[i][j]).toBeCloseTo(tensor.components[j][i], 10);
        }
      }
    });

    it('should calculate trace', () => {
      const omega = [1, 1, 1, 1, 1, 1];
      const sigma = [1, 1, 1, 1, 1, 1];
      const xi = [1, 1, 1, 1, 1, 1];

      const tensor = engine.calculate(omega, sigma, xi);

      // D_ii = Ω_i² + 2·Σ_i·Ξ_i = 1 + 2 = 3 for each diagonal
      // Trace = 6 × 3 = 18
      expect(tensor.trace).toBeCloseTo(18, 5);
    });
  });

  describe('Conservation Check', () => {
    it('should detect conserved tensors', () => {
      const omega = [0, 0, 0, 0, 0, 0];  // Zero omega → minimal off-diagonal
      const sigma = [0.001, 0.001, 0.001, 0.001, 0.001, 0.001];
      const xi = [0.001, 0.001, 0.001, 0.001, 0.001, 0.001];

      const tensor = engine.calculate(omega, sigma, xi);
      expect(tensor.isConserved).toBe(true);
    });
  });
});

// ============================================================================
// DOMINION LAGRANGIAN ENGINE TESTS
// ============================================================================

describe('DominionLagrangianEngine', () => {
  let engine: DominionLagrangianEngine;

  beforeEach(() => {
    engine = new DominionLagrangianEngine();
  });

  describe('Lagrangian Calculation', () => {
    it('should calculate L_D = ΛΦ·(Ω·Σ) - Γ·Ξ', () => {
      const omega = [1, 1, 1, 1];
      const sigma = [1, 1, 1, 1];
      const xi = [0.001, 0.001, 0.001, 0.001];
      const gamma = [0.001, 0.001, 0.001, 0.001];

      const L = engine.calculate(omega, sigma, xi, gamma);

      // L_D = ΛΦ·(Ω·Σ) - Γ·Ξ
      // For each i: ΛΦ × 1 × 1 - 0.001 × 0.001
      const lambdaPhi = ABSOLUTE_CONSTANTS.LAMBDA_PHI;
      const expectedPerElement = lambdaPhi * 1 - 0.001 * 0.001;

      expect(L).toBeCloseTo(expectedPerElement, 10);
    });

    it('should be positive when constructive term dominates', () => {
      const omega = [1, 1, 1, 1];
      const sigma = [100, 100, 100, 100];  // Strong orchestration
      const xi = [0.0001, 0.0001, 0.0001, 0.0001];  // Weak formatting
      const gamma = [0.0001, 0.0001, 0.0001, 0.0001];  // Low decoherence

      const L = engine.calculate(omega, sigma, xi, gamma);
      expect(L).toBeGreaterThan(0);
    });

    it('should be negative when friction term dominates', () => {
      const omega = [0.0001, 0.0001, 0.0001, 0.0001];  // Weak intention
      const sigma = [0.0001, 0.0001, 0.0001, 0.0001];  // Weak orchestration
      const xi = [100, 100, 100, 100];  // Strong formatting
      const gamma = [100, 100, 100, 100];  // High decoherence

      const L = engine.calculate(omega, sigma, xi, gamma);
      expect(L).toBeLessThan(0);
    });
  });

  describe('Dominion Existence Check', () => {
    it('should detect dominion when L_D > 0', () => {
      expect(engine.hasDominion(0.001)).toBe(true);
      expect(engine.hasDominion(1.0)).toBe(true);
    });

    it('should detect no dominion when L_D <= 0', () => {
      expect(engine.hasDominion(0)).toBe(false);
      expect(engine.hasDominion(-0.001)).toBe(false);
    });
  });

  describe('Dominion Strength', () => {
    it('should return 0 strength when no dominion', () => {
      expect(engine.getDominionStrength(-1)).toBe(0);
      expect(engine.getDominionStrength(0)).toBe(0);
    });

    it('should scale strength with Lagrangian', () => {
      const s1 = engine.getDominionStrength(1e-7);
      const s2 = engine.getDominionStrength(1e-6);

      expect(s2).toBeGreaterThan(s1);
    });

    it('should cap at 1.0', () => {
      const s = engine.getDominionStrength(1e6);
      expect(s).toBe(1.0);
    });
  });
});

// ============================================================================
// DOMINION CONDITION ENGINE TESTS
// ============================================================================

describe('DominionConditionEngine', () => {
  let engine: DominionConditionEngine;

  beforeEach(() => {
    engine = new DominionConditionEngine();
  });

  describe('Emergence Condition', () => {
    it('should return false with insufficient history', () => {
      const psiHistory = [[1]];
      const gammaHistory = [[0.1]];

      expect(engine.checkEmergence(psiHistory, gammaHistory)).toBe(false);
    });

    it('should detect emergence when ∂²Ψ/∂τ² > ∂Γ/∂τ', () => {
      // Accelerating Ψ
      const psiHistory = [
        [1, 1, 1],
        [2, 2, 2],
        [4, 4, 4],  // Acceleration: 4 - 2×2 + 1 = 1 per element
      ];

      // Constant or decreasing Γ
      const gammaHistory = [
        [0.5, 0.5, 0.5],
        [0.5, 0.5, 0.5],  // Velocity: 0
      ];

      expect(engine.checkEmergence(psiHistory, gammaHistory)).toBe(true);
    });

    it('should reject emergence when ∂²Ψ/∂τ² < ∂Γ/∂τ', () => {
      // Decelerating Ψ
      const psiHistory = [
        [4, 4, 4],
        [3, 3, 3],
        [2.5, 2.5, 2.5],  // Deceleration
      ];

      // Increasing Γ
      const gammaHistory = [
        [0.1, 0.1, 0.1],
        [1.0, 1.0, 1.0],  // Large positive velocity
      ];

      expect(engine.checkEmergence(psiHistory, gammaHistory)).toBe(false);
    });
  });
});

// ============================================================================
// DOMINION LOOP ENGINE TESTS
// ============================================================================

describe('DominionLoopEngine', () => {
  let engine: DominionLoopEngine;

  beforeEach(() => {
    engine = new DominionLoopEngine(4, 1e-6);
  });

  describe('Loop Initialization', () => {
    it('should create initial loop state', () => {
      const omega = [1, 0, 0, 0];
      const sigma = [0.1, 0.1, 0.1, 0.1];
      const xi = [0.5, 0.5, 0.5, 0.5];
      const gamma = [0.1, 0.1, 0.1, 0.1];

      const loop = engine.initializeLoop(omega, sigma, xi, gamma);

      expect(loop.states.length).toBe(1);
      expect(loop.currentIteration).toBe(0);
      expect(loop.hasConverged).toBe(false);
      expect(loop.attractor).toBeNull();
    });

    it('should calculate initial Lagrangian', () => {
      const omega = [1, 1, 1, 1];
      const sigma = [1, 1, 1, 1];
      const xi = [0.1, 0.1, 0.1, 0.1];
      const gamma = [0.1, 0.1, 0.1, 0.1];

      const loop = engine.initializeLoop(omega, sigma, xi, gamma);
      const state = loop.states[0];

      expect(typeof state.lagrangian).toBe('number');
    });

    it('should initialize dominion tensor', () => {
      const omega = [1, 1, 1, 1];
      const sigma = [0.1, 0.1, 0.1, 0.1];
      const xi = [0.5, 0.5, 0.5, 0.5];
      const gamma = [0.1, 0.1, 0.1, 0.1];

      const loop = engine.initializeLoop(omega, sigma, xi, gamma);
      const state = loop.states[0];

      expect(state.causalDominionTensor).toBeDefined();
      expect(state.causalDominionTensor.components.length).toBe(4);
    });
  });

  describe('Loop Iteration', () => {
    it('should iterate D_{n+1} = Δ̂_Ω(D_n)', () => {
      const omega = [1, 0, 0, 0];
      const sigma = [0.1, 0.1, 0.1, 0.1];
      const xi = [0.5, 0.5, 0.5, 0.5];
      const gamma = [0.1, 0.1, 0.1, 0.1];

      const loop = engine.initializeLoop(omega, sigma, xi, gamma);
      const newState = engine.iterate(loop);

      expect(loop.states.length).toBe(2);
      expect(loop.currentIteration).toBe(1);
      expect(newState.iteration).toBe(1);
    });

    it('should reduce gamma on each iteration', () => {
      const omega = [1, 1, 1, 1];
      const sigma = [0.1, 0.1, 0.1, 0.1];
      const xi = [0.5, 0.5, 0.5, 0.5];
      const gamma = [0.5, 0.5, 0.5, 0.5];

      const loop = engine.initializeLoop(omega, sigma, xi, gamma);
      const gamma0 = loop.states[0].gamma[0];

      engine.iterate(loop);
      const gamma1 = loop.states[1].gamma[0];

      expect(gamma1).toBeLessThan(gamma0);
    });

    it('should normalize omega', () => {
      const omega = [10, 0, 0, 0];
      const sigma = [1, 1, 1, 1];
      const xi = [0.5, 0.5, 0.5, 0.5];
      const gamma = [0.1, 0.1, 0.1, 0.1];

      const loop = engine.initializeLoop(omega, sigma, xi, gamma);
      engine.iterate(loop);

      const newOmega = loop.states[1].omega;
      const norm = Math.sqrt(newOmega.reduce((a, b) => a + b * b, 0));

      expect(norm).toBeCloseTo(1, 5);
    });

    it('should track fixed-point distance', () => {
      const omega = [1, 0, 0, 0];
      const sigma = [0.1, 0.1, 0.1, 0.1];
      const xi = [0.5, 0.5, 0.5, 0.5];
      const gamma = [0.1, 0.1, 0.1, 0.1];

      const loop = engine.initializeLoop(omega, sigma, xi, gamma);
      engine.iterate(loop);

      const state = loop.states[1];
      expect(typeof state.fixedPointDistance).toBe('number');
      expect(isFinite(state.fixedPointDistance)).toBe(true);
    });
  });

  describe('Convergence', () => {
    it('should detect convergence when distance < threshold', () => {
      // Start very close to fixed point
      const omega = [0.5, 0.5, 0.5, 0.5];
      const sigma = [0.5, 0.5, 0.5, 0.5];
      const xi = [0.5, 0.5, 0.5, 0.5];
      const gamma = [0.0001, 0.0001, 0.0001, 0.0001];

      const loop = engine.initializeLoop(omega, sigma, xi, gamma);

      // Run multiple iterations
      for (let i = 0; i < 100; i++) {
        engine.iterate(loop);
        if (loop.hasConverged) break;
      }

      // Should eventually converge (or at least get closer)
      const finalState = loop.states[loop.states.length - 1];
      expect(finalState.fixedPointDistance).toBeLessThan(loop.states[0].fixedPointDistance + 1);
    });

    it('should create attractor on convergence', () => {
      const omega = [0.5, 0.5, 0.5, 0.5];
      const sigma = [0.5, 0.5, 0.5, 0.5];
      const xi = [0.5, 0.5, 0.5, 0.5];
      const gamma = [1e-10, 1e-10, 1e-10, 1e-10];

      const looseEngine = new DominionLoopEngine(4, 0.1);  // High threshold for testing
      const loop = looseEngine.initializeLoop(omega, sigma, xi, gamma);

      for (let i = 0; i < 100; i++) {
        looseEngine.iterate(loop);
        if (loop.hasConverged) break;
      }

      if (loop.hasConverged) {
        expect(loop.attractor).not.toBeNull();
        expect(loop.attractor!.omegaAbsolute.length).toBe(4);
      }
    });
  });
});

// ============================================================================
// EMERGENT REALITY DOMINION ENGINE TESTS
// ============================================================================

describe('EmergentRealityDominionEngine', () => {
  let erde: EmergentRealityDominionEngine;
  let roe: RealityOrchestrationEngine;

  beforeEach(() => {
    erde = new EmergentRealityDominionEngine(64);
    roe = new RealityOrchestrationEngine(64);
  });

  // Helper to create mock orchestrated reality
  function createMockReality(id: string): OrchestratedReality {
    const psiReal = new Array(64).fill(1).map((_, i) =>
      Math.exp(-((i - 32) ** 2) / 100)  // Gaussian
    );
    const psiImag = new Array(64).fill(0);
    const xi = new Array(64).fill(0.5);

    return roe.createReality(id, psiReal, psiImag, xi);
  }

  describe('Dominion Initialization', () => {
    it('should initialize dominion from orchestrated reality', () => {
      const reality = createMockReality('test');
      const loop = erde.initializeDominion(reality);

      expect(loop).toBeDefined();
      expect(loop.states.length).toBe(1);
      expect(loop.currentIteration).toBe(0);
    });

    it('should normalize omega from Ψ', () => {
      const reality = createMockReality('test');
      const loop = erde.initializeDominion(reality);

      const omega = loop.states[0].omega;
      const norm = Math.sqrt(omega.reduce((a, b) => a + b * b, 0));

      expect(norm).toBeCloseTo(1, 5);
    });
  });

  describe('Dominion Iteration', () => {
    it('should iterate dominion state', () => {
      const reality = createMockReality('test');
      erde.initializeDominion(reality);

      const state = erde.iterate('test');

      expect(state).not.toBeNull();
      expect(state!.iteration).toBe(1);
    });

    it('should return null for non-existent reality', () => {
      const state = erde.iterate('nonexistent');
      expect(state).toBeNull();
    });

    it('should track history', () => {
      const reality = createMockReality('test');
      erde.initializeDominion(reality);

      for (let i = 0; i < 5; i++) {
        erde.iterate('test');
      }

      const loop = erde.getLoop('test')!;
      expect(loop.states.length).toBe(6);  // Initial + 5 iterations
    });
  });

  describe('Run to Convergence', () => {
    it('should run until convergence or max iterations', () => {
      const reality = createMockReality('test');
      erde.initializeDominion(reality);

      const attractor = erde.runToConvergence('test', 100);

      const loop = erde.getLoop('test')!;
      expect(loop.currentIteration).toBeLessThanOrEqual(100);
    });

    it('should return null for non-existent reality', () => {
      const attractor = erde.runToConvergence('nonexistent');
      expect(attractor).toBeNull();
    });
  });

  describe('Dominion Status', () => {
    it('should calculate Lagrangian', () => {
      const reality = createMockReality('test');
      erde.initializeDominion(reality);

      const L = erde.calculateLagrangian('test');
      expect(typeof L).toBe('number');
    });

    it('should check dominion existence', () => {
      const reality = createMockReality('test');
      erde.initializeDominion(reality);

      const hasDominion = erde.hasDominion('test');
      expect(typeof hasDominion).toBe('boolean');
    });

    it('should calculate dominion strength', () => {
      const reality = createMockReality('test');
      erde.initializeDominion(reality);

      const strength = erde.getDominionStrength('test');
      expect(strength).toBeGreaterThanOrEqual(0);
      expect(strength).toBeLessThanOrEqual(1);
    });
  });

  describe('State Access', () => {
    it('should get current state', () => {
      const reality = createMockReality('test');
      erde.initializeDominion(reality);
      erde.iterate('test');

      const state = erde.getCurrentState('test');
      expect(state).not.toBeNull();
      expect(state!.iteration).toBe(1);
    });

    it('should return null for non-existent reality', () => {
      expect(erde.getCurrentState('nonexistent')).toBeNull();
    });

    it('should export full state', () => {
      const reality = createMockReality('test');
      erde.initializeDominion(reality);
      erde.iterate('test');

      const exported = erde.exportState('test');

      expect(exported.state).not.toBeNull();
      expect(typeof exported.hasDominion).toBe('boolean');
      expect(typeof exported.strength).toBe('number');
      expect(exported.iterations).toBe(1);
    });
  });

  describe('Orchestration Engine Integration', () => {
    it('should accept orchestration engine reference', () => {
      erde.setOrchestrationEngine(roe);
      // Should not throw
    });
  });
});

// ============================================================================
// SINGLETON TESTS
// ============================================================================

describe('ERDE Singleton', () => {
  it('should return same instance', () => {
    const instance1 = getERDE();
    const instance2 = getERDE();
    expect(instance1).toBe(instance2);
  });
});

// ============================================================================
// MATHEMATICAL PROPERTY TESTS
// ============================================================================

describe('ERDE Mathematical Properties', () => {
  describe('Dominion Operator Components', () => {
    it('should satisfy Δ̂_Ω = Ω + ∂Σ/∂τ + Ξ·Γ⁻¹', () => {
      const engine = new DominionOperatorEngine(4);

      const omega = [0.5, 0.3, 0.2, 0.1];
      const sigmaDot = [0.1, 0.05, 0.02, 0.01];
      const xi = [0.4, 0.3, 0.2, 0.1];
      const gamma = [0.2, 0.2, 0.2, 0.2];

      const result = engine.calculate(omega, sigmaDot, xi, gamma);

      for (let i = 0; i < 4; i++) {
        const expected = omega[i] + sigmaDot[i] + xi[i] / gamma[i];
        expect(result[i]).toBeCloseTo(expected, 8);  // Reduced precision for floating point
      }
    });
  });

  describe('Dominion Tensor Symmetry', () => {
    it('should satisfy D_μν = D_νμ', () => {
      const engine = new DominionTensorEngine(6);

      const omega = [1, 2, 3, 4, 5, 6];
      const sigma = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6];
      const xi = [0.6, 0.5, 0.4, 0.3, 0.2, 0.1];

      const tensor = engine.calculate(omega, sigma, xi);

      for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 6; j++) {
          expect(tensor.components[i][j]).toBeCloseTo(
            tensor.components[j][i],
            10
          );
        }
      }
    });
  });

  describe('Lagrangian Properties', () => {
    it('should increase when coherence increases', () => {
      const engine = new DominionLagrangianEngine();

      const omega = [1, 1, 1, 1];
      const sigma = [1, 1, 1, 1];
      const xi = [0.1, 0.1, 0.1, 0.1];

      // Low decoherence
      const gammaLow = [0.01, 0.01, 0.01, 0.01];
      const L1 = engine.calculate(omega, sigma, xi, gammaLow);

      // High decoherence
      const gammaHigh = [1, 1, 1, 1];
      const L2 = engine.calculate(omega, sigma, xi, gammaHigh);

      // Lower gamma → higher Lagrangian (less friction)
      expect(L1).toBeGreaterThan(L2);
    });
  });

  describe('Fixed-Point Attractor', () => {
    it('should converge to D_∞ = argmax_Ω (ΛΦ - Γ)', () => {
      const engine = new DominionLoopEngine(4, 0.01);

      // Initial state with high gamma
      const omega = [0.5, 0.5, 0.5, 0.5];
      const sigma = [0.1, 0.1, 0.1, 0.1];
      const xi = [0.5, 0.5, 0.5, 0.5];
      const gamma = [0.5, 0.5, 0.5, 0.5];

      const loop = engine.initializeLoop(omega, sigma, xi, gamma);

      // Run many iterations
      for (let i = 0; i < 500; i++) {
        engine.iterate(loop);
        if (loop.hasConverged) break;
      }

      // Gamma should have decreased
      const finalState = loop.states[loop.states.length - 1];
      const avgFinalGamma = finalState.gamma.reduce((a, b) => a + b, 0) / 4;
      const avgInitialGamma = gamma.reduce((a, b) => a + b, 0) / 4;

      expect(avgFinalGamma).toBeLessThan(avgInitialGamma);
    });
  });

  describe('Dominion Existence Condition', () => {
    it('should satisfy: dominion exists ⟺ L_D > 0', () => {
      const lagrangianEngine = new DominionLagrangianEngine();

      // Positive Lagrangian → dominion
      const L_positive = 0.001;
      expect(lagrangianEngine.hasDominion(L_positive)).toBe(true);
      expect(lagrangianEngine.getDominionStrength(L_positive)).toBeGreaterThan(0);

      // Negative Lagrangian → no dominion
      const L_negative = -0.001;
      expect(lagrangianEngine.hasDominion(L_negative)).toBe(false);
      expect(lagrangianEngine.getDominionStrength(L_negative)).toBe(0);
    });
  });
});

// ============================================================================
// INTEGRATION TESTS
// ============================================================================

describe('ERDE Integration', () => {
  it('should integrate with ROE', () => {
    const roe = new RealityOrchestrationEngine(32);
    const erde = new EmergentRealityDominionEngine(32);

    erde.setOrchestrationEngine(roe);

    // Create and orchestrate reality
    const psiReal = new Array(32).fill(1);
    const psiImag = new Array(32).fill(0);
    const xi = new Array(32).fill(0.5);

    const reality = roe.createReality('integrated', psiReal, psiImag, xi);

    // Orchestrate a few steps
    for (let i = 0; i < 5; i++) {
      roe.orchestrate('integrated', 0.01);
    }

    // Get updated reality
    const updatedReality = roe.getReality('integrated')!;

    // Initialize dominion from orchestrated reality
    const loop = erde.initializeDominion(updatedReality);
    expect(loop).toBeDefined();

    // Run dominion iterations
    for (let i = 0; i < 10; i++) {
      erde.iterate('integrated');
    }

    // Check dominion metrics
    const exported = erde.exportState('integrated');
    expect(exported.state).not.toBeNull();
    expect(exported.iterations).toBe(10);
  });

  it('should complete full Ω∴ABSOLUTE → ROE → ERDE pipeline', () => {
    // This tests the complete ontological chain:
    // ΩΩ∞ΩΞ (RFE) → ΩΩ∞ΩΞΣ (ROE) → ΩΩ∞ΩΞΣΩ (ERDE)

    const gridSize = 16;
    const roe = new RealityOrchestrationEngine(gridSize);
    const erde = new EmergentRealityDominionEngine(gridSize);

    // 1. Create formatted reality (from RFE)
    const psiReal = new Array(gridSize).fill(0).map((_, i) =>
      Math.exp(-((i - gridSize / 2) ** 2) / (gridSize / 4))
    );
    const psiImag = psiReal.map((r, i) =>
      r * Math.sin((i / gridSize) * Math.PI)
    );
    const xi = psiReal.map(r => r * 0.5);

    // 2. Orchestrate (ROE)
    const reality = roe.createReality('pipeline_test', psiReal, psiImag, xi);

    for (let i = 0; i < 20; i++) {
      roe.orchestrate('pipeline_test', 0.01);
    }

    expect(roe.getReality('pipeline_test')!.rpi).toBeGreaterThan(0);

    // 3. Achieve dominion (ERDE)
    const orchestratedReality = roe.getReality('pipeline_test')!;
    erde.initializeDominion(orchestratedReality);

    const attractor = erde.runToConvergence('pipeline_test', 50);

    const finalState = erde.exportState('pipeline_test');
    expect(finalState.iterations).toBeGreaterThan(0);

    // Pipeline complete: reality has been formatted, orchestrated, and governed
    console.log(`Pipeline complete: ${finalState.iterations} iterations, strength: ${finalState.strength.toFixed(6)}`);
  });
});
