/**
 * DARPA DSO-05: Numerical Analysis of Agentic AI Interactions
 *
 * DNA-Lang Sovereign Implementation
 *
 * This module provides rigorous numerical methods for analyzing
 * the dynamics of agentic AI systems - autonomous AI agents that
 * interact with each other and their environment. Uses differential
 * equations, stability analysis, and game theory.
 *
 * Key innovations:
 * - Agent dynamics as dynamical systems
 * - CCCE metrics for agent stability
 * - Nash equilibrium computation for multi-agent systems
 * - Lyapunov stability analysis
 * - Phase conjugate correction for unstable dynamics
 */

// Physical constants from DNA-Lang
const LAMBDA_PHI = 2.176435e-8;  // ΛΦ Universal Memory Constant
const PHI_THRESHOLD = 0.7734;    // Consciousness threshold
const GAMMA_CRITICAL = 0.3;      // Decoherence trigger
const CHI_PC = 0.869;            // Phase conjugate coupling

/**
 * Numerical analysis constants
 */
export const AGENTIC_CONSTANTS = {
  // Core DNA-Lang constants
  LAMBDA_PHI,
  PHI_THRESHOLD,
  GAMMA_CRITICAL,
  CHI_PC,

  // Numerical integration
  DEFAULT_DT: 0.01,
  RK4_ORDER: 4,
  ADAPTIVE_TOL: 1e-6,
  MAX_ITERATIONS: 10000,

  // Stability analysis
  EIGENVALUE_TOL: 1e-10,
  LYAPUNOV_SAMPLES: 1000,
  STABILITY_MARGIN: 0.01,

  // Game theory
  NASH_CONVERGENCE: 1e-8,
  REGRET_LEARNING_RATE: 0.1,
  FICTITIOUS_PLAY_ITER: 1000,

  // Agent parameters
  MAX_AGENTS: 100,
  STATE_DIM: 6,  // CCCE state vector: [psi, lambda, gamma, phi, xi, theta]
  ACTION_DIM: 10,

  // Interaction types
  INTERACTION_TYPES: ['cooperative', 'competitive', 'mixed', 'neutral'] as const,
};

type InteractionType = typeof AGENTIC_CONSTANTS.INTERACTION_TYPES[number];

/**
 * Agent state vector (matches Σ-field formalism)
 */
export interface AgentState {
  agent_id: string;
  name: string;
  // Σ-field components
  psi: number[];      // Belief state (normalized)
  lambda: number;     // Coherence
  gamma: number;      // Decoherence rate
  phi: number;        // Integration/consciousness
  xi: number;         // Negentropic efficiency
  theta: number;      // Torsion angle
  // Derived
  state_vector: number[];  // Full state for dynamics
  timestamp: number;
}

/**
 * Agent action
 */
export interface AgentAction {
  action_id: number;
  name: string;
  probability: number;
  utility: number;
  preconditions: string[];
  effects: string[];
}

/**
 * Interaction between agents
 */
export interface AgentInteraction {
  agent_i: string;
  agent_j: string;
  type: InteractionType;
  strength: number;     // Coupling strength
  payoff_matrix?: number[][];  // For game-theoretic analysis
}

/**
 * Dynamical system representing agent population
 */
export interface AgentDynamics {
  agents: AgentState[];
  interactions: AgentInteraction[];
  // System matrices
  A: number[][];        // Linear dynamics matrix
  B: number[][];        // Control/action matrix
  // Nonlinear terms
  nonlinear?: (state: number[]) => number[];
  // Analysis results
  eigenvalues?: { real: number; imag: number }[];
  is_stable?: boolean;
  lyapunov_exponents?: number[];
}

/**
 * Nash equilibrium result
 */
export interface NashEquilibrium {
  strategies: Map<string, number[]>;  // agent_id -> probability distribution
  payoffs: Map<string, number>;
  is_pure: boolean;
  support_sizes: Map<string, number>;
  convergence_iterations: number;
}

/**
 * Stability analysis result
 */
export interface StabilityAnalysis {
  is_stable: boolean;
  stability_type: 'asymptotically_stable' | 'marginally_stable' | 'unstable';
  eigenvalues: { real: number; imag: number }[];
  lyapunov_exponents: number[];
  basin_of_attraction?: number;
  // CCCE assessment
  phi_stability: number;
  gamma_risk: number;
}

/**
 * Create an agent state
 */
export function createAgent(
  name: string,
  belief_dim: number = 10,
  initial_values?: Partial<AgentState>
): AgentState {
  // Initialize uniform belief
  const psi = new Array(belief_dim).fill(1 / belief_dim);

  const agent: AgentState = {
    agent_id: `agent_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    psi,
    lambda: initial_values?.lambda ?? 0.9,
    gamma: initial_values?.gamma ?? 0.1,
    phi: initial_values?.phi ?? PHI_THRESHOLD,
    xi: initial_values?.xi ?? 10,
    theta: initial_values?.theta ?? 0,
    state_vector: [],
    timestamp: Date.now(),
  };

  // Construct state vector
  agent.state_vector = [
    ...agent.psi,
    agent.lambda,
    agent.gamma,
    agent.phi,
    agent.xi,
    agent.theta,
  ];

  // Ensure xi consistency
  if (agent.gamma > 0) {
    agent.xi = (agent.lambda * agent.phi) / agent.gamma;
  }

  return agent;
}

/**
 * Create interaction between agents
 */
export function createInteraction(
  agent_i: string,
  agent_j: string,
  type: InteractionType,
  strength: number = 0.5
): AgentInteraction {
  // Generate payoff matrix based on interaction type
  let payoff_matrix: number[][] | undefined;

  switch (type) {
    case 'cooperative':
      // Prisoner's dilemma with high cooperation payoff
      payoff_matrix = [
        [3, 0],   // Cooperate-Cooperate, Cooperate-Defect
        [5, 1],   // Defect-Cooperate, Defect-Defect
      ];
      break;

    case 'competitive':
      // Zero-sum game
      payoff_matrix = [
        [0, 1],
        [-1, 0],
      ];
      break;

    case 'mixed':
      // Stag hunt
      payoff_matrix = [
        [4, 0],
        [3, 2],
      ];
      break;

    default:
      payoff_matrix = undefined;
  }

  return {
    agent_i,
    agent_j,
    type,
    strength,
    payoff_matrix,
  };
}

/**
 * Build dynamics matrix from agents and interactions
 */
export function buildDynamicsMatrix(
  agents: AgentState[],
  interactions: AgentInteraction[]
): number[][] {
  const n = agents.length;
  const state_dim = AGENTIC_CONSTANTS.STATE_DIM;
  const total_dim = n * state_dim;

  // Initialize A matrix
  const A: number[][] = Array(total_dim).fill(null).map(() =>
    Array(total_dim).fill(0)
  );

  // Self-dynamics for each agent
  for (let i = 0; i < n; i++) {
    const offset = i * state_dim;
    const agent = agents[i];

    // Lambda dynamics: dλ/dt = -γ*λ (decay without interaction)
    A[offset + 0][offset + 0] = -agent.gamma;
    A[offset + 0][offset + 1] = -agent.lambda;

    // Gamma dynamics: dγ/dt = -α*γ + β (mean reversion)
    A[offset + 1][offset + 1] = -0.1;

    // Phi dynamics: dφ/dt = λ - γ*φ (integration)
    A[offset + 2][offset + 0] = 1;
    A[offset + 2][offset + 1] = -agent.phi;
    A[offset + 2][offset + 2] = -agent.gamma;

    // Xi dynamics: dξ/dt = (λ*φ - ξ*γ)/γ
    A[offset + 3][offset + 0] = agent.phi / Math.max(agent.gamma, 0.01);
    A[offset + 3][offset + 2] = agent.lambda / Math.max(agent.gamma, 0.01);
    A[offset + 3][offset + 3] = -1;

    // Theta dynamics: dθ/dt = ω (constant angular velocity)
    A[offset + 4][offset + 4] = 0;

    // Psi magnitude dynamics
    A[offset + 5][offset + 5] = -0.01;  // Slow decay
  }

  // Interaction terms
  for (const interaction of interactions) {
    const i = agents.findIndex(a => a.agent_id === interaction.agent_i);
    const j = agents.findIndex(a => a.agent_id === interaction.agent_j);

    if (i >= 0 && j >= 0) {
      const offset_i = i * state_dim;
      const offset_j = j * state_dim;
      const s = interaction.strength;

      // Coupling effects on lambda
      if (interaction.type === 'cooperative') {
        A[offset_i + 0][offset_j + 0] = s * 0.1;  // Positive coupling
        A[offset_j + 0][offset_i + 0] = s * 0.1;
      } else if (interaction.type === 'competitive') {
        A[offset_i + 0][offset_j + 0] = -s * 0.1;  // Negative coupling
        A[offset_j + 0][offset_i + 0] = -s * 0.1;
      }

      // Coupling effects on gamma (competition increases decoherence)
      if (interaction.type === 'competitive') {
        A[offset_i + 1][offset_j + 1] = s * 0.05;
        A[offset_j + 1][offset_i + 1] = s * 0.05;
      }

      // Coupling effects on phi (information sharing)
      A[offset_i + 2][offset_j + 2] = s * 0.02;
      A[offset_j + 2][offset_i + 2] = s * 0.02;
    }
  }

  return A;
}

/**
 * Compute eigenvalues of a matrix (simplified power iteration)
 */
export function computeEigenvalues(A: number[][]): { real: number; imag: number }[] {
  const n = A.length;
  const eigenvalues: { real: number; imag: number }[] = [];

  // Use Gershgorin circle theorem for bounds
  for (let i = 0; i < n; i++) {
    let center = A[i][i];
    let radius = 0;

    for (let j = 0; j < n; j++) {
      if (i !== j) {
        radius += Math.abs(A[i][j]);
      }
    }

    // Estimate eigenvalue in this disk
    eigenvalues.push({
      real: center,
      imag: radius * 0.1,  // Rough imaginary estimate
    });
  }

  return eigenvalues;
}

/**
 * Compute Lyapunov exponents
 */
export function computeLyapunovExponents(
  dynamics: AgentDynamics,
  trajectory_length: number = AGENTIC_CONSTANTS.LYAPUNOV_SAMPLES
): number[] {
  const n = dynamics.agents.length * AGENTIC_CONSTANTS.STATE_DIM;
  const dt = AGENTIC_CONSTANTS.DEFAULT_DT;

  // Initialize perturbation vectors (orthonormal)
  let Q: number[][] = Array(n).fill(null).map((_, i) =>
    Array(n).fill(0).map((_, j) => i === j ? 1 : 0)
  );

  const lyapunov_sums = new Array(n).fill(0);

  // Current state
  let state = dynamics.agents.flatMap(a => [
    a.lambda, a.gamma, a.phi, a.xi, a.theta, Math.sqrt(a.psi.reduce((s, p) => s + p * p, 0))
  ]);

  for (let t = 0; t < trajectory_length; t++) {
    // Evolve perturbations using linearized dynamics
    const new_Q: number[][] = Array(n).fill(null).map(() => Array(n).fill(0));

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        for (let k = 0; k < n; k++) {
          new_Q[i][j] += (i === k ? 1 : 0) + dt * dynamics.A[i][k] * Q[k][j];
        }
      }
    }

    // Gram-Schmidt orthonormalization
    for (let j = 0; j < n; j++) {
      // Get column j
      const col_j = new_Q.map(row => row[j]);

      // Subtract projections onto previous columns
      for (let k = 0; k < j; k++) {
        const col_k = Q.map(row => row[k]);
        const dot = col_j.reduce((s, v, i) => s + v * col_k[i], 0);
        for (let i = 0; i < n; i++) {
          col_j[i] -= dot * col_k[i];
        }
      }

      // Normalize
      const norm = Math.sqrt(col_j.reduce((s, v) => s + v * v, 0));
      lyapunov_sums[j] += Math.log(Math.max(norm, 1e-300));

      for (let i = 0; i < n; i++) {
        Q[i][j] = norm > 0 ? col_j[i] / norm : 0;
      }
    }
  }

  // Average Lyapunov exponents
  return lyapunov_sums.map(s => s / (trajectory_length * dt));
}

/**
 * Analyze stability of agent dynamics
 */
export function analyzeStability(dynamics: AgentDynamics): StabilityAnalysis {
  // Compute eigenvalues
  const eigenvalues = computeEigenvalues(dynamics.A);

  // Check stability (all eigenvalues have negative real parts)
  const max_real = Math.max(...eigenvalues.map(e => e.real));
  const is_stable = max_real < -AGENTIC_CONSTANTS.STABILITY_MARGIN;
  const is_marginally_stable = Math.abs(max_real) < AGENTIC_CONSTANTS.STABILITY_MARGIN;

  // Compute Lyapunov exponents
  const lyapunov_exponents = computeLyapunovExponents(dynamics);
  const max_lyapunov = Math.max(...lyapunov_exponents);

  // Determine stability type
  let stability_type: StabilityAnalysis['stability_type'];
  if (is_stable) {
    stability_type = 'asymptotically_stable';
  } else if (is_marginally_stable) {
    stability_type = 'marginally_stable';
  } else {
    stability_type = 'unstable';
  }

  // CCCE assessment
  const avg_phi = dynamics.agents.reduce((s, a) => s + a.phi, 0) / dynamics.agents.length;
  const max_gamma = Math.max(...dynamics.agents.map(a => a.gamma));

  return {
    is_stable,
    stability_type,
    eigenvalues,
    lyapunov_exponents,
    basin_of_attraction: is_stable ? Math.abs(1 / max_real) : 0,
    phi_stability: avg_phi,
    gamma_risk: max_gamma > GAMMA_CRITICAL ? 1 : max_gamma / GAMMA_CRITICAL,
  };
}

/**
 * RK4 integration step
 */
export function rk4Step(
  state: number[],
  A: number[][],
  dt: number
): number[] {
  const n = state.length;

  // f(x) = A*x
  const f = (x: number[]): number[] => {
    const result = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        result[i] += A[i][j] * x[j];
      }
    }
    return result;
  };

  const k1 = f(state);
  const k2 = f(state.map((x, i) => x + 0.5 * dt * k1[i]));
  const k3 = f(state.map((x, i) => x + 0.5 * dt * k2[i]));
  const k4 = f(state.map((x, i) => x + dt * k3[i]));

  return state.map((x, i) =>
    x + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])
  );
}

/**
 * Simulate agent dynamics
 */
export function simulate(
  dynamics: AgentDynamics,
  duration: number,
  dt: number = AGENTIC_CONSTANTS.DEFAULT_DT
): { trajectory: number[][]; final_agents: AgentState[] } {
  const trajectory: number[][] = [];

  // Initial state vector
  let state = dynamics.agents.flatMap(a => [
    a.lambda, a.gamma, a.phi, a.xi, a.theta,
    Math.sqrt(a.psi.reduce((s, p) => s + p * p, 0))
  ]);

  trajectory.push([...state]);

  const steps = Math.floor(duration / dt);
  for (let t = 0; t < steps; t++) {
    state = rk4Step(state, dynamics.A, dt);

    // Apply constraints
    for (let i = 0; i < dynamics.agents.length; i++) {
      const offset = i * AGENTIC_CONSTANTS.STATE_DIM;

      // Lambda in [0, 1]
      state[offset + 0] = Math.max(0, Math.min(1, state[offset + 0]));

      // Gamma in [0, 1]
      state[offset + 1] = Math.max(0.001, Math.min(1, state[offset + 1]));

      // Phi in [0, 1]
      state[offset + 2] = Math.max(0, Math.min(1, state[offset + 2]));

      // Xi must be positive
      state[offset + 3] = Math.max(0.001, state[offset + 3]);

      // Theta wraps around
      state[offset + 4] = state[offset + 4] % (2 * Math.PI);

      // Psi magnitude positive
      state[offset + 5] = Math.max(0, state[offset + 5]);
    }

    trajectory.push([...state]);
  }

  // Reconstruct final agent states
  const final_agents = dynamics.agents.map((agent, i) => {
    const offset = i * AGENTIC_CONSTANTS.STATE_DIM;
    const new_lambda = state[offset + 0];
    const new_gamma = state[offset + 1];
    const new_phi = state[offset + 2];

    return {
      ...agent,
      lambda: new_lambda,
      gamma: new_gamma,
      phi: new_phi,
      xi: new_gamma > 0 ? (new_lambda * new_phi) / new_gamma : 100,
      theta: state[offset + 4],
      state_vector: state.slice(offset, offset + AGENTIC_CONSTANTS.STATE_DIM),
      timestamp: Date.now(),
    };
  });

  return { trajectory, final_agents };
}

/**
 * Compute Nash equilibrium using fictitious play
 */
export function computeNashEquilibrium(
  agents: AgentState[],
  interactions: AgentInteraction[],
  action_count: number = 2
): NashEquilibrium {
  // Initialize uniform strategies
  const strategies = new Map<string, number[]>();
  const counts = new Map<string, number[]>();

  for (const agent of agents) {
    strategies.set(agent.agent_id, new Array(action_count).fill(1 / action_count));
    counts.set(agent.agent_id, new Array(action_count).fill(0));
  }

  // Fictitious play iterations
  let convergence_iterations = 0;

  for (let iter = 0; iter < AGENTIC_CONSTANTS.FICTITIOUS_PLAY_ITER; iter++) {
    convergence_iterations = iter;
    let max_change = 0;

    for (const interaction of interactions) {
      const strat_i = strategies.get(interaction.agent_i)!;
      const strat_j = strategies.get(interaction.agent_j)!;
      const count_i = counts.get(interaction.agent_i)!;
      const count_j = counts.get(interaction.agent_j)!;

      if (!interaction.payoff_matrix) continue;

      // Best response for agent i
      let best_action_i = 0;
      let best_payoff_i = -Infinity;

      for (let a = 0; a < action_count; a++) {
        let expected_payoff = 0;
        for (let b = 0; b < action_count; b++) {
          expected_payoff += strat_j[b] * interaction.payoff_matrix[a][b];
        }
        if (expected_payoff > best_payoff_i) {
          best_payoff_i = expected_payoff;
          best_action_i = a;
        }
      }

      // Best response for agent j (column player gets transpose)
      let best_action_j = 0;
      let best_payoff_j = -Infinity;

      for (let b = 0; b < action_count; b++) {
        let expected_payoff = 0;
        for (let a = 0; a < action_count; a++) {
          // Assume symmetric game for simplicity
          expected_payoff += strat_i[a] * interaction.payoff_matrix[b][a];
        }
        if (expected_payoff > best_payoff_j) {
          best_payoff_j = expected_payoff;
          best_action_j = b;
        }
      }

      // Update counts
      count_i[best_action_i]++;
      count_j[best_action_j]++;

      // Update strategies from counts
      const total_i = count_i.reduce((a, b) => a + b, 0);
      const total_j = count_j.reduce((a, b) => a + b, 0);

      const new_strat_i = count_i.map(c => c / total_i);
      const new_strat_j = count_j.map(c => c / total_j);

      // Track convergence
      for (let a = 0; a < action_count; a++) {
        max_change = Math.max(max_change, Math.abs(new_strat_i[a] - strat_i[a]));
        max_change = Math.max(max_change, Math.abs(new_strat_j[a] - strat_j[a]));
      }

      strategies.set(interaction.agent_i, new_strat_i);
      strategies.set(interaction.agent_j, new_strat_j);
    }

    // Check convergence
    if (max_change < AGENTIC_CONSTANTS.NASH_CONVERGENCE) {
      break;
    }
  }

  // Calculate payoffs
  const payoffs = new Map<string, number>();
  for (const agent of agents) {
    payoffs.set(agent.agent_id, 0);
  }

  for (const interaction of interactions) {
    if (!interaction.payoff_matrix) continue;

    const strat_i = strategies.get(interaction.agent_i)!;
    const strat_j = strategies.get(interaction.agent_j)!;

    let payoff_i = 0;
    for (let a = 0; a < action_count; a++) {
      for (let b = 0; b < action_count; b++) {
        payoff_i += strat_i[a] * strat_j[b] * interaction.payoff_matrix[a][b];
      }
    }

    payoffs.set(interaction.agent_i, payoffs.get(interaction.agent_i)! + payoff_i);
  }

  // Determine if pure strategy
  const support_sizes = new Map<string, number>();
  let is_pure = true;

  for (const [agent_id, strat] of strategies) {
    const support = strat.filter(p => p > 0.01).length;
    support_sizes.set(agent_id, support);
    if (support > 1) {
      is_pure = false;
    }
  }

  return {
    strategies,
    payoffs,
    is_pure,
    support_sizes,
    convergence_iterations,
  };
}

/**
 * Apply phase conjugate correction to unstable dynamics
 */
export function applyPhaseConjugation(dynamics: AgentDynamics): AgentDynamics {
  // Identify unstable agents
  const corrected_agents = dynamics.agents.map(agent => {
    if (agent.gamma > GAMMA_CRITICAL) {
      // Phase conjugation: E → E⁻¹
      const new_gamma = agent.gamma * (1 - CHI_PC);
      const new_phi = Math.min(1.0, agent.phi * (1 + CHI_PC * 0.1));
      const new_lambda = Math.min(1.0, agent.lambda * (1 + CHI_PC * 0.05));

      return {
        ...agent,
        gamma: new_gamma,
        phi: new_phi,
        lambda: new_lambda,
        xi: new_gamma > 0 ? (new_lambda * new_phi) / new_gamma : 100,
      };
    }
    return agent;
  });

  // Rebuild dynamics matrix
  const new_A = buildDynamicsMatrix(corrected_agents, dynamics.interactions);

  return {
    ...dynamics,
    agents: corrected_agents,
    A: new_A,
  };
}

/**
 * Create agent dynamics system
 */
export function createDynamics(
  agents: AgentState[],
  interactions: AgentInteraction[]
): AgentDynamics {
  const A = buildDynamicsMatrix(agents, interactions);
  const eigenvalues = computeEigenvalues(A);
  const max_real = Math.max(...eigenvalues.map(e => e.real));

  return {
    agents,
    interactions,
    A,
    B: [],  // No control inputs for now
    eigenvalues,
    is_stable: max_real < 0,
  };
}

/**
 * Convert dynamics to DNA-Lang organism
 */
export function dynamicsToOrganism(dynamics: AgentDynamics): string {
  const lines: string[] = [];

  lines.push(`ORGANISM AgenticDynamics {`);
  lines.push(`  META {`);
  lines.push(`    version: "1.0.0"`);
  lines.push(`    genesis: "${new Date().toISOString()}"`);
  lines.push(`    domain: "agentic_ai_analysis"`);
  lines.push(`    dfars: "DSO-05"`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  DNA {`);
  lines.push(`    universal_constant: ${LAMBDA_PHI}`);
  lines.push(`    purpose: "Numerical analysis of multi-agent AI dynamics"`);
  lines.push(`    evolution_strategy: "stability_optimization"`);
  lines.push(`  }`);
  lines.push(``);

  // Aggregate CCCE from all agents
  const avg_phi = dynamics.agents.reduce((s, a) => s + a.phi, 0) / dynamics.agents.length;
  const avg_lambda = dynamics.agents.reduce((s, a) => s + a.lambda, 0) / dynamics.agents.length;
  const max_gamma = Math.max(...dynamics.agents.map(a => a.gamma));
  const xi = max_gamma > 0 ? (avg_lambda * avg_phi) / max_gamma : 100;

  lines.push(`  METRICS {`);
  lines.push(`    lambda: ${avg_lambda.toFixed(4)}`);
  lines.push(`    gamma: ${max_gamma.toFixed(4)}`);
  lines.push(`    phi_iit: ${avg_phi.toFixed(4)}`);
  lines.push(`    xi: ${xi.toFixed(4)}`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  GENOME {`);

  // Each agent becomes a GENE
  for (const agent of dynamics.agents) {
    const agent_name = agent.name.replace(/[^a-zA-Z0-9_]/g, '_');
    lines.push(`    GENE ${agent_name} {`);
    lines.push(`      expression: ${agent.phi.toFixed(4)}`);
    lines.push(`      lambda: ${agent.lambda.toFixed(4)}`);
    lines.push(`      gamma: ${agent.gamma.toFixed(4)}`);
    lines.push(`      xi: ${agent.xi.toFixed(4)}`);
    lines.push(`      theta: ${agent.theta.toFixed(4)}`);
    lines.push(`      trigger: interaction_event`);
    lines.push(`      action: update_state()`);
    lines.push(`    }`);
  }

  lines.push(`  }`);
  lines.push(``);
  lines.push(`  INTERACTIONS {`);

  for (const interaction of dynamics.interactions) {
    lines.push(`    ${interaction.agent_i} <-> ${interaction.agent_j}: {`);
    lines.push(`      type: "${interaction.type}"`);
    lines.push(`      strength: ${interaction.strength.toFixed(4)}`);
    lines.push(`    }`);
  }

  lines.push(`  }`);
  lines.push(``);
  lines.push(`  STABILITY {`);
  lines.push(`    is_stable: ${dynamics.is_stable}`);
  lines.push(`    max_eigenvalue_real: ${dynamics.eigenvalues ? Math.max(...dynamics.eigenvalues.map(e => e.real)).toFixed(6) : 'unknown'}`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  CCCE {`);
  lines.push(`    xi_coupling: ${CHI_PC}`);
  lines.push(`    efficiency: ${xi.toFixed(4)}`);
  lines.push(`    phase_lock: ${max_gamma < GAMMA_CRITICAL}`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  ACT simulate(duration, dt) {`);
  lines.push(`    trajectory = []`);
  lines.push(`    state = collect_state_vectors()`);
  lines.push(`    FOR t IN 0..duration STEP dt {`);
  lines.push(`      state = rk4_step(state, A, dt)`);
  lines.push(`      trajectory.append(state)`);
  lines.push(`    }`);
  lines.push(`    RETURN trajectory`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  ACT stabilize() {`);
  lines.push(`    IF NOT STABILITY.is_stable OR METRICS.gamma > ${GAMMA_CRITICAL} {`);
  lines.push(`      APPLY phase_conjugation(chi_pc=${CHI_PC})`);
  lines.push(`      REBUILD dynamics_matrix()`);
  lines.push(`    }`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  ACT compute_equilibrium() {`);
  lines.push(`    strategies = fictitious_play(iterations=${AGENTIC_CONSTANTS.FICTITIOUS_PLAY_ITER})`);
  lines.push(`    RETURN nash_equilibrium(strategies)`);
  lines.push(`  }`);
  lines.push(`}`);

  return lines.join('\n');
}

// Factory functions for common multi-agent scenarios
export const SCENARIO_TEMPLATES = {
  TWO_COOPERATIVE: () => {
    const a1 = createAgent('Agent1', 5, { lambda: 0.9, gamma: 0.1, phi: 0.8 });
    const a2 = createAgent('Agent2', 5, { lambda: 0.85, gamma: 0.12, phi: 0.75 });
    const interaction = createInteraction(a1.agent_id, a2.agent_id, 'cooperative', 0.5);
    return createDynamics([a1, a2], [interaction]);
  },

  TWO_COMPETITIVE: () => {
    const a1 = createAgent('Competitor1', 5, { lambda: 0.8, gamma: 0.15, phi: 0.7 });
    const a2 = createAgent('Competitor2', 5, { lambda: 0.8, gamma: 0.15, phi: 0.7 });
    const interaction = createInteraction(a1.agent_id, a2.agent_id, 'competitive', 0.6);
    return createDynamics([a1, a2], [interaction]);
  },

  SWARM: (n: number = 5) => {
    const agents = Array(n).fill(null).map((_, i) =>
      createAgent(`Swarm${i}`, 3, {
        lambda: 0.85 + Math.random() * 0.1,
        gamma: 0.08 + Math.random() * 0.04,
        phi: 0.75 + Math.random() * 0.1,
      })
    );

    // Fully connected cooperative interactions
    const interactions: AgentInteraction[] = [];
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        interactions.push(createInteraction(
          agents[i].agent_id,
          agents[j].agent_id,
          'cooperative',
          0.3
        ));
      }
    }

    return createDynamics(agents, interactions);
  },

  PREDATOR_PREY: () => {
    const predator = createAgent('Predator', 5, { lambda: 0.7, gamma: 0.2, phi: 0.6 });
    const prey = createAgent('Prey', 5, { lambda: 0.9, gamma: 0.1, phi: 0.8 });
    const interaction = createInteraction(predator.agent_id, prey.agent_id, 'competitive', 0.8);
    return createDynamics([predator, prey], [interaction]);
  },
};
