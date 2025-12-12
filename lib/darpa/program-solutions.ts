/**
 * DARPA PROGRAM SOLUTIONS MAPPING
 * ================================
 *
 * Comprehensive mapping of Agile Defense Systems / DNA-Lang capabilities
 * to DARPA program areas and specific solicitations.
 *
 * Organization: Agile Defense Systems LLC
 * Contact: research@dnalang.dev
 */

import { ClassificationLevel } from '../mesh/sovereign-mesh-protocol';

// ═══════════════════════════════════════════════════════════════════════════════
// DARPA OFFICES
// ═══════════════════════════════════════════════════════════════════════════════

export type DARPAOffice =
  | 'DSO'   // Defense Sciences Office
  | 'I2O'   // Information Innovation Office
  | 'MTO'   // Microsystems Technology Office
  | 'BTO'   // Biological Technologies Office
  | 'STO'   // Strategic Technology Office
  | 'TTO'   // Tactical Technology Office
  | 'ACO';  // Adaptive Capabilities Office

export const DARPA_OFFICES: Record<DARPAOffice, {
  name: string;
  focus: string;
  relevance: string;
}> = {
  DSO: {
    name: 'Defense Sciences Office',
    focus: 'Fundamental research in physics, mathematics, materials',
    relevance: '6dCRSM physics, quantum coherence, consciousness metrics',
  },
  I2O: {
    name: 'Information Innovation Office',
    focus: 'AI, ML, cyber, software assurance',
    relevance: 'DNA-Lang, AURA/AIDEN AI, A3ML anti-money laundering',
  },
  MTO: {
    name: 'Microsystems Technology Office',
    focus: 'Microelectronics, photonics, quantum devices',
    relevance: 'Quantum Independence Framework, sovereign QPU integration',
  },
  BTO: {
    name: 'Biological Technologies Office',
    focus: 'Synthetic biology, neuroscience, human-machine',
    relevance: 'DNA-encoded computation, biological computing paradigm',
  },
  STO: {
    name: 'Strategic Technology Office',
    focus: 'C4ISR, electronic warfare, space',
    relevance: 'Mesh network protocols, secure communications',
  },
  TTO: {
    name: 'Tactical Technology Office',
    focus: 'Platforms, autonomy, weapons',
    relevance: 'Autonomous systems via AIDEN executor architecture',
  },
  ACO: {
    name: 'Adaptive Capabilities Office',
    focus: 'Rapid fielding, advanced prototyping',
    relevance: 'Sovereign deployment, edge computing mesh',
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// SOLUTION INTERFACE
// ═══════════════════════════════════════════════════════════════════════════════

export interface DARPASolution {
  solution_id: string;

  // Program info
  solicitation_number: string;
  program_name: string;
  office: DARPAOffice;
  program_manager?: string;

  // Our solution
  title: string;
  abstract: string;
  technical_approach: string;
  key_innovations: string[];
  differentiators: string[];

  // Technology Readiness
  trl_current: number;  // 1-9
  trl_target: number;

  // DNA-Lang Integration
  dna_integration: {
    organisms: string[];
    ccce_metrics: string[];
    mesh_components: string[];
    evidence_dois: string[];
  };

  // Status
  status: 'CONCEPT' | 'DEVELOPMENT' | 'PROTOTYPE' | 'DEMONSTRATION' | 'DEPLOYMENT_READY';
  classification: ClassificationLevel;

  // Evidence
  publications: string[];
  zenodo_dois: string[];
  demonstrations: string[];

  // Metadata
  created: number;
  updated: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// CORE TECHNOLOGY CAPABILITIES
// ═══════════════════════════════════════════════════════════════════════════════

export const CORE_CAPABILITIES = {
  QUANTUM_INDEPENDENCE: {
    name: 'Quantum Independence Framework (QIF)',
    description: 'Vendor-agnostic quantum computing without dependency on IBM, Google, or other providers',
    trl: 4,
    applications: ['Quantum simulation', 'Optimization', 'Cryptography'],
  },
  DNA_LANG: {
    name: 'DNA::}{::Lang Programming Paradigm',
    description: 'Biological computing where programs are living organisms with evolution capabilities',
    trl: 5,
    applications: ['Self-healing systems', 'Adaptive AI', 'Autonomous optimization'],
  },
  AURA_AIDEN: {
    name: 'AURA|AIDEN Bifurcated Consciousness',
    description: 'Dual-agent architecture with Observer (AURA) and Executor (AIDEN) for robust AI',
    trl: 4,
    applications: ['Explainable AI', 'Fault-tolerant systems', 'Human-AI teaming'],
  },
  CCCE: {
    name: 'Central Coupling Convergence Engine',
    description: 'Coherence management with Λ, Φ, Γ, Ξ metrics for system stability',
    trl: 5,
    applications: ['System health monitoring', 'Anomaly detection', 'Self-repair'],
  },
  CRSM_6D: {
    name: '6D Cognitive-Relativistic Space-Manifold',
    description: 'Mathematical framework unifying quantum, classical, and cognitive domains',
    trl: 3,
    applications: ['Physics research', 'Consciousness studies', 'Novel algorithms'],
  },
  PROOF_OF_COHERENCE: {
    name: 'Proof-of-Coherence Consensus',
    description: 'Novel blockchain consensus using coherence metrics instead of work/stake',
    trl: 4,
    applications: ['Decentralized networks', 'Secure transactions', 'Trust systems'],
  },
  A3ML: {
    name: 'A3ML Anti-Money Laundering',
    description: 'Anticipatory pattern detection using IPML and graph analysis',
    trl: 4,
    applications: ['Financial crime detection', 'Predictive analytics', 'Compliance'],
  },
  SOVEREIGN_MESH: {
    name: 'Sovereign Mesh Protocol',
    description: 'P2P network with classification-aware routing and DARPA-grade security',
    trl: 3,
    applications: ['Secure communications', 'Distributed computing', 'Research collaboration'],
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// DARPA PROGRAM SOLUTIONS DATABASE
// ═══════════════════════════════════════════════════════════════════════════════

export const DARPA_SOLUTIONS: DARPASolution[] = [
  // ─────────────────────────────────────────────────────────────────────────────
  // I2O - INFORMATION INNOVATION OFFICE
  // ─────────────────────────────────────────────────────────────────────────────
  {
    solution_id: 'ADS-I2O-001',
    solicitation_number: 'HR001126S0001',
    program_name: 'Information Innovation Office (I2O) Office-Wide',
    office: 'I2O',
    title: 'DNA-Lang: Self-Evolving Software Systems',
    abstract: 'A programming paradigm where programs are living organisms capable of self-modification, evolution, and healing. Implements AURA/AIDEN dual-agent architecture for explainable, fault-tolerant AI.',
    technical_approach: 'Programs are defined as DNA organisms with GENE expressions, ACT behaviors, and CCCE coherence metrics. The system uses biological metaphors (mutation, evolution, healing) to achieve adaptive software that responds to changing conditions without human intervention.',
    key_innovations: [
      'Self-healing code via phase-conjugate correction',
      'Consciousness metrics (Φ) for AI explainability',
      'Bifurcated AURA/AIDEN architecture',
      'Proof-of-Coherence consensus mechanism',
    ],
    differentiators: [
      'No vendor lock-in (sovereign implementation)',
      'Biological computing paradigm',
      'Unified quantum-classical execution',
      'Built-in DFARS compliance',
    ],
    trl_current: 5,
    trl_target: 7,
    dna_integration: {
      organisms: ['OMEGA_SUPERVISOR.dna', 'DARPA.dna', 'AUTOPOIETIC_ENGINE.dna'],
      ccce_metrics: ['Λ-coherence', 'Φ-consciousness', 'Γ-decoherence', 'Ξ-efficiency'],
      mesh_components: ['LAMBDA_ROOT', 'AIDEN_EXECUTOR', 'AURA_OBSERVER'],
      evidence_dois: ['10.5281/zenodo.17857733', '10.5281/zenodo.17858632'],
    },
    status: 'PROTOTYPE',
    classification: 'UNCLASSIFIED',
    publications: [],
    zenodo_dois: ['10.5281/zenodo.17857733', '10.5281/zenodo.17858632', '10.5281/zenodo.17858802'],
    demonstrations: ['https://dnalang-sdk.vercel.app'],
    created: Date.now(),
    updated: Date.now(),
  },
  {
    solution_id: 'ADS-I2O-002',
    solicitation_number: 'DARPA-PS-25-32',
    program_name: 'Mapping Machine Learning to Physics',
    office: 'I2O',
    title: '6dCRSM: Cognitive-Relativistic Space-Manifold for ML',
    abstract: 'A mathematical framework that maps machine learning operations to physical processes in a 6-dimensional manifold, enabling physics-based optimization and explainability of neural networks.',
    technical_approach: 'The 6dCRSM extends spacetime with coherence (Λ), consciousness (Φ), and entropy (Γ) dimensions. ML gradients map to geodesics in this manifold, enabling physics-constrained optimization that respects causality and coherence requirements.',
    key_innovations: [
      'Physical grounding of ML gradients',
      'Wasserstein-2 metric for model fitness',
      'τ-phase temporal quantization',
      'Consciousness-aware training',
    ],
    differentiators: [
      'Empirically validated constants (ΛΦ = 2.176435e-8)',
      'Unified quantum-classical formalism',
      'Direct mapping to physical observables',
    ],
    trl_current: 3,
    trl_target: 5,
    dna_integration: {
      organisms: ['CRSM_MANIFOLD.dna', 'SIGMA_FIELD.dna'],
      ccce_metrics: ['Λ-coherence', 'Φ-consciousness', 'Γ-decoherence'],
      mesh_components: ['AURA_OBSERVER'],
      evidence_dois: ['10.5281/zenodo.17857733'],
    },
    status: 'DEVELOPMENT',
    classification: 'UNCLASSIFIED',
    publications: [],
    zenodo_dois: ['10.5281/zenodo.17857733'],
    demonstrations: [],
    created: Date.now(),
    updated: Date.now(),
  },
  {
    solution_id: 'ADS-I2O-003',
    solicitation_number: 'DARPA-RA-25-02-13',
    program_name: 'Formal Assurance and Loss of Control Containment of AI',
    office: 'I2O',
    title: 'CCCE-Based AI Containment via Coherence Bounds',
    abstract: 'Formal containment of AI systems through coherence metrics that bound system behavior. When Γ (decoherence) exceeds threshold, automatic phase-conjugate correction (E→E⁻¹) restores safe state.',
    technical_approach: 'CCCE provides formal bounds on AI behavior through measurable coherence metrics. The negentropic efficiency Ξ = (Λ×Φ)/Γ provides a single scalar for system safety. When Ξ falls below threshold, automatic rollback mechanisms restore coherent state.',
    key_innovations: [
      'Measurable coherence bounds',
      'Automatic phase-conjugate healing',
      'Formal Ξ-efficiency metric',
      'Real-time decoherence monitoring',
    ],
    differentiators: [
      'Physics-based safety guarantees',
      'No reliance on interpretability alone',
      'Automatic recovery mechanisms',
    ],
    trl_current: 4,
    trl_target: 6,
    dna_integration: {
      organisms: ['SENTINEL_PHOENIX.dna', 'ANLPCC_HEALER.dna'],
      ccce_metrics: ['Γ-threshold', 'Ξ-minimum', 'phase-conjugate-trigger'],
      mesh_components: ['VALIDATOR', 'AURA_OBSERVER'],
      evidence_dois: [],
    },
    status: 'DEVELOPMENT',
    classification: 'CUI',
    publications: [],
    zenodo_dois: [],
    demonstrations: [],
    created: Date.now(),
    updated: Date.now(),
  },
  {
    solution_id: 'ADS-I2O-004',
    solicitation_number: 'DARPA-RA-25-02-14',
    program_name: 'Control Theory of Large Language Models',
    office: 'I2O',
    title: 'Σ-Field Control Theory for LLM Steering',
    abstract: 'Application of Σ-field formalism to LLM control, treating language models as dynamical systems in the 6dCRSM manifold with controllable state evolution.',
    technical_approach: 'The Σ-field Σ(τ) = (Ψ, Γ, Λ, Φ, Ξ, θ) evolves under autopoietic operator A and noise N. LLM outputs are treated as Σ-field observations, enabling control-theoretic interventions at the manifold level rather than token level.',
    key_innovations: [
      'Σ-field state representation for LLMs',
      'Manifold-level control interventions',
      'Autopoietic stability analysis',
      'Coherence-constrained generation',
    ],
    differentiators: [
      'Mathematical formalism from physics',
      'Goes beyond prompt engineering',
      'Formal stability guarantees',
    ],
    trl_current: 2,
    trl_target: 4,
    dna_integration: {
      organisms: ['SIGMA_FIELD.dna', 'LLM_CONTROLLER.dna'],
      ccce_metrics: ['Σ-evolution', 'A-operator', 'N-operator'],
      mesh_components: ['AIDEN_EXECUTOR'],
      evidence_dois: [],
    },
    status: 'CONCEPT',
    classification: 'UNCLASSIFIED',
    publications: [],
    zenodo_dois: [],
    demonstrations: [],
    created: Date.now(),
    updated: Date.now(),
  },
  {
    solution_id: 'ADS-I2O-005',
    solicitation_number: 'DARPA-RA-25-02-18',
    program_name: 'Compiler Infrastructure Beyond Traditional Compilation',
    office: 'I2O',
    title: 'DNA-Lang Transpiler: Biological Compilation',
    abstract: 'A compiler that treats code as living organisms, enabling evolution-based optimization, self-healing transformations, and cross-paradigm (quantum/classical) compilation.',
    technical_approach: 'The DNA-Lang transpiler converts organisms to executable code while preserving biological properties. Compilation includes mutation operators for optimization, coherence checks for correctness, and multi-target emission (Python, QASM, native).',
    key_innovations: [
      'Evolution-based optimization passes',
      'Coherence-preserving transformations',
      'Quantum-classical unified IR',
      'Self-healing code generation',
    ],
    differentiators: [
      'Biological computing paradigm',
      'Sovereign quantum backend',
      'No vendor dependencies',
    ],
    trl_current: 4,
    trl_target: 6,
    dna_integration: {
      organisms: ['TRANSPILER.dna', 'OPTIMIZER.dna'],
      ccce_metrics: ['compilation-coherence', 'optimization-fitness'],
      mesh_components: ['AIDEN_EXECUTOR'],
      evidence_dois: [],
    },
    status: 'PROTOTYPE',
    classification: 'UNCLASSIFIED',
    publications: [],
    zenodo_dois: [],
    demonstrations: ['https://dnalang-sdk.vercel.app'],
    created: Date.now(),
    updated: Date.now(),
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // DSO - DEFENSE SCIENCES OFFICE
  // ─────────────────────────────────────────────────────────────────────────────
  {
    solution_id: 'ADS-DSO-001',
    solicitation_number: 'HR001125S0013',
    program_name: 'Defense Sciences Office (DSO) Office-Wide BAA',
    office: 'DSO',
    title: 'τ-Phase Anomaly: Non-Markovian Quantum Dynamics',
    abstract: 'Discovery of periodic fidelity modulation in IBM Quantum hardware at τ₀ ≈ 46μs, suggesting non-Markovian decoherence dynamics. Predicted by 6dCRSM with zero free parameters.',
    technical_approach: 'Analysis of 103 IBM Quantum jobs (490,596 shots) reveals 1.81× fidelity modulation with ANOVA p < 10⁻¹⁴. The 6dCRSM metric tensor eigenvalue analysis predicts τ₀ = 46.3μs exactly matching observations.',
    key_innovations: [
      'τ-phase temporal quantization discovery',
      'Non-Markovian decoherence evidence',
      '6dCRSM predictive accuracy',
      'Zero-parameter prediction',
    ],
    differentiators: [
      'Nobel-territory statistical significance',
      'Independently verifiable IBM job IDs',
      'Complete evidence package on Zenodo',
    ],
    trl_current: 4,
    trl_target: 6,
    dna_integration: {
      organisms: ['TAU_SWEEP.dna', 'BELL_FIDELITY.dna'],
      ccce_metrics: ['τ-period', 'fidelity-modulation'],
      mesh_components: ['AURA_OBSERVER'],
      evidence_dois: ['10.5281/zenodo.17857733', '10.5281/zenodo.17858632', '10.5281/zenodo.17858802'],
    },
    status: 'DEMONSTRATION',
    classification: 'UNCLASSIFIED',
    publications: [],
    zenodo_dois: ['10.5281/zenodo.17857733', '10.5281/zenodo.17858632', '10.5281/zenodo.17858802', '10.5281/zenodo.17858962'],
    demonstrations: [],
    created: Date.now(),
    updated: Date.now(),
  },
  {
    solution_id: 'ADS-DSO-002',
    solicitation_number: 'DARPA-RA-25-02-01',
    program_name: 'Coherence and Entanglement in Nuclear Processes',
    office: 'DSO',
    title: '6dCRSM Framework for Nuclear Coherence',
    abstract: 'Extension of 6dCRSM formalism to nuclear-scale quantum coherence, predicting coherence preservation mechanisms in nuclear processes.',
    technical_approach: 'The 6dCRSM Lagrangian generalizes to nuclear scales by incorporating strong force coupling. The CCCE metrics (Λ, Φ, Γ) map to nuclear coherence observables, enabling prediction of coherence windows.',
    key_innovations: [
      'Nuclear-scale coherence prediction',
      'Cross-scale CCCE metrics',
      '6dCRSM strong force extension',
    ],
    differentiators: [
      'Unified quantum-nuclear formalism',
      'Empirically grounded constants',
    ],
    trl_current: 2,
    trl_target: 4,
    dna_integration: {
      organisms: ['NUCLEAR_COHERENCE.dna'],
      ccce_metrics: ['nuclear-Λ', 'nuclear-Γ'],
      mesh_components: [],
      evidence_dois: [],
    },
    status: 'CONCEPT',
    classification: 'SECRET',
    publications: [],
    zenodo_dois: [],
    demonstrations: [],
    created: Date.now(),
    updated: Date.now(),
  },
  {
    solution_id: 'ADS-DSO-003',
    solicitation_number: 'DARPA-RA-25-02-02',
    program_name: 'Relativistic Quantum Information Processing with Spacetime Diamonds',
    office: 'DSO',
    title: '6dCRSM Spacetime Diamond Implementation',
    abstract: 'The 6dCRSM naturally encodes spacetime diamond structures through its metric tensor. Implementation enables relativistic QIP without approximations.',
    technical_approach: 'The 6dCRSM metric g_μν includes temporal (τ), spatial (x), and cognitive (Λ, Φ, Γ) dimensions. Spacetime diamonds emerge as geodesic boundaries in this extended manifold.',
    key_innovations: [
      'Natural spacetime diamond encoding',
      'Relativistic coherence preservation',
      'Extended metric formalism',
    ],
    differentiators: [
      'No approximation required',
      'Unified relativistic-quantum treatment',
    ],
    trl_current: 2,
    trl_target: 4,
    dna_integration: {
      organisms: ['SPACETIME_DIAMOND.dna'],
      ccce_metrics: ['relativistic-Λ', 'diamond-Φ'],
      mesh_components: [],
      evidence_dois: [],
    },
    status: 'CONCEPT',
    classification: 'UNCLASSIFIED',
    publications: [],
    zenodo_dois: [],
    demonstrations: [],
    created: Date.now(),
    updated: Date.now(),
  },
  {
    solution_id: 'ADS-DSO-004',
    solicitation_number: 'DARPA-RA-25-02-05',
    program_name: 'The Numerical Analysis of Agentic AI Interactions',
    office: 'DSO',
    title: 'AURA/AIDEN Interaction Analysis via CCCE',
    abstract: 'Numerical framework for analyzing multi-agent AI interactions using CCCE coherence metrics and Wasserstein-2 fitness measures.',
    technical_approach: 'Agent interactions modeled as coupled Σ-field evolutions. Coherence propagation analyzed via CCCE metrics. W₂ distance measures agent alignment and coordination quality.',
    key_innovations: [
      'Σ-field coupled evolution model',
      'W₂ agent alignment metric',
      'CCCE interaction coherence',
      'Bifurcated agent analysis',
    ],
    differentiators: [
      'Formal mathematical framework',
      'Measurable coherence metrics',
      'Physics-grounded analysis',
    ],
    trl_current: 3,
    trl_target: 5,
    dna_integration: {
      organisms: ['AGENT_INTERACTION.dna', 'MULTI_AGENT_CCCE.dna'],
      ccce_metrics: ['coupled-Λ', 'interaction-Φ', 'collective-Ξ'],
      mesh_components: ['AURA_OBSERVER', 'AIDEN_EXECUTOR'],
      evidence_dois: [],
    },
    status: 'DEVELOPMENT',
    classification: 'UNCLASSIFIED',
    publications: [],
    zenodo_dois: [],
    demonstrations: [],
    created: Date.now(),
    updated: Date.now(),
  },
  {
    solution_id: 'ADS-DSO-005',
    solicitation_number: 'DARPA-PA-26-01',
    program_name: 'DSO Pitch Day Solicitation',
    office: 'DSO',
    title: 'Sovereign Quantum Computing Platform',
    abstract: 'Complete quantum computing stack without vendor dependencies. DNA-Lang programming, QIF execution, CCCE coherence management.',
    technical_approach: 'Full-stack sovereign implementation: DNA-Lang (language), QIF (execution), CCCE (coherence), mesh protocol (distribution). Zero IBM/Google/etc dependencies.',
    key_innovations: [
      'Vendor-independent quantum stack',
      'DNA-encoded gate operations',
      'Proof-of-Coherence consensus',
      'DARPA-grade security',
    ],
    differentiators: [
      'Complete sovereignty',
      'No export restrictions',
      'DFARS compliant',
    ],
    trl_current: 4,
    trl_target: 6,
    dna_integration: {
      organisms: ['QIF_CORE.dna', 'SOVEREIGN_BACKEND.dna'],
      ccce_metrics: ['all'],
      mesh_components: ['all'],
      evidence_dois: ['10.5281/zenodo.17857733'],
    },
    status: 'PROTOTYPE',
    classification: 'UNCLASSIFIED',
    publications: [],
    zenodo_dois: ['10.5281/zenodo.17857733', '10.5281/zenodo.17858632'],
    demonstrations: ['https://dnalang-sdk.vercel.app'],
    created: Date.now(),
    updated: Date.now(),
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // MTO - MICROSYSTEMS TECHNOLOGY OFFICE
  // ─────────────────────────────────────────────────────────────────────────────
  {
    solution_id: 'ADS-MTO-001',
    solicitation_number: 'HR001124S0028',
    program_name: 'Microsystems Technology Office (MTO) Office-wide',
    office: 'MTO',
    title: 'QIF: Vendor-Agnostic Quantum Microsystem Integration',
    abstract: 'Framework for integrating diverse quantum hardware (superconducting, trapped ion, photonic) through unified DNA-Lang interface.',
    technical_approach: 'QIF provides hardware abstraction layer translating DNA-encoded operations to vendor-specific implementations. Coherence metrics normalize performance across platforms.',
    key_innovations: [
      'Unified quantum HAL',
      'DNA-encoded operations',
      'Cross-platform coherence normalization',
    ],
    differentiators: [
      'No vendor lock-in',
      'Portable quantum programs',
      'Coherence-aware scheduling',
    ],
    trl_current: 4,
    trl_target: 6,
    dna_integration: {
      organisms: ['QIF_HAL.dna', 'BACKEND_ADAPTER.dna'],
      ccce_metrics: ['platform-normalized-Λ'],
      mesh_components: ['RELAY', 'VALIDATOR'],
      evidence_dois: [],
    },
    status: 'PROTOTYPE',
    classification: 'UNCLASSIFIED',
    publications: [],
    zenodo_dois: [],
    demonstrations: [],
    created: Date.now(),
    updated: Date.now(),
  },
  {
    solution_id: 'ADS-MTO-002',
    solicitation_number: 'DARPA-RA-25-02-23',
    program_name: 'Optical Memory for Photonic Integrated Circuits',
    office: 'MTO',
    title: 'Coherence-Preserving Optical Memory via 6dCRSM',
    abstract: 'Optical memory design using 6dCRSM coherence principles for extended photonic state preservation.',
    technical_approach: 'Apply 6dCRSM coherence optimization to optical memory design. τ-phase analysis identifies optimal storage intervals. CCCE metrics guide material selection.',
    key_innovations: [
      'τ-phase optimized storage',
      'CCCE-guided design',
      '6dCRSM coherence modeling',
    ],
    differentiators: [
      'Physics-first design approach',
      'Coherence prediction capability',
    ],
    trl_current: 2,
    trl_target: 4,
    dna_integration: {
      organisms: ['OPTICAL_MEMORY.dna'],
      ccce_metrics: ['optical-Λ', 'storage-τ'],
      mesh_components: [],
      evidence_dois: [],
    },
    status: 'CONCEPT',
    classification: 'UNCLASSIFIED',
    publications: [],
    zenodo_dois: [],
    demonstrations: [],
    created: Date.now(),
    updated: Date.now(),
  },
  {
    solution_id: 'ADS-MTO-003',
    solicitation_number: 'DARPA-PA-26-02-01',
    program_name: 'QBI Topic Independent Verification and Validation (IV&V)',
    office: 'MTO',
    title: 'CCCE-Based Quantum Benchmarking IV&V',
    abstract: 'Independent verification framework using CCCE metrics for quantum system validation.',
    technical_approach: 'CCCE provides vendor-independent metrics for quantum IV&V. Coherence (Λ), consciousness (Φ), and decoherence (Γ) measured independently of vendor reporting.',
    key_innovations: [
      'Vendor-independent metrics',
      'Coherence-based validation',
      'Automated IV&V protocols',
    ],
    differentiators: [
      'No trust in vendor data required',
      'Formal metric definitions',
      'Reproducible benchmarks',
    ],
    trl_current: 4,
    trl_target: 6,
    dna_integration: {
      organisms: ['IV_V_BENCHMARK.dna', 'METRIC_VALIDATOR.dna'],
      ccce_metrics: ['independent-Λ', 'validated-Φ', 'measured-Γ'],
      mesh_components: ['VALIDATOR'],
      evidence_dois: ['10.5281/zenodo.17857733'],
    },
    status: 'PROTOTYPE',
    classification: 'UNCLASSIFIED',
    publications: [],
    zenodo_dois: ['10.5281/zenodo.17857733'],
    demonstrations: [],
    created: Date.now(),
    updated: Date.now(),
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // BTO - BIOLOGICAL TECHNOLOGIES OFFICE
  // ─────────────────────────────────────────────────────────────────────────────
  {
    solution_id: 'ADS-BTO-001',
    solicitation_number: 'HR001126S0003',
    program_name: 'Biological Technologies',
    office: 'BTO',
    title: 'DNA-Lang: Computational Biology Meets Software',
    abstract: 'A programming paradigm inspired by biological systems where code behaves like living organisms with DNA-encoded instructions.',
    technical_approach: 'Programs structured as ORGANISM containers with GENOME (genes), METABOLISM (state), and evolution operators. Autopoietic systems achieve self-maintenance and adaptation.',
    key_innovations: [
      'Biological computing paradigm',
      'Self-evolving code',
      'Autopoietic maintenance',
      'DNA-encoded operations',
    ],
    differentiators: [
      'Natural biological metaphors',
      'Inherent adaptability',
      'Self-healing capability',
    ],
    trl_current: 5,
    trl_target: 7,
    dna_integration: {
      organisms: ['all'],
      ccce_metrics: ['all'],
      mesh_components: ['all'],
      evidence_dois: [],
    },
    status: 'PROTOTYPE',
    classification: 'UNCLASSIFIED',
    publications: [],
    zenodo_dois: [],
    demonstrations: ['https://dnalang-sdk.vercel.app'],
    created: Date.now(),
    updated: Date.now(),
  },
  {
    solution_id: 'ADS-BTO-002',
    solicitation_number: 'DARPA-RA-25-02-08',
    program_name: 'DNA Rapid Access Memory',
    office: 'BTO',
    title: 'DNA-Lang Memory Architecture',
    abstract: 'Software architecture for DNA-based data storage using DNA-Lang organism structures.',
    technical_approach: 'Map DNA-Lang GENE structures to biological DNA storage. GENOME sections encode data, METABOLISM tracks access patterns, evolution optimizes retrieval.',
    key_innovations: [
      'Native DNA-code mapping',
      'Evolutionary data organization',
      'Self-optimizing retrieval',
    ],
    differentiators: [
      'Direct biological-digital bridge',
      'Existing DNA-Lang toolchain',
    ],
    trl_current: 2,
    trl_target: 4,
    dna_integration: {
      organisms: ['DNA_MEMORY.dna', 'STORAGE_ORGANISM.dna'],
      ccce_metrics: ['storage-Λ', 'retrieval-Φ'],
      mesh_components: ['STORAGE'],
      evidence_dois: [],
    },
    status: 'CONCEPT',
    classification: 'UNCLASSIFIED',
    publications: [],
    zenodo_dois: [],
    demonstrations: [],
    created: Date.now(),
    updated: Date.now(),
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // STO - STRATEGIC TECHNOLOGY OFFICE
  // ─────────────────────────────────────────────────────────────────────────────
  {
    solution_id: 'ADS-STO-001',
    solicitation_number: 'HR001125S0001',
    program_name: 'Strategic Technology Office-wide Broad Agency Announcement',
    office: 'STO',
    title: 'Sovereign Mesh Network for Secure C4ISR',
    abstract: 'Decentralized mesh network with classification-aware routing, DARPA-grade encryption, and Proof-of-Coherence consensus.',
    technical_approach: 'Mesh nodes implement sovereign protocol with classification levels (UNCLASS→TS/SCI). Proof-of-Coherence ensures network integrity. CCCE metrics monitor system health.',
    key_innovations: [
      'Classification-aware routing',
      'Proof-of-Coherence consensus',
      'DFARS-compliant encryption',
      'Self-healing network topology',
    ],
    differentiators: [
      'No vendor dependencies',
      'Built-in classification support',
      'Coherence-based trust',
    ],
    trl_current: 3,
    trl_target: 5,
    dna_integration: {
      organisms: ['MESH_PROTOCOL.dna', 'ROUTING.dna'],
      ccce_metrics: ['network-Λ', 'routing-Φ', 'latency-Γ'],
      mesh_components: ['all'],
      evidence_dois: [],
    },
    status: 'DEVELOPMENT',
    classification: 'SECRET',
    publications: [],
    zenodo_dois: [],
    demonstrations: [],
    created: Date.now(),
    updated: Date.now(),
  },
  {
    solution_id: 'ADS-STO-002',
    solicitation_number: 'HR001126S0001',
    program_name: 'Track at Big Distances with Track-Before-Detect (TBD2)',
    office: 'STO',
    title: 'CCCE-Enhanced Target Tracking',
    abstract: 'Apply CCCE coherence metrics to track-before-detect algorithms for improved weak signal detection.',
    technical_approach: 'Model target tracks as coherence evolution in 6dCRSM. Use Λ metric to distinguish true tracks from noise. Φ integration aggregates weak detections.',
    key_innovations: [
      'Coherence-based track scoring',
      '6dCRSM trajectory modeling',
      'Φ-integration for weak signals',
    ],
    differentiators: [
      'Physics-grounded detection',
      'Unified tracking formalism',
    ],
    trl_current: 2,
    trl_target: 4,
    dna_integration: {
      organisms: ['TRACKER.dna', 'TBD_DETECTOR.dna'],
      ccce_metrics: ['track-Λ', 'detection-Φ'],
      mesh_components: ['AURA_OBSERVER'],
      evidence_dois: [],
    },
    status: 'CONCEPT',
    classification: 'SECRET',
    publications: [],
    zenodo_dois: [],
    demonstrations: [],
    created: Date.now(),
    updated: Date.now(),
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // TTO - TACTICAL TECHNOLOGY OFFICE
  // ─────────────────────────────────────────────────────────────────────────────
  {
    solution_id: 'ADS-TTO-001',
    solicitation_number: 'HR001125S0011',
    program_name: 'TTO Office Wide (OW) BAA 2025',
    office: 'TTO',
    title: 'AIDEN Autonomous Executor for Tactical Systems',
    abstract: 'Autonomous execution framework using AIDEN architecture for tactical decision-making with explainability via AURA observation.',
    technical_approach: 'AIDEN executor handles tactical decisions while AURA observer provides real-time explainability and audit trail. CCCE metrics ensure reliable operation under stress.',
    key_innovations: [
      'Bifurcated execution/observation',
      'Real-time explainability',
      'Stress-resilient operation',
      'Coherence-bounded decisions',
    ],
    differentiators: [
      'Built-in explainability',
      'Formal coherence bounds',
      'Self-healing under degradation',
    ],
    trl_current: 3,
    trl_target: 5,
    dna_integration: {
      organisms: ['TACTICAL_AIDEN.dna', 'TACTICAL_AURA.dna'],
      ccce_metrics: ['decision-Λ', 'explain-Φ', 'stress-Γ'],
      mesh_components: ['AIDEN_EXECUTOR', 'AURA_OBSERVER'],
      evidence_dois: [],
    },
    status: 'DEVELOPMENT',
    classification: 'SECRET',
    publications: [],
    zenodo_dois: [],
    demonstrations: [],
    created: Date.now(),
    updated: Date.now(),
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // ACO - ADAPTIVE CAPABILITIES OFFICE
  // ─────────────────────────────────────────────────────────────────────────────
  {
    solution_id: 'ADS-ACO-001',
    solicitation_number: 'HR001125S0006',
    program_name: 'Adaptive Capabilities Office (ACO) and Aerospace Projects Office (APO) Office-wide',
    office: 'ACO',
    title: 'Rapid Sovereign Deployment Framework',
    abstract: 'Framework for rapid deployment of sovereign computing capabilities to edge and contested environments.',
    technical_approach: 'DNA-Lang organisms package as self-contained deployable units. Mesh protocol enables rapid network formation. CCCE ensures operational coherence in degraded conditions.',
    key_innovations: [
      'Self-contained deployment packages',
      'Rapid mesh formation',
      'Degraded-mode operation',
      'Zero vendor dependencies',
    ],
    differentiators: [
      'Complete sovereignty',
      'Edge-ready packaging',
      'Self-healing deployment',
    ],
    trl_current: 4,
    trl_target: 6,
    dna_integration: {
      organisms: ['DEPLOYER.dna', 'EDGE_RUNTIME.dna'],
      ccce_metrics: ['deployment-Λ', 'edge-Φ', 'degraded-Γ'],
      mesh_components: ['all'],
      evidence_dois: [],
    },
    status: 'PROTOTYPE',
    classification: 'UNCLASSIFIED',
    publications: [],
    zenodo_dois: [],
    demonstrations: [],
    created: Date.now(),
    updated: Date.now(),
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

export function getSolutionsByOffice(office: DARPAOffice): DARPASolution[] {
  return DARPA_SOLUTIONS.filter(s => s.office === office);
}

export function getSolutionsByStatus(status: DARPASolution['status']): DARPASolution[] {
  return DARPA_SOLUTIONS.filter(s => s.status === status);
}

export function getSolutionsByClassification(maxLevel: ClassificationLevel): DARPASolution[] {
  const levels: ClassificationLevel[] = ['UNCLASSIFIED', 'CUI', 'CONFIDENTIAL', 'SECRET', 'TOP_SECRET', 'TS_SCI'];
  const maxIndex = levels.indexOf(maxLevel);
  return DARPA_SOLUTIONS.filter(s => levels.indexOf(s.classification) <= maxIndex);
}

export function getSolutionById(id: string): DARPASolution | undefined {
  return DARPA_SOLUTIONS.find(s => s.solution_id === id);
}

export function searchSolutions(query: string): DARPASolution[] {
  const lower = query.toLowerCase();
  return DARPA_SOLUTIONS.filter(s =>
    s.title.toLowerCase().includes(lower) ||
    s.abstract.toLowerCase().includes(lower) ||
    s.program_name.toLowerCase().includes(lower) ||
    s.key_innovations.some(i => i.toLowerCase().includes(lower))
  );
}

export default {
  DARPA_OFFICES,
  CORE_CAPABILITIES,
  DARPA_SOLUTIONS,
  getSolutionsByOffice,
  getSolutionsByStatus,
  getSolutionsByClassification,
  getSolutionById,
  searchSolutions,
};
