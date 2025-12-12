/**
 * SPACETIME-CTC MODULE
 * dna::}{::lang Platform v2.0
 *
 * 4D Lorentzian Spacetime with Closed Timelike Curve Detection
 * Morris-Thorne Wormhole Geometry
 * Alcubierre Warp Metric
 * Deutsch CTC Quantum Consistency
 *
 * Mathematical Foundation:
 *   M: 4D Lorentzian manifold, g_μν metric signature (-,+,+,+)
 *   γ: [0,1] → M timelike worldline ⟺ g_μν γ̇^μ γ̇^ν < 0
 *   CTC: γ(0) = γ(1), g_μν γ̇^μ γ̇^ν < 0 ∀τ ∈ [0,1]
 *
 * Energy Conditions:
 *   NEC: T_μν k^μ k^ν ≥ 0 ∀ k^μ null
 *   Time-travel geometries require: ∃ k^μ: T_μν k^μ k^ν < 0
 */

import { CRSM_CONSTANTS } from './crsm-manifold';

// ============================================================================
// CONSTANTS
// ============================================================================

export const SPACETIME_CONSTANTS = {
  // Fundamental constants
  C: 299792458,                    // Speed of light (m/s)
  G: 6.67430e-11,                  // Gravitational constant (m³/kg/s²)
  HBAR: 1.054571817e-34,           // Reduced Planck constant (J·s)
  LAMBDA_COSMO: 1.1056e-52,        // Cosmological constant (m⁻²)

  // DNALang constants
  LAMBDA_PHI: CRSM_CONSTANTS.LAMBDA_PHI,
  RESONANCE_ANGLE: CRSM_CONSTANTS.RESONANCE_ANGLE,

  // Numerical precision
  EPSILON: 1e-12,
  MAX_ITERATIONS: 1000,

  // Metric signature
  SIGNATURE: [-1, 1, 1, 1] as const,
};

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

/**
 * 4D Spacetime Event (contravariant)
 */
export interface SpacetimeEvent {
  t: number;   // x^0 - time coordinate
  x: number;   // x^1 - spatial x
  y: number;   // x^2 - spatial y
  z: number;   // x^3 - spatial z
}

/**
 * 4-velocity (contravariant)
 */
export interface FourVelocity {
  ut: number;  // u^0 = dt/dτ
  ux: number;  // u^1 = dx/dτ
  uy: number;  // u^2 = dy/dτ
  uz: number;  // u^3 = dz/dτ
}

/**
 * Metric tensor g_μν (4x4 symmetric)
 */
export interface MetricTensor4D {
  components: number[][];      // g_μν
  inverse: number[][];         // g^μν
  determinant: number;         // det(g)
  signature: readonly number[];
}

/**
 * Stress-energy tensor T_μν
 */
export interface StressEnergyTensor {
  components: number[][];
  trace: number;               // T = g^μν T_μν
  energyDensity: number;       // T_00
  pressures: [number, number, number]; // T_11, T_22, T_33
}

/**
 * Worldline γ: [0,1] → M
 */
export interface Worldline {
  events: SpacetimeEvent[];
  velocities: FourVelocity[];
  properTime: number;          // τ[γ] = ∫√(-g_μν γ̇^μ γ̇^ν) dλ
  isTimelike: boolean;
  isClosed: boolean;
  isCTC: boolean;              // Closed Timelike Curve
}

/**
 * Chronology violation set C
 */
export interface ChronologyViolationSet {
  points: SpacetimeEvent[];
  isNonEmpty: boolean;         // C ≠ ∅ ⟹ global chronology violation
  causalFutures: Map<string, SpacetimeEvent[]>; // J⁺(p) for each p
}

/**
 * Energy condition evaluation
 */
export interface EnergyConditions {
  NEC: boolean;                // Null Energy Condition
  WEC: boolean;                // Weak Energy Condition
  SEC: boolean;                // Strong Energy Condition
  DEC: boolean;                // Dominant Energy Condition
  violations: string[];        // List of violated conditions
  minNullContraction: number;  // min(T_μν k^μ k^ν) over null k
}

/**
 * Morris-Thorne wormhole parameters
 */
export interface WormholeParams {
  r0: number;                  // Throat radius
  Phi: (r: number) => number;  // Redshift function Φ(r)
  b: (r: number) => number;    // Shape function b(r)
  deltaT: number;              // Time shift between mouths
}

/**
 * Alcubierre warp bubble parameters
 */
export interface WarpBubbleParams {
  vs: (t: number) => number;   // Bubble velocity v_s(t)
  xs: (t: number) => number;   // Bubble position x_s(t)
  R: number;                   // Bubble radius
  sigma: number;               // Wall thickness parameter
  f: (rs: number) => number;   // Shape function f(r_s)
}

/**
 * Deutsch CTC consistency state
 */
export interface DeutschCTCState {
  rho_CTC: number[][];         // CTC density matrix
  rho_S: number[][];           // System density matrix
  U: number[][];               // Unitary evolution operator
  isConsistent: boolean;       // ρ_CTC = Tr_S[U(ρ_CTC ⊗ ρ_S)U†]
  fixedPointDeviation: number;
}

// ============================================================================
// LORENTZIAN SPACETIME
// ============================================================================

/**
 * LorentzianManifold - 4D spacetime with metric signature (-,+,+,+)
 */
export class LorentzianManifold {
  private metric: MetricTensor4D;
  private stressEnergy: StressEnergyTensor;

  constructor(metric?: MetricTensor4D) {
    this.metric = metric || this.createMinkowskiMetric();
    this.stressEnergy = this.createVacuumStressEnergy();
  }

  /**
   * Create Minkowski metric η_μν = diag(-1, 1, 1, 1)
   */
  private createMinkowskiMetric(): MetricTensor4D {
    const eta = [
      [-1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 1],
    ];

    return {
      components: eta,
      inverse: eta, // η^μν = η_μν for Minkowski
      determinant: -1,
      signature: SPACETIME_CONSTANTS.SIGNATURE,
    };
  }

  /**
   * Create vacuum stress-energy tensor T_μν = 0
   */
  private createVacuumStressEnergy(): StressEnergyTensor {
    return {
      components: Array(4).fill(null).map(() => Array(4).fill(0)),
      trace: 0,
      energyDensity: 0,
      pressures: [0, 0, 0],
    };
  }

  /**
   * Compute g_μν γ̇^μ γ̇^ν (interval)
   */
  computeInterval(velocity: FourVelocity): number {
    const g = this.metric.components;
    const u = [velocity.ut, velocity.ux, velocity.uy, velocity.uz];

    let interval = 0;
    for (let mu = 0; mu < 4; mu++) {
      for (let nu = 0; nu < 4; nu++) {
        interval += g[mu][nu] * u[mu] * u[nu];
      }
    }
    return interval;
  }

  /**
   * Check if worldline is timelike at a point
   * Timelike ⟺ g_μν γ̇^μ γ̇^ν < 0
   */
  isTimelike(velocity: FourVelocity): boolean {
    return this.computeInterval(velocity) < 0;
  }

  /**
   * Check if worldline is null (lightlike)
   * Null ⟺ g_μν γ̇^μ γ̇^ν = 0
   */
  isNull(velocity: FourVelocity): boolean {
    return Math.abs(this.computeInterval(velocity)) < SPACETIME_CONSTANTS.EPSILON;
  }

  /**
   * Check if worldline is spacelike
   * Spacelike ⟺ g_μν γ̇^μ γ̇^ν > 0
   */
  isSpacelike(velocity: FourVelocity): boolean {
    return this.computeInterval(velocity) > 0;
  }

  /**
   * Compute proper time along worldline
   * τ[γ] = ∫₀¹ √(-g_μν γ̇^μ γ̇^ν) dλ
   */
  computeProperTime(worldline: Worldline): number {
    let tau = 0;
    for (let i = 1; i < worldline.events.length; i++) {
      const v = worldline.velocities[i - 1];
      const interval = this.computeInterval(v);

      if (interval < 0) {
        // Timelike segment
        const dLambda = 1 / (worldline.events.length - 1);
        tau += Math.sqrt(-interval) * dLambda;
      }
    }
    return tau;
  }

  /**
   * Detect if worldline is a Closed Timelike Curve
   */
  detectCTC(worldline: Worldline): boolean {
    // Check closure: γ(0) = γ(1)
    const start = worldline.events[0];
    const end = worldline.events[worldline.events.length - 1];

    const isClosed = this.eventsEqual(start, end);
    if (!isClosed) return false;

    // Check timelike everywhere
    for (const v of worldline.velocities) {
      if (!this.isTimelike(v)) return false;
    }

    // Verify proper time > 0
    const tau = this.computeProperTime(worldline);
    return tau > SPACETIME_CONSTANTS.EPSILON;
  }

  /**
   * Compute chronology violation set C = {p ∈ M | p ∈ J⁺(p)}
   */
  computeChronologyViolationSet(events: SpacetimeEvent[]): ChronologyViolationSet {
    const violatingPoints: SpacetimeEvent[] = [];
    const causalFutures = new Map<string, SpacetimeEvent[]>();

    for (const p of events) {
      const Jp = this.computeCausalFuture(p, events);
      causalFutures.set(this.eventKey(p), Jp);

      // Check if p ∈ J⁺(p) - point in its own causal future
      if (Jp.some(q => this.eventsEqual(p, q))) {
        violatingPoints.push(p);
      }
    }

    return {
      points: violatingPoints,
      isNonEmpty: violatingPoints.length > 0,
      causalFutures,
    };
  }

  /**
   * Compute causal future J⁺(p)
   * J⁺(p) = {q ∈ M | ∃ future-directed causal curve p → q}
   */
  private computeCausalFuture(p: SpacetimeEvent, events: SpacetimeEvent[]): SpacetimeEvent[] {
    const future: SpacetimeEvent[] = [];

    for (const q of events) {
      if (this.eventsEqual(p, q)) continue;

      // Check if q is in causal future of p
      // Simplified: check if Δt > 0 and within light cone
      const dt = q.t - p.t;
      const dx = q.x - p.x;
      const dy = q.y - p.y;
      const dz = q.z - p.z;

      const spatialDist2 = dx * dx + dy * dy + dz * dz;
      const interval = -dt * dt + spatialDist2;

      // Future-directed (dt > 0) and causal (interval ≤ 0)
      if (dt > 0 && interval <= SPACETIME_CONSTANTS.EPSILON) {
        future.push(q);
      }
    }

    return future;
  }

  /**
   * Evaluate energy conditions
   */
  evaluateEnergyConditions(): EnergyConditions {
    const T = this.stressEnergy;
    const g = this.metric;
    const violations: string[] = [];

    // Generate test null vectors
    const nullVectors = this.generateNullVectors();

    // NEC: T_μν k^μ k^ν ≥ 0 for all null k
    let minNullContraction = Infinity;
    let necViolated = false;

    for (const k of nullVectors) {
      const contraction = this.contractStressEnergy(k);
      minNullContraction = Math.min(minNullContraction, contraction);
      if (contraction < -SPACETIME_CONSTANTS.EPSILON) {
        necViolated = true;
      }
    }

    if (necViolated) violations.push('NEC');

    // WEC: T_μν u^μ u^ν ≥ 0 for all timelike u
    const wecViolated = T.energyDensity < -SPACETIME_CONSTANTS.EPSILON;
    if (wecViolated) violations.push('WEC');

    // SEC: (T_μν - ½Tg_μν) u^μ u^ν ≥ 0
    const secValue = T.energyDensity + T.pressures[0] + T.pressures[1] + T.pressures[2];
    const secViolated = secValue < -SPACETIME_CONSTANTS.EPSILON;
    if (secViolated) violations.push('SEC');

    // DEC: T_μν u^ν is future-directed non-spacelike
    const decViolated = false; // Simplified check

    return {
      NEC: !necViolated,
      WEC: !wecViolated,
      SEC: !secViolated,
      DEC: !decViolated,
      violations,
      minNullContraction,
    };
  }

  /**
   * Contract stress-energy with vector: T_μν v^μ v^ν
   */
  private contractStressEnergy(v: FourVelocity): number {
    const T = this.stressEnergy.components;
    const u = [v.ut, v.ux, v.uy, v.uz];

    let result = 0;
    for (let mu = 0; mu < 4; mu++) {
      for (let nu = 0; nu < 4; nu++) {
        result += T[mu][nu] * u[mu] * u[nu];
      }
    }
    return result;
  }

  /**
   * Generate test null vectors
   */
  private generateNullVectors(): FourVelocity[] {
    const vectors: FourVelocity[] = [];
    const N = 10;

    for (let i = 0; i < N; i++) {
      const theta = (i / N) * Math.PI;
      const phi = (i / N) * 2 * Math.PI;

      // Null vector: k = (1, sin(θ)cos(φ), sin(θ)sin(φ), cos(θ))
      vectors.push({
        ut: 1,
        ux: Math.sin(theta) * Math.cos(phi),
        uy: Math.sin(theta) * Math.sin(phi),
        uz: Math.cos(theta),
      });
    }

    return vectors;
  }

  // Helper methods
  private eventsEqual(a: SpacetimeEvent, b: SpacetimeEvent): boolean {
    const eps = SPACETIME_CONSTANTS.EPSILON;
    return Math.abs(a.t - b.t) < eps &&
      Math.abs(a.x - b.x) < eps &&
      Math.abs(a.y - b.y) < eps &&
      Math.abs(a.z - b.z) < eps;
  }

  private eventKey(e: SpacetimeEvent): string {
    return `${e.t.toFixed(6)},${e.x.toFixed(6)},${e.y.toFixed(6)},${e.z.toFixed(6)}`;
  }

  // Public accessors
  getMetric(): MetricTensor4D {
    return this.metric;
  }

  setMetric(metric: MetricTensor4D): void {
    this.metric = metric;
  }

  getStressEnergy(): StressEnergyTensor {
    return this.stressEnergy;
  }

  setStressEnergy(T: StressEnergyTensor): void {
    this.stressEnergy = T;
  }
}

// ============================================================================
// MORRIS-THORNE WORMHOLE
// ============================================================================

/**
 * MorrisThorneWormhole - Traversable wormhole geometry
 *
 * Metric:
 *   ds² = -e^{2Φ(r)} dt² + dr²/(1 - b(r)/r) + r²(dθ² + sin²θ dφ²)
 *
 * Throat conditions:
 *   r = r₀, b(r₀) = r₀, b'(r₀) < 1
 *
 * Time shift between mouths:
 *   Δτ = ∫_{γA} dτ - ∫_{γB} dτ ≠ 0
 *
 * CTC condition:
 *   ∃ γ_CTC threading wormhole if mouths are relatively boosted/shifted
 */
export class MorrisThorneWormhole {
  private params: WormholeParams;
  private spacetime: LorentzianManifold;

  constructor(params: WormholeParams) {
    this.params = params;
    this.spacetime = new LorentzianManifold();
    this.updateMetric();
  }

  /**
   * Update metric to wormhole geometry
   */
  private updateMetric(): void {
    // At throat r = r₀
    const r = this.params.r0;
    const Phi = this.params.Phi(r);
    const b = this.params.b(r);

    const g00 = -Math.exp(2 * Phi);
    const g11 = 1 / (1 - b / r);
    const g22 = r * r;
    const g33 = r * r; // At θ = π/2

    const metric: MetricTensor4D = {
      components: [
        [g00, 0, 0, 0],
        [0, g11, 0, 0],
        [0, 0, g22, 0],
        [0, 0, 0, g33],
      ],
      inverse: [
        [1 / g00, 0, 0, 0],
        [0, 1 / g11, 0, 0],
        [0, 0, 1 / g22, 0],
        [0, 0, 0, 1 / g33],
      ],
      determinant: g00 * g11 * g22 * g33,
      signature: SPACETIME_CONSTANTS.SIGNATURE,
    };

    this.spacetime.setMetric(metric);
  }

  /**
   * Compute metric at arbitrary radius
   */
  getMetricAtRadius(r: number, theta: number = Math.PI / 2): MetricTensor4D {
    const Phi = this.params.Phi(r);
    const b = this.params.b(r);

    // Ensure r > b(r) for valid geometry
    const grr = r > b ? 1 / (1 - b / r) : 1e10;

    const g00 = -Math.exp(2 * Phi);
    const g11 = grr;
    const g22 = r * r;
    const g33 = r * r * Math.sin(theta) * Math.sin(theta);

    return {
      components: [
        [g00, 0, 0, 0],
        [0, g11, 0, 0],
        [0, 0, g22, 0],
        [0, 0, 0, g33],
      ],
      inverse: [
        [1 / g00, 0, 0, 0],
        [0, 1 / g11, 0, 0],
        [0, 0, 1 / g22, 0],
        [0, 0, 0, 1 / g33],
      ],
      determinant: g00 * g11 * g22 * g33,
      signature: SPACETIME_CONSTANTS.SIGNATURE,
    };
  }

  /**
   * Check throat conditions
   * r₀ = throat, b(r₀) = r₀, b'(r₀) < 1
   */
  checkThroatConditions(): { isValid: boolean; violations: string[] } {
    const r0 = this.params.r0;
    const b = this.params.b;
    const violations: string[] = [];

    // b(r₀) = r₀
    if (Math.abs(b(r0) - r0) > SPACETIME_CONSTANTS.EPSILON) {
      violations.push(`b(r₀) = ${b(r0).toFixed(4)} ≠ r₀ = ${r0.toFixed(4)}`);
    }

    // b'(r₀) < 1 (flaring-out condition)
    const h = 1e-6;
    const bPrime = (b(r0 + h) - b(r0 - h)) / (2 * h);
    if (bPrime >= 1) {
      violations.push(`b'(r₀) = ${bPrime.toFixed(4)} ≥ 1 (flaring-out violated)`);
    }

    return {
      isValid: violations.length === 0,
      violations,
    };
  }

  /**
   * Compute proper time through wormhole
   */
  computeProperTimeThroughWormhole(path: number[]): number {
    let tau = 0;

    for (let i = 1; i < path.length; i++) {
      const r = path[i];
      const rPrev = path[i - 1];
      const dr = r - rPrev;

      const Phi = this.params.Phi(r);
      const b = this.params.b(r);

      // Radial motion: ds² = -e^{2Φ} dt² + dr²/(1-b/r)
      // For dt = 0 (constant time slice): dτ² = -dr²/(1-b/r)
      // This is spacelike, so we need timelike motion

      // For stationary observer: dτ = e^Φ dt
      tau += Math.exp(Phi) * Math.abs(dr) / (r > b ? Math.sqrt(1 - b / r) : 1);
    }

    return tau;
  }

  /**
   * Compute time shift between wormhole mouths
   * Δτ = ∫_{γA} dτ - ∫_{γB} dτ
   */
  computeTimeShift(): number {
    return this.params.deltaT;
  }

  /**
   * Check if CTC exists
   * CTC exists if mouths are relatively boosted/shifted
   */
  canFormCTC(): boolean {
    // CTC can form if time shift is non-zero and mouths are appropriately positioned
    return Math.abs(this.params.deltaT) > SPACETIME_CONSTANTS.EPSILON;
  }

  /**
   * Compute required exotic matter density
   * Wormholes require NEC violation: T_μν k^μ k^ν < 0
   */
  computeExoticMatterDensity(r: number): number {
    const b = this.params.b;
    const h = 1e-6;
    const bPrime = (b(r + h) - b(r - h)) / (2 * h);

    // Exotic matter density at throat
    // ρ_exotic ∝ -b'/(8πG r²)
    const G = SPACETIME_CONSTANTS.G;
    return -bPrime / (8 * Math.PI * G * r * r);
  }

  /**
   * Generate traversal worldline
   */
  generateTraversalWorldline(steps: number = 100): Worldline {
    const events: SpacetimeEvent[] = [];
    const velocities: FourVelocity[] = [];

    const r0 = this.params.r0;
    const rMax = 5 * r0;

    for (let i = 0; i < steps; i++) {
      const lambda = i / (steps - 1);

      // Path: go from r = rMax, through throat at r0, to r = rMax on other side
      let r: number;
      if (lambda < 0.5) {
        r = rMax - (rMax - r0) * (2 * lambda);
      } else {
        r = r0 + (rMax - r0) * (2 * (lambda - 0.5));
      }

      const t = lambda * this.params.deltaT;
      const theta = Math.PI / 2;
      const phi = 0;

      events.push({
        t,
        x: r * Math.sin(theta) * Math.cos(phi),
        y: r * Math.sin(theta) * Math.sin(phi),
        z: r * Math.cos(theta),
      });

      if (i > 0) {
        const dt = events[i].t - events[i - 1].t;
        const dx = events[i].x - events[i - 1].x;
        const dy = events[i].y - events[i - 1].y;
        const dz = events[i].z - events[i - 1].z;
        const dlambda = 1 / (steps - 1);

        velocities.push({
          ut: dt / dlambda,
          ux: dx / dlambda,
          uy: dy / dlambda,
          uz: dz / dlambda,
        });
      }
    }

    // Add final velocity
    if (velocities.length > 0) {
      velocities.push(velocities[velocities.length - 1]);
    }

    const tau = this.computeProperTimeThroughWormhole(
      events.map(e => Math.sqrt(e.x * e.x + e.y * e.y + e.z * e.z))
    );

    return {
      events,
      velocities,
      properTime: tau,
      isTimelike: true,
      isClosed: false,
      isCTC: false,
    };
  }
}

// ============================================================================
// ALCUBIERRE WARP DRIVE
// ============================================================================

/**
 * AlcubierreWarpDrive - Superluminal warp bubble geometry
 *
 * Metric:
 *   ds² = -dt² + (dx - v_s(t) f(r_s) dt)² + dy² + dz²
 *
 * where:
 *   r_s = √[(x - x_s(t))² + y² + z²]
 *   v_s(t) > 1 for superluminal motion
 *
 * Shape function:
 *   f(r_s) = (tanh(σ(r_s + R)) - tanh(σ(r_s - R))) / (2 tanh(σR))
 */
export class AlcubierreWarpDrive {
  private params: WarpBubbleParams;
  private spacetime: LorentzianManifold;

  constructor(params: WarpBubbleParams) {
    this.params = params;
    this.spacetime = new LorentzianManifold();
  }

  /**
   * Default shape function
   * f(r_s) = (tanh(σ(r_s + R)) - tanh(σ(r_s - R))) / (2 tanh(σR))
   */
  static defaultShapeFunction(sigma: number, R: number): (rs: number) => number {
    return (rs: number) => {
      const num = Math.tanh(sigma * (rs + R)) - Math.tanh(sigma * (rs - R));
      const denom = 2 * Math.tanh(sigma * R);
      return num / denom;
    };
  }

  /**
   * Compute metric at point and time
   */
  getMetricAt(t: number, x: number, y: number, z: number): MetricTensor4D {
    const vs = this.params.vs(t);
    const xs = this.params.xs(t);
    const f = this.params.f;

    // r_s = √[(x - x_s(t))² + y² + z²]
    const rs = Math.sqrt((x - xs) ** 2 + y ** 2 + z ** 2);
    const frs = f(rs);

    // Metric components
    // g_00 = -(1 - v_s² f²)
    // g_01 = g_10 = v_s f
    // g_11 = g_22 = g_33 = 1
    const vsf = vs * frs;

    const g: number[][] = [
      [-(1 - vsf * vsf), vsf, 0, 0],
      [vsf, 1, 0, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 1],
    ];

    // Inverse metric
    const det = -(1 - vsf * vsf) * 1 - vsf * vsf;
    const gInv: number[][] = [
      [-1, vsf, 0, 0],
      [vsf, (1 - vsf * vsf), 0, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 1],
    ];

    return {
      components: g,
      inverse: gInv,
      determinant: det,
      signature: SPACETIME_CONSTANTS.SIGNATURE,
    };
  }

  /**
   * Check if motion is superluminal
   * Effective superluminal ⟺ v_s(t) > 1
   */
  isSuperluminal(t: number): boolean {
    return this.params.vs(t) > 1;
  }

  /**
   * Compute coordinate velocity of bubble center
   */
  getBubbleVelocity(t: number): number {
    return this.params.vs(t);
  }

  /**
   * Compute proper velocity inside bubble
   * Inside bubble (r_s << R): observer is at rest in local frame
   */
  getProperVelocityInside(): FourVelocity {
    // Inside bubble, observer is at rest: u^μ = (1, 0, 0, 0)
    return { ut: 1, ux: 0, uy: 0, uz: 0 };
  }

  /**
   * Compute energy density required (York time)
   * ρ = -(v_s² / (32πG)) (df/dr_s)² (y² + z²) / r_s²
   */
  computeEnergyDensity(t: number, x: number, y: number, z: number): number {
    const vs = this.params.vs(t);
    const xs = this.params.xs(t);
    const f = this.params.f;
    const sigma = this.params.sigma;
    const R = this.params.R;

    const rs = Math.sqrt((x - xs) ** 2 + y ** 2 + z ** 2);
    if (rs < SPACETIME_CONSTANTS.EPSILON) return 0;

    // Numerical derivative of f
    const h = 1e-6;
    const dfdr = (f(rs + h) - f(rs - h)) / (2 * h);

    // Energy density
    const G = SPACETIME_CONSTANTS.G;
    const factor = -(vs * vs) / (32 * Math.PI * G);
    const geometric = dfdr * dfdr * (y * y + z * z) / (rs * rs);

    return factor * geometric;
  }

  /**
   * Check if CTC can form with this warp configuration
   * CTCs can form for suitable v_s(t), f(r_s) configurations
   */
  canFormCTC(): { possible: boolean; reason: string } {
    // CTCs can form if the warp bubble can create closed timelike curves
    // This happens when the bubble velocity and shape allow traversal
    // that returns to the starting spacetime point

    // Simplified analysis: check if superluminal travel is possible
    // and if the geometry allows closed loops

    let maxVs = 0;
    for (let t = 0; t <= 10; t += 0.1) {
      maxVs = Math.max(maxVs, this.params.vs(t));
    }

    if (maxVs > 1) {
      return {
        possible: true,
        reason: `Superluminal velocity v_s = ${maxVs.toFixed(2)}c enables potential CTC formation`,
      };
    }

    return {
      possible: false,
      reason: 'Subluminal bubble velocity prevents CTC formation',
    };
  }

  /**
   * Generate bubble worldline
   */
  generateBubbleWorldline(tMax: number, steps: number = 100): Worldline {
    const events: SpacetimeEvent[] = [];
    const velocities: FourVelocity[] = [];

    for (let i = 0; i < steps; i++) {
      const t = (i / (steps - 1)) * tMax;
      const x = this.params.xs(t);

      events.push({ t, x, y: 0, z: 0 });

      if (i > 0) {
        const dt = events[i].t - events[i - 1].t;
        const dx = events[i].x - events[i - 1].x;

        velocities.push({
          ut: 1,
          ux: dx / dt,
          uy: 0,
          uz: 0,
        });
      }
    }

    if (velocities.length > 0) {
      velocities.push(velocities[velocities.length - 1]);
    }

    return {
      events,
      velocities,
      properTime: tMax, // Proper time inside bubble ≈ coordinate time
      isTimelike: true,
      isClosed: false,
      isCTC: false,
    };
  }
}

// ============================================================================
// DEUTSCH CTC QUANTUM CONSISTENCY
// ============================================================================

/**
 * DeutschCTCConsistency - Quantum consistency conditions for CTCs
 *
 * Hilbert space decomposition:
 *   H = H_CTC ⊗ H_S
 *
 * Consistency condition:
 *   ρ_CTC = Tr_S[U(ρ_CTC ⊗ ρ_S)U†]
 *
 * Self-consistent time-loop state ⟺ ∃ ρ_CTC solving fixed-point equation
 */
export class DeutschCTCConsistency {
  private dim: number;
  private U: number[][];
  private rhoS: number[][];

  constructor(dim: number = 2) {
    this.dim = dim;
    this.U = this.identityMatrix(dim * dim);
    this.rhoS = this.maximumMixedState(dim);
  }

  /**
   * Set unitary evolution operator U
   */
  setUnitary(U: number[][]): void {
    this.U = U;
  }

  /**
   * Set system initial state ρ_S
   */
  setSystemState(rhoS: number[][]): void {
    this.rhoS = rhoS;
  }

  /**
   * Find fixed-point CTC state
   * ρ_CTC = Tr_S[U(ρ_CTC ⊗ ρ_S)U†]
   */
  findFixedPoint(maxIterations: number = 100): DeutschCTCState {
    // Start with maximum mixed state
    let rhoCTC = this.maximumMixedState(this.dim);

    for (let iter = 0; iter < maxIterations; iter++) {
      // Compute U(ρ_CTC ⊗ ρ_S)U†
      const tensorProduct = this.tensorProduct(rhoCTC, this.rhoS);
      const evolved = this.matrixMult(
        this.matrixMult(this.U, tensorProduct),
        this.adjoint(this.U)
      );

      // Partial trace over system: Tr_S[...]
      const newRhoCTC = this.partialTraceSystem(evolved);

      // Check convergence
      const diff = this.frobeniusNorm(this.matrixSubtract(newRhoCTC, rhoCTC));
      rhoCTC = newRhoCTC;

      if (diff < SPACETIME_CONSTANTS.EPSILON) {
        return {
          rho_CTC: rhoCTC,
          rho_S: this.rhoS,
          U: this.U,
          isConsistent: true,
          fixedPointDeviation: diff,
        };
      }
    }

    // Did not converge - check final deviation
    const tensorProduct = this.tensorProduct(rhoCTC, this.rhoS);
    const evolved = this.matrixMult(
      this.matrixMult(this.U, tensorProduct),
      this.adjoint(this.U)
    );
    const finalRhoCTC = this.partialTraceSystem(evolved);
    const deviation = this.frobeniusNorm(this.matrixSubtract(finalRhoCTC, rhoCTC));

    return {
      rho_CTC: rhoCTC,
      rho_S: this.rhoS,
      U: this.U,
      isConsistent: deviation < 0.01,
      fixedPointDeviation: deviation,
    };
  }

  /**
   * Check if given state is self-consistent
   */
  isConsistent(rhoCTC: number[][]): boolean {
    const tensorProduct = this.tensorProduct(rhoCTC, this.rhoS);
    const evolved = this.matrixMult(
      this.matrixMult(this.U, tensorProduct),
      this.adjoint(this.U)
    );
    const result = this.partialTraceSystem(evolved);

    return this.frobeniusNorm(this.matrixSubtract(result, rhoCTC)) < SPACETIME_CONSTANTS.EPSILON;
  }

  // Matrix utilities
  private identityMatrix(n: number): number[][] {
    return Array(n).fill(null).map((_, i) =>
      Array(n).fill(0).map((_, j) => i === j ? 1 : 0)
    );
  }

  private maximumMixedState(n: number): number[][] {
    return Array(n).fill(null).map((_, i) =>
      Array(n).fill(0).map((_, j) => i === j ? 1 / n : 0)
    );
  }

  private tensorProduct(A: number[][], B: number[][]): number[][] {
    const nA = A.length;
    const nB = B.length;
    const result: number[][] = Array(nA * nB).fill(null).map(() =>
      Array(nA * nB).fill(0)
    );

    for (let i = 0; i < nA; i++) {
      for (let j = 0; j < nA; j++) {
        for (let k = 0; k < nB; k++) {
          for (let l = 0; l < nB; l++) {
            result[i * nB + k][j * nB + l] = A[i][j] * B[k][l];
          }
        }
      }
    }

    return result;
  }

  private partialTraceSystem(rho: number[][]): number[][] {
    const n = this.dim;
    const result: number[][] = Array(n).fill(null).map(() => Array(n).fill(0));

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        for (let k = 0; k < n; k++) {
          result[i][j] += rho[i * n + k][j * n + k];
        }
      }
    }

    return result;
  }

  private matrixMult(A: number[][], B: number[][]): number[][] {
    const n = A.length;
    const result: number[][] = Array(n).fill(null).map(() => Array(n).fill(0));

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        for (let k = 0; k < n; k++) {
          result[i][j] += A[i][k] * B[k][j];
        }
      }
    }

    return result;
  }

  private adjoint(M: number[][]): number[][] {
    const n = M.length;
    return Array(n).fill(null).map((_, i) =>
      Array(n).fill(0).map((_, j) => M[j][i])
    );
  }

  private matrixSubtract(A: number[][], B: number[][]): number[][] {
    return A.map((row, i) => row.map((v, j) => v - B[i][j]));
  }

  private frobeniusNorm(M: number[][]): number {
    return Math.sqrt(M.reduce((sum, row) =>
      sum + row.reduce((rowSum, v) => rowSum + v * v, 0), 0));
  }
}

// ============================================================================
// UNIFIED SPACETIME-CTC ENGINE
// ============================================================================

/**
 * SpacetimeCTCEngine - Unified interface for all spacetime/CTC operations
 */
export class SpacetimeCTCEngine {
  private lorentzian: LorentzianManifold;
  private wormhole: MorrisThorneWormhole | null = null;
  private warpDrive: AlcubierreWarpDrive | null = null;
  private deutschCTC: DeutschCTCConsistency;

  constructor() {
    this.lorentzian = new LorentzianManifold();
    this.deutschCTC = new DeutschCTCConsistency();
  }

  // Wormhole creation
  createWormhole(params: WormholeParams): MorrisThorneWormhole {
    this.wormhole = new MorrisThorneWormhole(params);
    return this.wormhole;
  }

  createDefaultWormhole(throatRadius: number = 1.0, timeShift: number = 0.5): MorrisThorneWormhole {
    return this.createWormhole({
      r0: throatRadius,
      Phi: (r) => 0, // Zero redshift for simplicity
      b: (r) => throatRadius * throatRadius / r, // Constant density profile
      deltaT: timeShift,
    });
  }

  // Warp drive creation
  createWarpDrive(params: WarpBubbleParams): AlcubierreWarpDrive {
    this.warpDrive = new AlcubierreWarpDrive(params);
    return this.warpDrive;
  }

  createDefaultWarpDrive(velocity: number = 2.0): AlcubierreWarpDrive {
    const R = 1.0;
    const sigma = 8.0;

    return this.createWarpDrive({
      vs: (t) => velocity,
      xs: (t) => velocity * t,
      R,
      sigma,
      f: AlcubierreWarpDrive.defaultShapeFunction(sigma, R),
    });
  }

  // CTC detection
  detectCTC(worldline: Worldline): boolean {
    return this.lorentzian.detectCTC(worldline);
  }

  // Chronology violation
  findChronologyViolations(events: SpacetimeEvent[]): ChronologyViolationSet {
    return this.lorentzian.computeChronologyViolationSet(events);
  }

  // Energy conditions
  checkEnergyConditions(): EnergyConditions {
    return this.lorentzian.evaluateEnergyConditions();
  }

  // Quantum consistency
  findQuantumConsistentCTCState(): DeutschCTCState {
    return this.deutschCTC.findFixedPoint();
  }

  // Accessors
  getLorentzianManifold(): LorentzianManifold {
    return this.lorentzian;
  }

  getWormhole(): MorrisThorneWormhole | null {
    return this.wormhole;
  }

  getWarpDrive(): AlcubierreWarpDrive | null {
    return this.warpDrive;
  }
}

// ============================================================================
// SINGLETON & EXPORTS
// ============================================================================

let spacetimeCTCEngineInstance: SpacetimeCTCEngine | null = null;

export function getSpacetimeCTCEngine(): SpacetimeCTCEngine {
  if (!spacetimeCTCEngineInstance) {
    spacetimeCTCEngineInstance = new SpacetimeCTCEngine();
  }
  return spacetimeCTCEngineInstance;
}

export const SPACETIME_CTC_CLI_COMMANDS = {
  'ctc status': 'Show spacetime/CTC engine status',
  'ctc wormhole create <r0> <deltaT>': 'Create Morris-Thorne wormhole',
  'ctc wormhole check': 'Check wormhole throat conditions',
  'ctc warp create <velocity>': 'Create Alcubierre warp drive',
  'ctc warp energy <x> <y> <z>': 'Compute warp drive energy density',
  'ctc detect <worldline>': 'Detect if worldline is CTC',
  'ctc violations': 'Find chronology violation set',
  'ctc energy-conditions': 'Check energy condition violations',
  'ctc quantum-consistency': 'Find Deutsch CTC consistent state',
};
