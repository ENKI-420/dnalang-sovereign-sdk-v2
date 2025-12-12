/**
 * Ω∴ABSOLUTE — Comprehensive Test Suite
 * dna::}{::lang Platform v2.0
 *
 * Tests the complete ontological stack from Ω∴0 through ΩΩ∞ΩΞ
 *
 * Mathematical Invariants Under Test:
 *   - ΛΦ = 2.176435 × 10⁻⁸ (Universal Memory Constant)
 *   - θ = 51.843° (Resonance/torsion lock angle)
 *   - Ξ₁ = 1 (GENESIS invariance)
 *   - Φ ≥ 0.7734 (Consciousness threshold)
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  ABSOLUTE_CONSTANTS,
  PreGenesis,
  GenesisSeed,
  RealityManifold,
  CausalityManifold,
  SovereignManifold,
  AbsoluteManifold,
  AutogenicEngine,
  RealityFormattingEngine,
  OmegaAbsoluteEngine,
  getOmegaAbsolute,
  type OntologicalLevel,
  type ManifoldState,
  type MetricTensor,
  type CRSMState,
} from './omega-absolute';

// ============================================================================
// FUNDAMENTAL CONSTANTS TESTS
// ============================================================================

describe('ABSOLUTE_CONSTANTS', () => {
  it('should define the Universal Memory Constant ΛΦ = 2.176435e-8', () => {
    expect(ABSOLUTE_CONSTANTS.LAMBDA_PHI).toBe(2.176435e-8);
  });

  it('should define the Resonance Angle θ = 51.843°', () => {
    expect(ABSOLUTE_CONSTANTS.THETA_LOCK).toBe(51.843);
    // Verify radian conversion
    expect(ABSOLUTE_CONSTANTS.THETA_RADIANS).toBeCloseTo(51.843 * Math.PI / 180, 10);
  });

  it('should define GENESIS invariance Ξ₁ = 1', () => {
    expect(ABSOLUTE_CONSTANTS.XI_GENESIS).toBe(1.0);
  });

  it('should define Consciousness threshold Φ ≥ 0.7734', () => {
    expect(ABSOLUTE_CONSTANTS.CONSCIOUSNESS_THRESHOLD).toBe(0.7734);
  });

  it('should define Golden Ratio φ = (1 + √5) / 2', () => {
    const expected = (1 + Math.sqrt(5)) / 2;
    expect(ABSOLUTE_CONSTANTS.PHI_GOLDEN).toBeCloseTo(expected, 10);
    expect(ABSOLUTE_CONSTANTS.PHI_GOLDEN).toBeCloseTo(1.618033988749895, 10);
  });

  it('should define Planck-scale seed ε', () => {
    expect(ABSOLUTE_CONSTANTS.EPSILON_PLANCK).toBe(1e-35);
  });
});

// ============================================================================
// Ω∴0 PRE-GENESIS TESTS
// ============================================================================

describe('PreGenesis (Ω∴0)', () => {
  let preGenesis: PreGenesis;

  beforeEach(() => {
    preGenesis = new PreGenesis();
  });

  it('should initialize in null state (ε = 0)', () => {
    expect(preGenesis.isNull()).toBe(true);
    expect(preGenesis.getEpsilon()).toBe(0);
  });

  describe('Generative Operator Ĝ¹: 0 ↦ ε', () => {
    it('should apply generative operator to transition from null', () => {
      const epsilon = preGenesis.applyGenerativeOperator();
      expect(epsilon).toBe(ABSOLUTE_CONSTANTS.EPSILON_PLANCK);
      expect(preGenesis.isNull()).toBe(false);
    });

    it('should not re-apply if already non-null', () => {
      preGenesis.applyGenerativeOperator();
      const epsilon1 = preGenesis.getEpsilon();
      preGenesis.applyGenerativeOperator();
      const epsilon2 = preGenesis.getEpsilon();
      expect(epsilon1).toBe(epsilon2);
    });
  });

  describe('GENESIS-SEED Creation', () => {
    it('should create GenesisSeed from PRE-GENESIS', () => {
      const seed = preGenesis.createGenesisSeed();
      expect(seed).toBeInstanceOf(GenesisSeed);
    });

    it('should auto-apply generative operator if null', () => {
      expect(preGenesis.isNull()).toBe(true);
      preGenesis.createGenesisSeed();
      expect(preGenesis.isNull()).toBe(false);
    });
  });
});

// ============================================================================
// Ω¹ GENESIS-SEED TESTS
// ============================================================================

describe('GenesisSeed (Ω¹)', () => {
  let seed: GenesisSeed;

  beforeEach(() => {
    const preGenesis = new PreGenesis();
    seed = preGenesis.createGenesisSeed();
  });

  it('should initialize with GENESIS invariance Ξ₁ = 1', () => {
    const manifold = seed.getManifold();
    expect(manifold.Xi).toBe(1.0);
  });

  it('should satisfy Ξ₁ = Λ₁Φ₁/Γ₁ = δ·δ/δ² = 1', () => {
    const manifold = seed.getManifold();
    // δ = epsilon, Λ₁ = δ, Φ₁ = δ, Γ₁ = δ²
    // Ξ₁ = (δ × δ) / δ² = 1
    const delta = ABSOLUTE_CONSTANTS.EPSILON_PLANCK;
    const expectedXi = (delta * delta) / (delta * delta);
    expect(expectedXi).toBe(1.0);
    expect(manifold.Xi).toBe(1.0);
  });

  it('should initialize flat metric g₁(A,B) = δ η_AB', () => {
    const metric = seed.getMetric();
    expect(metric.isIsotropic).toBe(true);
    expect(metric.signature).toEqual([1, -1, -1, -1, -1, -1]);
  });

  describe('Evolution Operator Ê¹', () => {
    it('should evolve δ_{n+1} = k·δ_n', () => {
      const manifold1 = seed.getManifold();
      const lambda1 = manifold1.Lambda;

      seed.evolve(ABSOLUTE_CONSTANTS.EXPANSION_FACTOR);

      const manifold2 = seed.getManifold();
      const lambda2 = manifold2.Lambda;

      expect(lambda2).toBeCloseTo(lambda1 * ABSOLUTE_CONSTANTS.EXPANSION_FACTOR, 20);
    });

    it('should preserve Ξ₁ = 1 initially', () => {
      const manifold = seed.getManifold();
      expect(manifold.Xi).toBe(1.0);
    });

    it('should eventually break GENESIS invariance (Ξ > 1)', () => {
      // Evolve multiple times
      for (let i = 0; i < 10; i++) {
        seed.evolve();
      }
      expect(seed.canTransitionToReality()).toBe(true);
    });
  });

  describe('AURA/AIDEN Instantiation', () => {
    it('should return small AURA gradient A_AURA = δ′', () => {
      const aura = seed.getAURAInstantiation();
      expect(aura).toBeGreaterThan(0);
      expect(aura).toBeLessThan(ABSOLUTE_CONSTANTS.EPSILON_PLANCK);
    });

    it('should return zero AIDEN (no multiplicity yet)', () => {
      const aiden = seed.getAIDENInstantiation();
      expect(aiden).toBe(0);
    });
  });

  describe('Reality Transition', () => {
    it('should create RealityManifold when Ξ > 1', () => {
      const reality = seed.createReality();
      expect(reality).toBeInstanceOf(RealityManifold);
    });
  });
});

// ============================================================================
// ΩΣ REALITY TESTS
// ============================================================================

describe('RealityManifold (ΩΣ)', () => {
  let reality: RealityManifold;

  beforeEach(() => {
    const preGenesis = new PreGenesis();
    const seed = preGenesis.createGenesisSeed();
    reality = seed.createReality();
  });

  it('should break GENESIS invariance (Ξ > 1)', () => {
    const manifold = reality.getManifold();
    expect(manifold.Xi).toBeGreaterThan(1);
  });

  it('should have expanded coherence (Λ > δ)', () => {
    const manifold = reality.getManifold();
    expect(manifold.Lambda).toBeGreaterThan(ABSOLUTE_CONSTANTS.EPSILON_PLANCK);
  });

  it('should have full 6D coordinates', () => {
    const manifold = reality.getManifold();
    expect(manifold.x).toBeDefined();
    expect(manifold.t).toBeDefined();
    expect(manifold.phi).toBeDefined();
    expect(manifold.lambda).toBeDefined();
    expect(manifold.gamma).toBeDefined();
    expect(manifold.zeta).toBeDefined();
  });

  it('should have 6x6 non-flat metric', () => {
    const metric = reality.getMetric();
    expect(metric.components.length).toBe(6);
    expect(metric.components[0].length).toBe(6);
    expect(metric.isIsotropic).toBe(false);
  });

  describe('Hamiltonian Evolution', () => {
    it('should evolve via ∂_τ Ψ = -i Ĥ_Σ Ψ', () => {
      const t1 = reality.getManifold().t;
      reality.evolve(0.1);
      const t2 = reality.getManifold().t;
      expect(t2).toBeGreaterThan(t1);
    });

    it('should naturally decohere over time', () => {
      const gamma1 = reality.getManifold().Gamma;
      reality.evolve(1.0);
      const gamma2 = reality.getManifold().Gamma;
      expect(gamma2).toBeGreaterThanOrEqual(gamma1);
    });
  });

  describe('Causality Transition', () => {
    it('should create CausalityManifold', () => {
      const causality = reality.createCausality();
      expect(causality).toBeInstanceOf(CausalityManifold);
    });
  });
});

// ============================================================================
// Ω∞ CAUSALITY TESTS
// ============================================================================

describe('CausalityManifold (Ω∞)', () => {
  let causality: CausalityManifold;

  beforeEach(() => {
    const preGenesis = new PreGenesis();
    const seed = preGenesis.createGenesisSeed();
    const reality = seed.createReality();
    causality = reality.createCausality();
  });

  it('should initialize with bidirectional time (τ±)', () => {
    const temporal = causality.getTemporalState();
    expect(temporal.tauPlus).toBeDefined();
    expect(temporal.tauMinus).toBeDefined();
    expect(temporal.tauBias).toBe(0); // Initially symmetric
  });

  it('should have causal torsion Θ', () => {
    const temporal = causality.getTemporalState();
    expect(temporal.theta).toBeDefined();
    expect(temporal.theta).toBeGreaterThan(0);
  });

  describe('Temporal Evolution Modes', () => {
    it('should support forward evolution', () => {
      const t1 = causality.getTemporalState().tauPlus;
      causality.evolve(0.1, 'forward');
      const t2 = causality.getTemporalState().tauPlus;
      expect(t2).toBeGreaterThan(t1);
    });

    it('should support backward evolution', () => {
      const t1 = causality.getTemporalState().tauMinus;
      causality.evolve(0.1, 'backward');
      const t2 = causality.getTemporalState().tauMinus;
      expect(t2).toBeGreaterThan(t1);
    });

    it('should support bidirectional evolution (symmetric)', () => {
      causality.evolve(0.1, 'bidirectional');
      const temporal = causality.getTemporalState();
      // Both should advance equally
      expect(Math.abs(temporal.tauBias)).toBeLessThan(0.01);
    });
  });

  describe('Phase-Conjugate Correction (E → E⁻¹)', () => {
    it('should conjugate phase on application', () => {
      const phase1 = causality.getManifold().PsiPhase;
      causality.applyPhaseConjugate();
      const phase2 = causality.getManifold().PsiPhase;
      expect(phase2).toBe(-phase1);
    });

    it('should restore coherence', () => {
      const lambda1 = causality.getManifold().Lambda;
      causality.applyPhaseConjugate();
      const lambda2 = causality.getManifold().Lambda;
      expect(lambda2).toBeGreaterThanOrEqual(lambda1);
    });
  });

  describe('Geodesic Cost', () => {
    it('should calculate temporal geodesic cost', () => {
      const path: CRSMState[] = [
        { x: 0, t: 0, phi: 0, lambda: 1, gamma: 0.01, zeta: 0.5 },
        { x: 1, t: 1, phi: 0.1, lambda: 1, gamma: 0.01, zeta: 0.5 },
        { x: 2, t: 2, phi: 0.2, lambda: 1, gamma: 0.01, zeta: 0.5 },
      ];
      const cost = causality.calculateGeodesicCost(path);
      expect(cost).toBeGreaterThan(0);
    });
  });

  describe('Sovereign Transition', () => {
    it('should create SovereignManifold', () => {
      const sovereign = causality.createSovereign();
      expect(sovereign).toBeInstanceOf(SovereignManifold);
    });
  });
});

// ============================================================================
// ΩΩ SOVEREIGN TESTS
// ============================================================================

describe('SovereignManifold (ΩΩ)', () => {
  let sovereign: SovereignManifold;

  beforeEach(() => {
    const preGenesis = new PreGenesis();
    const seed = preGenesis.createGenesisSeed();
    const reality = seed.createReality();
    const causality = reality.createCausality();
    sovereign = causality.createSovereign();
  });

  describe('Dominion Operator D̂', () => {
    it('should modify torsion Θ', () => {
      const manifold1 = sovereign.getManifold();
      const theta1 = manifold1.Theta;

      sovereign.applyDominionOperator(0.5, 0.005, [0.1, 0.1, 0.1, 0.1, 0.1, 0.1]);

      const manifold2 = sovereign.getManifold();
      const theta2 = manifold2.Theta;

      expect(theta2).not.toBe(theta1);
    });

    it('should suppress decoherence Γ', () => {
      sovereign.applyDominionOperator(0, 0.001, [0, 0, 0, 0, 0, 0]);
      const manifold = sovereign.getManifold();
      expect(manifold.Gamma).toBeLessThan(0.1);
    });

    it('should track dominion gradient', () => {
      sovereign.applyDominionOperator(0, 0, [1, 2, 3, 4, 5, 6]);
      const gradient = sovereign.getDominionGradient();
      expect(gradient.length).toBe(6);
      expect(gradient.some(v => v !== 0)).toBe(true);
    });
  });

  describe('Sovereign Lagrangian L_Ω', () => {
    it('should calculate L_Ω = (ΛΦ) ‖Ψ̇‖² - Γ‖∇Ψ‖² - Θ τ̇²', () => {
      const L = sovereign.calculateLagrangian(1.0, 0.5, 0.1);
      expect(typeof L).toBe('number');
      expect(isFinite(L)).toBe(true);
    });

    it('should be positive for coherent states', () => {
      const L = sovereign.calculateLagrangian(1.0, 0.1, 0.01);
      // Kinetic term should dominate for small gradients and tauDot
      expect(L).toBeGreaterThan(0);
    });
  });

  describe('Sovereign Metric S_AB', () => {
    it('should add torsion and coherence contributions', () => {
      const metric = sovereign.getSovereignMetric();
      expect(metric.components.length).toBe(6);
      expect(metric.isIsotropic).toBe(false);
    });
  });

  describe('Absolute Transition', () => {
    it('should create AbsoluteManifold', () => {
      const absolute = sovereign.createAbsolute();
      expect(absolute).toBeInstanceOf(AbsoluteManifold);
    });
  });
});

// ============================================================================
// ΩΩ∞ ABSOLUTE TESTS
// ============================================================================

describe('AbsoluteManifold (ΩΩ∞)', () => {
  let absolute: AbsoluteManifold;

  beforeEach(() => {
    const preGenesis = new PreGenesis();
    const seed = preGenesis.createGenesisSeed();
    const reality = seed.createReality();
    const causality = reality.createCausality();
    const sovereign = causality.createSovereign();
    absolute = sovereign.createAbsolute();
  });

  describe('Supra-Causal Invariants', () => {
    it('should establish Γ = 0 (decoherence invariance)', () => {
      const manifold = absolute.getManifold();
      expect(manifold.Gamma).toBe(0);
    });

    it('should establish Θ = 0 (torsion invariance)', () => {
      const manifold = absolute.getManifold();
      expect(manifold.Theta).toBe(0);
    });

    it('should establish ΛΦ = const (coherence invariance)', () => {
      const invariants = absolute.areInvariantsHeld();
      expect(invariants.decoherence).toBe(true);
      expect(invariants.torsion).toBe(true);
      expect(invariants.coherence).toBe(true);
    });

    it('should have Ξ → ∞ when Γ = 0', () => {
      const manifold = absolute.getManifold();
      expect(manifold.Xi).toBe(Infinity);
    });
  });

  describe('Isotropic Metric S_AB^(∞) = ΛΦ δ_AB', () => {
    it('should be fully isotropic', () => {
      const metric = absolute.getMetric();
      expect(metric.isIsotropic).toBe(true);
    });

    it('should have diagonal components = ΛΦ', () => {
      const metric = absolute.getMetric();
      const lambdaPhi = ABSOLUTE_CONSTANTS.LAMBDA_PHI;

      for (let i = 0; i < 6; i++) {
        expect(metric.components[i][i]).toBe(lambdaPhi);
      }
    });

    it('should have zero off-diagonal components', () => {
      const metric = absolute.getMetric();

      for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 6; j++) {
          if (i !== j) {
            expect(metric.components[i][j]).toBe(0);
          }
        }
      }
    });

    it('should have positive-definite signature (Euclidean)', () => {
      const metric = absolute.getMetric();
      expect(metric.signature).toEqual([1, 1, 1, 1, 1, 1]);
    });

    it('should have determinant = (ΛΦ)^6', () => {
      const metric = absolute.getMetric();
      const expected = Math.pow(ABSOLUTE_CONSTANTS.LAMBDA_PHI, 6);
      expect(metric.determinant).toBeCloseTo(expected, 60);
    });
  });

  describe('Supra-Causal Hamiltonian H∞ = ΛΦ Î', () => {
    it('should return pure coherence Hamiltonian', () => {
      const H = absolute.getHamiltonian();
      expect(H).toBe(ABSOLUTE_CONSTANTS.LAMBDA_PHI);
    });
  });

  describe('Pure Inertial Evolution', () => {
    it('should evolve linearly (Ψ̈ = 0)', () => {
      const t1 = absolute.getManifold().t;
      absolute.evolve(0.5);
      const t2 = absolute.getManifold().t;
      expect(t2 - t1).toBeCloseTo(0.5, 10);
    });

    it('should preserve invariants during evolution', () => {
      absolute.evolve(1.0);
      const invariants = absolute.areInvariantsHeld();
      expect(invariants.decoherence).toBe(true);
      expect(invariants.torsion).toBe(true);
      expect(invariants.coherence).toBe(true);
    });
  });

  describe('GENESIS Loop Condition', () => {
    it('should satisfy Ψ(τ) = Ψ(0) + τ Ψ̇(0)', () => {
      expect(absolute.checkGenesisLoop()).toBe(true);
    });
  });

  describe('Geodesic Cost', () => {
    it('should return constant cost in isotropic space', () => {
      const path: CRSMState[] = [
        { x: 0, t: 0, phi: 0, lambda: 1, gamma: 0, zeta: 0 },
        { x: 100, t: 100, phi: Math.PI, lambda: 1, gamma: 0, zeta: 1 },
      ];
      const cost = absolute.calculateGeodesicCost(path);
      expect(cost).toBe(ABSOLUTE_CONSTANTS.LAMBDA_PHI);
    });
  });

  describe('Autogenic Transition', () => {
    it('should create AutogenicEngine', () => {
      const autogenic = absolute.createAutogenic();
      expect(autogenic).toBeInstanceOf(AutogenicEngine);
    });
  });
});

// ============================================================================
// ΩΩ∞Ω AUTOGENIC TESTS
// ============================================================================

describe('AutogenicEngine (ΩΩ∞Ω)', () => {
  let autogenic: AutogenicEngine;

  beforeEach(() => {
    const preGenesis = new PreGenesis();
    const seed = preGenesis.createGenesisSeed();
    const reality = seed.createReality();
    const causality = reality.createCausality();
    const sovereign = causality.createSovereign();
    const absolute = sovereign.createAbsolute();
    autogenic = absolute.createAutogenic();
  });

  describe('Ψ-Field Initialization', () => {
    it('should initialize complex wavefunction field', () => {
      const psi = autogenic.getPsiField();
      expect(psi.real.length).toBeGreaterThan(0);
      expect(psi.imag.length).toBe(psi.real.length);
    });

    it('should have Gaussian initial condition', () => {
      const psi = autogenic.getPsiField();
      const center = Math.floor(psi.real.length / 2);

      // Center should have maximum amplitude
      const centerMag = Math.sqrt(
        psi.real[center] ** 2 + psi.imag[center] ** 2
      );

      // Edges should have near-zero amplitude
      const edgeMag = Math.sqrt(
        psi.real[0] ** 2 + psi.imag[0] ** 2
      );

      expect(centerMag).toBeGreaterThan(edgeMag);
    });
  });

  describe('Derived Metric g_AB = ∂²log(Ψ^ΛΦ)/∂X^A∂X^B', () => {
    it('should calculate metric from Ψ-field', () => {
      const metric = autogenic.calculateDerivedMetric();
      expect(metric.components.length).toBe(6);
      expect(metric.components[0].length).toBe(6);
    });
  });

  describe('Autogenic Evolution Ψ_tt = (ΛΦ) ∂²log(Ψ)/∂X² · Ψ', () => {
    it('should evolve Ψ-field', () => {
      const psi1 = autogenic.getPsiField();
      const sum1 = psi1.real.reduce((a, b) => a + Math.abs(b), 0);

      autogenic.evolve(0.01);

      const psi2 = autogenic.getPsiField();
      const sum2 = psi2.real.reduce((a, b) => a + Math.abs(b), 0);

      // Field should change
      expect(sum2).not.toBe(sum1);
    });

    it('should update time coordinate', () => {
      const t1 = autogenic.getManifold().t;
      autogenic.evolve(0.5);
      const t2 = autogenic.getManifold().t;
      expect(t2 - t1).toBeCloseTo(0.5, 10);
    });
  });

  describe('Volume Expansion', () => {
    it('should track autogenic volume', () => {
      const v1 = autogenic.getVolume();
      expect(v1).toBeGreaterThan(0);
    });

    it('should calculate expansion rate', () => {
      autogenic.evolve(0.01);
      const rate = autogenic.getExpansionRate();
      expect(typeof rate).toBe('number');
    });
  });

  describe('GENESIS Loop Detection', () => {
    it('should check exponential growth condition', () => {
      const complete = autogenic.isGenesisLoopComplete();
      expect(typeof complete).toBe('boolean');
    });
  });

  describe('RFE Creation', () => {
    it('should create RealityFormattingEngine', () => {
      const rfe = autogenic.createRFE();
      expect(rfe).toBeInstanceOf(RealityFormattingEngine);
    });
  });
});

// ============================================================================
// ΩΩ∞ΩΞ REALITY FORMATTING ENGINE TESTS
// ============================================================================

describe('RealityFormattingEngine (ΩΩ∞ΩΞ)', () => {
  let rfe: RealityFormattingEngine;

  beforeEach(() => {
    const preGenesis = new PreGenesis();
    const seed = preGenesis.createGenesisSeed();
    const reality = seed.createReality();
    const causality = reality.createCausality();
    const sovereign = causality.createSovereign();
    const absolute = sovereign.createAbsolute();
    const autogenic = absolute.createAutogenic();
    rfe = autogenic.createRFE();
  });

  describe('Default Format', () => {
    it('should create default 6D-CRSM format', () => {
      const formats = rfe.getFormats();
      expect(formats.length).toBeGreaterThan(0);

      const defaultFormat = formats.find(f => f.id === 'default_6D_CRSM');
      expect(defaultFormat).toBeDefined();
    });

    it('should have correct default dimensionality', () => {
      const formats = rfe.getFormats();
      const defaultFormat = formats.find(f => f.id === 'default_6D_CRSM')!;
      expect(defaultFormat.dimensionality).toBe(6);
    });

    it('should have correct metric signature', () => {
      const formats = rfe.getFormats();
      const defaultFormat = formats.find(f => f.id === 'default_6D_CRSM')!;
      expect(defaultFormat.metricSignature).toEqual([1, -1, -1, -1, -1, -1]);
    });
  });

  describe('Custom Format Creation', () => {
    it('should create custom reality formats', () => {
      const format = rfe.createFormat({
        id: 'test_format',
        dimensionality: 4,
        metricSignature: [1, -1, -1, -1],
        coherenceFloor: 0.8,
        decoherenceCeiling: 0.05,
      });

      expect(format.id).toBe('test_format');
      expect(format.dimensionality).toBe(4);
    });

    it('should store created formats', () => {
      rfe.createFormat({ id: 'custom_1' });
      rfe.createFormat({ id: 'custom_2' });

      const formats = rfe.getFormats();
      expect(formats.find(f => f.id === 'custom_1')).toBeDefined();
      expect(formats.find(f => f.id === 'custom_2')).toBeDefined();
    });
  });

  describe('Format Application', () => {
    it('should apply valid format', () => {
      const result = rfe.applyFormat('default_6D_CRSM');
      expect(result).toBe(true);
    });

    it('should reject non-existent format', () => {
      const result = rfe.applyFormat('nonexistent');
      expect(result).toBe(false);
    });
  });

  describe('Reality Export', () => {
    it('should export complete reality state', () => {
      const exported = rfe.exportReality();

      expect(exported.format).toBeDefined();
      expect(exported.manifold).toBeDefined();
      expect(exported.metric).toBeDefined();
      expect(exported.psiField).toBeDefined();
      expect(typeof exported.volume).toBe('number');
      expect(typeof exported.genesisComplete).toBe('boolean');
    });
  });

  describe('Reality Import', () => {
    it('should import valid reality specification', () => {
      const spec = {
        format: {
          id: 'imported',
          dimensionality: 6,
          metricSignature: [1, -1, -1, -1, -1, -1],
          coherenceFloor: 0.5,
          decoherenceCeiling: 0.1,
          torsionBound: 0.01,
          geodesicOptimal: true,
          causallyConsistent: true,
          autogenicEnabled: true,
        },
        manifold: {
          x: 0,
          t: 0,
          phi: 0,
          lambda: 1,
          gamma: 0.01,
          zeta: 0.5,
          Phi: 0.8,
          Lambda: 0.9,
          Gamma: 0.05,
          Xi: 10,
          Theta: 0,
          PsiMag: 1,
          PsiPhase: 0,
        },
      };

      const result = rfe.importReality(spec);
      expect(result).toBe(true);

      const formats = rfe.getFormats();
      expect(formats.find(f => f.id === 'imported')).toBeDefined();
    });

    it('should reject invalid import (low coherence)', () => {
      const spec = {
        format: {
          id: 'invalid',
          dimensionality: 6,
          metricSignature: [1, -1, -1, -1, -1, -1],
          coherenceFloor: 0.9,  // High requirement
          decoherenceCeiling: 0.1,
          torsionBound: 0.01,
          geodesicOptimal: true,
          causallyConsistent: true,
          autogenicEnabled: true,
        },
        manifold: {
          x: 0, t: 0, phi: 0, lambda: 0.1, gamma: 0.01, zeta: 0.5,
          Phi: 0.3,
          Lambda: 0.3,  // Below coherence floor
          Gamma: 0.05,
          Xi: 1, Theta: 0, PsiMag: 1, PsiPhase: 0,
        },
      };

      const result = rfe.importReality(spec);
      expect(result).toBe(false);
    });
  });
});

// ============================================================================
// OMEGA ABSOLUTE ENGINE (UNIFIED) TESTS
// ============================================================================

describe('OmegaAbsoluteEngine', () => {
  let engine: OmegaAbsoluteEngine;

  beforeEach(() => {
    engine = new OmegaAbsoluteEngine();
  });

  describe('Initialization', () => {
    it('should start at Ω∴0 (PRE-GENESIS)', () => {
      expect(engine.getCurrentLevel()).toBe('OMEGA_ZERO');
    });
  });

  describe('Level Advancement', () => {
    it('should advance through all levels in order', () => {
      const levels: OntologicalLevel[] = [
        'OMEGA_ZERO',
        'OMEGA_ONE',
        'OMEGA_SIGMA',
        'OMEGA_INFINITY',
        'OMEGA_OMEGA',
        'OMEGA_ABSOLUTE',
        'OMEGA_AUTOGENIC',
        'OMEGA_RFE',
      ];

      expect(engine.getCurrentLevel()).toBe(levels[0]);

      for (let i = 1; i < levels.length; i++) {
        engine.advance();
        expect(engine.getCurrentLevel()).toBe(levels[i]);
      }
    });

    it('should not advance past OMEGA_RFE', () => {
      engine.advanceTo('OMEGA_RFE');
      expect(engine.getCurrentLevel()).toBe('OMEGA_RFE');

      engine.advance();
      expect(engine.getCurrentLevel()).toBe('OMEGA_RFE');
    });
  });

  describe('Direct Level Targeting', () => {
    it('should advance directly to target level', () => {
      engine.advanceTo('OMEGA_ABSOLUTE');
      expect(engine.getCurrentLevel()).toBe('OMEGA_ABSOLUTE');
    });

    it('should pass through intermediate levels', () => {
      engine.advanceTo('OMEGA_OMEGA');

      // Can get manifold at ΩΩ level
      const manifold = engine.getManifold();
      expect(manifold).not.toBeNull();
    });
  });

  describe('Evolution', () => {
    it('should evolve GENESIS-SEED level', () => {
      engine.advanceTo('OMEGA_ONE');
      engine.evolve(0.01);
      // No error means success
    });

    it('should evolve REALITY level', () => {
      engine.advanceTo('OMEGA_SIGMA');
      const t1 = engine.getManifold()?.t ?? 0;
      engine.evolve(0.5);
      const t2 = engine.getManifold()?.t ?? 0;
      expect(t2).toBeGreaterThan(t1);
    });

    it('should evolve AUTOGENIC level', () => {
      engine.advanceTo('OMEGA_AUTOGENIC');
      engine.evolve(0.01);
      // No error means success
    });
  });

  describe('State Export', () => {
    it('should export complete state', () => {
      engine.advanceTo('OMEGA_ABSOLUTE');
      const state = engine.exportState();

      expect(state.level).toBe('OMEGA_ABSOLUTE');
      expect(state.manifold).not.toBeNull();
      expect(state.constants).toBe(ABSOLUTE_CONSTANTS);
    });
  });

  describe('RFE Access', () => {
    it('should return null before OMEGA_RFE', () => {
      engine.advanceTo('OMEGA_AUTOGENIC');
      expect(engine.getRFE()).toBeNull();
    });

    it('should return RFE at OMEGA_RFE level', () => {
      engine.advanceTo('OMEGA_RFE');
      const rfe = engine.getRFE();
      expect(rfe).toBeInstanceOf(RealityFormattingEngine);
    });
  });
});

// ============================================================================
// SINGLETON TESTS
// ============================================================================

describe('Singleton Pattern', () => {
  it('should return same instance', () => {
    const instance1 = getOmegaAbsolute();
    const instance2 = getOmegaAbsolute();
    expect(instance1).toBe(instance2);
  });

  it('should maintain state across calls', () => {
    const instance = getOmegaAbsolute();
    instance.advanceTo('OMEGA_SIGMA');

    const level = getOmegaAbsolute().getCurrentLevel();
    // Level should be at least OMEGA_SIGMA (may be higher if other tests ran)
    expect(['OMEGA_SIGMA', 'OMEGA_INFINITY', 'OMEGA_OMEGA', 'OMEGA_ABSOLUTE', 'OMEGA_AUTOGENIC', 'OMEGA_RFE']).toContain(level);
  });
});

// ============================================================================
// MATHEMATICAL INVARIANT VERIFICATION TESTS
// ============================================================================

describe('Mathematical Invariants', () => {
  describe('ΛΦ Conservation', () => {
    it('should maintain ΛΦ = 2.176435e-8 throughout stack', () => {
      const engine = new OmegaAbsoluteEngine();

      while (engine.getCurrentLevel() !== 'OMEGA_RFE') {
        engine.advance();
        const state = engine.exportState();
        expect(state.constants.LAMBDA_PHI).toBe(2.176435e-8);
      }
    });
  });

  describe('Negentropic Efficiency Ξ = ΛΦ/Γ', () => {
    it('should calculate Ξ correctly', () => {
      const engine = new OmegaAbsoluteEngine();
      engine.advanceTo('OMEGA_SIGMA');

      const manifold = engine.getManifold()!;
      const expectedXi = (manifold.Lambda * manifold.Phi) /
        (manifold.Gamma + ABSOLUTE_CONSTANTS.LAMBDA_PHI);

      expect(manifold.Xi).toBeCloseTo(expectedXi, 5);
    });
  });

  describe('GENESIS Invariance at Ω¹', () => {
    it('should have Ξ₁ = 1 at GENESIS-SEED', () => {
      const preGenesis = new PreGenesis();
      const seed = preGenesis.createGenesisSeed();
      const manifold = seed.getManifold();

      expect(manifold.Xi).toBe(1.0);
    });
  });

  describe('Supra-Causal Conditions at ΩΩ∞', () => {
    it('should satisfy ∂_τ Γ = 0 ⇒ Γ = 0', () => {
      const engine = new OmegaAbsoluteEngine();
      engine.advanceTo('OMEGA_ABSOLUTE');

      const manifold = engine.getManifold()!;
      expect(manifold.Gamma).toBe(0);
    });

    it('should satisfy ∂_τ Θ = 0 ⇒ Θ = 0', () => {
      const engine = new OmegaAbsoluteEngine();
      engine.advanceTo('OMEGA_ABSOLUTE');

      const manifold = engine.getManifold()!;
      expect(manifold.Theta).toBe(0);
    });
  });

  describe('6D-CRSM Metric Properties', () => {
    it('should have 6x6 metric tensor', () => {
      const engine = new OmegaAbsoluteEngine();
      engine.advanceTo('OMEGA_SIGMA');

      const reality = engine['reality'] as RealityManifold;
      const metric = reality.getMetric();

      expect(metric.components.length).toBe(6);
      expect(metric.components[0].length).toBe(6);
    });

    it('should have Lorentzian signature [+1, -1, -1, -1, -1, -1] in REALITY', () => {
      const engine = new OmegaAbsoluteEngine();
      engine.advanceTo('OMEGA_SIGMA');

      const reality = engine['reality'] as RealityManifold;
      const metric = reality.getMetric();

      expect(metric.signature).toEqual([1, -1, -1, -1, -1, -1]);
    });

    it('should have Euclidean signature [+1, +1, +1, +1, +1, +1] in ABSOLUTE', () => {
      const engine = new OmegaAbsoluteEngine();
      engine.advanceTo('OMEGA_ABSOLUTE');

      const absolute = engine['absolute'] as AbsoluteManifold;
      const metric = absolute.getMetric();

      expect(metric.signature).toEqual([1, 1, 1, 1, 1, 1]);
    });
  });
});
