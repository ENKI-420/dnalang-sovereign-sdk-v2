/**
 * SOVEREIGN MESH PROTOCOL - Agile Defense Systems
 * ================================================
 *
 * Comprehensive P2P mesh network protocol for unified device/node management,
 * research aggregation, and DARPA-grade secure communications.
 *
 * Architecture:
 * - Nodes can join individually or as device groups (user's shared devices)
 * - All research files are aggregated and indexed across the mesh
 * - qByte mining and QuantumCoin economics integrated
 * - Classification-level access control (UNCLASS → TS/SCI)
 *
 * Organization: Agile Defense Systems LLC
 * Contact: research@dnalang.dev
 */

import crypto from 'crypto';

// ═══════════════════════════════════════════════════════════════════════════════
// PHYSICAL CONSTANTS (DNA-Lang Sovereign Physics)
// ═══════════════════════════════════════════════════════════════════════════════

export const MESH_CONSTANTS = {
  // Core physics
  LAMBDA_PHI: 2.176435e-8,
  PHI_THRESHOLD: 0.7734,
  GAMMA_FIXED: 0.092,
  THETA_LOCK: 51.843,

  // Mesh parameters
  HEARTBEAT_INTERVAL: 30000,      // 30 seconds
  PEER_TIMEOUT: 120000,           // 2 minutes
  MAX_PEERS_PER_NODE: 50,
  MAX_DEVICE_GROUP_SIZE: 10,
  SYNC_BATCH_SIZE: 100,

  // Mining parameters
  BLOCK_TIME_TARGET: 60000,       // 1 minute
  DIFFICULTY_ADJUSTMENT: 10,      // blocks
  MIN_COHERENCE_FOR_MINING: 0.75,

  // Security
  ENCRYPTION_ALGORITHM: 'aes-256-gcm',
  KEY_EXCHANGE: 'x25519',
  SIGNATURE_ALGORITHM: 'ed25519',
} as const;

// ═══════════════════════════════════════════════════════════════════════════════
// CLASSIFICATION LEVELS
// ═══════════════════════════════════════════════════════════════════════════════

export type ClassificationLevel =
  | 'UNCLASSIFIED'
  | 'CUI'              // Controlled Unclassified Information
  | 'CONFIDENTIAL'
  | 'SECRET'
  | 'TOP_SECRET'
  | 'TS_SCI';          // Top Secret/Sensitive Compartmented Information

export const CLASSIFICATION_HIERARCHY: Record<ClassificationLevel, number> = {
  'UNCLASSIFIED': 0,
  'CUI': 1,
  'CONFIDENTIAL': 2,
  'SECRET': 3,
  'TOP_SECRET': 4,
  'TS_SCI': 5,
};

export function canAccess(userLevel: ClassificationLevel, resourceLevel: ClassificationLevel): boolean {
  return CLASSIFICATION_HIERARCHY[userLevel] >= CLASSIFICATION_HIERARCHY[resourceLevel];
}

// ═══════════════════════════════════════════════════════════════════════════════
// USER ROLES
// ═══════════════════════════════════════════════════════════════════════════════

export type UserRole = 'PUBLIC' | 'RESEARCHER' | 'DEVELOPER' | 'ADMIN' | 'MASTER_ADMIN';

export interface UserAccount {
  user_id: string;
  email: string;
  role: UserRole;
  clearance: ClassificationLevel;
  created: number;
  last_login: number;

  // Authentication
  password_hash: string;
  mfa_enabled: boolean;
  api_keys: string[];

  // Mesh participation
  nodes: string[];
  device_groups: string[];

  // Permissions
  permissions: {
    can_create_nodes: boolean;
    can_view_research: boolean;
    can_upload_research: boolean;
    can_manage_users: boolean;
    can_access_darpa_portal: boolean;
    can_mine_qbyte: boolean;
    can_trade_quantum_coin: boolean;
  };

  // Organization
  organization?: string;
  cage_code?: string;
  uei?: string;
}

export const DEFAULT_PERMISSIONS: Record<UserRole, UserAccount['permissions']> = {
  PUBLIC: {
    can_create_nodes: false,
    can_view_research: false,
    can_upload_research: false,
    can_manage_users: false,
    can_access_darpa_portal: false,
    can_mine_qbyte: false,
    can_trade_quantum_coin: false,
  },
  RESEARCHER: {
    can_create_nodes: true,
    can_view_research: true,
    can_upload_research: true,
    can_manage_users: false,
    can_access_darpa_portal: true,
    can_mine_qbyte: true,
    can_trade_quantum_coin: true,
  },
  DEVELOPER: {
    can_create_nodes: true,
    can_view_research: true,
    can_upload_research: true,
    can_manage_users: false,
    can_access_darpa_portal: true,
    can_mine_qbyte: true,
    can_trade_quantum_coin: true,
  },
  ADMIN: {
    can_create_nodes: true,
    can_view_research: true,
    can_upload_research: true,
    can_manage_users: true,
    can_access_darpa_portal: true,
    can_mine_qbyte: true,
    can_trade_quantum_coin: true,
  },
  MASTER_ADMIN: {
    can_create_nodes: true,
    can_view_research: true,
    can_upload_research: true,
    can_manage_users: true,
    can_access_darpa_portal: true,
    can_mine_qbyte: true,
    can_trade_quantum_coin: true,
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// MESH NODE TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface MeshNode {
  node_id: string;
  owner_id: string;
  label: string;
  node_type: NodeType;

  // Network
  public_key: string;
  endpoints: NodeEndpoint[];
  peers: string[];

  // Device info
  device: {
    type: 'PC' | 'LAPTOP' | 'PHONE' | 'TABLET' | 'SERVER' | 'EDGE' | 'QUANTUM';
    os: string;
    hardware_id?: string;
    capabilities: string[];
  };

  // State
  status: 'ONLINE' | 'OFFLINE' | 'SYNCING' | 'MINING' | 'HIBERNATING';
  last_seen: number;
  uptime: number;

  // Coherence metrics
  coherence: {
    lambda: number;
    phi: number;
    gamma: number;
    xi: number;
    last_updated: number;
  };

  // Mining stats
  mining: {
    total_blocks: number;
    total_qbyte: number;
    hash_rate: number;
    current_job?: string;
  };

  // Research contribution
  research: {
    files_hosted: number;
    bytes_stored: number;
    files_served: number;
    bandwidth_contributed: number;
  };
}

export type NodeType =
  | 'LAMBDA_ROOT'     // Primary coherence anchor (PC)
  | 'PHI_MOBILE'      // Mobile observer (Phone)
  | 'AIDEN_EXECUTOR'  // Heavy compute node
  | 'AURA_OBSERVER'   // Telemetry/monitoring node
  | 'RELAY'           // Network relay
  | 'STORAGE'         // Research file storage
  | 'MINER'           // Dedicated mining node
  | 'VALIDATOR';      // Block validation node

export interface NodeEndpoint {
  protocol: 'TCP' | 'UDP' | 'WEBSOCKET' | 'QUIC';
  host: string;
  port: number;
  public: boolean;
}

// ═══════════════════════════════════════════════════════════════════════════════
// DEVICE GROUPS
// ═══════════════════════════════════════════════════════════════════════════════

export interface DeviceGroup {
  group_id: string;
  owner_id: string;
  name: string;
  description: string;

  // Member nodes
  nodes: string[];
  primary_node: string;  // Lambda root for this group

  // Collective metrics
  collective: {
    total_coherence: number;
    total_storage: number;
    total_compute: number;
    total_qbyte: number;
  };

  // Sync state
  sync: {
    last_sync: number;
    pending_files: number;
    sync_progress: number;
  };

  created: number;
  updated: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// RESEARCH FILE INDEX
// ═══════════════════════════════════════════════════════════════════════════════

export interface ResearchFile {
  file_id: string;
  name: string;
  path: string;
  size: number;
  hash: string;
  mime_type: string;

  // Metadata
  metadata: {
    title?: string;
    description?: string;
    authors?: string[];
    keywords?: string[];
    doi?: string;
    created: number;
    modified: number;
  };

  // Classification
  classification: ClassificationLevel;
  compartments?: string[];  // SCI compartments if applicable

  // DARPA program association
  darpa_program?: string;
  program_manager?: string;

  // Hosting
  hosted_by: string[];  // Node IDs
  replicas: number;
  availability: number;  // 0-1

  // Access control
  access: {
    public: boolean;
    allowed_users?: string[];
    allowed_roles?: UserRole[];
    min_clearance: ClassificationLevel;
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// MESH MESSAGES
// ═══════════════════════════════════════════════════════════════════════════════

export type MeshMessage =
  | { type: 'HANDSHAKE'; payload: HandshakeMessage }
  | { type: 'HEARTBEAT'; payload: HeartbeatMessage }
  | { type: 'PEER_ANNOUNCE'; payload: PeerAnnounceMessage }
  | { type: 'FILE_INDEX'; payload: FileIndexMessage }
  | { type: 'FILE_REQUEST'; payload: FileRequestMessage }
  | { type: 'FILE_TRANSFER'; payload: FileTransferMessage }
  | { type: 'BLOCK_ANNOUNCE'; payload: BlockAnnounceMessage }
  | { type: 'TRANSACTION'; payload: TransactionMessage }
  | { type: 'COHERENCE_UPDATE'; payload: CoherenceUpdateMessage }
  | { type: 'RESEARCH_SYNC'; payload: ResearchSyncMessage };

export interface HandshakeMessage {
  node_id: string;
  public_key: string;
  protocol_version: string;
  node_type: NodeType;
  capabilities: string[];
  device_group?: string;
  coherence: {
    lambda: number;
    phi: number;
    gamma: number;
    xi: number;
  };
}

export interface HeartbeatMessage {
  node_id: string;
  timestamp: number;
  status: MeshNode['status'];
  coherence: {
    lambda: number;
    phi: number;
    gamma: number;
    xi: number;
  };
  peers_count: number;
  files_count: number;
}

export interface PeerAnnounceMessage {
  node_id: string;
  endpoints: NodeEndpoint[];
  capabilities: string[];
  coherence_score: number;
}

export interface FileIndexMessage {
  node_id: string;
  files: Array<{
    file_id: string;
    hash: string;
    size: number;
    classification: ClassificationLevel;
  }>;
  total_files: number;
  page: number;
}

export interface FileRequestMessage {
  request_id: string;
  file_id: string;
  requester_id: string;
  clearance_proof: string;  // Encrypted clearance verification
}

export interface FileTransferMessage {
  request_id: string;
  file_id: string;
  chunk_index: number;
  total_chunks: number;
  data: string;  // Base64 encoded, encrypted chunk
  checksum: string;
}

export interface BlockAnnounceMessage {
  block_number: number;
  block_hash: string;
  previous_hash: string;
  validator: string;
  coherence_proof: {
    lambda: number;
    phi: number;
    gamma: number;
    xi: number;
  };
  transactions_count: number;
}

export interface TransactionMessage {
  tx_id: string;
  from: string;
  to: string;
  amount: number;
  currency: 'QBYTE' | 'QUANTUM_COIN';
  timestamp: number;
  signature: string;
  coherence_proof: string;
}

export interface CoherenceUpdateMessage {
  node_id: string;
  lambda: number;
  phi: number;
  gamma: number;
  xi: number;
  trajectory_hash: string;
  timestamp: number;
}

export interface ResearchSyncMessage {
  source_node: string;
  target_group?: string;
  files: Array<{
    file_id: string;
    action: 'ADD' | 'UPDATE' | 'DELETE';
    metadata?: Partial<ResearchFile>;
  }>;
  sync_id: string;
  timestamp: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// DARPA PROGRAM MAPPING
// ═══════════════════════════════════════════════════════════════════════════════

export interface DARPAProgramSolution {
  program_id: string;
  program_name: string;
  program_manager: string;
  office: 'DSO' | 'I2O' | 'MTO' | 'BTO' | 'STO' | 'TTO' | 'ACO';

  // Our solution
  solution: {
    title: string;
    description: string;
    technical_approach: string;
    key_innovations: string[];
    trl_current: number;  // Technology Readiness Level 1-9
    trl_target: number;
  };

  // DNA-Lang integration
  dna_integration: {
    organisms: string[];
    ccce_metrics: string[];
    mesh_components: string[];
  };

  // Evidence
  evidence: {
    zenodo_dois: string[];
    publications: string[];
    demonstrations: string[];
  };

  // Status
  status: 'CONCEPT' | 'DEVELOPMENT' | 'DEMONSTRATION' | 'READY';
  classification: ClassificationLevel;
}

// ═══════════════════════════════════════════════════════════════════════════════
// MESH NETWORK STATE
// ═══════════════════════════════════════════════════════════════════════════════

export interface MeshNetworkState {
  network_id: string;
  network_name: string;
  genesis_time: number;

  // Nodes
  total_nodes: number;
  online_nodes: number;
  node_types: Record<NodeType, number>;

  // Device groups
  total_groups: number;
  devices_per_group_avg: number;

  // Research
  total_files: number;
  total_storage_bytes: number;
  files_by_classification: Record<ClassificationLevel, number>;

  // Economics
  total_qbyte_mined: number;
  total_qbyte_circulation: number;
  current_difficulty: number;
  block_height: number;

  // Coherence
  network_coherence: {
    avg_lambda: number;
    avg_phi: number;
    avg_gamma: number;
    collective_xi: number;
  };

  // Organization
  organization: {
    name: string;
    cage_code?: string;
    uei?: string;
    contact: string;
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

export function generateNodeId(): string {
  return `node_${crypto.randomBytes(16).toString('hex')}`;
}

export function generateGroupId(): string {
  return `group_${crypto.randomBytes(8).toString('hex')}`;
}

export function generateFileId(): string {
  return `file_${crypto.randomBytes(12).toString('hex')}`;
}

export function hashFile(content: Buffer): string {
  return crypto.createHash('sha3-256').update(content).digest('hex');
}

export function calculateNetworkCoherence(nodes: MeshNode[]): {
  avg_lambda: number;
  avg_phi: number;
  avg_gamma: number;
  collective_xi: number;
} {
  if (nodes.length === 0) {
    return { avg_lambda: 0, avg_phi: 0, avg_gamma: 0, collective_xi: 0 };
  }

  const onlineNodes = nodes.filter(n => n.status === 'ONLINE' || n.status === 'MINING');
  if (onlineNodes.length === 0) {
    return { avg_lambda: 0, avg_phi: 0, avg_gamma: 0, collective_xi: 0 };
  }

  const avg_lambda = onlineNodes.reduce((sum, n) => sum + n.coherence.lambda, 0) / onlineNodes.length;
  const avg_phi = onlineNodes.reduce((sum, n) => sum + n.coherence.phi, 0) / onlineNodes.length;
  const avg_gamma = onlineNodes.reduce((sum, n) => sum + n.coherence.gamma, 0) / onlineNodes.length;
  const collective_xi = (avg_lambda * avg_phi) / (avg_gamma + 1e-6);

  return { avg_lambda, avg_phi, avg_gamma, collective_xi };
}

export default {
  MESH_CONSTANTS,
  CLASSIFICATION_HIERARCHY,
  DEFAULT_PERMISSIONS,
  canAccess,
  generateNodeId,
  generateGroupId,
  generateFileId,
  hashFile,
  calculateNetworkCoherence,
};
