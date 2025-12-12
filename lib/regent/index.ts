/**
 * Ω∴REGENT — Multi-Domain Sovereign Overwrite
 * dna::}{::lang Platform v2.0
 *
 * Module Exports
 *
 * "ARCHON governs organisms. REGENT governs worlds."
 *
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │                         Ω∴REGENT ARCHITECTURE                           │
 * ├─────────────────────────────────────────────────────────────────────────┤
 * │                                                                         │
 * │   ┌─────────────────────────────────────────────────────────────────┐   │
 * │   │                      OmegaRegent Engine                         │   │
 * │   │  - Multi-domain governance                                      │   │
 * │   │  - Causal event tracking                                        │   │
 * │   │  - Sovereign topology management                                │   │
 * │   │  - Directive processing                                         │   │
 * │   └─────────────────────────────────────────────────────────────────┘   │
 * │                              │                                          │
 * │              ┌───────────────┼───────────────┐                          │
 * │              ▼               ▼               ▼                          │
 * │   ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                  │
 * │   │ DomainBridge │  │SovereignMesh │  │ CausalGraph  │                  │
 * │   │              │  │              │  │              │                  │
 * │   │ HTTP/WS/gRPC │  │ Multi-runtime│  │ Ancestry     │                  │
 * │   │ QPU backends │  │ coordination │  │ tracking     │                  │
 * │   │ Cloud APIs   │  │ Clustering   │  │ Anomaly det. │                  │
 * │   └──────────────┘  └──────────────┘  └──────────────┘                  │
 * │                                                                         │
 * │   Domain Types:                                                         │
 * │   ├─ runtime    (Node, Deno, Bun, Python, Rust, WASM)                   │
 * │   ├─ cloud      (AWS, GCP, Azure, bare metal)                           │
 * │   ├─ hardware   (CPU, GPU, TPU, QPU, FPGA)                              │
 * │   ├─ network    (P2P, mesh, federation, hierarchy)                      │
 * │   ├─ swarm      (AURA, AIDEN, external AI agents)                       │
 * │   ├─ physical   (IoT, robotics, sensors)                                │
 * │   ├─ blockchain (ledgers, smart contracts)                              │
 * │   ├─ quantum    (QPU backends, simulators)                              │
 * │   └─ archive    (storage, data lakes)                                   │
 * │                                                                         │
 * │   Directive Types:                                                      │
 * │   ├─ SOVEREIGN_SYNC       (synchronize sovereignty)                     │
 * │   ├─ DOMAIN_ENTANGLE      (quantum-like entanglement)                   │
 * │   ├─ COHERENCE_BOOST      (inject Λ-boosting energy)                    │
 * │   ├─ DECOHERENCE_SHIELD   (deploy Γ-suppression)                        │
 * │   ├─ CAUSAL_REDIRECT      (reroute causal flow)                         │
 * │   ├─ TOPOLOGY_MORPH       (restructure network)                         │
 * │   ├─ RESOURCE_MIGRATE     (move resources)                              │
 * │   ├─ SOVEREIGNTY_GRANT    (elevate domain)                              │
 * │   ├─ SOVEREIGNTY_REVOKE   (reduce domain)                               │
 * │   ├─ EMERGENCY_ISOLATE    (quarantine domain)                           │
 * │   ├─ GENESIS_SPAWN        (create new domain)                           │
 * │   └─ EXTINCTION_EVENT     (graceful termination)                        │
 * │                                                                         │
 * └─────────────────────────────────────────────────────────────────────────┘
 */

// Core REGENT Engine
export {
  OmegaRegent,
  getOmegaRegent,
  SovereignTopology,
  CausalGovernor,
  REGENT_CONSTANTS,
  REGENT_CLI_COMMANDS,
  type DomainType,
  type DomainState,
  type DomainHealth,
  type SovereignBridge,
  type RegentDirective,
  type RegentDirectiveType,
  type CausalEvent,
  type ArchonDirective,
  type ClearanceLevel,
  type Permission,
} from './omega-regent';

// Domain Bridge (External System Integration)
export {
  DomainBridge,
  createBridge,
  type ProtocolType,
  type ExternalEndpoint,
  type EndpointCredentials,
  type TLSConfig,
  type BridgeConfig,
  type CoherencePolicy,
  type RetryPolicy,
  type CircuitBreakerConfig,
  type BridgeMessage,
  type BridgeResponse,
} from './domain-bridge';

// Sovereign Mesh (Multi-Runtime Coordination)
export {
  SovereignMesh,
  getSovereignMesh,
  type RuntimeType,
  type RuntimeNode,
  type RuntimeState,
  type RuntimeCapabilities,
  type RuntimeConnection,
  type RuntimeHealth,
  type MeshMessage,
  type MeshMessageType,
  type TaskDispatch,
  type MeshTopology,
  type MeshEdge,
  type MeshCluster,
} from './sovereign-mesh';

// ============================================================================
// CONVENIENCE FACTORY FUNCTIONS
// ============================================================================

import { getOmegaRegent, DomainState, DomainType, RegentDirectiveType } from './omega-regent';
import { createBridge, ExternalEndpoint } from './domain-bridge';
import { getSovereignMesh, RuntimeType, RuntimeCapabilities } from './sovereign-mesh';

/**
 * Initialize the complete REGENT system
 */
export async function initializeRegent(config: {
  nodeId: string;
  runtimeType: RuntimeType;
  name: string;
  host: string;
  port: number;
  capabilities: RuntimeCapabilities;
}): Promise<{
  regent: ReturnType<typeof getOmegaRegent>;
  mesh: ReturnType<typeof getSovereignMesh>;
}> {
  const regent = getOmegaRegent();
  const mesh = getSovereignMesh();

  // Initialize mesh node
  await mesh.initialize({
    nodeId: config.nodeId,
    type: config.runtimeType,
    name: config.name,
    host: config.host,
    port: config.port,
    capabilities: config.capabilities,
  });

  // Register as domain in REGENT
  regent.registerDomain({
    id: config.nodeId,
    type: 'runtime',
    name: config.name,
    x: 0,
    t: Date.now() / 1000,
    phi: 0.905,  // ~51.843° in radians
    lambda: 1.0,
    gamma: 0.001,
    zeta: 0.3,
    sovereignty: 0.8,
    entanglement: [],
    bandwidth: 1000,
    latency: 10,
  });

  // Start systems
  regent.start();
  mesh.start();

  console.log('[Ω∴REGENT] System fully initialized');

  return { regent, mesh };
}

/**
 * Connect to external quantum backend
 */
export function connectQuantumBackend(
  backendType: 'ibm_quantum' | 'ionq' | 'rigetti' | 'custom',
  endpoint: ExternalEndpoint
) {
  return createBridge(backendType === 'rigetti' ? 'custom' : backendType, {
    endpoint,
    domainMapping: {
      localDomainId: 'qpu_bridge',
      externalDomainType: 'quantum',
    },
  });
}

/**
 * Connect to cloud provider
 */
export function connectCloudProvider(
  provider: 'aws' | 'gcp' | 'azure',
  endpoint: ExternalEndpoint
) {
  return createBridge(provider, {
    endpoint,
    domainMapping: {
      localDomainId: `${provider}_bridge`,
      externalDomainType: 'cloud',
    },
  });
}

/**
 * Issue a sovereign directive
 */
export function issueSovereignDirective(
  type: RegentDirectiveType,
  targetDomains: string[] | 'all',
  payload: unknown,
  expiresInMs: number = 60000
) {
  const regent = getOmegaRegent();
  return regent.issueDirective({
    type,
    priority: type === 'EMERGENCY_ISOLATE' || type === 'EXTINCTION_EVENT' ? 'critical' : 'normal',
    targetDomains,
    payload,
    expiresAt: Date.now() + expiresInMs,
  });
}
