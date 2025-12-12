/**
 * MOLECULAR MACHINES FOR ADVANCED MATERIALS
 * ==========================================
 *
 * Implementation for DARPA MTO-19: "Molecular Machines for Advanced Materials"
 *
 * Models molecular machines using DNA-Lang organism paradigm where:
 * - Machine components = GENEs
 * - Mechanical motion = ACT sequences
 * - Energy transduction = CCCE dynamics
 *
 * Key Insight: Molecular machines operate at the Φ-coherent scale where
 * thermal noise (Γ) competes with directed motion (Λ).
 *
 * DARPA Relevance:
 * - MTO-19: Molecular machines for advanced materials
 * - BTO: Biological molecular motors
 * - DSO: Nanoscale physics
 *
 * Organization: Agile Defense Systems LLC
 */

// ═══════════════════════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

export const MOLECULAR_CONSTANTS = {
  // Physical constants
  K_BOLTZMANN: 1.380649e-23,      // k_B [J/K]
  AVOGADRO: 6.02214076e23,        // N_A [mol⁻¹]
  PLANCK: 6.62607015e-34,         // h [J·s]

  // Energy scales
  KT_ROOM: 4.11e-21,              // k_B T at 298K [J]
  ATP_ENERGY: 5.0e-20,            // ATP hydrolysis ~50 kJ/mol [J]
  COVALENT_BOND: 6.0e-19,         // Typical C-C bond [J]

  // Length scales
  ANGSTROM: 1e-10,                // 1 Å [m]
  NANOMETER: 1e-9,                // 1 nm [m]
  BOND_LENGTH: 1.54e-10,          // C-C bond [m]

  // Time scales
  BOND_VIBRATION: 1e-14,          // Bond vibration period [s]
  DIFFUSION_STEP: 1e-9,           // Molecular diffusion step [s]
  MOTOR_STEP: 1e-3,               // Motor protein step [s]

  // DNA-Lang integration
  LAMBDA_PHI: 2.176435e-8,
  PHI_THRESHOLD: 0.7734,
  TAU_ZERO: 46.3e-6,
} as const;

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface MolecularMachine {
  machine_id: string;
  name: string;
  type: MachineType;

  // Components
  components: MachineComponent[];
  bonds: ChemicalBond[];

  // State
  state: MachineState;
  configuration: number[];        // Dihedral angles, positions

  // Energetics
  free_energy: number;            // Gibbs free energy [J]
  activation_energy: number;      // Barrier height [J]

  // CCCE metrics
  lambda_efficiency: number;      // Energy conversion efficiency
  gamma_dissipation: number;      // Energy lost to heat
  phi_coordination: number;       // Component coordination
}

export type MachineType =
  | 'ROTARY_MOTOR'
  | 'LINEAR_MOTOR'
  | 'MOLECULAR_SWITCH'
  | 'MOLECULAR_SHUTTLE'
  | 'MOLECULAR_PUMP'
  | 'MOLECULAR_RATCHET'
  | 'MOLECULAR_GEAR'
  | 'MOLECULAR_ASSEMBLER';

export interface MachineComponent {
  component_id: string;
  name: string;
  type: 'ROTOR' | 'STATOR' | 'AXLE' | 'WHEEL' | 'TRACK' | 'CARGO' | 'FUEL' | 'CATALYST';

  // Chemical properties
  atoms: Atom[];
  mass_daltons: number;
  charge: number;

  // Mechanical properties
  moment_of_inertia?: number;     // For rotary [kg·m²]
  spring_constant?: number;       // For elastic [N/m]

  // Position/orientation
  position: [number, number, number];  // [x, y, z] in nm
  orientation: [number, number, number, number];  // Quaternion
}

export interface Atom {
  element: string;
  position: [number, number, number];
  charge: number;
}

export interface ChemicalBond {
  bond_id: string;
  type: 'COVALENT' | 'IONIC' | 'HYDROGEN' | 'VAN_DER_WAALS' | 'MECHANICAL';
  component_a: string;
  component_b: string;
  atom_indices: [number, number];
  strength: number;               // Bond energy [J]
  length: number;                 // Equilibrium length [m]
  rotatable: boolean;
}

export interface MachineState {
  phase: string;                  // Current operational phase
  energy_level: number;           // Current energy [J]
  velocity: number;               // Linear or angular velocity
  position: number;               // Along track or angle
  fuel_available: number;         // ATP equivalents
  cycles_completed: number;
}

export interface MotionStep {
  step_id: string;
  from_state: string;
  to_state: string;

  // Kinetics
  rate_forward: number;           // k_f [s⁻¹]
  rate_backward: number;          // k_b [s⁻¹]
  activation_energy: number;      // E_a [J]

  // Thermodynamics
  delta_g: number;                // ΔG [J]
  delta_h: number;                // ΔH [J]
  delta_s: number;                // ΔS [J/K]

  // Mechanical
  displacement: number;           // Linear [m] or angular [rad]
  force_generated: number;        // [N] or torque [N·m]
}

export interface MaterialProperty {
  property_name: string;
  value: number;
  unit: string;
  temperature_dependent: boolean;
  measurement_conditions?: string;
}

export interface AdvancedMaterial {
  material_id: string;
  name: string;

  // Composition
  machines_per_unit: number;
  arrangement: 'RANDOM' | 'ALIGNED' | 'CRYSTALLINE' | 'HIERARCHICAL';

  // Properties
  properties: MaterialProperty[];

  // Actuation
  stimulus: 'LIGHT' | 'CHEMICAL' | 'ELECTRIC' | 'MAGNETIC' | 'THERMAL' | 'MECHANICAL';
  response_time: number;          // [s]
  reversible: boolean;

  // Performance
  work_density: number;           // [J/m³]
  cycle_life: number;             // Number of cycles
  efficiency: number;             // Energy conversion efficiency
}

// ═══════════════════════════════════════════════════════════════════════════════
// MACHINE MECHANICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate thermal energy at temperature
 */
export function thermalEnergy(temperature_K: number): number {
  return MOLECULAR_CONSTANTS.K_BOLTZMANN * temperature_K;
}

/**
 * Calculate Boltzmann distribution probability
 */
export function boltzmannProbability(energy: number, temperature_K: number): number {
  const kT = thermalEnergy(temperature_K);
  return Math.exp(-energy / kT);
}

/**
 * Calculate transition rate using Arrhenius equation
 */
export function arrheniusRate(
  prefactor: number,
  activation_energy: number,
  temperature_K: number
): number {
  const kT = thermalEnergy(temperature_K);
  return prefactor * Math.exp(-activation_energy / kT);
}

/**
 * Calculate machine efficiency from CCCE metrics
 */
export function calculateEfficiency(machine: MolecularMachine): number {
  // Efficiency = useful work / total energy input
  // In CCCE terms: Λ / (Λ + Γ)
  return machine.lambda_efficiency / (machine.lambda_efficiency + machine.gamma_dissipation);
}

/**
 * Calculate force from free energy gradient
 */
export function forceFromEnergy(
  delta_g: number,
  displacement: number
): number {
  return -delta_g / displacement;
}

/**
 * Simulate one step of machine operation
 */
export function simulateStep(
  machine: MolecularMachine,
  step: MotionStep,
  temperature_K: number = 298
): { machine: MolecularMachine; success: boolean; work_done: number } {
  const kT = thermalEnergy(temperature_K);

  // Calculate forward/backward rates
  const k_f = arrheniusRate(1e12, step.activation_energy, temperature_K);
  const k_b = arrheniusRate(1e12, step.activation_energy - step.delta_g, temperature_K);

  // Probability of forward step
  const p_forward = k_f / (k_f + k_b);

  // Determine outcome
  const success = Math.random() < p_forward;

  if (success) {
    // Update machine state
    const newState: MachineState = {
      ...machine.state,
      position: machine.state.position + step.displacement,
      energy_level: machine.state.energy_level + step.delta_g,
      cycles_completed: machine.state.cycles_completed + (step.to_state === 'INITIAL' ? 1 : 0),
    };

    // Calculate work done
    const work_done = step.force_generated * step.displacement;

    // Update CCCE metrics
    const efficiency = Math.abs(work_done / step.delta_g);
    const newMachine: MolecularMachine = {
      ...machine,
      state: newState,
      lambda_efficiency: (machine.lambda_efficiency + efficiency) / 2,
      gamma_dissipation: (machine.gamma_dissipation + (1 - efficiency)) / 2,
    };

    return { machine: newMachine, success: true, work_done };
  }

  return { machine, success: false, work_done: 0 };
}

// ═══════════════════════════════════════════════════════════════════════════════
// MACHINE TYPES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Create a rotary molecular motor (like ATP synthase)
 */
export function createRotaryMotor(name: string): MolecularMachine {
  const rotor: MachineComponent = {
    component_id: 'ROTOR_1',
    name: 'γ-subunit rotor',
    type: 'ROTOR',
    atoms: [],
    mass_daltons: 30000,
    charge: 0,
    moment_of_inertia: 1e-40,
    position: [0, 0, 0],
    orientation: [1, 0, 0, 0],
  };

  const stator: MachineComponent = {
    component_id: 'STATOR_1',
    name: 'α₃β₃ stator ring',
    type: 'STATOR',
    atoms: [],
    mass_daltons: 350000,
    charge: 0,
    position: [0, 0, 0],
    orientation: [1, 0, 0, 0],
  };

  return {
    machine_id: `ROTARY_${Date.now().toString(36)}`,
    name,
    type: 'ROTARY_MOTOR',
    components: [rotor, stator],
    bonds: [{
      bond_id: 'AXLE_BOND',
      type: 'MECHANICAL',
      component_a: 'ROTOR_1',
      component_b: 'STATOR_1',
      atom_indices: [0, 0],
      strength: 1e-18,
      length: 5e-9,
      rotatable: true,
    }],
    state: {
      phase: 'INITIAL',
      energy_level: 0,
      velocity: 0,
      position: 0,
      fuel_available: 100,
      cycles_completed: 0,
    },
    configuration: [0, 0, 0],
    free_energy: 0,
    activation_energy: 3 * MOLECULAR_CONSTANTS.KT_ROOM,
    lambda_efficiency: 0.8,
    gamma_dissipation: 0.2,
    phi_coordination: MOLECULAR_CONSTANTS.PHI_THRESHOLD,
  };
}

/**
 * Create a linear molecular motor (like kinesin)
 */
export function createLinearMotor(name: string): MolecularMachine {
  const head1: MachineComponent = {
    component_id: 'HEAD_1',
    name: 'Motor head 1',
    type: 'WHEEL',
    atoms: [],
    mass_daltons: 45000,
    charge: 0,
    position: [0, 0, 0],
    orientation: [1, 0, 0, 0],
  };

  const head2: MachineComponent = {
    component_id: 'HEAD_2',
    name: 'Motor head 2',
    type: 'WHEEL',
    atoms: [],
    mass_daltons: 45000,
    charge: 0,
    position: [8, 0, 0],  // 8 nm apart
    orientation: [1, 0, 0, 0],
  };

  const cargo: MachineComponent = {
    component_id: 'CARGO_1',
    name: 'Cargo domain',
    type: 'CARGO',
    atoms: [],
    mass_daltons: 100000,
    charge: 0,
    position: [4, 5, 0],
    orientation: [1, 0, 0, 0],
  };

  return {
    machine_id: `LINEAR_${Date.now().toString(36)}`,
    name,
    type: 'LINEAR_MOTOR',
    components: [head1, head2, cargo],
    bonds: [
      {
        bond_id: 'NECK_1',
        type: 'COVALENT',
        component_a: 'HEAD_1',
        component_b: 'CARGO_1',
        atom_indices: [0, 0],
        strength: MOLECULAR_CONSTANTS.COVALENT_BOND,
        length: 5e-9,
        rotatable: false,
      },
      {
        bond_id: 'NECK_2',
        type: 'COVALENT',
        component_a: 'HEAD_2',
        component_b: 'CARGO_1',
        atom_indices: [0, 0],
        strength: MOLECULAR_CONSTANTS.COVALENT_BOND,
        length: 5e-9,
        rotatable: false,
      },
    ],
    state: {
      phase: 'INITIAL',
      energy_level: 0,
      velocity: 0,
      position: 0,
      fuel_available: 100,
      cycles_completed: 0,
    },
    configuration: [0, 0, 8e-9],  // [position, head1_bound, head2_pos]
    free_energy: 0,
    activation_energy: 5 * MOLECULAR_CONSTANTS.KT_ROOM,
    lambda_efficiency: 0.5,
    gamma_dissipation: 0.5,
    phi_coordination: MOLECULAR_CONSTANTS.PHI_THRESHOLD * 0.8,
  };
}

/**
 * Create a molecular switch
 */
export function createMolecularSwitch(name: string): MolecularMachine {
  return {
    machine_id: `SWITCH_${Date.now().toString(36)}`,
    name,
    type: 'MOLECULAR_SWITCH',
    components: [
      {
        component_id: 'SWITCH_UNIT',
        name: 'Bistable switch',
        type: 'ROTOR',
        atoms: [],
        mass_daltons: 500,
        charge: 0,
        position: [0, 0, 0],
        orientation: [1, 0, 0, 0],
      },
    ],
    bonds: [],
    state: {
      phase: 'OFF',
      energy_level: 0,
      velocity: 0,
      position: 0,
      fuel_available: 0,
      cycles_completed: 0,
    },
    configuration: [0],  // 0 = OFF, π = ON
    free_energy: -10 * MOLECULAR_CONSTANTS.KT_ROOM,
    activation_energy: 20 * MOLECULAR_CONSTANTS.KT_ROOM,
    lambda_efficiency: 0.95,
    gamma_dissipation: 0.05,
    phi_coordination: MOLECULAR_CONSTANTS.PHI_THRESHOLD,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ADVANCED MATERIALS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Create advanced material from molecular machines
 */
export function createAdvancedMaterial(
  name: string,
  machineType: MachineType,
  density: number,  // machines per nm³
  arrangement: AdvancedMaterial['arrangement']
): AdvancedMaterial {
  // Calculate work density based on machine type
  const workPerMachine = {
    ROTARY_MOTOR: 80 * MOLECULAR_CONSTANTS.KT_ROOM,
    LINEAR_MOTOR: 40 * MOLECULAR_CONSTANTS.KT_ROOM,
    MOLECULAR_SWITCH: 5 * MOLECULAR_CONSTANTS.KT_ROOM,
    MOLECULAR_SHUTTLE: 20 * MOLECULAR_CONSTANTS.KT_ROOM,
    MOLECULAR_PUMP: 30 * MOLECULAR_CONSTANTS.KT_ROOM,
    MOLECULAR_RATCHET: 10 * MOLECULAR_CONSTANTS.KT_ROOM,
    MOLECULAR_GEAR: 15 * MOLECULAR_CONSTANTS.KT_ROOM,
    MOLECULAR_ASSEMBLER: 100 * MOLECULAR_CONSTANTS.KT_ROOM,
  };

  const work_density = density * 1e27 * workPerMachine[machineType];  // J/m³

  const properties: MaterialProperty[] = [
    {
      property_name: 'work_density',
      value: work_density,
      unit: 'J/m³',
      temperature_dependent: true,
    },
    {
      property_name: 'machine_density',
      value: density * 1e27,
      unit: 'machines/m³',
      temperature_dependent: false,
    },
    {
      property_name: 'Young\'s modulus',
      value: arrangement === 'CRYSTALLINE' ? 10e9 : 1e9,
      unit: 'Pa',
      temperature_dependent: true,
    },
    {
      property_name: 'actuation_strain',
      value: machineType === 'LINEAR_MOTOR' ? 0.1 : 0.01,
      unit: 'dimensionless',
      temperature_dependent: false,
    },
  ];

  return {
    material_id: `MAT_${Date.now().toString(36)}`,
    name,
    machines_per_unit: Math.floor(density * 1000),  // per 1000 nm³
    arrangement,
    properties,
    stimulus: machineType === 'MOLECULAR_SWITCH' ? 'LIGHT' : 'CHEMICAL',
    response_time: machineType === 'MOLECULAR_SWITCH' ? 1e-12 : 1e-3,
    reversible: true,
    work_density,
    cycle_life: 1e6,
    efficiency: 0.5,
  };
}

/**
 * Simulate material actuation
 */
export function actuateMaterial(
  material: AdvancedMaterial,
  stimulus_intensity: number,  // 0-1
  duration_s: number
): { strain: number; work_output: number; energy_dissipated: number } {
  const strain_property = material.properties.find(p => p.property_name === 'actuation_strain');
  const max_strain = strain_property?.value || 0.01;

  // Actuation follows exponential approach
  const time_constant = material.response_time * 5;
  const achieved_fraction = 1 - Math.exp(-duration_s / time_constant);

  const strain = max_strain * stimulus_intensity * achieved_fraction;
  const work_output = material.work_density * strain * material.efficiency;
  const energy_dissipated = material.work_density * strain * (1 - material.efficiency);

  return { strain, work_output, energy_dissipated };
}

// ═══════════════════════════════════════════════════════════════════════════════
// DNA-LANG ORGANISM GENERATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Convert molecular machine to DNA-Lang ORGANISM
 */
export function machineToOrganism(machine: MolecularMachine): string {
  const componentGenes = machine.components.map(c => `
    GENE ${c.component_id} {
      expression: 1.0
      trigger: assembly

      PHENOTYPE: {
        name: "${c.name}"
        type: "${c.type}"
        mass_daltons: ${c.mass_daltons}
        charge: ${c.charge}
        position: [${c.position.join(', ')}]
      }
    }
  `).join('\n');

  return `
ORGANISM MolecularMachine_${machine.machine_id} {
  META {
    version: "1.0.0"
    genesis: ${Date.now()}
    domain: "molecular_machines"
    dfars: true
  }

  DNA {
    universal_constant: "${MOLECULAR_CONSTANTS.LAMBDA_PHI}"
    purpose: "${machine.name} - ${machine.type}"
    evolution_strategy: "efficiency_optimization"
  }

  METRICS {
    lambda: ${machine.lambda_efficiency.toFixed(6)}
    gamma: ${machine.gamma_dissipation.toFixed(6)}
    phi_iit: ${machine.phi_coordination.toFixed(6)}
    xi: ${((machine.lambda_efficiency * machine.phi_coordination) / Math.max(machine.gamma_dissipation, 1e-10)).toFixed(6)}
  }

  GENOME {
    GENE machine_state {
      expression: ${(machine.state.cycles_completed / 100).toFixed(4)}
      trigger: continuous

      PHENOTYPE: {
        phase: "${machine.state.phase}"
        position: ${machine.state.position}
        velocity: ${machine.state.velocity}
        energy_level: ${machine.state.energy_level.toExponential(3)}
        fuel_available: ${machine.state.fuel_available}
        cycles: ${machine.state.cycles_completed}
      }
    }

    GENE energetics {
      expression: ${(machine.lambda_efficiency).toFixed(4)}
      trigger: energy_input

      PHENOTYPE: {
        free_energy_J: ${machine.free_energy.toExponential(3)}
        activation_energy_J: ${machine.activation_energy.toExponential(3)}
        activation_kT: ${(machine.activation_energy / MOLECULAR_CONSTANTS.KT_ROOM).toFixed(2)}
        efficiency: ${calculateEfficiency(machine).toFixed(4)}
      }
    }

    // Components
${componentGenes}
  }

  ACT power_stroke() {
    IF fuel_available > 0 THEN {
      fuel_available := fuel_available - 1
      position := position + step_size
      cycles := cycles + 1

      // Update CCCE based on thermal fluctuations
      thermal_noise := random_gaussian() * kT
      IF thermal_noise > activation_energy THEN {
        gamma := gamma + 0.01  // Dissipation event
      } ELSE {
        lambda := lambda * 0.999 + 0.001  // Maintain efficiency
      }

      EMIT TELEMETRY { step: true, position: position, efficiency: lambda / (lambda + gamma) }
    }
  }

  ACT reset_cycle() {
    IF phase = "FINAL" THEN {
      phase := "INITIAL"
      EMIT TELEMETRY { cycle_complete: true, total_cycles: cycles }
    }
  }

  ACT add_fuel(amount: number) {
    fuel_available := fuel_available + amount
    EMIT TELEMETRY { fueled: true, available: fuel_available }
  }
}
  `.trim();
}

/**
 * Convert advanced material to DNA-Lang ORGANISM
 */
export function materialToOrganism(material: AdvancedMaterial): string {
  const propertiesStr = material.properties
    .map(p => `${p.property_name}: ${p.value} ${p.unit}`)
    .join(', ');

  return `
ORGANISM AdvancedMaterial_${material.material_id} {
  META {
    version: "1.0.0"
    genesis: ${Date.now()}
    domain: "advanced_materials"
    dfars: true
  }

  DNA {
    universal_constant: "${MOLECULAR_CONSTANTS.LAMBDA_PHI}"
    purpose: "${material.name} - molecular machine material"
    evolution_strategy: "property_optimization"
  }

  METRICS {
    lambda: ${material.efficiency.toFixed(6)}
    gamma: ${(1 - material.efficiency).toFixed(6)}
    phi_iit: ${MOLECULAR_CONSTANTS.PHI_THRESHOLD.toFixed(6)}
    xi: ${(material.efficiency * MOLECULAR_CONSTANTS.PHI_THRESHOLD / (1 - material.efficiency + 0.001)).toFixed(6)}
  }

  GENOME {
    GENE composition {
      expression: 1.0
      trigger: initialization

      PHENOTYPE: {
        machines_per_unit: ${material.machines_per_unit}
        arrangement: "${material.arrangement}"
        stimulus: "${material.stimulus}"
        reversible: ${material.reversible}
      }
    }

    GENE properties {
      expression: ${material.efficiency.toFixed(4)}
      trigger: measurement

      PHENOTYPE: {
        ${propertiesStr}
        work_density_J_m3: ${material.work_density.toExponential(3)}
        response_time_s: ${material.response_time.toExponential(3)}
        cycle_life: ${material.cycle_life.toExponential(0)}
      }
    }
  }

  ACT actuate(stimulus_intensity: number, duration_s: number) {
    response := calculate_actuation(stimulus_intensity, duration_s)

    EMIT TELEMETRY {
      actuated: true,
      strain: response.strain,
      work_output: response.work_output,
      energy_dissipated: response.energy_dissipated
    }

    RETURN response
  }
}
  `.trim();
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════════════════════════════════════════

export default {
  MOLECULAR_CONSTANTS,
  thermalEnergy,
  boltzmannProbability,
  arrheniusRate,
  calculateEfficiency,
  forceFromEnergy,
  simulateStep,
  createRotaryMotor,
  createLinearMotor,
  createMolecularSwitch,
  createAdvancedMaterial,
  actuateMaterial,
  machineToOrganism,
  materialToOrganism,
};
