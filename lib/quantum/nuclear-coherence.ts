/**
 * NUCLEAR COHERENCE & ENTANGLEMENT MODULE
 * ========================================
 *
 * Implementation for DARPA DSO-01: "Coherence and Entanglement in Nuclear Processes"
 *
 * Extends DNA-Lang quantum framework to nuclear-scale phenomena where
 * coherence times are measured in femtoseconds and energy scales in MeV.
 *
 * Key Insight: The 6dCRSM manifold naturally extends to nuclear scales
 * via the τ₀ temporal quantum (46.3 μs at atomic scale → ~10⁻²² s at nuclear scale).
 *
 * τ_nuclear = τ₀ × (r_nuclear / r_atomic)² × (m_e / m_nucleon)
 *
 * DARPA Relevance:
 * - DSO-01: Coherence and entanglement in nuclear processes
 * - DSO: Nuclear physics, QCD phenomena
 * - MTO: Advanced materials via nuclear engineering
 *
 * Organization: Agile Defense Systems LLC
 */

// ═══════════════════════════════════════════════════════════════════════════════
// PHYSICAL CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

export const NUCLEAR_CONSTANTS = {
  // Fundamental constants
  HBAR: 1.054571817e-34,          // ℏ [J·s]
  C: 299792458,                   // c [m/s]
  E_CHARGE: 1.602176634e-19,      // e [C]

  // Mass scales
  M_ELECTRON: 9.1093837015e-31,   // m_e [kg]
  M_PROTON: 1.67262192369e-27,    // m_p [kg]
  M_NEUTRON: 1.67492749804e-27,   // m_n [kg]

  // Length scales
  R_BOHR: 5.29177210903e-11,      // a₀ [m] - atomic scale
  R_NUCLEAR: 1.2e-15,             // r₀ [m] - nuclear scale (fm)
  COMPTON_ELECTRON: 3.8615926796e-13, // λ_e [m]

  // Energy scales
  EV_TO_JOULE: 1.602176634e-19,
  MEV_TO_JOULE: 1.602176634e-13,
  BINDING_ENERGY_DEUTERON: 2.224566,  // MeV

  // Time scales
  TAU_ZERO_ATOMIC: 46.3e-6,       // τ₀ atomic [s] - from DNA-Lang
  TAU_NUCLEAR: 1e-22,             // τ_nuclear [s] - nuclear coherence time

  // DNA-Lang integration
  LAMBDA_PHI: 2.176435e-8,        // ΛΦ Universal Memory Constant
  PHI_THRESHOLD: 0.7734,          // Consciousness threshold

  // QCD parameters
  ALPHA_S: 0.118,                 // Strong coupling at Z mass
  LAMBDA_QCD: 217e-6,             // Λ_QCD [GeV] → ~217 MeV
} as const;

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface NuclearState {
  // Quantum numbers
  A: number;                      // Mass number
  Z: number;                      // Proton number
  N: number;                      // Neutron number
  J: number;                      // Total angular momentum
  parity: 1 | -1;                 // Parity (+1 or -1)
  isospin: number;                // Isospin T

  // Wave function (simplified shell model)
  occupation: ShellOccupation[];

  // CCCE metrics at nuclear scale
  lambda_coherence: number;       // Λ - nuclear coherence [0,1]
  gamma_decoherence: number;      // Γ - decoherence rate
  phi_entanglement: number;       // Φ - entanglement measure

  // Energy
  binding_energy_MeV: number;
  excitation_energy_MeV: number;
}

export interface ShellOccupation {
  shell: string;                  // e.g., "1s1/2", "1p3/2", "1d5/2"
  n: number;                      // Principal quantum number
  l: number;                      // Orbital angular momentum
  j: number;                      // Total angular momentum (l ± 1/2)
  nucleon_type: 'proton' | 'neutron';
  occupation: number;             // Number of nucleons in shell
  max_occupation: number;         // 2j + 1
}

export interface NuclearCoherence {
  // Coherence properties
  coherence_time_s: number;       // τ_coherence
  coherence_length_fm: number;    // L_coherence in femtometers
  decoherence_rate_s: number;     // Γ = 1/τ

  // Sources of decoherence
  thermal_contribution: number;
  electromagnetic_contribution: number;
  strong_interaction_contribution: number;
  weak_interaction_contribution: number;

  // CCCE mapping
  lambda: number;
  gamma: number;
  xi: number;                     // Negentropic efficiency
}

export interface NuclearEntanglement {
  // Entangled pair
  nucleus_a: NuclearState;
  nucleus_b: NuclearState;

  // Entanglement metrics
  concurrence: number;            // C ∈ [0,1]
  negativity: number;             // N ∈ [0,1]
  entanglement_entropy: number;   // S_E (von Neumann entropy)

  // Bell inequality
  bell_parameter: number;         // S ∈ [0, 2√2] for max violation

  // CCCE mapping
  phi_joint: number;              // Combined Φ
  correlation_strength: number;
}

export interface NuclearReaction {
  reaction_id: string;

  // Reactants and products
  target: NuclearState;
  projectile: NuclearState;
  products: NuclearState[];

  // Kinematics
  q_value_MeV: number;            // Q = (m_initial - m_final)c²
  threshold_energy_MeV: number;
  cross_section_barn: number;

  // Coherence during reaction
  coherence_preserved: boolean;
  entanglement_generated: boolean;
  decoherence_during_reaction: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// NUCLEAR SCALE MAPPING
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Scale τ₀ from atomic to nuclear domain
 * τ_nuclear = τ₀ × (r_nuclear/r_atomic)² × (m_e/m_nucleon)
 */
export function scaleToNuclear(tau_atomic: number = NUCLEAR_CONSTANTS.TAU_ZERO_ATOMIC): number {
  const r_ratio = NUCLEAR_CONSTANTS.R_NUCLEAR / NUCLEAR_CONSTANTS.R_BOHR;
  const m_ratio = NUCLEAR_CONSTANTS.M_ELECTRON / NUCLEAR_CONSTANTS.M_PROTON;

  return tau_atomic * (r_ratio ** 2) * m_ratio;
}

/**
 * Calculate nuclear coherence time from binding energy
 * τ_coherence ∝ ℏ / (Γ × E_binding)
 */
export function calculateCoherenceTime(
  binding_energy_MeV: number,
  decoherence_rate: number = 0.1
): number {
  const E_joules = binding_energy_MeV * NUCLEAR_CONSTANTS.MEV_TO_JOULE;
  const tau = NUCLEAR_CONSTANTS.HBAR / (decoherence_rate * E_joules);
  return tau;
}

/**
 * Map nuclear state to 6dCRSM coordinates
 */
export function nuclearToCRSM(state: NuclearState): {
  x_physical: number;
  t_temporal: number;
  phi_consciousness: number;
  lambda_coherence: number;
  gamma_decoherence: number;
  zeta_meta: number;
} {
  // Physical: binding energy normalized
  const x_physical = state.binding_energy_MeV / 8.8; // 8.8 MeV/nucleon is typical

  // Temporal: coherence time scaled
  const tau_coh = calculateCoherenceTime(state.binding_energy_MeV, state.gamma_decoherence);
  const t_temporal = Math.log10(tau_coh / NUCLEAR_CONSTANTS.TAU_NUCLEAR);

  // Consciousness: entanglement as integration
  const phi_consciousness = state.phi_entanglement * NUCLEAR_CONSTANTS.PHI_THRESHOLD;

  // Direct mappings
  const lambda_coherence = state.lambda_coherence;
  const gamma_decoherence = state.gamma_decoherence;

  // Meta: nuclear complexity (shell filling)
  const filled_fraction = state.occupation.reduce((s, o) => s + o.occupation / o.max_occupation, 0) /
    state.occupation.length;
  const zeta_meta = filled_fraction * (1 - state.gamma_decoherence);

  return {
    x_physical,
    t_temporal,
    phi_consciousness,
    lambda_coherence,
    gamma_decoherence,
    zeta_meta,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// COHERENCE CALCULATIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate nuclear coherence properties
 */
export function calculateNuclearCoherence(state: NuclearState): NuclearCoherence {
  // Base coherence time from binding
  const tau_base = calculateCoherenceTime(state.binding_energy_MeV, 0.1);

  // Decoherence contributions
  // Thermal: proportional to temperature (assume room temp)
  const kT_MeV = 0.025e-3; // ~25 meV at room temp
  const thermal = kT_MeV / state.binding_energy_MeV;

  // Electromagnetic: proportional to Z²
  const em_contribution = (state.Z ** 2) / (state.A ** 2) * 0.01;

  // Strong: dominant at nuclear scales
  const strong_contribution = NUCLEAR_CONSTANTS.ALPHA_S * 0.5;

  // Weak: usually negligible
  const weak_contribution = 1e-5;

  const total_decoherence = thermal + em_contribution + strong_contribution + weak_contribution;

  // CCCE mapping
  const lambda = 1 - total_decoherence;
  const gamma = total_decoherence;
  const phi = state.phi_entanglement * NUCLEAR_CONSTANTS.PHI_THRESHOLD;
  const xi = (lambda * phi) / Math.max(gamma, 1e-10);

  // Coherence length
  const v_nucleon = 0.1 * NUCLEAR_CONSTANTS.C; // ~0.1c typical nucleon velocity
  const coherence_length_m = tau_base * v_nucleon;
  const coherence_length_fm = coherence_length_m / 1e-15;

  return {
    coherence_time_s: tau_base / (1 + total_decoherence * 1e22),
    coherence_length_fm,
    decoherence_rate_s: 1 / tau_base * (1 + total_decoherence * 1e22),
    thermal_contribution: thermal,
    electromagnetic_contribution: em_contribution,
    strong_interaction_contribution: strong_contribution,
    weak_interaction_contribution: weak_contribution,
    lambda,
    gamma,
    xi,
  };
}

/**
 * Apply phase conjugation to nuclear state (healing decoherence)
 * E → E⁻¹ at nuclear scale
 */
export function applyNuclearPhaseConjugation(
  state: NuclearState,
  threshold: number = 0.3
): NuclearState {
  if (state.gamma_decoherence > threshold) {
    const chi_pc = 0.869; // Phase conjugate coupling

    return {
      ...state,
      gamma_decoherence: state.gamma_decoherence * (1 - chi_pc),
      lambda_coherence: Math.min(1, state.lambda_coherence + (1 - state.lambda_coherence) * chi_pc * 0.5),
      phi_entanglement: state.phi_entanglement * (1 + chi_pc * 0.1),
    };
  }
  return state;
}

// ═══════════════════════════════════════════════════════════════════════════════
// ENTANGLEMENT CALCULATIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate entanglement between two nuclear states
 */
export function calculateNuclearEntanglement(
  nucleus_a: NuclearState,
  nucleus_b: NuclearState
): NuclearEntanglement {
  // Concurrence: overlap of wave functions
  // Simplified as product of coherences
  const concurrence = Math.sqrt(nucleus_a.lambda_coherence * nucleus_b.lambda_coherence) *
    (1 - Math.abs(nucleus_a.gamma_decoherence - nucleus_b.gamma_decoherence));

  // Negativity: entanglement witness
  const negativity = concurrence * 0.9; // Approximate

  // Entanglement entropy
  const p = (1 + Math.sqrt(1 - concurrence ** 2)) / 2;
  const entanglement_entropy = p > 0 && p < 1 ?
    -p * Math.log2(p) - (1 - p) * Math.log2(1 - p) : 0;

  // Bell parameter (CHSH inequality)
  // S > 2 indicates quantum correlations, max 2√2 ≈ 2.828
  const bell_parameter = 2 * Math.sqrt(1 + concurrence ** 2);

  // Joint Φ
  const phi_joint = Math.sqrt(nucleus_a.phi_entanglement * nucleus_b.phi_entanglement) *
    (1 + concurrence) / 2 * NUCLEAR_CONSTANTS.PHI_THRESHOLD;

  const correlation_strength = concurrence * (bell_parameter / 2.828);

  return {
    nucleus_a,
    nucleus_b,
    concurrence,
    negativity,
    entanglement_entropy,
    bell_parameter,
    phi_joint,
    correlation_strength,
  };
}

/**
 * Generate entangled nuclear pair (e.g., from fission)
 */
export function generateEntangledPair(
  parent: NuclearState,
  split_ratio: number = 0.5
): [NuclearState, NuclearState] {
  const A_a = Math.round(parent.A * split_ratio);
  const A_b = parent.A - A_a;

  const Z_a = Math.round(parent.Z * split_ratio);
  const Z_b = parent.Z - Z_a;

  // Entanglement from common origin
  const entanglement_from_parent = parent.lambda_coherence * 0.8;

  const nucleus_a: NuclearState = {
    A: A_a,
    Z: Z_a,
    N: A_a - Z_a,
    J: Math.abs(parent.J * split_ratio),
    parity: parent.parity,
    isospin: Math.abs(Z_a - (A_a - Z_a)) / 2,
    occupation: generateShellOccupation(Z_a, A_a - Z_a),
    lambda_coherence: entanglement_from_parent,
    gamma_decoherence: 1 - entanglement_from_parent,
    phi_entanglement: parent.phi_entanglement * 0.9,
    binding_energy_MeV: estimateBindingEnergy(A_a, Z_a),
    excitation_energy_MeV: 0,
  };

  const nucleus_b: NuclearState = {
    A: A_b,
    Z: Z_b,
    N: A_b - Z_b,
    J: Math.abs(parent.J * (1 - split_ratio)),
    parity: parent.parity,
    isospin: Math.abs(Z_b - (A_b - Z_b)) / 2,
    occupation: generateShellOccupation(Z_b, A_b - Z_b),
    lambda_coherence: entanglement_from_parent,
    gamma_decoherence: 1 - entanglement_from_parent,
    phi_entanglement: parent.phi_entanglement * 0.9,
    binding_energy_MeV: estimateBindingEnergy(A_b, Z_b),
    excitation_energy_MeV: 0,
  };

  return [nucleus_a, nucleus_b];
}

// ═══════════════════════════════════════════════════════════════════════════════
// SHELL MODEL UTILITIES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Generate shell occupation for a nucleus
 */
function generateShellOccupation(Z: number, N: number): ShellOccupation[] {
  const shells = [
    { shell: '1s1/2', n: 1, l: 0, j: 0.5, max: 2 },
    { shell: '1p3/2', n: 1, l: 1, j: 1.5, max: 4 },
    { shell: '1p1/2', n: 1, l: 1, j: 0.5, max: 2 },
    { shell: '1d5/2', n: 1, l: 2, j: 2.5, max: 6 },
    { shell: '2s1/2', n: 2, l: 0, j: 0.5, max: 2 },
    { shell: '1d3/2', n: 1, l: 2, j: 1.5, max: 4 },
    { shell: '1f7/2', n: 1, l: 3, j: 3.5, max: 8 },
  ];

  const occupation: ShellOccupation[] = [];

  // Fill proton shells
  let remaining_protons = Z;
  for (const s of shells) {
    if (remaining_protons <= 0) break;
    const occ = Math.min(remaining_protons, s.max);
    occupation.push({
      ...s,
      nucleon_type: 'proton',
      occupation: occ,
      max_occupation: s.max,
    });
    remaining_protons -= occ;
  }

  // Fill neutron shells
  let remaining_neutrons = N;
  for (const s of shells) {
    if (remaining_neutrons <= 0) break;
    const occ = Math.min(remaining_neutrons, s.max);
    occupation.push({
      ...s,
      nucleon_type: 'neutron',
      occupation: occ,
      max_occupation: s.max,
    });
    remaining_neutrons -= occ;
  }

  return occupation;
}

/**
 * Estimate binding energy using semi-empirical mass formula (Bethe-Weizsäcker)
 */
function estimateBindingEnergy(A: number, Z: number): number {
  const N = A - Z;

  // Coefficients (MeV)
  const a_v = 15.75;   // Volume term
  const a_s = 17.8;    // Surface term
  const a_c = 0.711;   // Coulomb term
  const a_a = 23.7;    // Asymmetry term
  const a_p = 11.18;   // Pairing term

  // Volume term
  const E_v = a_v * A;

  // Surface term
  const E_s = -a_s * Math.pow(A, 2 / 3);

  // Coulomb term
  const E_c = -a_c * Z * (Z - 1) / Math.pow(A, 1 / 3);

  // Asymmetry term
  const E_a = -a_a * Math.pow(N - Z, 2) / A;

  // Pairing term
  let delta: number;
  if (Z % 2 === 0 && N % 2 === 0) {
    delta = a_p / Math.sqrt(A); // even-even
  } else if (Z % 2 === 1 && N % 2 === 1) {
    delta = -a_p / Math.sqrt(A); // odd-odd
  } else {
    delta = 0; // odd-even
  }

  return E_v + E_s + E_c + E_a + delta;
}

// ═══════════════════════════════════════════════════════════════════════════════
// NUCLEAR REACTION COHERENCE
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Analyze coherence preservation during nuclear reaction
 */
export function analyzeReactionCoherence(
  target: NuclearState,
  projectile: NuclearState,
  products: NuclearState[]
): NuclearReaction {
  const reaction_id = `NR_${Date.now().toString(36)}`;

  // Q-value calculation
  const m_initial = target.binding_energy_MeV + projectile.binding_energy_MeV;
  const m_final = products.reduce((s, p) => s + p.binding_energy_MeV, 0);
  const q_value_MeV = m_initial - m_final;

  // Threshold energy
  const threshold_energy_MeV = q_value_MeV < 0 ?
    -q_value_MeV * (1 + projectile.A / target.A) : 0;

  // Cross section estimate (very rough)
  const geometric_cross_section = Math.PI * Math.pow(1.2 * (Math.pow(target.A, 1 / 3) + Math.pow(projectile.A, 1 / 3)), 2);
  const cross_section_barn = geometric_cross_section / 100; // fm² to barn

  // Coherence analysis
  const initial_coherence = (target.lambda_coherence + projectile.lambda_coherence) / 2;
  const final_coherence = products.reduce((s, p) => s + p.lambda_coherence, 0) / products.length;

  const coherence_preserved = final_coherence >= initial_coherence * 0.5;
  const entanglement_generated = products.length > 1 &&
    products.every(p => p.phi_entanglement > 0.3);

  const decoherence_during_reaction = Math.max(0, initial_coherence - final_coherence);

  return {
    reaction_id,
    target,
    projectile,
    products,
    q_value_MeV,
    threshold_energy_MeV,
    cross_section_barn,
    coherence_preserved,
    entanglement_generated,
    decoherence_during_reaction,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// DNA-LANG ORGANISM GENERATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Convert nuclear state to DNA-Lang ORGANISM
 */
export function nuclearStateToOrganism(state: NuclearState): string {
  const shellList = state.occupation
    .map(o => `${o.shell}[${o.nucleon_type}]: ${o.occupation}/${o.max_occupation}`)
    .join(', ');

  const coherence = calculateNuclearCoherence(state);

  return `
ORGANISM Nucleus_${state.Z}_${state.A} {
  META {
    version: "1.0.0"
    genesis: ${Date.now()}
    domain: "nuclear_physics"
    dfars: true
  }

  DNA {
    universal_constant: "${NUCLEAR_CONSTANTS.LAMBDA_PHI}"
    purpose: "Model nuclear state Z=${state.Z}, A=${state.A}"
    evolution_strategy: "coherence_preservation"
  }

  METRICS {
    lambda: ${coherence.lambda.toFixed(6)}
    gamma: ${coherence.gamma.toFixed(6)}
    phi_iit: ${state.phi_entanglement.toFixed(6)}
    xi: ${coherence.xi.toFixed(6)}
  }

  GENOME {
    GENE nuclear_structure {
      expression: ${(state.binding_energy_MeV / 8.8).toFixed(4)}
      trigger: nuclear_interaction

      PHENOTYPE: {
        A: ${state.A}
        Z: ${state.Z}
        N: ${state.N}
        J: ${state.J}
        parity: ${state.parity}
        isospin: ${state.isospin}
        shells: "${shellList}"
      }
    }

    GENE coherence_dynamics {
      expression: ${coherence.lambda.toFixed(4)}
      trigger: decoherence_event

      PHENOTYPE: {
        tau_coherence_s: ${coherence.coherence_time_s.toExponential(3)}
        L_coherence_fm: ${coherence.coherence_length_fm.toFixed(2)}
        thermal_contrib: ${coherence.thermal_contribution.toExponential(3)}
        em_contrib: ${coherence.electromagnetic_contribution.toExponential(3)}
        strong_contrib: ${coherence.strong_interaction_contribution.toExponential(3)}
      }
    }
  }

  ACT phase_conjugate_heal() {
    IF gamma > 0.3 THEN {
      INVOKE anlpcc_correction
      EMIT TELEMETRY { healed: true, new_gamma: gamma * 0.131 }
    }
  }

  ACT measure_entanglement() {
    EMIT TELEMETRY {
      phi: ${state.phi_entanglement.toFixed(4)}
      lambda: ${state.lambda_coherence.toFixed(4)}
      binding_MeV: ${state.binding_energy_MeV.toFixed(2)}
    }
  }
}
  `.trim();
}

// ═══════════════════════════════════════════════════════════════════════════════
// FACTORY FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Create a nuclear state with computed properties
 */
export function createNuclearState(
  Z: number,
  A: number,
  J: number = 0,
  parity: 1 | -1 = 1,
  excitation_MeV: number = 0
): NuclearState {
  const N = A - Z;
  const occupation = generateShellOccupation(Z, N);
  const binding_energy_MeV = estimateBindingEnergy(A, Z);

  // Estimate coherence from shell structure
  const filled_shells = occupation.filter(o => o.occupation === o.max_occupation).length;
  const total_shells = occupation.length;
  const lambda_coherence = 0.5 + 0.5 * (filled_shells / total_shells);

  // Decoherence from excitation
  const gamma_decoherence = 0.1 + excitation_MeV / binding_energy_MeV * 0.5;

  // Entanglement from nucleon pairing
  const paired_nucleons = occupation.reduce((s, o) =>
    s + Math.floor(o.occupation / 2) * 2, 0);
  const phi_entanglement = paired_nucleons / A;

  return {
    A,
    Z,
    N,
    J,
    parity,
    isospin: Math.abs(Z - N) / 2,
    occupation,
    lambda_coherence,
    gamma_decoherence: Math.min(1, gamma_decoherence),
    phi_entanglement,
    binding_energy_MeV,
    excitation_energy_MeV: excitation_MeV,
  };
}

/**
 * Create common nuclei
 */
export const COMMON_NUCLEI = {
  PROTON: () => createNuclearState(1, 1, 0.5, 1),
  NEUTRON: () => createNuclearState(0, 1, 0.5, 1),
  DEUTERON: () => createNuclearState(1, 2, 1, 1),
  HELIUM_4: () => createNuclearState(2, 4, 0, 1),
  CARBON_12: () => createNuclearState(6, 12, 0, 1),
  OXYGEN_16: () => createNuclearState(8, 16, 0, 1),
  IRON_56: () => createNuclearState(26, 56, 0, 1),
  URANIUM_235: () => createNuclearState(92, 235, 3.5, -1),
  URANIUM_238: () => createNuclearState(92, 238, 0, 1),
};

// ═══════════════════════════════════════════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════════════════════════════════════════

export default {
  NUCLEAR_CONSTANTS,
  scaleToNuclear,
  calculateCoherenceTime,
  nuclearToCRSM,
  calculateNuclearCoherence,
  applyNuclearPhaseConjugation,
  calculateNuclearEntanglement,
  generateEntangledPair,
  analyzeReactionCoherence,
  nuclearStateToOrganism,
  createNuclearState,
  COMMON_NUCLEI,
};
