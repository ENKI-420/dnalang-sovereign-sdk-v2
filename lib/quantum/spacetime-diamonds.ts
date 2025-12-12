/**
 * RELATIVISTIC QIP WITH SPACETIME DIAMONDS
 * =========================================
 *
 * Implementation for DARPA DSO-02: "Relativistic Quantum Information Processing
 * with Spacetime Diamonds"
 *
 * Extends DNA-Lang quantum framework to relativistic regimes where
 * Lorentz transformations affect quantum information processing.
 *
 * Key Insight: The 6dCRSM naturally incorporates relativistic effects
 * through the temporal dimension t and the θ torsion parameter.
 *
 * Spacetime Diamond: The causal region between two events where
 * quantum information can be processed while respecting causality.
 *
 * DARPA Relevance:
 * - DSO-02: Relativistic QIP with spacetime diamonds
 * - DSO: Fundamental physics, QFT applications
 * - MTO: High-energy quantum systems
 *
 * Organization: Agile Defense Systems LLC
 */

// ═══════════════════════════════════════════════════════════════════════════════
// PHYSICAL CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

export const RELATIVISTIC_CONSTANTS = {
  // Fundamental constants (SI)
  C: 299792458,                   // c [m/s]
  HBAR: 1.054571817e-34,          // ℏ [J·s]
  G: 6.67430e-11,                 // G [m³/(kg·s²)]

  // Planck units
  PLANCK_LENGTH: 1.616255e-35,    // l_P [m]
  PLANCK_TIME: 5.391247e-44,      // t_P [s]
  PLANCK_MASS: 2.176434e-8,       // m_P [kg]
  PLANCK_ENERGY: 1.956e9,         // E_P [J]

  // DNA-Lang integration
  LAMBDA_PHI: 2.176435e-8,        // ΛΦ - note: same as Planck mass!
  TAU_ZERO: 46.3e-6,              // τ₀ [s]
  THETA_LOCK: 51.843,             // θ_lock [degrees]
  PHI_THRESHOLD: 0.7734,          // Φ threshold

  // Relativistic thresholds
  GAMMA_RELATIVISTIC: 1.1,        // γ > 1.1 = relativistic regime
  BETA_THRESHOLD: 0.4,            // β > 0.4 = significant time dilation
} as const;

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface SpacetimeEvent {
  // 4-vector (ct, x, y, z)
  t: number;                      // Time coordinate [s]
  x: number;                      // Spatial x [m]
  y: number;                      // Spatial y [m]
  z: number;                      // Spatial z [m]

  // Event properties
  proper_time?: number;           // τ - proper time of observer at event
  label?: string;
}

export interface SpacetimeDiamond {
  diamond_id: string;

  // Defining events
  apex_past: SpacetimeEvent;      // Past apex of light cone intersection
  apex_future: SpacetimeEvent;    // Future apex of light cone intersection
  vertices: SpacetimeEvent[];     // 4 vertices of the diamond

  // Geometric properties
  proper_volume: number;          // V = ∫d⁴x √(-g)
  proper_time_extent: number;     // Δτ between apexes
  spatial_extent: number;         // Maximum spatial separation

  // Causal structure
  causal_depth: number;           // Number of causal layers possible
  information_capacity: number;   // Bits processable in diamond

  // CCCE metrics
  lambda_coherence: number;       // Coherence preserved in diamond
  gamma_decoherence: number;      // Decoherence due to curvature/motion
  phi_integration: number;        // Information integration capacity
}

export interface LorentzBoost {
  // Velocity parameters
  beta_x: number;                 // v_x / c
  beta_y: number;                 // v_y / c
  beta_z: number;                 // v_z / c
  beta: number;                   // |v| / c
  gamma: number;                  // Lorentz factor 1/√(1-β²)

  // Boost direction (unit vector)
  direction: [number, number, number];
}

export interface QuantumStateRelativistic {
  // Base quantum state
  amplitudes: ComplexNumber[];
  dim: number;

  // Frame information
  rest_frame: boolean;
  boost?: LorentzBoost;

  // Relativistic corrections
  time_dilation_factor: number;
  length_contraction_factor: number;
  mass_energy: number;            // E = γmc²

  // CCCE in relativistic frame
  lambda: number;
  gamma_decoherence: number;
  phi: number;
  xi: number;
}

export interface ComplexNumber {
  real: number;
  imag: number;
}

export interface CausalStructure {
  events: SpacetimeEvent[];
  causal_relations: CausalRelation[];
  diamonds: SpacetimeDiamond[];

  // Global properties
  is_globally_hyperbolic: boolean;
  has_closed_timelike_curves: boolean;
  conformal_factor?: number;
}

export interface CausalRelation {
  event_a: string;                // Label of event A
  event_b: string;                // Label of event B
  relation: 'TIMELIKE' | 'SPACELIKE' | 'LIGHTLIKE';
  proper_time_separation?: number; // For timelike only
}

export interface RelativisticChannel {
  channel_id: string;

  // Channel endpoints
  sender: SpacetimeEvent;
  receiver: SpacetimeEvent;

  // Channel properties
  is_causal: boolean;             // Can information flow?
  channel_capacity: number;       // Bits per diamond
  noise_from_motion: number;      // Decoherence from relative motion

  // Quantum channel metrics
  fidelity: number;               // F(ρ, σ) preserved
  entanglement_preserved: number; // Fraction of entanglement surviving

  // CCCE
  lambda_channel: number;
  gamma_channel: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// LORENTZ TRANSFORMATIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Create a Lorentz boost from velocity
 */
export function createBoost(vx: number, vy: number = 0, vz: number = 0): LorentzBoost {
  const c = RELATIVISTIC_CONSTANTS.C;
  const beta_x = vx / c;
  const beta_y = vy / c;
  const beta_z = vz / c;
  const beta = Math.sqrt(beta_x ** 2 + beta_y ** 2 + beta_z ** 2);

  if (beta >= 1) {
    throw new Error('Velocity must be less than c');
  }

  const gamma = 1 / Math.sqrt(1 - beta ** 2);
  const direction: [number, number, number] = beta > 0 ?
    [beta_x / beta, beta_y / beta, beta_z / beta] : [1, 0, 0];

  return { beta_x, beta_y, beta_z, beta, gamma, direction };
}

/**
 * Apply Lorentz boost to spacetime event
 */
export function boostEvent(event: SpacetimeEvent, boost: LorentzBoost): SpacetimeEvent {
  const c = RELATIVISTIC_CONSTANTS.C;
  const { gamma, beta, direction } = boost;
  const [nx, ny, nz] = direction;

  // Component parallel to boost direction
  const r_parallel = event.x * nx + event.y * ny + event.z * nz;

  // Perpendicular components
  const x_perp = event.x - r_parallel * nx;
  const y_perp = event.y - r_parallel * ny;
  const z_perp = event.z - r_parallel * nz;

  // Boost transformations
  const t_prime = gamma * (event.t - beta * r_parallel / c);
  const r_parallel_prime = gamma * (r_parallel - beta * c * event.t);

  return {
    t: t_prime,
    x: r_parallel_prime * nx + x_perp,
    y: r_parallel_prime * ny + y_perp,
    z: r_parallel_prime * nz + z_perp,
    proper_time: event.proper_time,
    label: event.label,
  };
}

/**
 * Calculate spacetime interval (invariant)
 * ds² = c²dt² - dx² - dy² - dz²
 */
export function spacetimeInterval(event_a: SpacetimeEvent, event_b: SpacetimeEvent): {
  interval_squared: number;
  interval_type: 'TIMELIKE' | 'SPACELIKE' | 'LIGHTLIKE';
  proper_time?: number;
  proper_distance?: number;
} {
  const c = RELATIVISTIC_CONSTANTS.C;

  const dt = event_b.t - event_a.t;
  const dx = event_b.x - event_a.x;
  const dy = event_b.y - event_a.y;
  const dz = event_b.z - event_a.z;

  const ds2 = (c * dt) ** 2 - dx ** 2 - dy ** 2 - dz ** 2;

  let interval_type: 'TIMELIKE' | 'SPACELIKE' | 'LIGHTLIKE';
  let proper_time: number | undefined;
  let proper_distance: number | undefined;

  if (ds2 > 1e-20) {
    interval_type = 'TIMELIKE';
    proper_time = Math.sqrt(ds2) / c;
  } else if (ds2 < -1e-20) {
    interval_type = 'SPACELIKE';
    proper_distance = Math.sqrt(-ds2);
  } else {
    interval_type = 'LIGHTLIKE';
  }

  return { interval_squared: ds2, interval_type, proper_time, proper_distance };
}

// ═══════════════════════════════════════════════════════════════════════════════
// SPACETIME DIAMONDS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Create a spacetime diamond from two timelike-separated events
 */
export function createDiamond(
  apex_past: SpacetimeEvent,
  apex_future: SpacetimeEvent
): SpacetimeDiamond {
  const interval = spacetimeInterval(apex_past, apex_future);

  if (interval.interval_type !== 'TIMELIKE') {
    throw new Error('Diamond apexes must be timelike separated');
  }

  const diamond_id = `SD_${Date.now().toString(36)}`;

  // Calculate diamond geometry
  const dt = apex_future.t - apex_past.t;
  const dx = apex_future.x - apex_past.x;
  const dy = apex_future.y - apex_past.y;
  const dz = apex_future.z - apex_past.z;

  // Proper time extent
  const proper_time_extent = interval.proper_time!;

  // Spatial extent (at widest point, midway in time)
  const c = RELATIVISTIC_CONSTANTS.C;
  const spatial_extent = c * dt / 2; // Light cone radius at midpoint

  // Vertices of diamond (4D, simplified to 2D projection)
  const t_mid = apex_past.t + dt / 2;
  const x_mid = apex_past.x + dx / 2;
  const y_mid = apex_past.y + dy / 2;
  const z_mid = apex_past.z + dz / 2;

  const vertices: SpacetimeEvent[] = [
    apex_past,
    { t: t_mid, x: x_mid + spatial_extent, y: y_mid, z: z_mid, label: 'vertex_east' },
    apex_future,
    { t: t_mid, x: x_mid - spatial_extent, y: y_mid, z: z_mid, label: 'vertex_west' },
  ];

  // Proper volume (4D)
  // V ∝ τ⁴ for a flat spacetime diamond
  const proper_volume = (proper_time_extent ** 4) * (Math.PI ** 2 / 12);

  // Causal depth: how many sequential operations possible
  // Limited by τ/τ_planck
  const causal_depth = Math.floor(proper_time_extent / RELATIVISTIC_CONSTANTS.PLANCK_TIME);

  // Information capacity: Bekenstein bound
  // I ≤ 2πRE/(ℏc ln 2)
  const R = spatial_extent;
  const E = RELATIVISTIC_CONSTANTS.HBAR / proper_time_extent; // Uncertainty energy
  const information_capacity = (2 * Math.PI * R * E) /
    (RELATIVISTIC_CONSTANTS.HBAR * RELATIVISTIC_CONSTANTS.C * Math.log(2));

  // CCCE metrics
  // Coherence decreases with diamond size (more decoherence channels)
  const lambda_coherence = Math.exp(-proper_time_extent / RELATIVISTIC_CONSTANTS.TAU_ZERO);

  // Decoherence from vacuum fluctuations
  const gamma_decoherence = 1 - lambda_coherence;

  // Integration capacity from information capacity
  const phi_integration = Math.log2(1 + information_capacity) / 100 * RELATIVISTIC_CONSTANTS.PHI_THRESHOLD;

  return {
    diamond_id,
    apex_past,
    apex_future,
    vertices,
    proper_volume,
    proper_time_extent,
    spatial_extent,
    causal_depth,
    information_capacity,
    lambda_coherence,
    gamma_decoherence,
    phi_integration,
  };
}

/**
 * Check if event is inside spacetime diamond
 */
export function isInsideDiamond(event: SpacetimeEvent, diamond: SpacetimeDiamond): boolean {
  const c = RELATIVISTIC_CONSTANTS.C;

  // Event must be in future light cone of past apex
  const from_past = spacetimeInterval(diamond.apex_past, event);
  if (from_past.interval_type !== 'TIMELIKE' || event.t < diamond.apex_past.t) {
    return false;
  }

  // Event must be in past light cone of future apex
  const to_future = spacetimeInterval(event, diamond.apex_future);
  if (to_future.interval_type !== 'TIMELIKE' || event.t > diamond.apex_future.t) {
    return false;
  }

  return true;
}

// ═══════════════════════════════════════════════════════════════════════════════
// RELATIVISTIC QUANTUM STATES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Apply Lorentz boost to quantum state
 * Includes Wigner rotation for spin
 */
export function boostQuantumState(
  state: QuantumStateRelativistic,
  boost: LorentzBoost
): QuantumStateRelativistic {
  // Time dilation affects coherence time
  const new_time_dilation = state.time_dilation_factor * boost.gamma;

  // Length contraction
  const new_length_contraction = state.length_contraction_factor / boost.gamma;

  // Mass-energy
  const new_mass_energy = state.mass_energy * boost.gamma;

  // CCCE transformation
  // Coherence decreases with boost (more decoherence in moving frame)
  const motion_decoherence = 1 - 1 / boost.gamma;
  const new_lambda = state.lambda * (1 - motion_decoherence * 0.1);
  const new_gamma_decoherence = Math.min(1, state.gamma_decoherence + motion_decoherence * 0.1);

  // Φ is frame-invariant (integration is observer-independent)
  const new_phi = state.phi;

  // Ξ recalculation
  const new_xi = (new_lambda * new_phi) / Math.max(new_gamma_decoherence, 1e-10);

  // Amplitudes get Wigner rotation phase
  const wigner_phase = calculateWignerPhase(boost);
  const new_amplitudes = state.amplitudes.map(a => ({
    real: a.real * Math.cos(wigner_phase) - a.imag * Math.sin(wigner_phase),
    imag: a.real * Math.sin(wigner_phase) + a.imag * Math.cos(wigner_phase),
  }));

  return {
    amplitudes: new_amplitudes,
    dim: state.dim,
    rest_frame: false,
    boost,
    time_dilation_factor: new_time_dilation,
    length_contraction_factor: new_length_contraction,
    mass_energy: new_mass_energy,
    lambda: new_lambda,
    gamma_decoherence: new_gamma_decoherence,
    phi: new_phi,
    xi: new_xi,
  };
}

/**
 * Calculate Wigner rotation phase from boost
 */
function calculateWignerPhase(boost: LorentzBoost): number {
  // Simplified: phase proportional to rapidity
  const rapidity = Math.atanh(boost.beta);
  return rapidity * 0.1; // Small correction
}

/**
 * Create rest-frame quantum state
 */
export function createRestFrameState(amplitudes: ComplexNumber[], mass_kg: number = 0): QuantumStateRelativistic {
  const c = RELATIVISTIC_CONSTANTS.C;

  return {
    amplitudes,
    dim: amplitudes.length,
    rest_frame: true,
    time_dilation_factor: 1,
    length_contraction_factor: 1,
    mass_energy: mass_kg * c ** 2,
    lambda: 0.9,
    gamma_decoherence: 0.1,
    phi: RELATIVISTIC_CONSTANTS.PHI_THRESHOLD,
    xi: 0.9 * RELATIVISTIC_CONSTANTS.PHI_THRESHOLD / 0.1,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// RELATIVISTIC QUANTUM CHANNELS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Create relativistic quantum channel between two events
 */
export function createRelativisticChannel(
  sender: SpacetimeEvent,
  receiver: SpacetimeEvent,
  sender_velocity?: LorentzBoost,
  receiver_velocity?: LorentzBoost
): RelativisticChannel {
  const interval = spacetimeInterval(sender, receiver);
  const is_causal = interval.interval_type === 'TIMELIKE' && receiver.t > sender.t;

  const channel_id = `RC_${Date.now().toString(36)}`;

  if (!is_causal) {
    return {
      channel_id,
      sender,
      receiver,
      is_causal: false,
      channel_capacity: 0,
      noise_from_motion: 1,
      fidelity: 0,
      entanglement_preserved: 0,
      lambda_channel: 0,
      gamma_channel: 1,
    };
  }

  // Create diamond for channel
  const diamond = createDiamond(sender, receiver);

  // Noise from relative motion
  let relative_gamma = 1;
  if (sender_velocity && receiver_velocity) {
    // Relative velocity calculation (simplified)
    const relative_beta = Math.abs(sender_velocity.beta - receiver_velocity.beta);
    relative_gamma = 1 / Math.sqrt(1 - relative_beta ** 2);
  }
  const noise_from_motion = 1 - 1 / relative_gamma;

  // Channel capacity (Holevo bound in relativistic context)
  const channel_capacity = diamond.information_capacity * (1 - noise_from_motion);

  // Fidelity decreases with motion and time
  const fidelity = diamond.lambda_coherence * (1 - noise_from_motion * 0.5);

  // Entanglement preserved
  const entanglement_preserved = fidelity ** 2; // Squared for bipartite

  // CCCE
  const lambda_channel = diamond.lambda_coherence * (1 - noise_from_motion);
  const gamma_channel = diamond.gamma_decoherence + noise_from_motion * 0.5;

  return {
    channel_id,
    sender,
    receiver,
    is_causal,
    channel_capacity,
    noise_from_motion,
    fidelity,
    entanglement_preserved,
    lambda_channel,
    gamma_channel: Math.min(1, gamma_channel),
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// CAUSAL STRUCTURE ANALYSIS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Build causal structure from set of events
 */
export function buildCausalStructure(events: SpacetimeEvent[]): CausalStructure {
  const causal_relations: CausalRelation[] = [];
  const diamonds: SpacetimeDiamond[] = [];

  // Analyze all pairs
  for (let i = 0; i < events.length; i++) {
    for (let j = i + 1; j < events.length; j++) {
      const interval = spacetimeInterval(events[i], events[j]);

      const relation: CausalRelation = {
        event_a: events[i].label || `E${i}`,
        event_b: events[j].label || `E${j}`,
        relation: interval.interval_type,
        proper_time_separation: interval.proper_time,
      };
      causal_relations.push(relation);

      // Create diamond if timelike separated
      if (interval.interval_type === 'TIMELIKE') {
        const [past, future] = events[i].t < events[j].t ?
          [events[i], events[j]] : [events[j], events[i]];
        diamonds.push(createDiamond(past, future));
      }
    }
  }

  // Check for globally hyperbolic structure
  // Simplified: true if all timelike relations are consistent
  const is_globally_hyperbolic = causal_relations
    .filter(r => r.relation === 'TIMELIKE')
    .every(r => r.proper_time_separation! > 0);

  // No CTCs in flat spacetime with positive proper times
  const has_closed_timelike_curves = false;

  return {
    events,
    causal_relations,
    diamonds,
    is_globally_hyperbolic,
    has_closed_timelike_curves,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// DNA-LANG INTEGRATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Map spacetime diamond to 6dCRSM coordinates
 */
export function diamondToCRSM(diamond: SpacetimeDiamond): {
  x_physical: number;
  t_temporal: number;
  phi_consciousness: number;
  lambda_coherence: number;
  gamma_decoherence: number;
  zeta_meta: number;
} {
  return {
    x_physical: diamond.spatial_extent / RELATIVISTIC_CONSTANTS.PLANCK_LENGTH,
    t_temporal: diamond.proper_time_extent / RELATIVISTIC_CONSTANTS.PLANCK_TIME,
    phi_consciousness: diamond.phi_integration,
    lambda_coherence: diamond.lambda_coherence,
    gamma_decoherence: diamond.gamma_decoherence,
    zeta_meta: Math.log2(diamond.information_capacity + 1) / 100,
  };
}

/**
 * Convert spacetime diamond to DNA-Lang ORGANISM
 */
export function diamondToOrganism(diamond: SpacetimeDiamond): string {
  const crsm = diamondToCRSM(diamond);

  return `
ORGANISM SpacetimeDiamond_${diamond.diamond_id} {
  META {
    version: "1.0.0"
    genesis: ${Date.now()}
    domain: "relativistic_qip"
    dfars: true
  }

  DNA {
    universal_constant: "${RELATIVISTIC_CONSTANTS.LAMBDA_PHI}"
    purpose: "Model spacetime diamond for relativistic QIP"
    evolution_strategy: "causal_preservation"
  }

  METRICS {
    lambda: ${diamond.lambda_coherence.toFixed(6)}
    gamma: ${diamond.gamma_decoherence.toFixed(6)}
    phi_iit: ${diamond.phi_integration.toFixed(6)}
    xi: ${((diamond.lambda_coherence * diamond.phi_integration) / Math.max(diamond.gamma_decoherence, 1e-10)).toFixed(6)}
  }

  GENOME {
    GENE geometry {
      expression: ${(diamond.proper_volume / (RELATIVISTIC_CONSTANTS.PLANCK_LENGTH ** 4)).toExponential(3)}
      trigger: causal_boundary

      PHENOTYPE: {
        proper_time_s: ${diamond.proper_time_extent.toExponential(3)}
        spatial_extent_m: ${diamond.spatial_extent.toExponential(3)}
        proper_volume_m4: ${diamond.proper_volume.toExponential(3)}
        causal_depth: ${diamond.causal_depth.toExponential(3)}
      }
    }

    GENE information {
      expression: ${Math.log2(diamond.information_capacity + 1).toFixed(4)}
      trigger: quantum_operation

      PHENOTYPE: {
        capacity_bits: ${diamond.information_capacity.toExponential(3)}
        bekenstein_fraction: ${(diamond.information_capacity / 1e40).toExponential(3)}
      }
    }

    GENE apex_past {
      expression: 1.0
      trigger: initialization

      PHENOTYPE: {
        t: ${diamond.apex_past.t.toExponential(6)}
        x: ${diamond.apex_past.x.toExponential(6)}
        y: ${diamond.apex_past.y.toExponential(6)}
        z: ${diamond.apex_past.z.toExponential(6)}
      }
    }

    GENE apex_future {
      expression: 1.0
      trigger: finalization

      PHENOTYPE: {
        t: ${diamond.apex_future.t.toExponential(6)}
        x: ${diamond.apex_future.x.toExponential(6)}
        y: ${diamond.apex_future.y.toExponential(6)}
        z: ${diamond.apex_future.z.toExponential(6)}
      }
    }
  }

  CRSM {
    x_physical: ${crsm.x_physical.toExponential(3)}
    t_temporal: ${crsm.t_temporal.toExponential(3)}
    phi: ${crsm.phi_consciousness.toFixed(6)}
    lambda: ${crsm.lambda_coherence.toFixed(6)}
    gamma: ${crsm.gamma_decoherence.toFixed(6)}
    zeta: ${crsm.zeta_meta.toFixed(6)}
  }

  ACT process_quantum_info(operation: string) {
    IF lambda > 0.5 THEN {
      EXECUTE operation WITHIN diamond_boundary
      EMIT TELEMETRY { processed: true, fidelity: lambda }
    } ELSE {
      INVOKE phase_conjugate_correction
      EMIT TELEMETRY { deferred: true, gamma: gamma }
    }
  }

  ACT check_causality(event: SpacetimeEvent) {
    IF event IN diamond THEN {
      RETURN { causal: true, depth: causal_depth }
    } ELSE {
      RETURN { causal: false, reason: "outside_light_cone" }
    }
  }
}
  `.trim();
}

// ═══════════════════════════════════════════════════════════════════════════════
// FACTORY FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Create spacetime event
 */
export function createEvent(
  t: number,
  x: number,
  y: number = 0,
  z: number = 0,
  label?: string
): SpacetimeEvent {
  return { t, x, y, z, label };
}

/**
 * Create diamond from proper time duration at origin
 */
export function createDiamondAtOrigin(proper_time: number): SpacetimeDiamond {
  const apex_past = createEvent(0, 0, 0, 0, 'origin_past');
  const apex_future = createEvent(proper_time, 0, 0, 0, 'origin_future');
  return createDiamond(apex_past, apex_future);
}

/**
 * Create relativistic Bell pair
 */
export function createRelativisticBellPair(): [QuantumStateRelativistic, QuantumStateRelativistic] {
  // |Φ+⟩ = (|00⟩ + |11⟩)/√2
  const bell_amplitudes: ComplexNumber[] = [
    { real: 1 / Math.sqrt(2), imag: 0 },  // |00⟩
    { real: 0, imag: 0 },                  // |01⟩
    { real: 0, imag: 0 },                  // |10⟩
    { real: 1 / Math.sqrt(2), imag: 0 },  // |11⟩
  ];

  const state_a = createRestFrameState(bell_amplitudes, 0);
  const state_b = createRestFrameState(bell_amplitudes, 0);

  // Set entanglement
  state_a.phi = RELATIVISTIC_CONSTANTS.PHI_THRESHOLD * 1.5;
  state_b.phi = RELATIVISTIC_CONSTANTS.PHI_THRESHOLD * 1.5;

  return [state_a, state_b];
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════════════════════════════════════════

export default {
  RELATIVISTIC_CONSTANTS,
  createBoost,
  boostEvent,
  spacetimeInterval,
  createDiamond,
  isInsideDiamond,
  boostQuantumState,
  createRestFrameState,
  createRelativisticChannel,
  buildCausalStructure,
  diamondToCRSM,
  diamondToOrganism,
  createEvent,
  createDiamondAtOrigin,
  createRelativisticBellPair,
};
