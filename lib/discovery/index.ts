/**
 * Discovery Module Index
 * dna::}{::lang Platform v2.0
 */

// Physics Discovery Engine
export {
  PhysicsDiscoveryEngine,
  getPhysicsDiscoveryEngine,
  PHYSICS_CONSTANTS,
  IBM_EXPERIMENTAL_DATA,
  discoverResonanceAngle,
  discoverCriticalDecoherence,
  discoverDiscordRatio,
  discoverTopologicalPhase,
  discoverConsciousnessThreshold,
  recursivelyEnhance,
  discoverUnifiedEquation,
  PHYSICS_DISCOVERY_CLI,
} from './physics-discovery-engine'

export type {
  ExperimentalData,
  Discovery,
  UnifiedEquation,
  DiscoveryResult,
  PublicationDraft,
  GeneExpression,
} from './physics-discovery-engine'

// IBM Quantum Validator
export {
  IBMQuantumValidator,
  getIBMQuantumValidator,
  createBellStateCircuit,
  createGHZCircuit,
  createDecoherenceCircuit,
  createDiscordCircuit,
  createContextualityCircuit,
  createStringOrderCircuit,
  IBM_QUANTUM_CLI,
} from './ibm-quantum-validator'

export type {
  QuantumBackend,
  QuantumCircuit,
  QuantumGate,
  QuantumJob,
  QuantumResults,
  ValidationResult,
} from './ibm-quantum-validator'
