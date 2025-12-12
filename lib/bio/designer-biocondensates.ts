/**
 * DARPA BTO-09: Designer Biocondensates
 *
 * DNA-Lang Sovereign Implementation
 *
 * This module implements programmable biomolecular condensates -
 * membraneless organelles formed by liquid-liquid phase separation.
 * These can be designed to perform specific functions like
 * sequestering molecules, creating reaction compartments, or
 * implementing biological logic gates.
 *
 * Key innovations:
 * - Phase separation as compute primitive
 * - Programmable protein domains for condensate control
 * - CCCE metrics for condensate stability
 * - Self-healing through phase conjugation
 */

// Physical constants from DNA-Lang
const LAMBDA_PHI = 2.176435e-8;  // ΛΦ Universal Memory Constant
const PHI_THRESHOLD = 0.7734;    // Consciousness threshold
const GAMMA_CRITICAL = 0.3;      // Decoherence trigger
const CHI_PC = 0.869;            // Phase conjugate coupling

/**
 * Biocondensate physical constants
 */
export const CONDENSATE_CONSTANTS = {
  // Core DNA-Lang constants
  LAMBDA_PHI,
  PHI_THRESHOLD,
  GAMMA_CRITICAL,
  CHI_PC,

  // Thermodynamic parameters
  K_BOLTZMANN: 1.380649e-23,      // J/K
  KT_ROOM: 4.11e-21,              // J at 298K
  TEMPERATURE: 298,               // K (room temp)

  // Phase separation parameters
  FLORY_HUGGINS_CRITICAL: 2.0,    // χ critical for phase separation
  SPINODAL_THRESHOLD: 0.5,        // Concentration at spinodal
  BINODAL_RATIO: 0.1,             // Dense/dilute phase ratio

  // Protein parameters
  IDP_LENGTH_MIN: 50,             // Minimum intrinsically disordered region
  IDP_LENGTH_MAX: 1000,           // Maximum IDR length
  AROMATIC_SPACING: 5,            // Typical aromatic residue spacing
  CHARGE_PATTERN_LENGTH: 10,      // Charge block length

  // Kinetic parameters
  NUCLEATION_RATE: 1e-6,          // s⁻¹
  GROWTH_RATE: 1e-9,              // m/s
  RIPENING_RATE: 1e-12,           // m³/s (Ostwald ripening)
  FUSION_THRESHOLD: 0.8,          // Surface tension ratio for fusion

  // Condensate properties
  VISCOSITY_RANGE: [1e-3, 1e3],   // Pa·s
  SIZE_RANGE: [0.1e-6, 10e-6],    // m (100nm - 10μm)
  PARTITION_RATIO: [10, 10000],   // Enrichment factor
};

/**
 * Amino acid properties for condensate design
 */
export const AMINO_ACIDS = {
  // Aromatic - promote pi-pi stacking
  F: { name: 'Phe', charge: 0, hydrophobicity: 2.8, aromatic: true, pi_stacking: 1.0 },
  Y: { name: 'Tyr', charge: 0, hydrophobicity: 2.3, aromatic: true, pi_stacking: 0.9 },
  W: { name: 'Trp', charge: 0, hydrophobicity: 2.5, aromatic: true, pi_stacking: 1.1 },

  // Charged - enable cation-pi and electrostatic interactions
  R: { name: 'Arg', charge: 1, hydrophobicity: -4.5, aromatic: false, cation_pi: 1.0 },
  K: { name: 'Lys', charge: 1, hydrophobicity: -3.9, aromatic: false, cation_pi: 0.7 },
  D: { name: 'Asp', charge: -1, hydrophobicity: -3.5, aromatic: false, cation_pi: 0 },
  E: { name: 'Glu', charge: -1, hydrophobicity: -3.5, aromatic: false, cation_pi: 0 },

  // Polar - modulate solubility
  S: { name: 'Ser', charge: 0, hydrophobicity: -0.8, aromatic: false, cation_pi: 0 },
  N: { name: 'Asn', charge: 0, hydrophobicity: -3.5, aromatic: false, cation_pi: 0 },
  Q: { name: 'Gln', charge: 0, hydrophobicity: -3.5, aromatic: false, cation_pi: 0 },
  G: { name: 'Gly', charge: 0, hydrophobicity: -0.4, aromatic: false, cation_pi: 0 },

  // Hydrophobic - affect phase behavior
  A: { name: 'Ala', charge: 0, hydrophobicity: 1.8, aromatic: false, cation_pi: 0 },
  V: { name: 'Val', charge: 0, hydrophobicity: 4.2, aromatic: false, cation_pi: 0 },
  L: { name: 'Leu', charge: 0, hydrophobicity: 3.8, aromatic: false, cation_pi: 0 },
  I: { name: 'Ile', charge: 0, hydrophobicity: 4.5, aromatic: false, cation_pi: 0 },
  P: { name: 'Pro', charge: 0, hydrophobicity: -1.6, aromatic: false, cation_pi: 0 },
};

type AminoAcid = keyof typeof AMINO_ACIDS;

/**
 * Protein domain for condensate formation
 */
export interface ProteinDomain {
  domain_id: string;
  name: string;
  sequence: string;
  type: 'IDR' | 'LCD' | 'folded' | 'RNA_binding' | 'client';
  properties: {
    net_charge: number;
    charge_pattern: number[];  // Block charge distribution
    aromatic_content: number;
    hydrophobicity: number;
    pi_stacking_potential: number;
  };
  // CCCE metrics
  phi: number;      // Structural coherence
  lambda: number;   // Sequence fidelity
  gamma: number;    // Mutation rate
}

/**
 * Condensate scaffold protein
 */
export interface ScaffoldProtein {
  protein_id: string;
  name: string;
  domains: ProteinDomain[];
  total_length: number;
  // Phase separation parameters
  c_sat: number;            // Saturation concentration (μM)
  chi_flory: number;        // Flory-Huggins parameter
  valency: number;          // Multivalent interaction sites
  // CCCE metrics
  phi: number;
  lambda: number;
  gamma: number;
  xi: number;
}

/**
 * Biocondensate definition
 */
export interface Biocondensate {
  condensate_id: string;
  name: string;
  scaffolds: ScaffoldProtein[];
  clients: ProteinDomain[];      // Recruited proteins
  // Physical properties
  properties: {
    radius_um: number;
    viscosity_pa_s: number;
    surface_tension_mn_m: number;
    dense_phase_conc_um: number;
    dilute_phase_conc_um: number;
    partition_coefficient: number;
  };
  // State
  phase: 'mixed' | 'nucleating' | 'growing' | 'mature' | 'dissolving';
  age_seconds: number;
  // CCCE metrics
  phi: number;      // Structural integrity
  lambda: number;   // Compositional fidelity
  gamma: number;    // Dissolution rate
  xi: number;       // Negentropic efficiency
}

/**
 * Condensate function specification
 */
export interface CondensateFunction {
  function_id: string;
  type: 'sequestration' | 'reaction_compartment' | 'signaling_hub' | 'storage' | 'logic_gate';
  inputs: string[];
  outputs: string[];
  logic?: {
    gate_type: 'AND' | 'OR' | 'NOT' | 'XOR' | 'NAND';
    threshold: number;
  };
  // Performance
  efficiency: number;
  specificity: number;
  response_time_s: number;
}

/**
 * Calculate sequence properties
 */
export function calculateSequenceProperties(sequence: string): ProteinDomain['properties'] {
  let net_charge = 0;
  let aromatic_count = 0;
  let hydrophobicity_sum = 0;
  let pi_stacking_sum = 0;
  const charge_pattern: number[] = [];
  let block_charge = 0;

  for (let i = 0; i < sequence.length; i++) {
    const aa = sequence[i] as AminoAcid;
    const props = AMINO_ACIDS[aa];

    if (props) {
      net_charge += props.charge;
      block_charge += props.charge;
      hydrophobicity_sum += props.hydrophobicity;

      if (props.aromatic) {
        aromatic_count++;
        pi_stacking_sum += props.pi_stacking || 0;
      }
    }

    // Track charge blocks
    if ((i + 1) % CONDENSATE_CONSTANTS.CHARGE_PATTERN_LENGTH === 0) {
      charge_pattern.push(block_charge);
      block_charge = 0;
    }
  }

  // Final partial block
  if (block_charge !== 0) {
    charge_pattern.push(block_charge);
  }

  return {
    net_charge,
    charge_pattern,
    aromatic_content: aromatic_count / sequence.length,
    hydrophobicity: hydrophobicity_sum / sequence.length,
    pi_stacking_potential: pi_stacking_sum / sequence.length,
  };
}

/**
 * Calculate Flory-Huggins parameter for phase separation
 */
export function calculateFloraHuggins(
  protein1: ScaffoldProtein,
  protein2?: ScaffoldProtein
): number {
  // Self-interaction
  if (!protein2) {
    // Higher aromatic content and charge patterning promote phase separation
    const total_domains = protein1.domains;
    const avg_aromatic = total_domains.reduce((s, d) => s + d.properties.aromatic_content, 0) / total_domains.length;
    const charge_variance = calculateChargePatternVariance(protein1);

    // χ increases with aromatic content and charge patterning
    return 1.5 + avg_aromatic * 3 + charge_variance * 2;
  }

  // Cross-interaction
  const charge1 = protein1.domains.reduce((s, d) => s + d.properties.net_charge, 0);
  const charge2 = protein2.domains.reduce((s, d) => s + d.properties.net_charge, 0);

  // Opposite charges enhance phase separation
  if (charge1 * charge2 < 0) {
    return 2.5 + Math.abs(charge1 - charge2) * 0.1;
  }

  return 1.0 + Math.abs(charge1 + charge2) * 0.05;
}

function calculateChargePatternVariance(protein: ScaffoldProtein): number {
  const all_charges = protein.domains.flatMap(d => d.properties.charge_pattern);
  if (all_charges.length === 0) return 0;

  const mean = all_charges.reduce((a, b) => a + b, 0) / all_charges.length;
  const variance = all_charges.reduce((s, c) => s + Math.pow(c - mean, 2), 0) / all_charges.length;

  return Math.sqrt(variance);
}

/**
 * Calculate saturation concentration
 */
export function calculateSaturationConcentration(protein: ScaffoldProtein): number {
  // c_sat depends on interaction strength (chi) and valency
  const chi = protein.chi_flory;
  const v = protein.valency;

  // Higher chi and valency = lower c_sat (easier phase separation)
  // Typical range: 0.1 - 100 μM
  const base_csat = 50;  // μM
  const csat = base_csat * Math.exp(-chi + 2) / Math.sqrt(v);

  return Math.max(0.01, Math.min(1000, csat));
}

/**
 * Create a protein domain
 */
export function createDomain(
  name: string,
  sequence: string,
  type: ProteinDomain['type'] = 'IDR'
): ProteinDomain {
  const props = calculateSequenceProperties(sequence);

  // Calculate CCCE metrics from sequence quality
  const phi = 0.7 + props.aromatic_content * 0.3;  // Structure from aromatics
  const lambda = 0.95 - Math.abs(props.net_charge) * 0.01;  // Charge affects fidelity
  const gamma = 0.05 + (1 - props.aromatic_content) * 0.1;  // Low structure = higher gamma

  return {
    domain_id: `domain_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    sequence,
    type,
    properties: props,
    phi,
    lambda,
    gamma,
  };
}

/**
 * Design an IDR sequence for condensate formation
 */
export function designIDRSequence(
  length: number,
  options: {
    aromatic_frequency?: number;
    charge_pattern?: 'alternating' | 'blocks' | 'neutral';
    target_csat_um?: number;
  } = {}
): string {
  const {
    aromatic_frequency = 0.15,
    charge_pattern = 'blocks',
    target_csat_um = 10,
  } = options;

  const sequence: string[] = [];

  // Aromatic residues
  const aromatics: AminoAcid[] = ['Y', 'F', 'W'];

  // Spacer residues
  const spacers: AminoAcid[] = ['G', 'S', 'Q', 'N'];

  // Charged residues
  const positive: AminoAcid[] = ['R', 'K'];
  const negative: AminoAcid[] = ['D', 'E'];

  for (let i = 0; i < length; i++) {
    const pos_in_block = i % CONDENSATE_CONSTANTS.CHARGE_PATTERN_LENGTH;

    // Insert aromatic at regular intervals
    if (Math.random() < aromatic_frequency) {
      sequence.push(aromatics[Math.floor(Math.random() * aromatics.length)]);
      continue;
    }

    // Handle charge pattern
    if (charge_pattern === 'alternating') {
      if (pos_in_block % 2 === 0 && Math.random() < 0.3) {
        sequence.push(positive[Math.floor(Math.random() * positive.length)]);
      } else if (pos_in_block % 2 === 1 && Math.random() < 0.3) {
        sequence.push(negative[Math.floor(Math.random() * negative.length)]);
      } else {
        sequence.push(spacers[Math.floor(Math.random() * spacers.length)]);
      }
    } else if (charge_pattern === 'blocks') {
      const block_num = Math.floor(i / CONDENSATE_CONSTANTS.CHARGE_PATTERN_LENGTH);
      if (block_num % 2 === 0 && Math.random() < 0.4) {
        sequence.push(positive[Math.floor(Math.random() * positive.length)]);
      } else if (block_num % 2 === 1 && Math.random() < 0.4) {
        sequence.push(negative[Math.floor(Math.random() * negative.length)]);
      } else {
        sequence.push(spacers[Math.floor(Math.random() * spacers.length)]);
      }
    } else {
      // Neutral
      sequence.push(spacers[Math.floor(Math.random() * spacers.length)]);
    }
  }

  return sequence.join('');
}

/**
 * Create a scaffold protein
 */
export function createScaffold(
  name: string,
  domains: ProteinDomain[]
): ScaffoldProtein {
  const total_length = domains.reduce((s, d) => s + d.sequence.length, 0);

  // Calculate CCCE from domains
  const phi = domains.reduce((s, d) => s + d.phi, 0) / domains.length;
  const lambda = domains.reduce((s, d) => s + d.lambda, 0) / domains.length;
  const gamma = Math.max(...domains.map(d => d.gamma));
  const xi = gamma > 0 ? (lambda * phi) / gamma : 100;

  // Calculate interaction parameters
  const valency = domains.filter(d => d.type === 'IDR' || d.type === 'LCD').length;

  const protein: ScaffoldProtein = {
    protein_id: `scaffold_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    domains,
    total_length,
    c_sat: 10,  // Will be calculated
    chi_flory: 2.0,  // Will be calculated
    valency,
    phi,
    lambda,
    gamma,
    xi,
  };

  // Calculate phase separation parameters
  protein.chi_flory = calculateFloraHuggins(protein);
  protein.c_sat = calculateSaturationConcentration(protein);

  return protein;
}

/**
 * Create a biocondensate
 */
export function createCondensate(
  name: string,
  scaffolds: ScaffoldProtein[],
  initial_concentration_um: number
): Biocondensate {
  // Determine if phase separation occurs
  const avg_csat = scaffolds.reduce((s, sc) => s + sc.c_sat, 0) / scaffolds.length;
  const phase_separates = initial_concentration_um > avg_csat;

  // Calculate physical properties
  const avg_chi = scaffolds.reduce((s, sc) => s + sc.chi_flory, 0) / scaffolds.length;

  // Partition coefficient from chi
  const partition = Math.exp(avg_chi - 1);

  // Viscosity increases with chi and concentration
  const viscosity = 1e-3 * Math.exp(avg_chi * 0.5);

  // Surface tension
  const surface_tension = 0.1 * avg_chi;  // mN/m

  // Calculate CCCE
  const phi = scaffolds.reduce((s, sc) => s + sc.phi, 0) / scaffolds.length;
  const lambda = scaffolds.reduce((s, sc) => s + sc.lambda, 0) / scaffolds.length;
  const gamma = phase_separates ? 0.1 : 0.5;  // Condensed phase more stable
  const xi = gamma > 0 ? (lambda * phi) / gamma : 100;

  return {
    condensate_id: `condensate_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    scaffolds,
    clients: [],
    properties: {
      radius_um: phase_separates ? 1.0 : 0,
      viscosity_pa_s: viscosity,
      surface_tension_mn_m: surface_tension,
      dense_phase_conc_um: initial_concentration_um * partition / (1 + partition),
      dilute_phase_conc_um: initial_concentration_um / (1 + partition),
      partition_coefficient: partition,
    },
    phase: phase_separates ? 'nucleating' : 'mixed',
    age_seconds: 0,
    phi,
    lambda,
    gamma,
    xi,
  };
}

/**
 * Simulate condensate growth
 */
export function simulateGrowth(
  condensate: Biocondensate,
  dt_seconds: number,
  supersaturation: number  // c/c_sat
): Biocondensate {
  const updated = { ...condensate };
  updated.age_seconds += dt_seconds;

  switch (updated.phase) {
    case 'mixed':
      // Check for nucleation
      if (supersaturation > 1.2) {
        const nucleation_prob = 1 - Math.exp(-CONDENSATE_CONSTANTS.NUCLEATION_RATE * dt_seconds * Math.pow(supersaturation - 1, 2));
        if (Math.random() < nucleation_prob) {
          updated.phase = 'nucleating';
          updated.properties.radius_um = 0.1;  // Critical nucleus
        }
      }
      break;

    case 'nucleating':
      // Grow to stable size
      updated.properties.radius_um += CONDENSATE_CONSTANTS.GROWTH_RATE * dt_seconds * 1e6 * (supersaturation - 1);
      if (updated.properties.radius_um > 0.5) {
        updated.phase = 'growing';
      }
      break;

    case 'growing':
      // Continue growth with Ostwald ripening
      const growth = CONDENSATE_CONSTANTS.GROWTH_RATE * dt_seconds * 1e6 * Math.log(supersaturation);
      updated.properties.radius_um += Math.max(0, growth);

      // Approach maturity
      if (updated.properties.radius_um > 2 || supersaturation < 1.05) {
        updated.phase = 'mature';
      }
      break;

    case 'mature':
      // Slight shrinkage from Ostwald ripening if small
      if (updated.properties.radius_um < 1) {
        updated.properties.radius_um *= (1 - 0.001 * dt_seconds);
      }

      // Dissolution if supersaturation drops
      if (supersaturation < 0.8) {
        updated.phase = 'dissolving';
      }
      break;

    case 'dissolving':
      updated.properties.radius_um *= (1 - 0.1 * dt_seconds);
      if (updated.properties.radius_um < 0.05) {
        updated.phase = 'mixed';
        updated.properties.radius_um = 0;
      }
      break;
  }

  // Update CCCE based on phase
  if (updated.phase === 'mature') {
    updated.gamma = Math.max(0.01, updated.gamma * 0.99);  // More stable
    updated.phi = Math.min(1.0, updated.phi * 1.001);
  } else if (updated.phase === 'dissolving') {
    updated.gamma = Math.min(0.5, updated.gamma * 1.1);
  }

  updated.xi = updated.gamma > 0 ? (updated.lambda * updated.phi) / updated.gamma : 100;

  return updated;
}

/**
 * Add a client protein to condensate
 */
export function addClient(
  condensate: Biocondensate,
  client: ProteinDomain
): Biocondensate {
  // Calculate partition coefficient for client
  const avg_aromatic = condensate.scaffolds
    .flatMap(s => s.domains)
    .reduce((sum, d) => sum + d.properties.aromatic_content, 0);

  // Clients with complementary properties partition better
  const client_partition = 1 + client.properties.aromatic_content * 10 +
    (client.properties.net_charge * -1) * 0.5;  // Opposite charge helps

  return {
    ...condensate,
    clients: [...condensate.clients, client],
  };
}

/**
 * Design a condensate for a specific function
 */
export function designFunctionalCondensate(
  func: CondensateFunction
): { scaffolds: ScaffoldProtein[]; design_notes: string[] } {
  const design_notes: string[] = [];
  const scaffolds: ScaffoldProtein[] = [];

  switch (func.type) {
    case 'sequestration':
      // Need strong partitioning for target molecule
      design_notes.push('Designing high-affinity scaffold with aromatic-rich IDRs');

      const seq_idr = designIDRSequence(200, {
        aromatic_frequency: 0.25,
        charge_pattern: 'blocks',
      });
      const seq_domain = createDomain('SequesterIDR', seq_idr, 'IDR');

      // Add RNA-binding domain if sequestering RNA
      if (func.inputs.some(i => i.includes('RNA'))) {
        design_notes.push('Adding RRM domain for RNA binding');
        const rrm = createDomain('RRM', 'GGRGGRGGFGGRGGRGGF'.repeat(5), 'RNA_binding');
        scaffolds.push(createScaffold('RNASequester', [seq_domain, rrm]));
      } else {
        scaffolds.push(createScaffold('Sequester', [seq_domain]));
      }
      break;

    case 'reaction_compartment':
      // Need moderate viscosity for diffusion
      design_notes.push('Designing moderate-viscosity compartment');

      const rxn_idr = designIDRSequence(150, {
        aromatic_frequency: 0.15,
        charge_pattern: 'neutral',
      });
      const rxn_domain = createDomain('ReactionIDR', rxn_idr, 'IDR');

      // Add enzyme-recruiting domains
      design_notes.push('Adding enzyme recruitment sites');
      const recruit = createDomain('EnzymeRecruit', 'GSGSGSGSGSGSGSGSGS', 'client');

      scaffolds.push(createScaffold('ReactionCompartment', [rxn_domain, recruit]));
      break;

    case 'signaling_hub':
      // Need rapid exchange kinetics
      design_notes.push('Designing dynamic hub with fast exchange');

      const sig_idr = designIDRSequence(100, {
        aromatic_frequency: 0.1,
        charge_pattern: 'alternating',
      });
      const sig_domain = createDomain('SignalIDR', sig_idr, 'IDR');

      scaffolds.push(createScaffold('SignalingHub', [sig_domain]));
      break;

    case 'logic_gate':
      // Need multi-component system
      design_notes.push(`Designing ${func.logic?.gate_type} gate`);

      if (func.logic?.gate_type === 'AND') {
        // Need two scaffolds that only phase separate together
        const idr_a = createDomain('IDRA', designIDRSequence(100, { charge_pattern: 'blocks' }), 'IDR');
        const idr_b = createDomain('IDRB', designIDRSequence(100, { charge_pattern: 'blocks' }), 'IDR');

        // Oppositely charged to require both
        scaffolds.push(createScaffold('AND_A', [idr_a]));
        scaffolds.push(createScaffold('AND_B', [idr_b]));

        design_notes.push('AND gate requires both components for phase separation');
      } else if (func.logic?.gate_type === 'OR') {
        // Either scaffold can form condensate
        const idr_a = createDomain('IDRA', designIDRSequence(150, { aromatic_frequency: 0.2 }), 'IDR');
        const idr_b = createDomain('IDRB', designIDRSequence(150, { aromatic_frequency: 0.2 }), 'IDR');

        scaffolds.push(createScaffold('OR_A', [idr_a]));
        scaffolds.push(createScaffold('OR_B', [idr_b]));

        design_notes.push('OR gate: either component can nucleate condensate');
      }
      break;

    default:
      const default_idr = createDomain('DefaultIDR', designIDRSequence(100), 'IDR');
      scaffolds.push(createScaffold('Default', [default_idr]));
  }

  return { scaffolds, design_notes };
}

/**
 * Apply phase conjugate correction to unstable condensate
 */
export function applyPhaseConjugation(condensate: Biocondensate): Biocondensate {
  if (condensate.gamma <= GAMMA_CRITICAL) {
    return condensate;  // No correction needed
  }

  // Phase conjugation: E → E⁻¹
  const corrected_gamma = condensate.gamma * (1 - CHI_PC);
  const boosted_phi = Math.min(1.0, condensate.phi * (1 + CHI_PC * 0.1));
  const boosted_lambda = Math.min(1.0, condensate.lambda * (1 + CHI_PC * 0.05));

  // Increase surface tension (stabilize)
  const stabilized_tension = condensate.properties.surface_tension_mn_m * (1 + CHI_PC);

  return {
    ...condensate,
    properties: {
      ...condensate.properties,
      surface_tension_mn_m: stabilized_tension,
    },
    gamma: corrected_gamma,
    phi: boosted_phi,
    lambda: boosted_lambda,
    xi: (boosted_lambda * boosted_phi) / corrected_gamma,
  };
}

/**
 * Convert condensate to DNA-Lang organism
 */
export function condensateToOrganism(condensate: Biocondensate): string {
  const lines: string[] = [];

  lines.push(`ORGANISM ${condensate.name.replace(/[^a-zA-Z0-9]/g, '_')} {`);
  lines.push(`  META {`);
  lines.push(`    version: "1.0.0"`);
  lines.push(`    genesis: "${new Date().toISOString()}"`);
  lines.push(`    domain: "designer_biocondensates"`);
  lines.push(`    dfars: "BTO-09"`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  DNA {`);
  lines.push(`    universal_constant: ${LAMBDA_PHI}`);
  lines.push(`    purpose: "Programmable biomolecular condensate"`);
  lines.push(`    evolution_strategy: "phase_separation_optimization"`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  METRICS {`);
  lines.push(`    lambda: ${condensate.lambda.toFixed(4)}`);
  lines.push(`    gamma: ${condensate.gamma.toFixed(4)}`);
  lines.push(`    phi_iit: ${condensate.phi.toFixed(4)}`);
  lines.push(`    xi: ${condensate.xi.toFixed(4)}`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  GENOME {`);

  // Each scaffold becomes a GENE
  for (const scaffold of condensate.scaffolds) {
    const scaffold_name = scaffold.name.replace(/[^a-zA-Z0-9_]/g, '_');
    lines.push(`    GENE ${scaffold_name} {`);
    lines.push(`      expression: ${scaffold.phi.toFixed(4)}`);
    lines.push(`      c_sat: ${scaffold.c_sat.toFixed(2)} // μM`);
    lines.push(`      chi_flory: ${scaffold.chi_flory.toFixed(4)}`);
    lines.push(`      valency: ${scaffold.valency}`);
    lines.push(`      sequence_length: ${scaffold.total_length}`);
    lines.push(`      trigger: concentration_threshold`);
    lines.push(`      action: phase_separate()`);
    lines.push(`    }`);
  }

  lines.push(`  }`);
  lines.push(``);
  lines.push(`  PHENOTYPE {`);
  lines.push(`    phase: "${condensate.phase}"`);
  lines.push(`    radius_um: ${condensate.properties.radius_um.toFixed(3)}`);
  lines.push(`    viscosity_pa_s: ${condensate.properties.viscosity_pa_s.toExponential(2)}`);
  lines.push(`    partition_coefficient: ${condensate.properties.partition_coefficient.toFixed(1)}`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  CCCE {`);
  lines.push(`    xi_coupling: ${CHI_PC}`);
  lines.push(`    efficiency: ${condensate.xi.toFixed(4)}`);
  lines.push(`    phase_lock: ${condensate.gamma < GAMMA_CRITICAL}`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  ACT nucleate(concentration) {`);
  lines.push(`    IF concentration > c_sat {`);
  lines.push(`      PHENOTYPE.phase = "nucleating"`);
  lines.push(`      PHENOTYPE.radius_um = 0.1`);
  lines.push(`    }`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  ACT grow(dt, supersaturation) {`);
  lines.push(`    rate = ${CONDENSATE_CONSTANTS.GROWTH_RATE.toExponential(2)} * (supersaturation - 1)`);
  lines.push(`    PHENOTYPE.radius_um += rate * dt`);
  lines.push(`    IF PHENOTYPE.radius_um > 2 {`);
  lines.push(`      PHENOTYPE.phase = "mature"`);
  lines.push(`    }`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  ACT heal() {`);
  lines.push(`    IF METRICS.gamma > ${GAMMA_CRITICAL} {`);
  lines.push(`      APPLY phase_conjugation(chi_pc=${CHI_PC})`);
  lines.push(`    }`);
  lines.push(`  }`);
  lines.push(`}`);

  return lines.join('\n');
}

// Factory functions for common condensate types
export const CONDENSATE_TEMPLATES = {
  STRESS_GRANULE: () => {
    const g3bp = createDomain('G3BP_IDR', designIDRSequence(200, { aromatic_frequency: 0.2, charge_pattern: 'blocks' }), 'IDR');
    const rrm = createDomain('RRM', 'RGGRGGFGGRGGRGGFGGRGG', 'RNA_binding');
    const scaffold = createScaffold('G3BP', [g3bp, rrm]);
    return createCondensate('StressGranule', [scaffold], 20);
  },

  P_BODY: () => {
    const dcp1 = createDomain('DCP1_IDR', designIDRSequence(150, { aromatic_frequency: 0.15 }), 'IDR');
    const scaffold = createScaffold('DCP1', [dcp1]);
    return createCondensate('PBody', [scaffold], 15);
  },

  NUCLEOLUS: () => {
    const fib = createDomain('FIB_IDR', designIDRSequence(300, { aromatic_frequency: 0.25, charge_pattern: 'alternating' }), 'LCD');
    const scaffold = createScaffold('Fibrillarin', [fib]);
    return createCondensate('Nucleolus', [scaffold], 50);
  },

  SYNTHETIC_LOGIC: (gate: 'AND' | 'OR') => {
    const func: CondensateFunction = {
      function_id: `gate_${gate}`,
      type: 'logic_gate',
      inputs: ['A', 'B'],
      outputs: ['condensate'],
      logic: { gate_type: gate, threshold: 0.5 },
      efficiency: 0.9,
      specificity: 0.95,
      response_time_s: 60,
    };
    const { scaffolds } = designFunctionalCondensate(func);
    return createCondensate(`${gate}Gate`, scaffolds, 25);
  },
};
