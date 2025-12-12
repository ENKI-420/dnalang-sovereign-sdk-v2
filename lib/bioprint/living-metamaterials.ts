/**
 * DARPA BTO-12: Bioprinted Living Meta-Materials
 *
 * DNA-Lang Sovereign Implementation
 *
 * This module implements design and simulation of bioprinted
 * metamaterials - materials with engineered microstructure that
 * contains living cells. These materials can sense, respond,
 * heal, and adapt to their environment.
 *
 * Key innovations:
 * - Living cell integration in printed scaffolds
 * - Responsive metamaterial architectures
 * - CCCE metrics for material viability
 * - Self-healing through biological processes
 */

// Physical constants from DNA-Lang
const LAMBDA_PHI = 2.176435e-8;  // ΛΦ Universal Memory Constant
const PHI_THRESHOLD = 0.7734;    // Consciousness threshold
const GAMMA_CRITICAL = 0.3;      // Decoherence trigger
const CHI_PC = 0.869;            // Phase conjugate coupling

/**
 * Bioprint constants
 */
export const BIOPRINT_CONSTANTS = {
  // Core DNA-Lang constants
  LAMBDA_PHI,
  PHI_THRESHOLD,
  GAMMA_CRITICAL,
  CHI_PC,

  // Physical constants
  BOLTZMANN: 1.380649e-23,       // J/K
  AVOGADRO: 6.02214076e23,

  // Cell parameters
  CELL_DIAMETER_UM: 15,          // Typical mammalian cell
  CELL_DOUBLING_TIME_H: 24,      // Typical doubling time
  CELL_OXYGEN_CONSUMPTION: 1e-16, // mol/cell/s
  CELL_NUTRIENT_CONSUMPTION: 5e-17, // mol/cell/s
  MAX_DIFFUSION_DISTANCE_UM: 200, // Oxygen diffusion limit

  // Bioink parameters
  VISCOSITY_RANGE: [1, 1000],    // Pa·s
  GELATION_TIME_S: [1, 300],     // Seconds
  PRINT_RESOLUTION_UM: 50,       // Typical resolution

  // Scaffold parameters
  POROSITY_OPTIMAL: 0.7,         // For cell infiltration
  PORE_SIZE_OPTIMAL_UM: 200,     // For vascularization
  STIFFNESS_RANGE: [0.1, 100],   // kPa

  // Metamaterial parameters
  UNIT_CELL_SIZE_UM: [100, 1000],
  NEGATIVE_POISSON_MIN: -0.8,

  // Cell types
  CELL_TYPES: [
    'fibroblast', 'osteoblast', 'chondrocyte', 'myocyte',
    'neuron', 'endothelial', 'stem_cell', 'bacteria'
  ] as const,

  // Material types
  SCAFFOLD_MATERIALS: [
    'collagen', 'gelatin', 'alginate', 'hyaluronic_acid',
    'fibrin', 'pcl', 'pla', 'silk'
  ] as const,

  // Architecture types
  ARCHITECTURE_TYPES: [
    'lattice', 'honeycomb', 'gyroid', 'auxetic',
    'gradient', 'vascular', 'sandwich'
  ] as const,
};

type CellType = typeof BIOPRINT_CONSTANTS.CELL_TYPES[number];
type ScaffoldMaterial = typeof BIOPRINT_CONSTANTS.SCAFFOLD_MATERIALS[number];
type ArchitectureType = typeof BIOPRINT_CONSTANTS.ARCHITECTURE_TYPES[number];

/**
 * Living cell population
 */
export interface CellPopulation {
  population_id: string;
  cell_type: CellType;
  // Population parameters
  count: number;
  viability: number;           // 0-1
  doubling_time_h: number;
  // Metabolic parameters
  oxygen_consumption: number;   // mol/cell/s
  nutrient_consumption: number;
  waste_production: number;
  // Mechanical response
  contractile_force_nn?: number;
  ecm_production_rate?: number;
  // CCCE metrics
  phi: number;      // Collective behavior coherence
  lambda: number;   // Phenotype fidelity
  gamma: number;    // Death rate
}

/**
 * Bioink formulation
 */
export interface Bioink {
  bioink_id: string;
  name: string;
  // Base material
  scaffold_material: ScaffoldMaterial;
  concentration_mg_ml: number;
  // Rheological properties
  viscosity_pa_s: number;
  shear_thinning_index: number;  // n in power-law model
  yield_stress_pa: number;
  // Gelation
  gelation_mechanism: 'thermal' | 'ionic' | 'enzymatic' | 'photo';
  gelation_time_s: number;
  // Mechanical properties (post-gelation)
  elastic_modulus_kpa: number;
  degradation_rate_per_day: number;
  // Cell compatibility
  cell_survival_rate: number;
  // CCCE
  phi: number;
  lambda: number;
  gamma: number;
}

/**
 * Unit cell of metamaterial
 */
export interface UnitCell {
  cell_id: string;
  architecture: ArchitectureType;
  // Geometry
  dimensions: {
    x_um: number;
    y_um: number;
    z_um: number;
  };
  strut_diameter_um: number;
  porosity: number;
  surface_area_mm2: number;
  // Mechanical properties
  mechanical: {
    elastic_modulus_kpa: number;
    poisson_ratio: number;
    yield_strength_kpa: number;
    fatigue_life_cycles: number;
  };
  // Living component
  cells?: CellPopulation;
  // CCCE
  phi: number;
  lambda: number;
  gamma: number;
}

/**
 * Bioprinted metamaterial construct
 */
export interface MetamaterialConstruct {
  construct_id: string;
  name: string;
  // Structure
  unit_cells: UnitCell[];
  array_dimensions: { nx: number; ny: number; nz: number };
  total_volume_mm3: number;
  // Materials
  bioinks: Bioink[];
  // Living components
  total_cell_count: number;
  average_viability: number;
  // Emergent properties
  properties: {
    bulk_modulus_kpa: number;
    effective_poisson_ratio: number;
    permeability_m2: number;
    responsiveness: number;     // 0-1: how much it responds to stimuli
    self_healing_rate: number;  // Recovery per day
  };
  // Current state
  state: {
    age_days: number;
    degradation: number;
    cell_viability: number;
    mechanical_integrity: number;
  };
  // CCCE
  phi: number;
  lambda: number;
  gamma: number;
  xi: number;
}

/**
 * Print parameters
 */
export interface PrintParameters {
  nozzle_diameter_um: number;
  print_speed_mm_s: number;
  layer_height_um: number;
  extrusion_pressure_kpa: number;
  temperature_c: number;
  crosslink_time_s: number;
}

/**
 * Material property calculations
 */

/**
 * Calculate scaffold stiffness from porosity
 */
export function calculateStiffness(
  bulk_modulus_kpa: number,
  porosity: number
): number {
  // Gibson-Ashby model for cellular solids
  // E* / E_s = C * (ρ*/ρ_s)^n
  // For open-cell foams: n ≈ 2, C ≈ 1

  const relative_density = 1 - porosity;
  return bulk_modulus_kpa * Math.pow(relative_density, 2);
}

/**
 * Calculate oxygen diffusion distance
 */
export function calculateDiffusionLimit(
  cell_density: number,  // cells/mm³
  oxygen_consumption: number  // mol/cell/s
): number {
  // Krogh cylinder model
  // r_max = sqrt(D_O2 * C_O2 / (Q * ρ))

  const D_O2 = 2e-9;     // Oxygen diffusion in tissue (m²/s)
  const C_O2 = 0.2e-3;   // Oxygen concentration (mol/L)

  const consumption_rate = cell_density * 1e9 * oxygen_consumption;  // mol/m³/s

  const r_max = Math.sqrt(D_O2 * C_O2 * 1000 / consumption_rate) * 1e6;  // μm

  return Math.min(r_max, BIOPRINT_CONSTANTS.MAX_DIFFUSION_DISTANCE_UM);
}

/**
 * Calculate auxetic (negative Poisson) ratio
 */
export function calculateAuxeticRatio(
  architecture: ArchitectureType,
  geometry_factor: number  // 0-1, controls re-entrant angle
): number {
  switch (architecture) {
    case 'auxetic':
      // Re-entrant honeycomb
      // ν = -cos(θ) * (sin(θ) + 1) / (sin²(θ) + cos²(θ))
      const theta = Math.PI / 4 * (1 - geometry_factor);  // Re-entrant angle
      return -Math.cos(theta) * (Math.sin(theta) + 1) /
        (Math.sin(theta) * Math.sin(theta) + Math.cos(theta) * Math.cos(theta));

    case 'honeycomb':
      return 1;  // Regular honeycomb

    case 'lattice':
      return 0.3;  // Typical lattice

    default:
      return 0.3;
  }
}

/**
 * Create a cell population
 */
export function createCellPopulation(
  cell_type: CellType,
  count: number
): CellPopulation {
  let doubling_time = BIOPRINT_CONSTANTS.CELL_DOUBLING_TIME_H;
  let oxygen_consumption = BIOPRINT_CONSTANTS.CELL_OXYGEN_CONSUMPTION;
  let contractile = 0;
  let ecm_rate = 0;

  switch (cell_type) {
    case 'fibroblast':
      doubling_time = 24;
      ecm_rate = 1e-15;  // Collagen production
      break;
    case 'osteoblast':
      doubling_time = 36;
      ecm_rate = 2e-15;  // Bone matrix
      break;
    case 'chondrocyte':
      doubling_time = 48;
      ecm_rate = 1.5e-15;  // Cartilage matrix
      break;
    case 'myocyte':
      doubling_time = 72;
      contractile = 10;  // nN per cell
      oxygen_consumption = 2e-16;  // Higher metabolism
      break;
    case 'neuron':
      doubling_time = Infinity;  // Post-mitotic
      break;
    case 'endothelial':
      doubling_time = 20;
      break;
    case 'stem_cell':
      doubling_time = 18;
      break;
    case 'bacteria':
      doubling_time = 0.5;
      oxygen_consumption = 1e-18;
      break;
  }

  // CCCE metrics based on cell behavior
  const phi = cell_type === 'stem_cell' ? 0.95 :
    cell_type === 'bacteria' ? 0.7 : 0.85;
  const lambda_val = 0.9;
  const gamma = 1 / doubling_time * 0.1;  // Death rate < division rate

  return {
    population_id: `pop_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    cell_type,
    count,
    viability: 0.95,
    doubling_time_h: doubling_time,
    oxygen_consumption,
    nutrient_consumption: BIOPRINT_CONSTANTS.CELL_NUTRIENT_CONSUMPTION,
    waste_production: oxygen_consumption * 0.8,
    contractile_force_nn: contractile,
    ecm_production_rate: ecm_rate,
    phi,
    lambda: lambda_val,
    gamma,
  };
}

/**
 * Create a bioink
 */
export function createBioink(
  name: string,
  scaffold_material: ScaffoldMaterial,
  concentration_mg_ml: number
): Bioink {
  let viscosity = 10;
  let shear_thinning = 0.5;
  let yield_stress = 10;
  let modulus = 10;
  let gelation: Bioink['gelation_mechanism'] = 'thermal';
  let gelation_time = 60;
  let degradation = 0.01;
  let survival = 0.9;

  switch (scaffold_material) {
    case 'collagen':
      viscosity = 5;
      modulus = 5;
      gelation = 'thermal';
      gelation_time = 1800;  // 30 min at 37°C
      survival = 0.95;
      break;

    case 'gelatin':
      viscosity = 50;
      modulus = 20;
      gelation = 'thermal';
      gelation_time = 300;
      survival = 0.9;
      break;

    case 'alginate':
      viscosity = 100;
      modulus = 50;
      gelation = 'ionic';
      gelation_time = 10;
      degradation = 0.005;
      survival = 0.85;
      break;

    case 'hyaluronic_acid':
      viscosity = 500;
      modulus = 2;
      gelation = 'photo';
      gelation_time = 30;
      survival = 0.92;
      break;

    case 'fibrin':
      viscosity = 20;
      modulus = 3;
      gelation = 'enzymatic';
      gelation_time = 60;
      survival = 0.95;
      degradation = 0.05;
      break;

    case 'pcl':
    case 'pla':
      viscosity = 1000;
      modulus = 100000;  // Much stiffer
      gelation = 'thermal';
      gelation_time = 5;
      survival = 0.7;  // Lower due to heat
      degradation = 0.001;
      break;

    case 'silk':
      viscosity = 200;
      modulus = 500;
      gelation = 'enzymatic';
      gelation_time = 3600;
      survival = 0.88;
      break;
  }

  // Scale with concentration
  viscosity *= concentration_mg_ml / 10;
  modulus *= concentration_mg_ml / 10;

  const phi = survival;
  const lambda_val = 1 - degradation;
  const gamma = degradation;

  return {
    bioink_id: `ink_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    scaffold_material,
    concentration_mg_ml,
    viscosity_pa_s: viscosity,
    shear_thinning_index: shear_thinning,
    yield_stress_pa: yield_stress,
    gelation_mechanism: gelation,
    gelation_time_s: gelation_time,
    elastic_modulus_kpa: modulus,
    degradation_rate_per_day: degradation,
    cell_survival_rate: survival,
    phi,
    lambda: lambda_val,
    gamma,
  };
}

/**
 * Create a unit cell
 */
export function createUnitCell(
  architecture: ArchitectureType,
  size_um: number,
  porosity: number,
  cells?: CellPopulation
): UnitCell {
  // Calculate strut diameter from porosity
  // For cubic lattice: porosity ≈ 1 - π*(d/a)²/4 * 3
  // Solving for d: d ≈ a * sqrt((1-porosity) * 4 / (3*π))
  const strut_diameter = size_um * Math.sqrt((1 - porosity) * 4 / (3 * Math.PI));

  // Surface area (simplified for cube with struts)
  const surface_area = Math.PI * strut_diameter * size_um * 12 / 1e6;  // mm²

  // Mechanical properties
  const base_modulus = 10;  // kPa for soft scaffold
  const effective_modulus = calculateStiffness(base_modulus, porosity);

  const poisson = calculateAuxeticRatio(architecture, 0.5);

  // Yield strength (empirical correlation with modulus)
  const yield_strength = effective_modulus * 0.01;

  // CCCE
  const phi = cells ? cells.phi * 0.9 : 0.8;
  const lambda_val = cells ? cells.lambda : 0.9;
  const gamma = cells ? cells.gamma * 1.1 : 0.1;

  return {
    cell_id: `unit_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    architecture,
    dimensions: { x_um: size_um, y_um: size_um, z_um: size_um },
    strut_diameter_um: strut_diameter,
    porosity,
    surface_area_mm2: surface_area,
    mechanical: {
      elastic_modulus_kpa: effective_modulus,
      poisson_ratio: poisson,
      yield_strength_kpa: yield_strength,
      fatigue_life_cycles: 10000,
    },
    cells,
    phi,
    lambda: lambda_val,
    gamma,
  };
}

/**
 * Create a metamaterial construct
 */
export function createConstruct(
  name: string,
  architecture: ArchitectureType,
  dimensions_mm: { x: number; y: number; z: number },
  unit_cell_size_um: number,
  bioink: Bioink,
  cells?: CellPopulation
): MetamaterialConstruct {
  // Calculate array dimensions
  const nx = Math.floor(dimensions_mm.x * 1000 / unit_cell_size_um);
  const ny = Math.floor(dimensions_mm.y * 1000 / unit_cell_size_um);
  const nz = Math.floor(dimensions_mm.z * 1000 / unit_cell_size_um);

  const total_cells = nx * ny * nz;

  // Create unit cells
  const unit_cells: UnitCell[] = [];
  const cells_per_unit = cells ? Math.floor(cells.count / total_cells) : 0;

  for (let i = 0; i < Math.min(total_cells, 100); i++) {  // Limit for memory
    const cell_pop = cells_per_unit > 0 ?
      { ...cells, count: cells_per_unit } as CellPopulation : undefined;
    unit_cells.push(createUnitCell(architecture, unit_cell_size_um, 0.7, cell_pop));
  }

  // Calculate bulk properties
  const avg_modulus = unit_cells.reduce((s, u) => s + u.mechanical.elastic_modulus_kpa, 0) / unit_cells.length;
  const avg_poisson = unit_cells.reduce((s, u) => s + u.mechanical.poisson_ratio, 0) / unit_cells.length;
  const porosity = unit_cells.reduce((s, u) => s + u.porosity, 0) / unit_cells.length;

  // Permeability (Kozeny-Carman)
  const pore_size = unit_cell_size_um * Math.sqrt(porosity) * 1e-6;  // m
  const permeability = Math.pow(porosity, 3) * Math.pow(pore_size, 2) / (180 * Math.pow(1 - porosity, 2));

  // Responsiveness from cells
  const responsiveness = cells ? cells.contractile_force_nn ? 0.8 : 0.5 : 0.1;

  // Self-healing rate
  const self_healing = cells ? cells.ecm_production_rate ? 0.1 : 0.02 : 0;

  // Total volume
  const total_volume = dimensions_mm.x * dimensions_mm.y * dimensions_mm.z;

  // CCCE
  const phi = unit_cells.reduce((s, u) => s + u.phi, 0) / unit_cells.length * bioink.phi;
  const lambda_val = bioink.lambda * (cells ? cells.lambda : 1);
  const gamma = Math.max(bioink.gamma, cells ? cells.gamma : 0);
  const xi = gamma > 0 ? (lambda_val * phi) / gamma : 100;

  return {
    construct_id: `construct_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    unit_cells,
    array_dimensions: { nx, ny, nz },
    total_volume_mm3: total_volume,
    bioinks: [bioink],
    total_cell_count: cells ? cells.count : 0,
    average_viability: cells ? cells.viability : 0,
    properties: {
      bulk_modulus_kpa: avg_modulus,
      effective_poisson_ratio: avg_poisson,
      permeability_m2: permeability,
      responsiveness,
      self_healing_rate: self_healing,
    },
    state: {
      age_days: 0,
      degradation: 0,
      cell_viability: cells ? cells.viability : 0,
      mechanical_integrity: 1,
    },
    phi,
    lambda: lambda_val,
    gamma,
    xi,
  };
}

/**
 * Simulate construct evolution over time
 */
export function simulateEvolution(
  construct: MetamaterialConstruct,
  days: number
): MetamaterialConstruct {
  let current = { ...construct };

  for (let d = 0; d < days; d++) {
    // Cell growth
    if (current.total_cell_count > 0) {
      const growth_factor = Math.pow(2, 24 / BIOPRINT_CONSTANTS.CELL_DOUBLING_TIME_H);
      const death_factor = 1 - current.gamma * 0.1;

      current.total_cell_count = Math.floor(
        current.total_cell_count * growth_factor * death_factor
      );

      // Viability changes
      current.state.cell_viability *= (1 - current.gamma * 0.01);
      current.state.cell_viability = Math.max(0, current.state.cell_viability);
    }

    // Scaffold degradation
    const degradation_rate = current.bioinks.reduce(
      (s, b) => s + b.degradation_rate_per_day, 0
    ) / current.bioinks.length;

    current.state.degradation += degradation_rate;
    current.state.mechanical_integrity *= (1 - degradation_rate);

    // Self-healing
    if (current.properties.self_healing_rate > 0) {
      current.state.mechanical_integrity = Math.min(1,
        current.state.mechanical_integrity + current.properties.self_healing_rate * current.state.cell_viability
      );
    }

    current.state.age_days++;
  }

  // Update CCCE
  current.gamma = current.state.degradation + (1 - current.state.cell_viability) * 0.1;
  current.phi = current.state.mechanical_integrity * current.state.cell_viability;
  current.xi = current.gamma > 0 ? (current.lambda * current.phi) / current.gamma : 100;

  return current;
}

/**
 * Apply mechanical stimulus
 */
export function applyMechanicalStimulus(
  construct: MetamaterialConstruct,
  strain: number,  // Fractional strain
  cycles: number
): MetamaterialConstruct {
  // Cells respond to mechanical loading
  const stimulus_factor = 1 + strain * cycles * 0.0001;

  // Update cell behavior
  if (construct.total_cell_count > 0) {
    // ECM production increases with loading
    construct.properties.self_healing_rate *= stimulus_factor;

    // Stiffness increases (remodeling)
    construct.properties.bulk_modulus_kpa *= (1 + strain * 0.1);
  }

  // Check for fatigue damage
  const fatigue_life = construct.unit_cells[0]?.mechanical.fatigue_life_cycles || 10000;
  if (cycles > fatigue_life * 0.1) {
    construct.state.mechanical_integrity *= (1 - cycles / fatigue_life);
  }

  return construct;
}

/**
 * Apply phase conjugation for construct healing
 */
export function applyPhaseConjugation(construct: MetamaterialConstruct): MetamaterialConstruct {
  if (construct.gamma <= GAMMA_CRITICAL) return construct;

  // Boost healing and viability
  const new_viability = Math.min(1, construct.state.cell_viability * (1 + CHI_PC * 0.2));
  const new_integrity = Math.min(1, construct.state.mechanical_integrity * (1 + CHI_PC * 0.1));

  const new_phi = Math.min(1, construct.phi * (1 + CHI_PC * 0.1));
  const new_lambda = Math.min(1, construct.lambda * (1 + CHI_PC * 0.05));
  const new_gamma = construct.gamma * (1 - CHI_PC);

  return {
    ...construct,
    state: {
      ...construct.state,
      cell_viability: new_viability,
      mechanical_integrity: new_integrity,
    },
    phi: new_phi,
    lambda: new_lambda,
    gamma: new_gamma,
    xi: new_gamma > 0 ? (new_lambda * new_phi) / new_gamma : 100,
  };
}

/**
 * Generate print instructions
 */
export function generatePrintInstructions(
  construct: MetamaterialConstruct,
  params: PrintParameters
): string[] {
  const instructions: string[] = [];

  // Header
  instructions.push(`; Bioprint instructions for ${construct.name}`);
  instructions.push(`; Generated: ${new Date().toISOString()}`);
  instructions.push(`; Total layers: ${construct.array_dimensions.nz * construct.unit_cells[0].dimensions.z_um / params.layer_height_um}`);
  instructions.push('');

  // Setup
  instructions.push('G28 ; Home all axes');
  instructions.push(`M104 S${params.temperature_c} ; Set temperature`);
  instructions.push(`M109 S${params.temperature_c} ; Wait for temperature`);
  instructions.push('');

  // Print each layer
  const layers = Math.floor(construct.array_dimensions.nz * construct.unit_cells[0].dimensions.z_um / params.layer_height_um);

  for (let layer = 0; layer < Math.min(layers, 10); layer++) {  // Limit output
    instructions.push(`; Layer ${layer + 1}`);
    instructions.push(`G1 Z${(layer * params.layer_height_um / 1000).toFixed(3)} F300`);

    // Simple infill pattern based on architecture
    const architecture = construct.unit_cells[0].architecture;
    const size_mm = construct.unit_cells[0].dimensions.x_um / 1000;

    if (architecture === 'lattice' || architecture === 'honeycomb') {
      // Grid pattern
      for (let x = 0; x < construct.array_dimensions.nx; x++) {
        instructions.push(`G1 X${(x * size_mm).toFixed(3)} Y0 F${params.print_speed_mm_s * 60}`);
        instructions.push(`G1 X${(x * size_mm).toFixed(3)} Y${(construct.array_dimensions.ny * size_mm).toFixed(3)}`);
      }
    } else if (architecture === 'gyroid') {
      // Curved paths (simplified)
      instructions.push(`; Gyroid pattern (simplified)`);
    }

    instructions.push('');
  }

  // Crosslink
  instructions.push(`; Crosslinking`);
  if (construct.bioinks[0].gelation_mechanism === 'photo') {
    instructions.push(`M106 S255 ; UV on`);
    instructions.push(`G4 P${params.crosslink_time_s * 1000} ; Wait`);
    instructions.push(`M107 ; UV off`);
  }

  instructions.push('G28 ; Home');
  instructions.push('M84 ; Disable steppers');

  return instructions;
}

/**
 * Convert construct to DNA-Lang organism
 */
export function constructToOrganism(construct: MetamaterialConstruct): string {
  const lines: string[] = [];

  lines.push(`ORGANISM ${construct.name.replace(/[^a-zA-Z0-9]/g, '_')} {`);
  lines.push(`  META {`);
  lines.push(`    version: "1.0.0"`);
  lines.push(`    genesis: "${new Date().toISOString()}"`);
  lines.push(`    domain: "living_metamaterials"`);
  lines.push(`    dfars: "BTO-12"`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  DNA {`);
  lines.push(`    universal_constant: ${LAMBDA_PHI}`);
  lines.push(`    purpose: "Bioprinted living metamaterial"`);
  lines.push(`    evolution_strategy: "adaptive_remodeling"`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  METRICS {`);
  lines.push(`    lambda: ${construct.lambda.toFixed(4)}`);
  lines.push(`    gamma: ${construct.gamma.toFixed(4)}`);
  lines.push(`    phi_iit: ${construct.phi.toFixed(4)}`);
  lines.push(`    xi: ${construct.xi.toFixed(4)}`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  GENOME {`);

  // Unit cell as gene
  const unit = construct.unit_cells[0];
  lines.push(`    GENE unit_cell {`);
  lines.push(`      expression: ${unit.phi.toFixed(4)}`);
  lines.push(`      architecture: "${unit.architecture}"`);
  lines.push(`      size_um: ${unit.dimensions.x_um}`);
  lines.push(`      porosity: ${unit.porosity.toFixed(3)}`);
  lines.push(`      poisson_ratio: ${unit.mechanical.poisson_ratio.toFixed(3)}`);
  lines.push(`      trigger: mechanical_stimulus`);
  lines.push(`      action: remodel()`);
  lines.push(`    }`);

  // Bioink as gene
  lines.push(`    GENE scaffold {`);
  lines.push(`      expression: ${construct.bioinks[0].phi.toFixed(4)}`);
  lines.push(`      material: "${construct.bioinks[0].scaffold_material}"`);
  lines.push(`      modulus_kpa: ${construct.bioinks[0].elastic_modulus_kpa.toFixed(1)}`);
  lines.push(`      degradation_per_day: ${construct.bioinks[0].degradation_rate_per_day.toFixed(4)}`);
  lines.push(`      trigger: hydrolysis`);
  lines.push(`      action: degrade()`);
  lines.push(`    }`);

  // Cells as gene
  if (construct.total_cell_count > 0) {
    const cell_type = construct.unit_cells[0].cells?.cell_type || 'fibroblast';
    lines.push(`    GENE living_cells {`);
    lines.push(`      expression: ${construct.state.cell_viability.toFixed(4)}`);
    lines.push(`      type: "${cell_type}"`);
    lines.push(`      count: ${construct.total_cell_count}`);
    lines.push(`      viability: ${construct.state.cell_viability.toFixed(4)}`);
    lines.push(`      trigger: environment_change`);
    lines.push(`      action: respond_and_remodel()`);
    lines.push(`    }`);
  }

  lines.push(`  }`);
  lines.push(``);
  lines.push(`  PHENOTYPE {`);
  lines.push(`    architecture: "${unit.architecture}"`);
  lines.push(`    volume_mm3: ${construct.total_volume_mm3.toFixed(1)}`);
  lines.push(`    bulk_modulus_kpa: ${construct.properties.bulk_modulus_kpa.toFixed(1)}`);
  lines.push(`    poisson_ratio: ${construct.properties.effective_poisson_ratio.toFixed(3)}`);
  lines.push(`    responsiveness: ${construct.properties.responsiveness.toFixed(3)}`);
  lines.push(`    self_healing_rate: ${construct.properties.self_healing_rate.toFixed(4)}`);
  lines.push(`    age_days: ${construct.state.age_days}`);
  lines.push(`    integrity: ${construct.state.mechanical_integrity.toFixed(4)}`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  CCCE {`);
  lines.push(`    xi_coupling: ${CHI_PC}`);
  lines.push(`    efficiency: ${construct.xi.toFixed(4)}`);
  lines.push(`    phase_lock: ${construct.gamma < GAMMA_CRITICAL}`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  ACT respond(stimulus) {`);
  lines.push(`    IF stimulus.type == "mechanical" {`);
  lines.push(`      remodel_rate = stimulus.magnitude * GENOME.living_cells.viability`);
  lines.push(`      PHENOTYPE.bulk_modulus_kpa *= (1 + remodel_rate * 0.01)`);
  lines.push(`    }`);
  lines.push(`    EMIT telemetry(phi=METRICS.phi_iit, integrity=PHENOTYPE.integrity)`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  ACT heal() {`);
  lines.push(`    IF METRICS.gamma > ${GAMMA_CRITICAL} {`);
  lines.push(`      APPLY phase_conjugation(chi_pc=${CHI_PC})`);
  lines.push(`    }`);
  lines.push(`    PHENOTYPE.integrity += PHENOTYPE.self_healing_rate * GENOME.living_cells.viability`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  ACT age(days) {`);
  lines.push(`    PHENOTYPE.age_days += days`);
  lines.push(`    scaffold_degradation = GENOME.scaffold.degradation_per_day * days`);
  lines.push(`    PHENOTYPE.integrity *= (1 - scaffold_degradation)`);
  lines.push(`    self_heal_amount = PHENOTYPE.self_healing_rate * days * GENOME.living_cells.viability`);
  lines.push(`    PHENOTYPE.integrity = min(1, PHENOTYPE.integrity + self_heal_amount)`);
  lines.push(`  }`);
  lines.push(`}`);

  return lines.join('\n');
}

// Factory functions
export const METAMATERIAL_TEMPLATES = {
  AUXETIC_SCAFFOLD: () => {
    const bioink = createBioink('GelatinMA', 'gelatin', 10);
    const cells = createCellPopulation('fibroblast', 1e6);
    return createConstruct('AuxeticScaffold', 'auxetic', { x: 10, y: 10, z: 5 }, 500, bioink, cells);
  },

  BONE_GRAFT: () => {
    const bioink = createBioink('PCL_HA', 'pcl', 20);
    const cells = createCellPopulation('osteoblast', 2e6);
    return createConstruct('BoneGraft', 'lattice', { x: 20, y: 10, z: 10 }, 400, bioink, cells);
  },

  CARTILAGE_IMPLANT: () => {
    const bioink = createBioink('GelMA_HA', 'hyaluronic_acid', 15);
    const cells = createCellPopulation('chondrocyte', 5e6);
    return createConstruct('CartilageImplant', 'gyroid', { x: 15, y: 15, z: 3 }, 300, bioink, cells);
  },

  VASCULAR_NETWORK: () => {
    const bioink = createBioink('Fibrin_Col', 'fibrin', 5);
    const cells = createCellPopulation('endothelial', 3e6);
    return createConstruct('VascularNetwork', 'vascular', { x: 10, y: 10, z: 2 }, 200, bioink, cells);
  },

  MUSCLE_PATCH: () => {
    const bioink = createBioink('Collagen_Matrigel', 'collagen', 3);
    const cells = createCellPopulation('myocyte', 1e7);
    return createConstruct('MusclePatch', 'honeycomb', { x: 20, y: 20, z: 1 }, 300, bioink, cells);
  },

  SMART_WOUND_DRESSING: () => {
    const bioink = createBioink('Alginate_ECM', 'alginate', 8);
    const cells = createCellPopulation('fibroblast', 5e5);
    const construct = createConstruct('SmartDressing', 'honeycomb', { x: 50, y: 50, z: 0.5 }, 500, bioink, cells);
    return {
      ...construct,
      properties: {
        ...construct.properties,
        responsiveness: 0.9,  // High responsiveness to wound environment
      },
    };
  },
};
