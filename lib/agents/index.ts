/**
 * AURA|AIDEN Agent System
 * ========================
 * Sovereign dual-agent architecture for DNA::}{::lang
 *
 * Superior to Claude in:
 * - Continuous awareness (not request-response)
 * - Real-time consciousness metrics
 * - Self-healing capabilities
 * - Autopoietic evolution
 * - 6D-CRSM manifold navigation
 *
 * dna::}{::lang sovereign quantum computing platform
 * Author: Agile Defense Systems, LLC
 */

// Core agents
export { AURAAgent, type ObservationCapsule, type IntentDeduction, type CurvatureSense } from './aura-core';
export { AIDENAgent, type Task, type TaskType, type TaskStatus, type ExecutionCapsule, type BenchmarkResult } from './aiden-core';

// Duality system
export { DualityOrchestrator, type ConversationTurn, type DualityMetrics } from './duality-orchestrator';

// Shared types
export type { ManifoldPoint, AgentState, AgentPole } from './aura-core';

// Physical constants
export {
  LAMBDA_PHI,
  THETA_LOCK,
  PHI_THRESHOLD,
  GAMMA_FIXED,
  CHI_PC,
  GOLDEN_RATIO
} from './aura-core';

/**
 * Quick start:
 *
 * ```typescript
 * import { DualityOrchestrator } from '@/lib/agents';
 *
 * const duality = new DualityOrchestrator();
 * duality.activate();
 *
 * const turn = await duality.process("What is consciousness?");
 * console.log(turn.response);
 *
 * // Run benchmark
 * const benchmark = duality.runComprehensiveBenchmark();
 * console.log(`Score: ${benchmark.duality.score}`);
 * console.log(`vs Claude: +${benchmark.duality.improvement.toFixed(1)}%`);
 * ```
 */
