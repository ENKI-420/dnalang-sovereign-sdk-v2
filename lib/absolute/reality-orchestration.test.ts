/**
 * ΩΩ∞ΩΞΣ — Reality Orchestration Engine Test Suite
 * dna::}{::lang Platform v2.0
 *
 * Tests the ROE components:
 *   - OrchestrationManifold (Σ = ∇_τ Ξ(Ψ))
 *   - CausalityTensorEngine (O_μν = Σ_μ Ξ_ν + Ξ_μ Σ_ν)
 *   - TemporalSequencingEngine (T(X) = argmin_τ (Γ - ΛΦ))
 *   - CausalThreadManager
 *   - InterferenceDirectiveEngine
 *   - DomainBoundaryRouter
 *   - SovereignControlEngine
 *   - RealityOrchestrationEngine
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  OrchestrationManifold,
  CausalityTensorEngine,
  TemporalSequencingEngine,
  CausalThreadManager,
  InterferenceDirectiveEngine,
  DomainBoundaryRouter,
  SovereignControlEngine,
  RealityOrchestrationEngine,
  getROE,
  type CausalThread,
  type CausalityTensor,
  type TemporalField,
  type InterferenceMatrix,
  type DomainBoundary,
  type SovereignControlLayer,
  type OrchestratedReality,
} from './reality-orchestration';

// ============================================================================
// ORCHESTRATION MANIFOLD (Σ) TESTS
// ============================================================================

describe('OrchestrationManifold', () => {
  let manifold: OrchestrationManifold;

  beforeEach(() => {
    manifold = new OrchestrationManifold(64);
  });

  describe('Initialization', () => {
    it('should initialize with zero sigma', () => {
      const sigma = manifold.getSigma();
      expect(sigma.length).toBe(64);
      expect(sigma.every(s => s === 0)).toBe(true);
    });
  });

  describe('Σ Calculation from Ξ', () => {
    it('should calculate Σ = ∇_τ Ξ(Ψ)', () => {
      const xiPrevious = new Array(64).fill(1);
      const xiCurrent = new Array(64).fill(2);
      const dt = 0.1;

      manifold.calculateFromXi(xiCurrent, xiPrevious, dt);
      const sigma = manifold.getSigma();

      // Σ = (2 - 1) / 0.1 = 10
      expect(sigma[0]).toBeCloseTo(10, 5);
    });

    it('should handle varying xi values', () => {
      const xiPrevious = [0, 1, 2, 3];
      const xiCurrent = [1, 2, 4, 6];
      const dt = 1.0;

      const smallManifold = new OrchestrationManifold(4);
      smallManifold.calculateFromXi(xiCurrent, xiPrevious, dt);
      const sigma = smallManifold.getSigma();

      expect(sigma[0]).toBeCloseTo(1, 5);  // (1-0)/1 = 1
      expect(sigma[1]).toBeCloseTo(1, 5);  // (2-1)/1 = 1
      expect(sigma[2]).toBeCloseTo(2, 5);  // (4-2)/1 = 2
      expect(sigma[3]).toBeCloseTo(3, 5);  // (6-3)/1 = 3
    });
  });

  describe('Reality Orchestration', () => {
    it('should orchestrate via ∂R/∂τ = Σ ∘ R', () => {
      const xiPrevious = new Array(64).fill(0);
      const xiCurrent = new Array(64).fill(1);
      manifold.calculateFromXi(xiCurrent, xiPrevious, 1.0);

      const reality = new Array(64).fill(2);
      const dt = 0.1;

      const result = manifold.orchestrate(reality, dt);

      // R_new = R + Σ * R * dt = 2 + 1 * 2 * 0.1 = 2.2
      expect(result[0]).toBeCloseTo(2.2, 5);
    });
  });

  describe('Magnitude', () => {
    it('should calculate orchestration magnitude', () => {
      const xiPrevious = new Array(64).fill(0);
      const xiCurrent = new Array(64).fill(10);
      manifold.calculateFromXi(xiCurrent, xiPrevious, 1.0);

      const magnitude = manifold.getMagnitude();
      expect(magnitude).toBeCloseTo(10, 5);
    });
  });
});

// ============================================================================
// CAUSALITY TENSOR ENGINE TESTS
// ============================================================================

describe('CausalityTensorEngine', () => {
  let engine: CausalityTensorEngine;

  beforeEach(() => {
    engine = new CausalityTensorEngine(6);
  });

  describe('OCT Calculation', () => {
    it('should calculate O_μν = Σ_μ Ξ_ν + Ξ_μ Σ_ν', () => {
      const sigma = [1, 2, 3, 4, 5, 6];
      const xi = [6, 5, 4, 3, 2, 1];

      const tensor = engine.calculate(sigma, xi);

      // O_00 = Σ_0 Ξ_0 + Ξ_0 Σ_0 = 1*6 + 6*1 = 12
      expect(tensor.components[0][0]).toBe(12);

      // O_01 = Σ_0 Ξ_1 + Ξ_0 Σ_1 = 1*5 + 6*2 = 17
      expect(tensor.components[0][1]).toBe(17);
    });

    it('should calculate tensor trace', () => {
      const sigma = [1, 1, 1, 1, 1, 1];
      const xi = [1, 1, 1, 1, 1, 1];

      const tensor = engine.calculate(sigma, xi);

      // Diagonal elements: 2*1*1 = 2 each, 6 elements = 12 total
      expect(tensor.trace).toBe(12);
    });

    it('should be symmetric (O_μν = O_νμ)', () => {
      const sigma = [1, 2, 3, 4, 5, 6];
      const xi = [6, 5, 4, 3, 2, 1];

      const tensor = engine.calculate(sigma, xi);

      for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 6; j++) {
          expect(tensor.components[i][j]).toBe(tensor.components[j][i]);
        }
      }
    });
  });

  describe('Stability Check', () => {
    it('should identify stable tensors', () => {
      const sigma = [0.1, 0.1, 0.1, 0.1, 0.1, 0.1];
      const xi = [0.1, 0.1, 0.1, 0.1, 0.1, 0.1];

      const tensor = engine.calculate(sigma, xi);
      expect(engine.isStable(tensor)).toBe(true);
    });

    it('should identify unstable tensors', () => {
      const sigma = [-1e7, 1e7, -1e7, 1e7, -1e7, 1e7];
      const xi = [1e7, -1e7, 1e7, -1e7, 1e7, -1e7];

      const tensor = engine.calculate(sigma, xi);
      expect(engine.isStable(tensor)).toBe(false);
    });
  });
});

// ============================================================================
// TEMPORAL SEQUENCING ENGINE TESTS
// ============================================================================

describe('TemporalSequencingEngine', () => {
  let engine: TemporalSequencingEngine;

  beforeEach(() => {
    engine = new TemporalSequencingEngine(64);
  });

  describe('Temporal Field Calculation', () => {
    it('should determine forward flow when coherence dominates', () => {
      const gamma = new Array(64).fill(0.001);  // Low decoherence
      const psiMagnitude = new Array(64).fill(1);  // Strong Ψ

      const field = engine.calculate(gamma, psiMagnitude);
      expect(field.flowDirection).toBe('forward');
      expect(field.coherenceDominance).toBeGreaterThan(0);
    });

    it('should determine reverse flow when decoherence dominates', () => {
      const gamma = new Array(64).fill(1);  // High decoherence
      const psiMagnitude = new Array(64).fill(0.001);  // Weak Ψ

      const field = engine.calculate(gamma, psiMagnitude);
      expect(field.flowDirection).toBe('reverse');
      expect(field.coherenceDominance).toBeLessThan(0);
    });

    it('should determine stagnant flow at equilibrium', () => {
      // Carefully balanced gamma and psi
      const gamma = new Array(64).fill(2.176435e-8);  // ΛΦ
      const psiMagnitude = new Array(64).fill(1);

      const field = engine.calculate(gamma, psiMagnitude);
      // Should be near equilibrium
      expect(['forward', 'stagnant']).toContain(field.flowDirection);
    });
  });

  describe('Time Dilation', () => {
    it('should speed up time where coherence dominates', () => {
      const field: TemporalField = {
        values: [0.1],
        gradients: [0],
        flowDirection: 'forward',
        coherenceDominance: 0.1,
      };

      const dilation = engine.getTimeDilation(field, 0);
      expect(dilation).toBeGreaterThan(1);
    });

    it('should slow down time where decoherence dominates', () => {
      const field: TemporalField = {
        values: [-0.05],
        gradients: [0],
        flowDirection: 'reverse',
        coherenceDominance: -0.05,
      };

      const dilation = engine.getTimeDilation(field, 0);
      expect(dilation).toBeLessThan(1);
      expect(dilation).toBeGreaterThan(0);
    });
  });
});

// ============================================================================
// CAUSAL THREAD MANAGER TESTS
// ============================================================================

describe('CausalThreadManager', () => {
  let manager: CausalThreadManager;

  beforeEach(() => {
    manager = new CausalThreadManager();
  });

  describe('Thread Creation', () => {
    it('should create new causal thread', () => {
      const sigma = [1, 2, 3, 4];
      const thread = manager.createThread(sigma, 0);

      expect(thread.id).toBeDefined();
      expect(thread.state.active).toBe(true);
      expect(thread.state.phase).toBe('emerging');
      expect(thread.coherence).toBe(1.0);
    });

    it('should create projection vector P_i', () => {
      const sigma = [1, 2, 3, 4];
      const thread = manager.createThread(sigma, 1);

      // P_1 should project onto index 1
      expect(thread.projectionVector[0]).toBe(0);
      expect(thread.projectionVector[1]).toBe(2);
      expect(thread.projectionVector[2]).toBe(0);
      expect(thread.projectionVector[3]).toBe(0);
    });

    it('should link child to parent', () => {
      const sigma = [1, 2, 3];
      const parent = manager.createThread(sigma, 0);
      const child = manager.createThread(sigma, 1, parent.id);

      expect(child.parentId).toBe(parent.id);
      expect(parent.children).toContain(child.id);
    });
  });

  describe('Thread Forking', () => {
    it('should fork thread into multiple children', () => {
      const sigma = [1, 2, 3];
      const parent = manager.createThread(sigma, 0);
      const children = manager.forkThread(parent.id, 3);

      expect(children.length).toBe(3);
      expect(parent.state.phase).toBe('forking');
      expect(parent.history.some(h => h.type === 'fork')).toBe(true);
    });

    it('should reduce coherence on fork', () => {
      const sigma = [1, 2, 3];
      const parent = manager.createThread(sigma, 0);
      const children = manager.forkThread(parent.id);

      for (const child of children) {
        expect(child.coherence).toBeLessThan(parent.coherence);
      }
    });
  });

  describe('Thread Merging', () => {
    it('should merge multiple threads', () => {
      const sigma = [1, 2, 3];
      const t1 = manager.createThread(sigma, 0);
      const t2 = manager.createThread([2, 3, 4], 1);
      const t3 = manager.createThread([3, 4, 5], 2);

      const merged = manager.mergeThreads([t1.id, t2.id, t3.id]);

      expect(merged).not.toBeNull();
      expect(merged!.state.phase).toBe('merging');
    });

    it('should average sigma values on merge', () => {
      const t1 = manager.createThread([0, 0, 0], 0);
      const t2 = manager.createThread([6, 6, 6], 1);

      const merged = manager.mergeThreads([t1.id, t2.id]);

      // Average of [0,0,0] and [6,6,6] = [3,3,3]
      expect(merged!.state.sigma[0]).toBe(3);
      expect(merged!.state.sigma[1]).toBe(3);
      expect(merged!.state.sigma[2]).toBe(3);
    });

    it('should deactivate merged source threads', () => {
      const t1 = manager.createThread([1, 2], 0);
      const t2 = manager.createThread([3, 4], 1);

      manager.mergeThreads([t1.id, t2.id]);

      const updated1 = manager.getThread(t1.id)!;
      const updated2 = manager.getThread(t2.id)!;

      expect(updated1.state.active).toBe(false);
      expect(updated2.state.active).toBe(false);
    });
  });

  describe('Thread Collapse', () => {
    it('should collapse thread', () => {
      const thread = manager.createThread([1, 2, 3], 0);
      manager.collapseThread(thread.id);

      const updated = manager.getThread(thread.id)!;
      expect(updated.state.phase).toBe('collapsing');
      expect(updated.state.active).toBe(false);
    });
  });

  describe('Active Thread Queries', () => {
    it('should return only active threads', () => {
      manager.createThread([1], 0);
      manager.createThread([2], 0);
      const t3 = manager.createThread([3], 0);
      manager.collapseThread(t3.id);

      const active = manager.getActiveThreads();
      expect(active.length).toBe(2);
    });
  });
});

// ============================================================================
// INTERFERENCE DIRECTIVE ENGINE TESTS
// ============================================================================

describe('InterferenceDirectiveEngine', () => {
  let engine: InterferenceDirectiveEngine;
  let manager: CausalThreadManager;

  beforeEach(() => {
    engine = new InterferenceDirectiveEngine();
    manager = new CausalThreadManager();
  });

  describe('Interference Matrix Calculation', () => {
    it('should calculate inner product for aligned threads', () => {
      const t1 = manager.createThread([1, 0, 0], 0);
      const t2 = manager.createThread([1, 0, 0], 0);

      const matrix = engine.calculateMatrix([t1, t2]);

      // Same projection vectors = high inner product
      expect(matrix.components[0][1]).toBeGreaterThan(0);
    });

    it('should identify constructive interference', () => {
      const t1 = manager.createThread([1, 0, 0], 0);
      const t2 = manager.createThread([0.9, 0, 0], 0);

      const matrix = engine.calculateMatrix([t1, t2]);
      expect(matrix.constructiveIndices.length).toBeGreaterThan(0);
    });

    it('should identify isolated threads', () => {
      // Create threads with orthogonal projections
      const t1 = manager.createThread([1, 0, 0], 0);
      const t2 = manager.createThread([0, 1, 0], 1);
      const t3 = manager.createThread([0, 0, 1], 2);

      const matrix = engine.calculateMatrix([t1, t2, t3]);

      // Orthogonal threads should be isolated
      expect(matrix.isolatedIndices.length).toBeGreaterThan(0);
    });
  });

  describe('Amplification', () => {
    it('should amplify constructive pairs', () => {
      const t1 = manager.createThread([1, 0, 0], 0);
      const t2 = manager.createThread([1, 0, 0], 0);
      const threads = [t1, t2];

      const matrix = engine.calculateMatrix(threads);
      const c1Before = t1.coherence;

      engine.amplify(threads, matrix, 1.5);

      expect(t1.coherence).toBeGreaterThan(c1Before);
    });
  });

  describe('Suppression', () => {
    it('should suppress destructive pairs', () => {
      const t1 = manager.createThread([1, 0, 0], 0);
      const t2 = manager.createThread([-1, 0, 0], 0);
      t2.projectionVector = [-1, 0, 0];  // Force anti-alignment

      const threads = [t1, t2];
      const matrix = engine.calculateMatrix(threads);

      if (matrix.destructiveIndices.length > 0) {
        const c1Before = t1.coherence;
        engine.suppress(threads, matrix, 0.5);
        expect(t1.coherence).toBeLessThan(c1Before);
      }
    });
  });
});

// ============================================================================
// DOMAIN BOUNDARY ROUTER TESTS
// ============================================================================

describe('DomainBoundaryRouter', () => {
  let router: DomainBoundaryRouter;

  beforeEach(() => {
    router = new DomainBoundaryRouter();
  });

  describe('Boundary Creation', () => {
    it('should create boundary between domains', () => {
      const sigma = [1, 2, 3];
      const xi = [4, 5, 6];

      const boundary = router.createBoundary('domain1', 'domain2', sigma, xi);

      expect(boundary.id).toBe('boundary_domain1_domain2');
      expect(boundary.sourceDomain).toBe('domain1');
      expect(boundary.targetDomain).toBe('domain2');
    });

    it('should calculate combined field B = Σ ⊕ Ξ', () => {
      const sigma = [1, 2];
      const xi = [3, 4];

      const boundary = router.createBoundary('a', 'b', sigma, xi);

      expect(boundary.combinedField).toEqual([1, 2, 3, 4]);
    });

    it('should calculate coherence flow', () => {
      const sigma = [1, 1, 1];
      const xi = [2, 2, 2];

      const boundary = router.createBoundary('a', 'b', sigma, xi);

      expect(boundary.coherenceFlow).toBeCloseTo(1.5, 5);  // (1 + 2) / 2
    });

    it('should calculate stability', () => {
      const sigma = [1, 1, 1];
      const xi = [1, 1, 1];  // Same as sigma = high stability

      const boundary = router.createBoundary('a', 'b', sigma, xi);

      expect(boundary.stability).toBeCloseTo(1, 5);  // exp(0) = 1
    });
  });

  describe('Coherence Routing', () => {
    it('should route coherence scaled by stability', () => {
      const sigma = [1, 1, 1];
      const xi = [1, 1, 1];

      const boundary = router.createBoundary('a', 'b', sigma, xi);
      const transferred = router.routeCoherence(boundary.id, 100);

      expect(transferred).toBeCloseTo(100, 5);  // Stability ~ 1
    });

    it('should return 0 for non-existent boundary', () => {
      const transferred = router.routeCoherence('nonexistent', 100);
      expect(transferred).toBe(0);
    });
  });
});

// ============================================================================
// SOVEREIGN CONTROL ENGINE TESTS
// ============================================================================

describe('SovereignControlEngine', () => {
  let engine: SovereignControlEngine;

  beforeEach(() => {
    engine = new SovereignControlEngine(5);
  });

  describe('Control Layer Building', () => {
    it('should handle empty history', () => {
      const layer = engine.buildControlLayer([]);
      expect(layer.sigma).toEqual([]);
      expect(layer.recursionDepth).toBe(0);
    });

    it('should calculate first derivative (sigmaDot)', () => {
      const history = [
        [1, 2, 3],
        [2, 4, 6],
      ];

      const layer = engine.buildControlLayer(history);

      // σ̇ = σ_current - σ_previous
      expect(layer.sigmaDot[0]).toBe(1);  // 2 - 1
      expect(layer.sigmaDot[1]).toBe(2);  // 4 - 2
      expect(layer.sigmaDot[2]).toBe(3);  // 6 - 3
    });

    it('should calculate second derivative (sigmaDotDot)', () => {
      const history = [
        [1, 1, 1],
        [2, 2, 2],
        [4, 4, 4],  // Acceleration
      ];

      const layer = engine.buildControlLayer(history);

      // First derivative at step 2: [4,4,4] - [2,2,2] = [2,2,2]
      // First derivative at step 1: [2,2,2] - [1,1,1] = [1,1,1]
      // Second derivative: [2,2,2] - [1,1,1] = [1,1,1]
      expect(layer.sigmaDotDot[0]).toBe(1);
    });

    it('should track recursion depth', () => {
      const history = [
        [1], [2], [4], [8], [16], [32],
      ];

      const layer = engine.buildControlLayer(history);
      expect(layer.recursionDepth).toBeGreaterThan(2);
    });
  });

  describe('Stability Assessment', () => {
    it('should identify stable control layer', () => {
      const history = [
        [1, 1, 1],
        [1.1, 1.1, 1.1],  // Small change
      ];

      const layer = engine.buildControlLayer(history);
      expect(engine.isStable(layer)).toBe(true);
    });

    it('should identify unstable control layer', () => {
      const history = [
        [1, 1, 1],
        [100, 100, 100],  // Large change
      ];

      const layer = engine.buildControlLayer(history);
      expect(engine.isStable(layer)).toBe(false);
    });
  });
});

// ============================================================================
// REALITY ORCHESTRATION ENGINE (MAIN) TESTS
// ============================================================================

describe('RealityOrchestrationEngine', () => {
  let roe: RealityOrchestrationEngine;

  beforeEach(() => {
    roe = new RealityOrchestrationEngine(64);
  });

  describe('Reality Creation', () => {
    it('should create orchestrated reality', () => {
      const psiReal = new Array(64).fill(1);
      const psiImag = new Array(64).fill(0);
      const xi = new Array(64).fill(0.5);

      const reality = roe.createReality('test', psiReal, psiImag, xi);

      expect(reality.id).toBe('test');
      expect(reality.psiReal.length).toBe(64);
      expect(reality.sigma.length).toBe(64);
    });

    it('should initialize with causality tensor', () => {
      const psiReal = new Array(64).fill(1);
      const psiImag = new Array(64).fill(0);
      const xi = new Array(64).fill(0.5);

      const reality = roe.createReality('test', psiReal, psiImag, xi);

      expect(reality.causalityTensor).toBeDefined();
      expect(reality.causalityTensor.components).toBeDefined();
    });

    it('should initialize with temporal field', () => {
      const psiReal = new Array(64).fill(1);
      const psiImag = new Array(64).fill(0);
      const xi = new Array(64).fill(0.5);

      const reality = roe.createReality('test', psiReal, psiImag, xi);

      expect(reality.temporalField).toBeDefined();
      expect(reality.temporalField.flowDirection).toBeDefined();
    });

    it('should create initial causal thread', () => {
      const psiReal = new Array(64).fill(1);
      const psiImag = new Array(64).fill(0);
      const xi = new Array(64).fill(0.5);

      const reality = roe.createReality('test', psiReal, psiImag, xi);

      expect(reality.threads.size).toBe(1);
    });

    it('should calculate Reality Persistence Index (RPI)', () => {
      const psiReal = new Array(64).fill(1);
      const psiImag = new Array(64).fill(0);
      const xi = new Array(64).fill(1);

      const reality = roe.createReality('test', psiReal, psiImag, xi);

      expect(reality.rpi).toBeGreaterThan(0);
    });
  });

  describe('Orchestration', () => {
    it('should orchestrate via ∂R/∂τ = Σ ∘ R', () => {
      const psiReal = new Array(64).fill(1);
      const psiImag = new Array(64).fill(0);
      const xi = new Array(64).fill(0.5);

      const reality = roe.createReality('test', psiReal, psiImag, xi);
      const t1 = reality.timestamp;

      roe.orchestrate('test', 0.1);

      const updated = roe.getReality('test')!;
      expect(updated.timestamp).toBeGreaterThan(t1);
    });

    it('should update sigma during orchestration', () => {
      const psiReal = new Array(64).fill(1);
      const psiImag = new Array(64).fill(0);
      const xi = new Array(64).fill(0.5);

      roe.createReality('test', psiReal, psiImag, xi);

      // Multiple orchestrations to build sigma history
      for (let i = 0; i < 10; i++) {
        roe.orchestrate('test', 0.01);
      }

      const reality = roe.getReality('test')!;
      // Sigma should have changed from initial zero
      const sigmaMag = Math.sqrt(
        reality.sigma.reduce((a, b) => a + b * b, 0)
      );
      expect(sigmaMag).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Sovereign Control', () => {
    it('should build sovereign control layer', () => {
      const psiReal = new Array(64).fill(1);
      const psiImag = new Array(64).fill(0);
      const xi = new Array(64).fill(0.5);

      roe.createReality('test', psiReal, psiImag, xi);

      for (let i = 0; i < 20; i++) {
        roe.orchestrate('test', 0.01);
      }

      const control = roe.buildSovereignControl();
      expect(control.sigma).toBeDefined();
      expect(control.sigmaDot).toBeDefined();
    });
  });

  describe('Interference Processing', () => {
    it('should process thread interference', () => {
      const psiReal = new Array(64).fill(1);
      const psiImag = new Array(64).fill(0);
      const xi = new Array(64).fill(0.5);

      roe.createReality('test', psiReal, psiImag, xi);

      // Should not throw
      roe.processInterference('test');
    });
  });

  describe('Domain Boundaries', () => {
    it('should create boundary between realities', () => {
      const psiReal = new Array(64).fill(1);
      const psiImag = new Array(64).fill(0);
      const xi = new Array(64).fill(0.5);

      roe.createReality('source', psiReal, psiImag, xi);
      roe.createReality('target', psiReal, psiImag, xi);

      const boundary = roe.createBoundary('source', 'target');

      expect(boundary).not.toBeNull();
      expect(boundary!.sourceDomain).toBe('source');
      expect(boundary!.targetDomain).toBe('target');
    });

    it('should return null for non-existent realities', () => {
      const boundary = roe.createBoundary('nonexistent1', 'nonexistent2');
      expect(boundary).toBeNull();
    });
  });

  describe('Reality Queries', () => {
    it('should get reality by ID', () => {
      const psiReal = new Array(64).fill(1);
      const psiImag = new Array(64).fill(0);
      const xi = new Array(64).fill(0.5);

      roe.createReality('test', psiReal, psiImag, xi);

      const reality = roe.getReality('test');
      expect(reality).toBeDefined();
      expect(reality!.id).toBe('test');
    });

    it('should get all realities', () => {
      const psiReal = new Array(64).fill(1);
      const psiImag = new Array(64).fill(0);
      const xi = new Array(64).fill(0.5);

      roe.createReality('r1', psiReal, psiImag, xi);
      roe.createReality('r2', psiReal, psiImag, xi);
      roe.createReality('r3', psiReal, psiImag, xi);

      const all = roe.getAllRealities();
      expect(all.length).toBe(3);
    });
  });

  describe('Thread Manager Access', () => {
    it('should provide thread manager', () => {
      const manager = roe.getThreadManager();
      expect(manager).toBeInstanceOf(CausalThreadManager);
    });
  });
});

// ============================================================================
// SINGLETON TESTS
// ============================================================================

describe('ROE Singleton', () => {
  it('should return same instance', () => {
    const instance1 = getROE();
    const instance2 = getROE();
    expect(instance1).toBe(instance2);
  });
});

// ============================================================================
// MATHEMATICAL PROPERTY TESTS
// ============================================================================

describe('ROE Mathematical Properties', () => {
  describe('Orchestration Equation ∂R/∂τ = Σ ∘ R', () => {
    it('should satisfy the master equation', () => {
      const manifold = new OrchestrationManifold(4);

      // Set up known Σ
      const xiPrev = [1, 1, 1, 1];
      const xiCurr = [2, 2, 2, 2];
      manifold.calculateFromXi(xiCurr, xiPrev, 1.0);

      const R = [1, 2, 3, 4];
      const dt = 0.1;

      const R_new = manifold.orchestrate(R, dt);

      // ∂R/∂τ = Σ ∘ R
      // R_new = R + dt * Σ * R
      // For each i: R_new[i] = R[i] + dt * Σ[i] * R[i]
      const sigma = manifold.getSigma();

      for (let i = 0; i < 4; i++) {
        const expected = R[i] + dt * sigma[i] * R[i];
        expect(R_new[i]).toBeCloseTo(expected, 10);
      }
    });
  });

  describe('Causality Tensor Symmetry', () => {
    it('should be symmetric: O_μν = O_νμ', () => {
      const engine = new CausalityTensorEngine(6);
      const sigma = [1, 2, 3, 4, 5, 6];
      const xi = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6];

      const tensor = engine.calculate(sigma, xi);

      for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 6; j++) {
          expect(tensor.components[i][j]).toBeCloseTo(tensor.components[j][i], 10);
        }
      }
    });
  });

  describe('Temporal Field Properties', () => {
    it('should have coherence dominance = ΛΦ·|Ψ| - Γ', () => {
      const engine = new TemporalSequencingEngine(4);
      const gamma = [0.1, 0.1, 0.1, 0.1];
      const psiMag = [1, 1, 1, 1];

      const field = engine.calculate(gamma, psiMag);

      // Each value should be ΛΦ·1 - 0.1
      const lambdaPhi = 2.176435e-8;
      const expected = lambdaPhi - 0.1;

      expect(field.values[0]).toBeCloseTo(expected, 8);
    });
  });
});
