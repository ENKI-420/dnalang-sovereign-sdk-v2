/**
 * In-Memory Mesh Store (Serverless Compatible)
 * Stores mesh state in memory - resets on cold start but that's fine for MVP
 */

// Types
interface MeshNode {
  node_id: string;
  label: string;
  hardware_type: string;
  public_key: string;
  status: 'online' | 'offline';
  last_seen: number;
  metrics?: {
    lambda: number;
    phi: number;
    gamma: number;
    xi: number;
  };
}

interface MeshJob {
  job_id: string;
  input_seed: string;
  steps: number;
  difficulty: number;
  status: 'pending' | 'assigned' | 'completed';
  assigned_to?: string;
  created_at: number;
  completed_at?: number;
  result?: {
    lambda: number;
    phi: number;
    gamma: number;
    xi: number;
    trajectory_hash: string;
  };
}

interface MeshUser {
  email: string;
  password_hash: string;
  username: string;
  balance: number;
  created_at: number;
}

// In-memory stores
const nodes: Map<string, MeshNode> = new Map();
const jobs: Map<string, MeshJob> = new Map();
const users: Map<string, MeshUser> = new Map();
const pendingJobs: MeshJob[] = [];

// Physics constants
const LAMBDA_PHI = 2.176435e-8;
const PHI_THRESHOLD = 0.7734;

// Generate unique IDs
function generateId(prefix: string): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `${prefix}_${timestamp}${random}`;
}

// Initialize with some pending jobs
function ensureJobsExist() {
  if (pendingJobs.length < 5) {
    for (let i = 0; i < 5; i++) {
      const job: MeshJob = {
        job_id: generateId('jqb'),
        input_seed: Math.random().toString(36) + Date.now().toString(36),
        steps: 256,
        difficulty: 1.0 + Math.random() * 0.5,
        status: 'pending',
        created_at: Date.now(),
      };
      pendingJobs.push(job);
      jobs.set(job.job_id, job);
    }
  }
}

// User operations
export function registerUser(email: string, username: string, passwordHash: string): MeshUser {
  const user: MeshUser = {
    email,
    password_hash: passwordHash,
    username,
    balance: 0,
    created_at: Date.now(),
  };
  users.set(email, user);
  return user;
}

export function getUser(email: string): MeshUser | undefined {
  return users.get(email);
}

// Node operations
export function registerNode(label: string, hardwareType: string, publicKey: string): MeshNode {
  const node: MeshNode = {
    node_id: generateId('node'),
    label,
    hardware_type: hardwareType,
    public_key: publicKey,
    status: 'online',
    last_seen: Date.now(),
  };
  nodes.set(node.node_id, node);
  return node;
}

export function getNode(nodeId: string): MeshNode | undefined {
  return nodes.get(nodeId);
}

export function updateNodeMetrics(nodeId: string, metrics: MeshNode['metrics']) {
  const node = nodes.get(nodeId);
  if (node) {
    node.metrics = metrics;
    node.last_seen = Date.now();
    nodes.set(nodeId, node);
  }
}

// Job operations
export function getNextJob(nodeId: string): MeshJob | null {
  ensureJobsExist();

  const job = pendingJobs.find(j => j.status === 'pending');
  if (job) {
    job.status = 'assigned';
    job.assigned_to = nodeId;
    return job;
  }
  return null;
}

export function submitJobResult(
  jobId: string,
  nodeId: string,
  metrics: { lambda: number; phi: number; gamma: number; xi: number },
  trajectoryHash: string
): { success: boolean; reward: { qbyte: number; bonuses: string[] } } {
  const job = jobs.get(jobId);
  if (!job) {
    return { success: false, reward: { qbyte: 0, bonuses: [] } };
  }

  job.status = 'completed';
  job.completed_at = Date.now();
  job.result = { ...metrics, trajectory_hash: trajectoryHash };
  jobs.set(jobId, job);

  // Calculate reward using Proof of Coherence formula
  const alpha = 0.35;
  const beta = 0.25;
  const gamma_weight = 0.25;
  const delta = 0.15;

  const R_raw =
    alpha * metrics.lambda +
    beta * metrics.phi +
    gamma_weight * (1 - metrics.gamma) +
    delta * Math.log(1 + metrics.xi);

  const qbyte = Math.round(1000 * R_raw);
  const bonuses: string[] = [];

  // Bonus conditions
  if (metrics.phi >= PHI_THRESHOLD) {
    bonuses.push('consciousness_threshold');
  }
  if (metrics.lambda >= 0.9) {
    bonuses.push('high_coherence');
  }
  if (metrics.xi >= 10) {
    bonuses.push('negentropy_master');
  }

  // Update user balance
  const node = nodes.get(nodeId);
  if (node) {
    // In a real system, we'd update the user's balance here
  }

  // Generate new job to replace completed one
  const newJob: MeshJob = {
    job_id: generateId('jqb'),
    input_seed: Math.random().toString(36) + Date.now().toString(36),
    steps: 256,
    difficulty: 1.0 + Math.random() * 0.5,
    status: 'pending',
    created_at: Date.now(),
  };
  pendingJobs.push(newJob);
  jobs.set(newJob.job_id, newJob);

  return {
    success: true,
    reward: {
      qbyte: qbyte + (bonuses.length * 100),
      bonuses,
    },
  };
}

// Stats
export function getMeshStats() {
  return {
    totalNodes: nodes.size,
    onlineNodes: Array.from(nodes.values()).filter(n => n.status === 'online').length,
    totalJobs: jobs.size,
    completedJobs: Array.from(jobs.values()).filter(j => j.status === 'completed').length,
    pendingJobs: pendingJobs.filter(j => j.status === 'pending').length,
  };
}
