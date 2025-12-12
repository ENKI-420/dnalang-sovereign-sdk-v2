/**
 * DARPA BTO-11: Unlocking Next Generation Separations
 *
 * DNA-Lang Sovereign Implementation
 *
 * This module implements advanced separation technologies that go
 * beyond traditional chromatography and filtration. Includes
 * biomolecular sieves, programmable membranes, acoustic separation,
 * and magnetically-assisted separations.
 *
 * Key innovations:
 * - Programmable selectivity through DNA aptamers
 * - Multi-modal separation cascades
 * - CCCE metrics for separation efficiency
 * - Self-healing membrane systems
 */

// Physical constants from DNA-Lang
const LAMBDA_PHI = 2.176435e-8;  // ΛΦ Universal Memory Constant
const PHI_THRESHOLD = 0.7734;    // Consciousness threshold
const GAMMA_CRITICAL = 0.3;      // Decoherence trigger
const CHI_PC = 0.869;            // Phase conjugate coupling

/**
 * Separation constants
 */
export const SEPARATION_CONSTANTS = {
  // Core DNA-Lang constants
  LAMBDA_PHI,
  PHI_THRESHOLD,
  GAMMA_CRITICAL,
  CHI_PC,

  // Physical constants
  K_BOLTZMANN: 1.380649e-23,    // J/K
  AVOGADRO: 6.02214076e23,      // mol⁻¹
  R_GAS: 8.314,                 // J/(mol·K)

  // Diffusion coefficients (m²/s at 25°C in water)
  DIFFUSION: {
    SMALL_MOLECULE: 1e-9,       // ~500 Da
    PEPTIDE: 1e-10,             // ~5 kDa
    PROTEIN: 5e-11,             // ~50 kDa
    ANTIBODY: 4e-11,            // ~150 kDa
    VIRUS: 1e-11,               // ~100 nm
    CELL: 1e-13,                // ~10 μm
  },

  // Typical separation factors
  CHROMATOGRAPHY_SELECTIVITY: 1.5,
  MEMBRANE_SELECTIVITY: 10,
  APTAMER_SELECTIVITY: 1000,
  MAGNETIC_SELECTIVITY: 100,

  // Separation types
  SEPARATION_TYPES: [
    'membrane', 'chromatography', 'acoustic', 'magnetic',
    'electrophoretic', 'aptamer', 'crystallization', 'extraction'
  ] as const,

  // Target types
  TARGET_TYPES: [
    'small_molecule', 'peptide', 'protein', 'antibody',
    'nucleic_acid', 'virus', 'cell', 'nanoparticle'
  ] as const,
};

type SeparationType = typeof SEPARATION_CONSTANTS.SEPARATION_TYPES[number];
type TargetType = typeof SEPARATION_CONSTANTS.TARGET_TYPES[number];

/**
 * Molecule/particle to be separated
 */
export interface SeparationTarget {
  target_id: string;
  name: string;
  type: TargetType;
  // Physical properties
  properties: {
    molecular_weight_da: number;
    hydrodynamic_radius_nm: number;
    charge: number;           // Net charge at pH 7
    isoelectric_point: number;
    hydrophobicity: number;   // Log P
    diffusion_coef: number;   // m²/s
  };
  // Concentration
  concentration: {
    value: number;
    unit: 'M' | 'mM' | 'uM' | 'nM' | 'mg/mL' | 'cells/mL';
  };
  // For aptamer binding
  aptamer_sequence?: string;
  binding_kd_nm?: number;
}

/**
 * Separation medium/membrane
 */
export interface SeparationMedium {
  medium_id: string;
  name: string;
  type: 'membrane' | 'resin' | 'gel' | 'fluid' | 'field';
  // Physical properties
  properties: {
    pore_size_nm?: number;
    porosity?: number;        // Volume fraction
    surface_area_m2_g?: number;
    charge_density?: number;  // mol/m²
    selectivity: number;
  };
  // Operating parameters
  operating: {
    flow_rate_ml_min?: number;
    pressure_bar?: number;
    voltage_v?: number;
    frequency_hz?: number;
    field_strength?: number;
  };
  // Performance
  capacity_mg_g: number;
  recovery_rate: number;
  throughput_ml_h: number;
  // CCCE
  phi: number;
  lambda: number;
  gamma: number;
}

/**
 * Separation unit operation
 */
export interface SeparationUnit {
  unit_id: string;
  name: string;
  type: SeparationType;
  medium: SeparationMedium;
  // Design parameters
  design: {
    column_volume_ml?: number;
    membrane_area_cm2?: number;
    channel_dimensions?: { length_mm: number; width_mm: number; height_um: number };
  };
  // Targets
  targets: SeparationTarget[];
  // Performance metrics
  performance: {
    purity: number;           // 0-1
    yield: number;            // 0-1
    throughput_mg_h: number;
    resolution: number;       // Rs
    enrichment_factor: number;
  };
  // CCCE
  phi: number;
  lambda: number;
  gamma: number;
  xi: number;
}

/**
 * Multi-stage separation cascade
 */
export interface SeparationCascade {
  cascade_id: string;
  name: string;
  stages: SeparationUnit[];
  // Overall performance
  overall_purity: number;
  overall_yield: number;
  total_time_h: number;
  // CCCE
  phi: number;
  lambda: number;
  gamma: number;
  xi: number;
}

/**
 * Calculate diffusion coefficient from molecular weight
 */
export function estimateDiffusion(
  molecular_weight_da: number,
  temperature_k: number = 298
): number {
  // Stokes-Einstein with empirical radius correlation
  // D = kT / (6πηr)
  // r ≈ 0.066 * MW^0.33 nm for globular proteins

  const eta = 8.9e-4;  // Water viscosity at 25°C (Pa·s)
  const r_nm = 0.066 * Math.pow(molecular_weight_da, 0.33);
  const r_m = r_nm * 1e-9;

  return SEPARATION_CONSTANTS.K_BOLTZMANN * temperature_k / (6 * Math.PI * eta * r_m);
}

/**
 * Calculate membrane rejection coefficient
 */
export function calculateRejection(
  solute_radius_nm: number,
  pore_radius_nm: number
): number {
  // Ferry-Renkin equation
  const lambda = solute_radius_nm / pore_radius_nm;

  if (lambda >= 1) return 1;  // Complete rejection

  const rejection = 1 - (1 - lambda) * (1 - lambda) *
    (2 - (1 - lambda) * (1 - lambda));

  return Math.max(0, Math.min(1, rejection));
}

/**
 * Calculate chromatographic resolution
 */
export function calculateResolution(
  retention_time_1: number,
  retention_time_2: number,
  peak_width_1: number,
  peak_width_2: number
): number {
  // Rs = 2(t2 - t1) / (w1 + w2)
  return 2 * Math.abs(retention_time_2 - retention_time_1) / (peak_width_1 + peak_width_2);
}

/**
 * Calculate acoustic radiation force
 */
export function acousticRadiationForce(
  particle_radius_m: number,
  particle_density: number,
  fluid_density: number,
  acoustic_energy_j_m3: number,
  wavelength_m: number
): number {
  // Primary acoustic radiation force
  // F = 4/3 * π * r³ * E_ac * k * φ * sin(2kx)
  // where φ = acoustic contrast factor

  const k = 2 * Math.PI / wavelength_m;
  const V = (4 / 3) * Math.PI * Math.pow(particle_radius_m, 3);

  // Acoustic contrast factor (simplified)
  const phi_ac = (particle_density - fluid_density) / (particle_density + 2 * fluid_density);

  return V * acoustic_energy_j_m3 * k * phi_ac;
}

/**
 * Calculate magnetic force on particle
 */
export function magneticForce(
  volume_m3: number,
  susceptibility_difference: number,
  field_gradient_t_m: number
): number {
  const mu_0 = 4 * Math.PI * 1e-7;
  // F = (V * Δχ / μ₀) * B * (dB/dx)
  return volume_m3 * susceptibility_difference * field_gradient_t_m * field_gradient_t_m / mu_0;
}

/**
 * Create a separation target
 */
export function createTarget(
  name: string,
  type: TargetType,
  molecular_weight_da: number,
  charge: number = 0
): SeparationTarget {
  // Estimate properties from MW
  const radius_nm = 0.066 * Math.pow(molecular_weight_da, 0.33);
  const diffusion = estimateDiffusion(molecular_weight_da);

  // Estimate hydrophobicity (rough correlation)
  const hydrophobicity = type === 'small_molecule' ?
    (molecular_weight_da / 500 - 1) :
    -1;  // Proteins are generally hydrophilic

  return {
    target_id: `target_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    type,
    properties: {
      molecular_weight_da,
      hydrodynamic_radius_nm: radius_nm,
      charge,
      isoelectric_point: 7 - charge * 0.5,  // Rough estimate
      hydrophobicity,
      diffusion_coef: diffusion,
    },
    concentration: { value: 1, unit: 'mM' },
  };
}

/**
 * Design aptamer for target
 */
export function designAptamer(target: SeparationTarget): SeparationTarget {
  // Generate random aptamer sequence (would be SELEX in reality)
  const bases = ['A', 'T', 'G', 'C'];
  const length = 40 + Math.floor(Math.random() * 20);
  let sequence = '';

  for (let i = 0; i < length; i++) {
    sequence += bases[Math.floor(Math.random() * 4)];
  }

  // Estimate Kd based on target type
  const kd_nm = target.type === 'protein' ? 1 :
    target.type === 'small_molecule' ? 100 :
    target.type === 'cell' ? 10 : 50;

  return {
    ...target,
    aptamer_sequence: sequence,
    binding_kd_nm: kd_nm,
  };
}

/**
 * Create a separation medium
 */
export function createMedium(
  name: string,
  type: SeparationMedium['type'],
  pore_size_nm?: number
): SeparationMedium {
  let selectivity = 1;
  let capacity = 10;
  let recovery = 0.9;
  let throughput = 100;
  let phi = 0.85;
  let lambda_val = 0.9;
  let gamma = 0.1;

  switch (type) {
    case 'membrane':
      selectivity = SEPARATION_CONSTANTS.MEMBRANE_SELECTIVITY;
      capacity = 5;
      throughput = 1000;
      phi = 0.9;
      break;

    case 'resin':
      selectivity = SEPARATION_CONSTANTS.CHROMATOGRAPHY_SELECTIVITY;
      capacity = 50;
      throughput = 50;
      phi = 0.85;
      break;

    case 'gel':
      selectivity = 5;
      capacity = 20;
      throughput = 20;
      phi = 0.8;
      break;

    case 'fluid':
      selectivity = 2;
      capacity = 1000;
      throughput = 500;
      phi = 0.7;
      break;

    case 'field':
      selectivity = SEPARATION_CONSTANTS.MAGNETIC_SELECTIVITY;
      capacity = 100;
      throughput = 200;
      phi = 0.95;
      break;
  }

  return {
    medium_id: `medium_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    type,
    properties: {
      pore_size_nm,
      porosity: 0.4,
      surface_area_m2_g: 100,
      selectivity,
    },
    operating: {},
    capacity_mg_g: capacity,
    recovery_rate: recovery,
    throughput_ml_h: throughput,
    phi,
    lambda: lambda_val,
    gamma,
  };
}

/**
 * Create membrane separation unit
 */
export function createMembraneUnit(
  name: string,
  pore_size_nm: number,
  membrane_area_cm2: number,
  targets: SeparationTarget[]
): SeparationUnit {
  const medium = createMedium(`${name}_membrane`, 'membrane', pore_size_nm);

  // Calculate performance for each target
  let min_purity = 1;
  let min_yield = 1;

  for (const target of targets) {
    const rejection = calculateRejection(
      target.properties.hydrodynamic_radius_nm,
      pore_size_nm / 2
    );
    min_purity = Math.min(min_purity, rejection);
    min_yield = Math.min(min_yield, 1 - rejection * 0.1);  // Some loss
  }

  // Throughput based on area and permeability
  const permeability = 100 / (pore_size_nm * pore_size_nm);  // Simplified
  const throughput = membrane_area_cm2 * permeability;

  const phi = medium.phi * min_purity;
  const lambda_val = medium.lambda * min_yield;
  const gamma = medium.gamma + (1 - min_purity) * 0.2;
  const xi = gamma > 0 ? (lambda_val * phi) / gamma : 100;

  return {
    unit_id: `unit_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    type: 'membrane',
    medium,
    design: { membrane_area_cm2 },
    targets,
    performance: {
      purity: min_purity,
      yield: min_yield,
      throughput_mg_h: throughput,
      resolution: 0,  // N/A for membrane
      enrichment_factor: medium.properties.selectivity,
    },
    phi,
    lambda: lambda_val,
    gamma,
    xi,
  };
}

/**
 * Create chromatography unit
 */
export function createChromatographyUnit(
  name: string,
  column_volume_ml: number,
  resin_type: 'IEX' | 'HIC' | 'SEC' | 'affinity',
  targets: SeparationTarget[]
): SeparationUnit {
  let pore_size = 30;
  let selectivity = SEPARATION_CONSTANTS.CHROMATOGRAPHY_SELECTIVITY;

  switch (resin_type) {
    case 'IEX':
      selectivity = 2;
      break;
    case 'HIC':
      selectivity = 3;
      break;
    case 'SEC':
      pore_size = 100;
      selectivity = 1.5;
      break;
    case 'affinity':
      selectivity = 100;  // Very high for specific binding
      break;
  }

  const medium = createMedium(`${name}_resin`, 'resin', pore_size);
  medium.properties.selectivity = selectivity;

  // Resolution depends on column efficiency
  const plates = column_volume_ml * 1000;  // ~1000 plates/mL
  const resolution = 0.25 * Math.sqrt(plates) * (selectivity - 1) / selectivity;

  // Calculate yield and purity from resolution
  const purity = Math.min(0.99, 0.5 + resolution * 0.1);
  const yield_val = Math.min(0.95, 0.7 + resolution * 0.05);

  const phi = medium.phi;
  const lambda_val = yield_val;
  const gamma = medium.gamma;
  const xi = gamma > 0 ? (lambda_val * phi) / gamma : 100;

  return {
    unit_id: `unit_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    type: 'chromatography',
    medium,
    design: { column_volume_ml },
    targets,
    performance: {
      purity,
      yield: yield_val,
      throughput_mg_h: column_volume_ml * medium.capacity_mg_g * 0.1,
      resolution,
      enrichment_factor: selectivity,
    },
    phi,
    lambda: lambda_val,
    gamma,
    xi,
  };
}

/**
 * Create acoustic separation unit
 */
export function createAcousticUnit(
  name: string,
  channel_length_mm: number,
  frequency_mhz: number,
  targets: SeparationTarget[]
): SeparationUnit {
  const medium = createMedium(`${name}_acoustic`, 'fluid');

  // Calculate wavelength and force
  const wavelength_m = 1500 / (frequency_mhz * 1e6);  // Sound speed ~1500 m/s
  const acoustic_energy = 100;  // J/m³ typical

  // Different sizes experience different forces
  const size_ratio = targets.length > 1 ?
    targets[0].properties.hydrodynamic_radius_nm /
    targets[1].properties.hydrodynamic_radius_nm : 1;

  const selectivity = Math.abs(Math.pow(size_ratio, 3));  // Force scales with r³

  medium.operating.frequency_hz = frequency_mhz * 1e6;

  const purity = Math.min(0.99, 0.6 + selectivity * 0.1);
  const yield_val = 0.95;

  const phi = 0.9;
  const lambda_val = yield_val;
  const gamma = 0.05;
  const xi = gamma > 0 ? (lambda_val * phi) / gamma : 100;

  return {
    unit_id: `unit_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    type: 'acoustic',
    medium,
    design: {
      channel_dimensions: { length_mm: channel_length_mm, width_mm: 1, height_um: 100 },
    },
    targets,
    performance: {
      purity,
      yield: yield_val,
      throughput_mg_h: 10,  // Microfluidic scale
      resolution: 0,
      enrichment_factor: selectivity,
    },
    phi,
    lambda: lambda_val,
    gamma,
    xi,
  };
}

/**
 * Create magnetic separation unit
 */
export function createMagneticUnit(
  name: string,
  field_gradient_t_m: number,
  targets: SeparationTarget[]
): SeparationUnit {
  const medium = createMedium(`${name}_magnetic`, 'field');

  medium.operating.field_strength = field_gradient_t_m;

  // Magnetic separation requires magnetic labeling or intrinsic susceptibility
  const selectivity = SEPARATION_CONSTANTS.MAGNETIC_SELECTIVITY;

  const purity = 0.95;
  const yield_val = 0.9;

  const phi = 0.95;
  const lambda_val = yield_val;
  const gamma = 0.05;
  const xi = gamma > 0 ? (lambda_val * phi) / gamma : 100;

  return {
    unit_id: `unit_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    type: 'magnetic',
    medium,
    design: {},
    targets,
    performance: {
      purity,
      yield: yield_val,
      throughput_mg_h: 100,
      resolution: 0,
      enrichment_factor: selectivity,
    },
    phi,
    lambda: lambda_val,
    gamma,
    xi,
  };
}

/**
 * Create aptamer-based separation unit
 */
export function createAptamerUnit(
  name: string,
  targets: SeparationTarget[]
): SeparationUnit {
  // Ensure targets have aptamers
  const aptamer_targets = targets.map(t =>
    t.aptamer_sequence ? t : designAptamer(t)
  );

  const medium = createMedium(`${name}_aptamer`, 'resin');
  medium.properties.selectivity = SEPARATION_CONSTANTS.APTAMER_SELECTIVITY;

  // Very high purity from specific binding
  const purity = 0.99;
  const yield_val = 0.85;  // Some loss from elution

  const phi = 0.98;
  const lambda_val = yield_val;
  const gamma = 0.02;
  const xi = gamma > 0 ? (lambda_val * phi) / gamma : 100;

  return {
    unit_id: `unit_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    type: 'aptamer',
    medium,
    design: { column_volume_ml: 1 },
    targets: aptamer_targets,
    performance: {
      purity,
      yield: yield_val,
      throughput_mg_h: 5,
      resolution: 0,
      enrichment_factor: SEPARATION_CONSTANTS.APTAMER_SELECTIVITY,
    },
    phi,
    lambda: lambda_val,
    gamma,
    xi,
  };
}

/**
 * Create a separation cascade
 */
export function createCascade(
  name: string,
  stages: SeparationUnit[]
): SeparationCascade {
  // Overall purity = product of individual purities
  const overall_purity = stages.reduce((p, s) => p * s.performance.purity, 1);

  // Overall yield = product of individual yields
  const overall_yield = stages.reduce((y, s) => y * s.performance.yield, 1);

  // Total time (sequential)
  const total_time = stages.reduce((t, s) => {
    const throughput = s.performance.throughput_mg_h;
    return t + (throughput > 0 ? 1 / throughput : 1);
  }, 0);

  // CCCE
  const phi = stages.reduce((s, st) => s + st.phi, 0) / stages.length;
  const lambda_val = overall_yield;
  const gamma = Math.max(...stages.map(s => s.gamma));
  const xi = gamma > 0 ? (lambda_val * phi) / gamma : 100;

  return {
    cascade_id: `cascade_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    stages,
    overall_purity,
    overall_yield,
    total_time_h: total_time,
    phi,
    lambda: lambda_val,
    gamma,
    xi,
  };
}

/**
 * Design optimal cascade for target purification
 */
export function designOptimalCascade(
  target: SeparationTarget,
  impurities: SeparationTarget[],
  purity_target: number = 0.99
): SeparationCascade {
  const stages: SeparationUnit[] = [];
  const all_targets = [target, ...impurities];

  // Stage 1: Coarse separation by size (membrane or SEC)
  if (target.properties.molecular_weight_da > 10000) {
    // Use membrane for large molecules
    const avg_impurity_size = impurities.reduce(
      (s, i) => s + i.properties.hydrodynamic_radius_nm, 0
    ) / impurities.length;

    const pore_size = (target.properties.hydrodynamic_radius_nm + avg_impurity_size) / 2 * 2;
    stages.push(createMembraneUnit('Capture', pore_size, 100, all_targets));
  } else {
    // Use SEC for small molecules
    stages.push(createChromatographyUnit('SEC_Capture', 50, 'SEC', all_targets));
  }

  // Stage 2: Intermediate purification by charge
  if (Math.abs(target.properties.charge) > 0) {
    stages.push(createChromatographyUnit('IEX_Polish', 20, 'IEX', all_targets));
  }

  // Stage 3: Final polish - aptamer if available, otherwise HIC
  if (target.aptamer_sequence) {
    stages.push(createAptamerUnit('Aptamer_Polish', [target]));
  } else {
    stages.push(createChromatographyUnit('HIC_Polish', 10, 'HIC', all_targets));
  }

  let cascade = createCascade(`${target.name}_Purification`, stages);

  // Add stages until purity target is met
  while (cascade.overall_purity < purity_target && cascade.stages.length < 5) {
    stages.push(createChromatographyUnit(`Polish_${stages.length}`, 5, 'affinity', all_targets));
    cascade = createCascade(`${target.name}_Purification`, stages);
  }

  return cascade;
}

/**
 * Apply phase conjugation for fouled membranes
 */
export function applyPhaseConjugation(unit: SeparationUnit): SeparationUnit {
  if (unit.gamma <= GAMMA_CRITICAL) return unit;

  // Regenerate membrane/resin
  const new_phi = Math.min(1, unit.phi * (1 + CHI_PC * 0.1));
  const new_lambda = Math.min(1, unit.lambda * (1 + CHI_PC * 0.05));
  const new_gamma = unit.gamma * (1 - CHI_PC);

  // Improved performance
  const new_purity = Math.min(0.999, unit.performance.purity * (1 + CHI_PC * 0.05));
  const new_yield = Math.min(0.999, unit.performance.yield * (1 + CHI_PC * 0.05));

  return {
    ...unit,
    performance: {
      ...unit.performance,
      purity: new_purity,
      yield: new_yield,
    },
    phi: new_phi,
    lambda: new_lambda,
    gamma: new_gamma,
    xi: new_gamma > 0 ? (new_lambda * new_phi) / new_gamma : 100,
  };
}

/**
 * Simulate separation process
 */
export function simulateSeparation(
  unit: SeparationUnit,
  feed_concentration_mg_ml: number,
  volume_ml: number
): {
  unit: SeparationUnit;
  product: { concentration_mg_ml: number; volume_ml: number; purity: number };
  waste: { concentration_mg_ml: number; volume_ml: number };
} {
  const feed_mass = feed_concentration_mg_ml * volume_ml;

  // Product
  const product_mass = feed_mass * unit.performance.yield * unit.performance.purity;
  const product_volume = volume_ml * 0.8;  // Some volume loss
  const product_concentration = product_mass / product_volume;

  // Waste
  const waste_mass = feed_mass - product_mass;
  const waste_volume = volume_ml * 0.2;
  const waste_concentration = waste_volume > 0 ? waste_mass / waste_volume : 0;

  // Update unit state (some fouling)
  const updated_unit: SeparationUnit = {
    ...unit,
    gamma: Math.min(1, unit.gamma * 1.01),  // Small increase per run
  };

  return {
    unit: updated_unit,
    product: {
      concentration_mg_ml: product_concentration,
      volume_ml: product_volume,
      purity: unit.performance.purity,
    },
    waste: {
      concentration_mg_ml: waste_concentration,
      volume_ml: waste_volume,
    },
  };
}

/**
 * Convert cascade to DNA-Lang organism
 */
export function cascadeToOrganism(cascade: SeparationCascade): string {
  const lines: string[] = [];

  lines.push(`ORGANISM ${cascade.name.replace(/[^a-zA-Z0-9]/g, '_')} {`);
  lines.push(`  META {`);
  lines.push(`    version: "1.0.0"`);
  lines.push(`    genesis: "${new Date().toISOString()}"`);
  lines.push(`    domain: "next_gen_separations"`);
  lines.push(`    dfars: "BTO-11"`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  DNA {`);
  lines.push(`    universal_constant: ${LAMBDA_PHI}`);
  lines.push(`    purpose: "Advanced separation cascade"`);
  lines.push(`    evolution_strategy: "yield_purity_optimization"`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  METRICS {`);
  lines.push(`    lambda: ${cascade.lambda.toFixed(4)}`);
  lines.push(`    gamma: ${cascade.gamma.toFixed(4)}`);
  lines.push(`    phi_iit: ${cascade.phi.toFixed(4)}`);
  lines.push(`    xi: ${cascade.xi.toFixed(4)}`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  GENOME {`);

  for (const stage of cascade.stages) {
    const name = stage.name.replace(/[^a-zA-Z0-9_]/g, '_');
    lines.push(`    GENE ${name} {`);
    lines.push(`      expression: ${stage.phi.toFixed(4)}`);
    lines.push(`      type: "${stage.type}"`);
    lines.push(`      purity: ${stage.performance.purity.toFixed(4)}`);
    lines.push(`      yield: ${stage.performance.yield.toFixed(4)}`);
    lines.push(`      enrichment: ${stage.performance.enrichment_factor.toFixed(1)}`);
    lines.push(`      trigger: feed_input`);
    lines.push(`      action: separate()`);
    lines.push(`    }`);
  }

  lines.push(`  }`);
  lines.push(``);
  lines.push(`  PHENOTYPE {`);
  lines.push(`    num_stages: ${cascade.stages.length}`);
  lines.push(`    overall_purity: ${cascade.overall_purity.toFixed(4)}`);
  lines.push(`    overall_yield: ${cascade.overall_yield.toFixed(4)}`);
  lines.push(`    total_time_h: ${cascade.total_time_h.toFixed(2)}`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  CCCE {`);
  lines.push(`    xi_coupling: ${CHI_PC}`);
  lines.push(`    efficiency: ${cascade.xi.toFixed(4)}`);
  lines.push(`    phase_lock: ${cascade.gamma < GAMMA_CRITICAL}`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  ACT purify(feed) {`);
  lines.push(`    stream = feed`);
  lines.push(`    FOR stage IN GENOME {`);
  lines.push(`      result = stage.action(stream)`);
  lines.push(`      stream = result.product`);
  lines.push(`      EMIT telemetry(stage=stage.name, purity=result.purity)`);
  lines.push(`    }`);
  lines.push(`    RETURN stream`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  ACT regenerate() {`);
  lines.push(`    FOR stage IN GENOME {`);
  lines.push(`      IF stage.gamma > ${GAMMA_CRITICAL} {`);
  lines.push(`        APPLY phase_conjugation(stage, chi_pc=${CHI_PC})`);
  lines.push(`      }`);
  lines.push(`    }`);
  lines.push(`  }`);
  lines.push(`}`);

  return lines.join('\n');
}

// Factory functions
export const SEPARATION_TEMPLATES = {
  PROTEIN_PURIFICATION: () => {
    const target = createTarget('TargetProtein', 'protein', 50000, -5);
    const impurity1 = createTarget('HostProtein', 'protein', 30000, -2);
    const impurity2 = createTarget('Aggregate', 'protein', 150000, -10);
    return designOptimalCascade(target, [impurity1, impurity2]);
  },

  ANTIBODY_PURIFICATION: () => {
    const target = createTarget('mAb', 'antibody', 150000, 0);
    const impurity = createTarget('HCP', 'protein', 40000, -3);
    const stages = [
      createChromatographyUnit('ProteinA', 100, 'affinity', [target, impurity]),
      createChromatographyUnit('IEX_Polish', 50, 'IEX', [target, impurity]),
      createMembraneUnit('VF', 20, 200, [target, impurity]),
    ];
    return createCascade('mAb_Platform', stages);
  },

  CELL_SORTING: () => {
    const target = createTarget('TCells', 'cell', 1e12, 0);
    const impurity = createTarget('RBCs', 'cell', 1e11, 0);
    const stages = [
      createMagneticUnit('MACS', 100, [target, impurity]),
      createAcousticUnit('Acoustic_Polish', 50, 2, [target, impurity]),
    ];
    return createCascade('Cell_Sorting', stages);
  },

  SMALL_MOLECULE: () => {
    const target = createTarget('API', 'small_molecule', 500, 0);
    const impurity = createTarget('Impurity', 'small_molecule', 450, 0);
    const stages = [
      createChromatographyUnit('Prep_HPLC', 100, 'HIC', [target, impurity]),
      createMembraneUnit('NanoF', 1, 50, [target, impurity]),
    ];
    return createCascade('SmallMol_Purification', stages);
  },
};
