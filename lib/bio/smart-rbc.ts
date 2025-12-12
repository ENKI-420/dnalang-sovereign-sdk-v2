/**
 * SMART RED BLOOD CELLS - BTO BIOLOGICAL COMPUTING MODULE
 * ========================================================
 *
 * Implementation for DARPA-PS-26-02: Smart Red Blood Cells
 *
 * DNA-Lang's biological computing paradigm naturally maps to
 * synthetic biology applications. This module enables:
 * - DNA-Lang organisms → CRISPR/genetic engineering instructions
 * - GENE expressions → protein synthesis
 * - METABOLISM → cellular metabolism modeling
 * - Self-healing organisms → self-repairing cells
 *
 * DARPA Relevance:
 * - BTO Smart RBCs: Programmable blood cells
 * - BTO-09: Designer Biocondensates
 * - BTO-12: Bioprinted Living Meta-Materials
 *
 * Organization: Agile Defense Systems LLC
 */

// ═══════════════════════════════════════════════════════════════════════════════
// BIOLOGICAL CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

export const BIO_CONSTANTS = {
  // Cellular parameters
  RBC_LIFESPAN_DAYS: 120,
  RBC_DIAMETER_UM: 7.5,
  RBC_MEMBRANE_THICKNESS_NM: 7.8,

  // Oxygen carrying
  HEMOGLOBIN_PER_RBC: 270e6,  // molecules
  O2_BINDING_SITES: 4,
  P50_MMHG: 26.6,             // Half-saturation pressure

  // DNA-Lang mapping
  GENE_TO_PROTEIN_RATIO: 1,   // 1 GENE = 1 protein concept
  EXPRESSION_TO_CONCENTRATION: 0.1, // expression level → μM

  // Safety limits
  MAX_CARGO_DIAMETER_NM: 200,
  MAX_CARGO_LOAD_PERCENT: 30,
} as const;

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface DNASequence {
  sequence: string;           // ATCG string
  length: number;
  gc_content: number;
  start_codon: number;
  stop_codon: number;
}

export interface ProteinSpec {
  name: string;
  amino_acids: string;        // Single-letter code
  molecular_weight_kda: number;
  function: string;
  expression_level: number;   // From GENE expression
}

export interface Cargo {
  cargo_id: string;
  name: string;
  type: 'DRUG' | 'SENSOR' | 'ENZYME' | 'SIGNAL' | 'NANOPARTICLE';
  diameter_nm: number;
  mass_daltons: number;
  release_trigger?: string;   // Condition for release
  stability_hours: number;
}

export interface SmartRBCSpec {
  cell_id: string;

  // Base modifications
  surface_proteins: ProteinSpec[];
  internal_cargo: Cargo[];
  membrane_modifications: string[];

  // DNA-Lang organism binding
  organism_id?: string;
  genes_expressed: string[];

  // Metrics (mapped from CCCE)
  stability: number;          // Λ → membrane stability
  functionality: number;      // Φ → functional capacity
  degradation_rate: number;   // Γ → cellular degradation
  efficiency: number;         // Ξ → overall efficiency

  // Targeting
  target_tissue?: string;
  target_marker?: string;
  homing_peptide?: string;

  // Safety
  biocompatibility_score: number;
  immunogenicity_risk: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface CellPopulation {
  population_id: string;
  cells: SmartRBCSpec[];
  total_count: number;
  mean_stability: number;
  cargo_capacity_total: number;
  created: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// DNA-LANG TO BIOLOGY MAPPING
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Genetic codon table for translation
 */
const CODON_TABLE: Record<string, string> = {
  'TTT': 'F', 'TTC': 'F', 'TTA': 'L', 'TTG': 'L',
  'CTT': 'L', 'CTC': 'L', 'CTA': 'L', 'CTG': 'L',
  'ATT': 'I', 'ATC': 'I', 'ATA': 'I', 'ATG': 'M',
  'GTT': 'V', 'GTC': 'V', 'GTA': 'V', 'GTG': 'V',
  'TCT': 'S', 'TCC': 'S', 'TCA': 'S', 'TCG': 'S',
  'CCT': 'P', 'CCC': 'P', 'CCA': 'P', 'CCG': 'P',
  'ACT': 'T', 'ACC': 'T', 'ACA': 'T', 'ACG': 'T',
  'GCT': 'A', 'GCC': 'A', 'GCA': 'A', 'GCG': 'A',
  'TAT': 'Y', 'TAC': 'Y', 'TAA': '*', 'TAG': '*',
  'CAT': 'H', 'CAC': 'H', 'CAA': 'Q', 'CAG': 'Q',
  'AAT': 'N', 'AAC': 'N', 'AAA': 'K', 'AAG': 'K',
  'GAT': 'D', 'GAC': 'D', 'GAA': 'E', 'GAG': 'E',
  'TGT': 'C', 'TGC': 'C', 'TGA': '*', 'TGG': 'W',
  'CGT': 'R', 'CGC': 'R', 'CGA': 'R', 'CGG': 'R',
  'AGT': 'S', 'AGC': 'S', 'AGA': 'R', 'AGG': 'R',
  'GGT': 'G', 'GGC': 'G', 'GGA': 'G', 'GGG': 'G',
};

/**
 * Translate DNA sequence to protein
 */
export function translateDNA(dna: string): string {
  const protein: string[] = [];
  const seq = dna.toUpperCase().replace(/\s/g, '');

  for (let i = 0; i < seq.length - 2; i += 3) {
    const codon = seq.slice(i, i + 3);
    const aa = CODON_TABLE[codon] || 'X';
    if (aa === '*') break; // Stop codon
    protein.push(aa);
  }

  return protein.join('');
}

/**
 * Map DNA-Lang GENE to protein specification
 */
export function geneToProtein(
  geneName: string,
  expression: number,
  geneFunction: string
): ProteinSpec {
  // Generate conceptual protein from gene name
  // In real implementation, this would map to actual sequences

  // Estimate MW from expression (higher expression = larger protein for our model)
  const molecular_weight_kda = 20 + expression * 80; // 20-100 kDa range

  return {
    name: `${geneName}_protein`,
    amino_acids: generateConceptualSequence(geneName, Math.floor(molecular_weight_kda * 9)),
    molecular_weight_kda,
    function: geneFunction,
    expression_level: expression,
  };
}

/**
 * Generate a conceptual amino acid sequence from gene name
 * (In production, this would use actual sequence databases)
 */
function generateConceptualSequence(seed: string, length: number): string {
  const aminoAcids = 'ACDEFGHIKLMNPQRSTVWY';
  const result: string[] = [];

  // Use gene name as seed for reproducibility
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
  }

  for (let i = 0; i < length; i++) {
    hash = ((hash << 5) - hash) + i;
    result.push(aminoAcids[Math.abs(hash) % aminoAcids.length]);
  }

  return result.join('');
}

// ═══════════════════════════════════════════════════════════════════════════════
// SMART RBC DESIGN
// ═══════════════════════════════════════════════════════════════════════════════

export interface RBCDesignParams {
  // Cargo configuration
  cargo: Cargo[];

  // Surface modifications
  targeting_peptide?: string;
  stealth_coating?: boolean;  // PEG coating

  // Internal modifications
  oxygen_enhancement?: boolean;
  enzyme_loading?: string[];

  // DNA-Lang organism integration
  organism_genes?: Array<{
    name: string;
    expression: number;
    function: string;
  }>;
}

/**
 * Design a Smart RBC from specifications
 */
export function designSmartRBC(
  params: RBCDesignParams,
  organism_id?: string
): SmartRBCSpec {
  const cell_id = `rbc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  // Convert organism genes to proteins
  const surface_proteins: ProteinSpec[] = [];
  const genes_expressed: string[] = [];

  if (params.organism_genes) {
    for (const gene of params.organism_genes) {
      const protein = geneToProtein(gene.name, gene.expression, gene.function);
      surface_proteins.push(protein);
      genes_expressed.push(gene.name);
    }
  }

  // Add targeting peptide as surface protein
  if (params.targeting_peptide) {
    surface_proteins.push({
      name: 'targeting_peptide',
      amino_acids: params.targeting_peptide,
      molecular_weight_kda: params.targeting_peptide.length * 0.11,
      function: 'tissue_targeting',
      expression_level: 0.9,
    });
  }

  // Calculate metrics from cargo and modifications
  const totalCargoVolume = params.cargo.reduce((sum, c) =>
    sum + (4/3) * Math.PI * (c.diameter_nm / 2) ** 3, 0);
  const rbcVolume = (4/3) * Math.PI * (BIO_CONSTANTS.RBC_DIAMETER_UM * 500) ** 3; // in nm³
  const cargoLoadPercent = (totalCargoVolume / rbcVolume) * 100;

  // Stability decreases with cargo load
  const stability = Math.max(0.3, 1 - cargoLoadPercent / 100);

  // Functionality from gene expression average
  const avgExpression = params.organism_genes?.length
    ? params.organism_genes.reduce((s, g) => s + g.expression, 0) / params.organism_genes.length
    : 0.5;
  const functionality = avgExpression;

  // Degradation rate increases with modifications
  const numModifications = surface_proteins.length + params.cargo.length;
  const degradation_rate = 0.05 + numModifications * 0.01;

  // Efficiency
  const efficiency = (stability * functionality) / (degradation_rate + 0.01);

  // Immunogenicity assessment
  let immunogenicity_risk: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
  if (surface_proteins.length > 5 || cargoLoadPercent > 20) {
    immunogenicity_risk = 'MEDIUM';
  }
  if (surface_proteins.length > 10 || cargoLoadPercent > 30) {
    immunogenicity_risk = 'HIGH';
  }
  if (params.stealth_coating) {
    // PEG reduces immunogenicity
    immunogenicity_risk = immunogenicity_risk === 'HIGH' ? 'MEDIUM' : 'LOW';
  }

  const membrane_modifications: string[] = [];
  if (params.stealth_coating) membrane_modifications.push('PEG_coating');
  if (params.oxygen_enhancement) membrane_modifications.push('enhanced_O2_transport');

  return {
    cell_id,
    surface_proteins,
    internal_cargo: params.cargo,
    membrane_modifications,
    organism_id,
    genes_expressed,
    stability,
    functionality,
    degradation_rate,
    efficiency,
    target_tissue: params.targeting_peptide ? 'targeted' : undefined,
    homing_peptide: params.targeting_peptide,
    biocompatibility_score: stability * (immunogenicity_risk === 'LOW' ? 1 : immunogenicity_risk === 'MEDIUM' ? 0.7 : 0.4),
    immunogenicity_risk,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// CARGO TYPES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Create drug delivery cargo
 */
export function createDrugCargo(
  drugName: string,
  diameter_nm: number,
  mass_daltons: number,
  releaseTrigger: string
): Cargo {
  return {
    cargo_id: `cargo_drug_${Date.now()}`,
    name: drugName,
    type: 'DRUG',
    diameter_nm,
    mass_daltons,
    release_trigger: releaseTrigger,
    stability_hours: 72,
  };
}

/**
 * Create sensor cargo for diagnostics
 */
export function createSensorCargo(
  sensorName: string,
  targetAnalyte: string
): Cargo {
  return {
    cargo_id: `cargo_sensor_${Date.now()}`,
    name: sensorName,
    type: 'SENSOR',
    diameter_nm: 50,
    mass_daltons: 100000,
    release_trigger: `detect_${targetAnalyte}`,
    stability_hours: 168,
  };
}

/**
 * Create enzyme cargo for therapeutic action
 */
export function createEnzymeCargo(
  enzymeName: string,
  substrate: string
): Cargo {
  return {
    cargo_id: `cargo_enzyme_${Date.now()}`,
    name: enzymeName,
    type: 'ENZYME',
    diameter_nm: 10,
    mass_daltons: 50000,
    release_trigger: `substrate_${substrate}`,
    stability_hours: 24,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// POPULATION SIMULATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Simulate a population of Smart RBCs with variation
 */
export function createPopulation(
  baseSpec: RBCDesignParams,
  count: number,
  variation: number = 0.1
): CellPopulation {
  const cells: SmartRBCSpec[] = [];

  for (let i = 0; i < count; i++) {
    // Apply variation to gene expression
    const variedParams = { ...baseSpec };
    if (variedParams.organism_genes) {
      variedParams.organism_genes = variedParams.organism_genes.map(g => ({
        ...g,
        expression: g.expression * (1 + (Math.random() - 0.5) * 2 * variation),
      }));
    }

    const cell = designSmartRBC(variedParams);
    cells.push(cell);
  }

  // Calculate population statistics
  const mean_stability = cells.reduce((s, c) => s + c.stability, 0) / count;
  const cargo_capacity_total = cells.reduce((s, c) =>
    s + c.internal_cargo.reduce((cs, cargo) => cs + cargo.mass_daltons, 0), 0);

  return {
    population_id: `pop_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    cells,
    total_count: count,
    mean_stability,
    cargo_capacity_total,
    created: Date.now(),
  };
}

/**
 * Evolve population using DNA-Lang mutation operators
 */
export function evolvePopulation(
  population: CellPopulation,
  selectionPressure: 'STABILITY' | 'FUNCTIONALITY' | 'EFFICIENCY',
  generations: number = 10
): CellPopulation {
  let currentPop = population;

  for (let gen = 0; gen < generations; gen++) {
    // Sort by fitness
    const sorted = [...currentPop.cells].sort((a, b) => {
      switch (selectionPressure) {
        case 'STABILITY': return b.stability - a.stability;
        case 'FUNCTIONALITY': return b.functionality - a.functionality;
        case 'EFFICIENCY': return b.efficiency - a.efficiency;
      }
    });

    // Keep top 50%
    const survivors = sorted.slice(0, Math.floor(sorted.length / 2));

    // Reproduce with mutation
    const offspring: SmartRBCSpec[] = [];
    for (const parent of survivors) {
      // Clone with mutation
      const child: SmartRBCSpec = {
        ...parent,
        cell_id: `rbc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        stability: parent.stability * (1 + (Math.random() - 0.5) * 0.1),
        functionality: parent.functionality * (1 + (Math.random() - 0.5) * 0.1),
      };
      child.efficiency = (child.stability * child.functionality) / (child.degradation_rate + 0.01);
      offspring.push(child);
    }

    currentPop = {
      ...currentPop,
      cells: [...survivors, ...offspring],
      mean_stability: [...survivors, ...offspring].reduce((s, c) => s + c.stability, 0) / (survivors.length + offspring.length),
    };
  }

  return currentPop;
}

// ═══════════════════════════════════════════════════════════════════════════════
// THERAPEUTIC APPLICATIONS
// ═══════════════════════════════════════════════════════════════════════════════

export interface TherapeuticProtocol {
  protocol_id: string;
  name: string;
  target_condition: string;
  rbc_design: RBCDesignParams;
  dosage_cells: number;
  frequency_hours: number;
  duration_days: number;
  expected_outcomes: string[];
  safety_considerations: string[];
}

/**
 * Design therapeutic protocol for cancer drug delivery
 */
export function designCancerDeliveryProtocol(
  drugName: string,
  tumorMarker: string
): TherapeuticProtocol {
  return {
    protocol_id: `proto_cancer_${Date.now()}`,
    name: `${drugName} Targeted Delivery`,
    target_condition: 'Solid Tumor',
    rbc_design: {
      cargo: [
        createDrugCargo(drugName, 100, 500000, `tumor_marker_${tumorMarker}`),
      ],
      targeting_peptide: 'RGD',  // Tumor-targeting peptide
      stealth_coating: true,
      organism_genes: [
        { name: 'TumorHoming', expression: 0.9, function: 'targeting' },
        { name: 'DrugRelease', expression: 0.8, function: 'controlled_release' },
      ],
    },
    dosage_cells: 1e9,
    frequency_hours: 24,
    duration_days: 14,
    expected_outcomes: [
      'Targeted drug accumulation in tumor',
      'Reduced systemic toxicity',
      'Enhanced therapeutic index',
    ],
    safety_considerations: [
      'Monitor for infusion reactions',
      'Check for off-target accumulation',
      'Assess immunogenicity after repeated dosing',
    ],
  };
}

/**
 * Design therapeutic protocol for diagnostics
 */
export function designDiagnosticProtocol(
  targetBiomarker: string
): TherapeuticProtocol {
  return {
    protocol_id: `proto_diag_${Date.now()}`,
    name: `${targetBiomarker} Detection`,
    target_condition: 'Biomarker Monitoring',
    rbc_design: {
      cargo: [
        createSensorCargo('BiomarkerSensor', targetBiomarker),
      ],
      stealth_coating: true,
      organism_genes: [
        { name: 'Sensor', expression: 0.95, function: 'detection' },
        { name: 'SignalAmplifier', expression: 0.7, function: 'signal_boost' },
      ],
    },
    dosage_cells: 1e8,
    frequency_hours: 168,  // Weekly
    duration_days: 90,
    expected_outcomes: [
      'Continuous biomarker monitoring',
      'Early disease detection',
      'Real-time health status',
    ],
    safety_considerations: [
      'Minimal invasiveness',
      'Long-term biocompatibility',
      'Signal accuracy validation',
    ],
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════════════════════════════════════════

export default {
  BIO_CONSTANTS,
  translateDNA,
  geneToProtein,
  designSmartRBC,
  createDrugCargo,
  createSensorCargo,
  createEnzymeCargo,
  createPopulation,
  evolvePopulation,
  designCancerDeliveryProtocol,
  designDiagnosticProtocol,
};
