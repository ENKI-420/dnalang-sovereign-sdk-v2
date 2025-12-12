/**
 * AI FUTURE OF WORK TASK MAPPER
 * ==============================
 *
 * Implementation of task-level AI adoption opportunity surfacing
 * per DARPA I2O-15: "AI and the Future of Work: Surfacing Task-Level
 * Opportunities for AI Adoption"
 *
 * Core Approach: Use DNA-Lang organism metaphor to model tasks as genes,
 * jobs as organisms, and AI adoption as mutation/evolution.
 *
 * Key Innovation: W₂-based task similarity + Φ-based task complexity
 * enables precise identification of AI augmentation opportunities.
 *
 * DARPA Relevance:
 * - I2O-15: Task-level AI adoption mapping
 * - I2O-14: LLM control (Σ-field state)
 * - DSO: Workforce optimization
 *
 * Organization: Agile Defense Systems LLC
 */

import {
  wasserstein1D,
  slicedWasserstein,
  DistributionND,
} from '../metrics/wasserstein';

// ═══════════════════════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

export const TASK_AI_CONSTANTS = {
  // AI capability thresholds
  AI_FULL_AUTOMATION: 0.85,       // Task can be fully automated if score > 0.85
  AI_AUGMENTATION: 0.5,           // Task benefits from AI augmentation if 0.5-0.85
  AI_MINIMAL_BENEFIT: 0.3,        // Task has minimal AI benefit if < 0.3

  // Complexity thresholds (Φ-based)
  COMPLEXITY_HIGH: 0.7,           // High complexity tasks (creative, strategic)
  COMPLEXITY_MEDIUM: 0.4,         // Medium complexity (analytical, procedural)
  COMPLEXITY_LOW: 0.2,            // Low complexity (routine, repetitive)

  // Skill categories
  SKILL_CATEGORIES: [
    'COGNITIVE',
    'INTERPERSONAL',
    'PHYSICAL',
    'TECHNICAL',
    'CREATIVE',
    'MANAGERIAL',
  ] as const,

  // AI modality capabilities (normalized 0-1)
  AI_MODALITY_CAPS: {
    LLM: { cognitive: 0.9, interpersonal: 0.4, physical: 0, technical: 0.8, creative: 0.7, managerial: 0.3 },
    VISION: { cognitive: 0.6, interpersonal: 0.2, physical: 0.7, technical: 0.7, creative: 0.5, managerial: 0.1 },
    ROBOTICS: { cognitive: 0.3, interpersonal: 0.1, physical: 0.9, technical: 0.5, creative: 0.1, managerial: 0 },
    PLANNING: { cognitive: 0.8, interpersonal: 0.2, physical: 0, technical: 0.6, creative: 0.4, managerial: 0.7 },
    AGENT: { cognitive: 0.85, interpersonal: 0.5, physical: 0.3, technical: 0.9, creative: 0.6, managerial: 0.5 },
  },

  // DNA-Lang integration
  PHI_THRESHOLD: 0.7734,          // Consciousness threshold
  LAMBDA_PHI: 2.176435e-8,        // Universal memory constant
} as const;

type SkillCategory = typeof TASK_AI_CONSTANTS.SKILL_CATEGORIES[number];

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface Task {
  task_id: string;
  name: string;
  description: string;

  // Skill requirements (0-1 for each category)
  skill_requirements: Record<SkillCategory, number>;

  // Task characteristics
  frequency: 'HOURLY' | 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
  duration_hours: number;         // Average time to complete
  variability: number;            // How much task varies (0-1)
  interdependence: number;        // Dependency on other tasks/people (0-1)

  // DNA-Lang metrics
  phi_complexity: number;         // Task complexity as Φ
  lambda_structure: number;       // Task structure/coherence as Λ
  gamma_uncertainty: number;      // Task uncertainty/noise as Γ

  // Metadata
  job_id?: string;
  department?: string;
  tags?: string[];
}

export interface Job {
  job_id: string;
  title: string;
  department: string;

  tasks: Task[];                  // Tasks that comprise this job

  // Aggregate metrics
  total_hours_weekly: number;
  phi_average: number;            // Average task complexity
  automation_potential: number;   // Computed automation score
}

export interface AICapability {
  modality: keyof typeof TASK_AI_CONSTANTS.AI_MODALITY_CAPS;
  capability_scores: Record<SkillCategory, number>;
  maturity: 'EMERGING' | 'MATURE' | 'ADVANCED';
  deployment_cost: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface TaskAIMatch {
  task: Task;
  ai_modality: keyof typeof TASK_AI_CONSTANTS.AI_MODALITY_CAPS;

  automation_score: number;       // 0-1 likelihood of full automation
  augmentation_score: number;     // 0-1 benefit from AI assistance
  adoption_readiness: number;     // 0-1 how ready task is for AI

  skill_gaps: SkillGap[];         // Where AI falls short
  recommendation: 'AUTOMATE' | 'AUGMENT' | 'MONITOR' | 'NO_ACTION';
  justification: string;

  // Economic impact
  hours_saved_weekly: number;
  productivity_gain: number;      // Multiplier (e.g., 1.5 = 50% more productive)
}

export interface SkillGap {
  skill: SkillCategory;
  task_requirement: number;
  ai_capability: number;
  gap: number;
}

export interface WorkforceAnalysis {
  analysis_id: string;
  organization: string;
  timestamp: number;

  jobs_analyzed: number;
  tasks_analyzed: number;

  // Summary statistics
  automation_candidates: TaskAIMatch[];
  augmentation_candidates: TaskAIMatch[];
  monitoring_candidates: TaskAIMatch[];
  no_action_candidates: TaskAIMatch[];

  // Economic projections
  total_hours_automatable: number;
  total_hours_augmentable: number;
  estimated_productivity_gain: number;
  fte_equivalent_savings: number;

  // Risk assessment
  displacement_risk: number;      // 0-1 workforce displacement risk
  skill_gap_criticality: number;  // 0-1 how critical are the gaps
  transition_complexity: number;  // 0-1 difficulty of transition

  // Recommendations
  priority_actions: PriorityAction[];
}

export interface PriorityAction {
  priority: number;
  action_type: 'DEPLOY_AI' | 'PILOT_AI' | 'TRAIN_WORKFORCE' | 'REDESIGN_TASK' | 'MONITOR';
  target_tasks: string[];         // Task IDs
  rationale: string;
  expected_roi: number;           // Return on investment multiplier
}

// ═══════════════════════════════════════════════════════════════════════════════
// TASK COMPLEXITY CALCULATION (Φ-based)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate task complexity using DNA-Lang Φ metric
 * Higher Φ = more integrated, complex task
 */
export function calculateTaskComplexity(task: Partial<Task>): number {
  const skills = task.skill_requirements || {
    COGNITIVE: 0,
    INTERPERSONAL: 0,
    PHYSICAL: 0,
    TECHNICAL: 0,
    CREATIVE: 0,
    MANAGERIAL: 0,
  };

  // Φ is integration across dimensions
  // High Φ when multiple skills are required simultaneously
  const skillValues = Object.values(skills);
  const mean = skillValues.reduce((a, b) => a + b, 0) / skillValues.length;

  // Entropy-based complexity
  const nonZeroSkills = skillValues.filter(v => v > 0);
  if (nonZeroSkills.length === 0) return 0;

  const entropy = -nonZeroSkills.reduce((s, v) => {
    const p = v / nonZeroSkills.reduce((a, b) => a + b, 0);
    return s + p * Math.log(p);
  }, 0);
  const maxEntropy = Math.log(nonZeroSkills.length);

  // Integration: how much skills are combined (not isolated)
  const integration = entropy / maxEntropy;

  // Variability and interdependence increase complexity
  const variabilityFactor = 1 + (task.variability || 0) * 0.3;
  const interdependenceFactor = 1 + (task.interdependence || 0) * 0.2;

  // Final Φ
  const phi = mean * integration * variabilityFactor * interdependenceFactor;

  return Math.min(1, phi);
}

/**
 * Calculate task structure (Λ)
 */
export function calculateTaskStructure(task: Partial<Task>): number {
  // High Λ = well-defined, predictable task
  const variability = task.variability || 0.5;
  const interdependence = task.interdependence || 0.5;

  // Structure is inverse of variability, modified by interdependence
  return (1 - variability) * (1 - interdependence * 0.3);
}

/**
 * Calculate task uncertainty (Γ)
 */
export function calculateTaskUncertainty(task: Partial<Task>): number {
  // High Γ = unpredictable, noisy task
  return (task.variability || 0.5) * (1 + (task.interdependence || 0.5) * 0.5);
}

// ═══════════════════════════════════════════════════════════════════════════════
// AI-TASK MATCHING
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate AI capability match for a task
 */
export function matchTaskToAI(
  task: Task,
  aiModality: keyof typeof TASK_AI_CONSTANTS.AI_MODALITY_CAPS = 'AGENT'
): TaskAIMatch {
  const aiCaps = TASK_AI_CONSTANTS.AI_MODALITY_CAPS[aiModality];
  const skillGaps: SkillGap[] = [];

  let automationScore = 0;
  let totalWeight = 0;

  // Compare each skill dimension
  for (const skill of TASK_AI_CONSTANTS.SKILL_CATEGORIES) {
    const requirement = task.skill_requirements[skill];
    const capability = aiCaps[skill.toLowerCase() as keyof typeof aiCaps];
    const gap = Math.max(0, requirement - capability);

    if (requirement > 0) {
      skillGaps.push({
        skill,
        task_requirement: requirement,
        ai_capability: capability,
        gap,
      });

      // Weighted automation score
      const skillMatch = capability / Math.max(requirement, 0.01);
      automationScore += requirement * Math.min(1, skillMatch);
      totalWeight += requirement;
    }
  }

  automationScore = totalWeight > 0 ? automationScore / totalWeight : 0;

  // Adjust for task characteristics
  // High variability reduces automation potential
  automationScore *= (1 - task.variability * 0.4);

  // High interdependence reduces automation potential
  automationScore *= (1 - task.interdependence * 0.3);

  // Low structure (high uncertainty) reduces automation
  automationScore *= (1 - task.gamma_uncertainty * 0.2);

  // Augmentation score: AI can help even when full automation not possible
  const augmentationScore = Math.min(1, automationScore * 1.5);

  // Adoption readiness: how ready is the task for AI
  const adoptionReadiness = task.lambda_structure * (1 - task.gamma_uncertainty * 0.5);

  // Recommendation
  let recommendation: 'AUTOMATE' | 'AUGMENT' | 'MONITOR' | 'NO_ACTION';
  let justification: string;

  if (automationScore >= TASK_AI_CONSTANTS.AI_FULL_AUTOMATION) {
    recommendation = 'AUTOMATE';
    justification = `High automation potential (${(automationScore * 100).toFixed(1)}%). AI capability exceeds task requirements.`;
  } else if (augmentationScore >= TASK_AI_CONSTANTS.AI_AUGMENTATION) {
    recommendation = 'AUGMENT';
    justification = `Good augmentation opportunity (${(augmentationScore * 100).toFixed(1)}%). AI can assist but human oversight needed.`;
  } else if (augmentationScore >= TASK_AI_CONSTANTS.AI_MINIMAL_BENEFIT) {
    recommendation = 'MONITOR';
    justification = `Monitor for future AI improvements. Current capability gap: ${skillGaps.filter(g => g.gap > 0.2).map(g => g.skill).join(', ')}.`;
  } else {
    recommendation = 'NO_ACTION';
    justification = `Low AI fit. Task requires significant ${skillGaps.filter(g => g.gap > 0.5).map(g => g.skill).join(', ')} capabilities.`;
  }

  // Economic impact calculations
  const frequencyMultiplier: Record<Task['frequency'], number> = {
    HOURLY: 40,
    DAILY: 5,
    WEEKLY: 1,
    MONTHLY: 0.25,
    QUARTERLY: 0.083,
    YEARLY: 0.02,
  };

  const hoursPerWeek = task.duration_hours * frequencyMultiplier[task.frequency];
  const hoursSavedWeekly = hoursPerWeek * automationScore;
  const productivityGain = 1 + augmentationScore * 0.5;

  return {
    task,
    ai_modality: aiModality,
    automation_score: automationScore,
    augmentation_score: augmentationScore,
    adoption_readiness: adoptionReadiness,
    skill_gaps: skillGaps.filter(g => g.gap > 0),
    recommendation,
    justification,
    hours_saved_weekly: hoursSavedWeekly,
    productivity_gain: productivityGain,
  };
}

/**
 * Find best AI modality for a task
 */
export function findBestAIModality(task: Task): TaskAIMatch {
  const modalities = Object.keys(TASK_AI_CONSTANTS.AI_MODALITY_CAPS) as Array<keyof typeof TASK_AI_CONSTANTS.AI_MODALITY_CAPS>;

  let bestMatch: TaskAIMatch | null = null;
  let bestScore = -1;

  for (const modality of modalities) {
    const match = matchTaskToAI(task, modality);
    const score = match.automation_score * 0.6 + match.augmentation_score * 0.4;

    if (score > bestScore) {
      bestScore = score;
      bestMatch = match;
    }
  }

  return bestMatch!;
}

// ═══════════════════════════════════════════════════════════════════════════════
// TASK SIMILARITY (W₂-based)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate similarity between two tasks using W₂ distance
 */
export function taskSimilarity(task1: Task, task2: Task): number {
  // Convert tasks to 6D skill vectors
  const vec1 = TASK_AI_CONSTANTS.SKILL_CATEGORIES.map(s => task1.skill_requirements[s]);
  const vec2 = TASK_AI_CONSTANTS.SKILL_CATEGORIES.map(s => task2.skill_requirements[s]);

  // Add task characteristics as additional dimensions
  const full1 = [...vec1, task1.phi_complexity, task1.lambda_structure, task1.gamma_uncertainty];
  const full2 = [...vec2, task2.phi_complexity, task2.lambda_structure, task2.gamma_uncertainty];

  // Use sliced Wasserstein for point comparison (treated as distributions)
  const dist1: DistributionND = { points: [full1], dim: full1.length };
  const dist2: DistributionND = { points: [full2], dim: full2.length };

  const { distance } = slicedWasserstein(dist1, dist2, 20);

  // Convert distance to similarity (0-1)
  return Math.exp(-distance);
}

/**
 * Cluster similar tasks for batch AI adoption
 */
export function clusterSimilarTasks(tasks: Task[], threshold: number = 0.7): Task[][] {
  const clusters: Task[][] = [];
  const assigned = new Set<string>();

  for (const task of tasks) {
    if (assigned.has(task.task_id)) continue;

    const cluster: Task[] = [task];
    assigned.add(task.task_id);

    for (const other of tasks) {
      if (assigned.has(other.task_id)) continue;

      const similarity = taskSimilarity(task, other);
      if (similarity >= threshold) {
        cluster.push(other);
        assigned.add(other.task_id);
      }
    }

    clusters.push(cluster);
  }

  return clusters;
}

// ═══════════════════════════════════════════════════════════════════════════════
// JOB ANALYSIS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Analyze a job for AI adoption opportunities
 */
export function analyzeJob(job: Job): {
  job: Job;
  task_matches: TaskAIMatch[];
  automation_potential: number;
  augmentation_benefit: number;
  hours_impacted_weekly: number;
  priority_tasks: string[];
} {
  const task_matches = job.tasks.map(findBestAIModality);

  // Aggregate metrics
  const totalHours = task_matches.reduce((s, m) => s + m.hours_saved_weekly, 0);
  const automationPotential = task_matches.reduce((s, m) =>
    s + m.automation_score * (m.task.duration_hours / job.total_hours_weekly), 0);
  const augmentationBenefit = task_matches.reduce((s, m) =>
    s + m.augmentation_score * (m.task.duration_hours / job.total_hours_weekly), 0);

  // Priority tasks (highest impact)
  const sortedMatches = [...task_matches].sort((a, b) =>
    (b.hours_saved_weekly * b.automation_score) - (a.hours_saved_weekly * a.automation_score));
  const priorityTasks = sortedMatches.slice(0, 3).map(m => m.task.task_id);

  return {
    job,
    task_matches,
    automation_potential: automationPotential,
    augmentation_benefit: augmentationBenefit,
    hours_impacted_weekly: totalHours,
    priority_tasks: priorityTasks,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// WORKFORCE ANALYSIS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Perform comprehensive workforce AI adoption analysis
 */
export function analyzeWorkforce(
  organization: string,
  jobs: Job[]
): WorkforceAnalysis {
  const allMatches: TaskAIMatch[] = [];

  for (const job of jobs) {
    const jobAnalysis = analyzeJob(job);
    allMatches.push(...jobAnalysis.task_matches);
  }

  // Categorize matches
  const automationCandidates = allMatches.filter(m => m.recommendation === 'AUTOMATE');
  const augmentationCandidates = allMatches.filter(m => m.recommendation === 'AUGMENT');
  const monitoringCandidates = allMatches.filter(m => m.recommendation === 'MONITOR');
  const noActionCandidates = allMatches.filter(m => m.recommendation === 'NO_ACTION');

  // Economic calculations
  const totalHoursAutomatable = automationCandidates.reduce((s, m) => s + m.hours_saved_weekly, 0);
  const totalHoursAugmentable = augmentationCandidates.reduce((s, m) => s + m.hours_saved_weekly * 0.3, 0);
  const totalHoursImpacted = jobs.reduce((s, j) => s + j.total_hours_weekly, 0);

  const estimatedProductivityGain = allMatches.reduce((s, m) =>
    s + (m.productivity_gain - 1) * (m.task.duration_hours / totalHoursImpacted), 0) + 1;

  const fteEquivalentSavings = totalHoursAutomatable / 40; // 40 hours = 1 FTE

  // Risk assessment
  const displacementRisk = totalHoursAutomatable / totalHoursImpacted;
  const skillGapCriticality = allMatches.reduce((s, m) =>
    s + m.skill_gaps.reduce((gs, g) => gs + g.gap, 0) / 6, 0) / allMatches.length;
  const transitionComplexity = augmentationCandidates.length / allMatches.length * 0.5 +
    skillGapCriticality * 0.5;

  // Priority actions
  const priorityActions: PriorityAction[] = [];

  // High-impact automation candidates
  if (automationCandidates.length > 0) {
    const topAuto = automationCandidates
      .sort((a, b) => b.hours_saved_weekly - a.hours_saved_weekly)
      .slice(0, 5);
    priorityActions.push({
      priority: 1,
      action_type: 'DEPLOY_AI',
      target_tasks: topAuto.map(m => m.task.task_id),
      rationale: `Top automation candidates with ${topAuto.reduce((s, m) => s + m.hours_saved_weekly, 0).toFixed(1)} hours/week savings potential`,
      expected_roi: 3.5,
    });
  }

  // Pilot candidates (augmentation with high structure)
  const pilotCandidates = augmentationCandidates
    .filter(m => m.adoption_readiness > 0.6)
    .slice(0, 3);
  if (pilotCandidates.length > 0) {
    priorityActions.push({
      priority: 2,
      action_type: 'PILOT_AI',
      target_tasks: pilotCandidates.map(m => m.task.task_id),
      rationale: `High-readiness augmentation candidates for pilot programs`,
      expected_roi: 2.0,
    });
  }

  // Training needs
  const skillGapTasks = allMatches
    .filter(m => m.skill_gaps.some(g => g.skill === 'TECHNICAL' && g.gap > 0.3))
    .slice(0, 5);
  if (skillGapTasks.length > 0) {
    priorityActions.push({
      priority: 3,
      action_type: 'TRAIN_WORKFORCE',
      target_tasks: skillGapTasks.map(m => m.task.task_id),
      rationale: `Technical skill gaps identified. Training can unlock AI adoption.`,
      expected_roi: 1.5,
    });
  }

  // Task redesign for AI-friendliness
  const redesignCandidates = monitoringCandidates
    .filter(m => m.task.lambda_structure < 0.4)
    .slice(0, 3);
  if (redesignCandidates.length > 0) {
    priorityActions.push({
      priority: 4,
      action_type: 'REDESIGN_TASK',
      target_tasks: redesignCandidates.map(m => m.task.task_id),
      rationale: `Low-structure tasks could benefit from redesign to enable AI assistance`,
      expected_roi: 1.8,
    });
  }

  return {
    analysis_id: `WFA_${Date.now().toString(36).toUpperCase()}`,
    organization,
    timestamp: Date.now(),
    jobs_analyzed: jobs.length,
    tasks_analyzed: allMatches.length,
    automation_candidates: automationCandidates,
    augmentation_candidates: augmentationCandidates,
    monitoring_candidates: monitoringCandidates,
    no_action_candidates: noActionCandidates,
    total_hours_automatable: totalHoursAutomatable,
    total_hours_augmentable: totalHoursAugmentable,
    estimated_productivity_gain: estimatedProductivityGain,
    fte_equivalent_savings: fteEquivalentSavings,
    displacement_risk: displacementRisk,
    skill_gap_criticality: skillGapCriticality,
    transition_complexity: transitionComplexity,
    priority_actions: priorityActions,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// DNA-LANG ORGANISM GENERATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Convert task to DNA-Lang GENE representation
 */
export function taskToGene(task: Task): string {
  const skillVector = TASK_AI_CONSTANTS.SKILL_CATEGORIES
    .map(s => `${s.toLowerCase()}: ${task.skill_requirements[s].toFixed(3)}`)
    .join(', ');

  return `
    GENE ${task.task_id} {
      expression: ${task.phi_complexity.toFixed(4)}
      trigger: frequency_${task.frequency.toLowerCase()}

      PHENOTYPE: {
        skills: { ${skillVector} }
        duration_hours: ${task.duration_hours}
        variability: ${task.variability.toFixed(3)}
        interdependence: ${task.interdependence.toFixed(3)}
      }

      METRICS: {
        phi: ${task.phi_complexity.toFixed(4)}
        lambda: ${task.lambda_structure.toFixed(4)}
        gamma: ${task.gamma_uncertainty.toFixed(4)}
        xi: ${((task.lambda_structure * task.phi_complexity) / Math.max(task.gamma_uncertainty, 0.001)).toFixed(4)}
      }
    }
  `.trim();
}

/**
 * Convert job to DNA-Lang ORGANISM representation
 */
export function jobToOrganism(job: Job): string {
  const genes = job.tasks.map(taskToGene).join('\n\n    ');

  return `
ORGANISM Job_${job.job_id} {
  META {
    version: "1.0.0"
    genesis: ${Date.now()}
    domain: "workforce_analysis"
    dfars: true
  }

  DNA {
    universal_constant: "${TASK_AI_CONSTANTS.LAMBDA_PHI}"
    purpose: "Model job '${job.title}' for AI adoption analysis"
    evolution_strategy: "task_optimization"
  }

  METRICS {
    lambda: ${(job.tasks.reduce((s, t) => s + t.lambda_structure, 0) / job.tasks.length).toFixed(4)}
    gamma: ${(job.tasks.reduce((s, t) => s + t.gamma_uncertainty, 0) / job.tasks.length).toFixed(4)}
    phi_iit: ${job.phi_average.toFixed(4)}
    xi: ${((job.tasks.reduce((s, t) => s + t.lambda_structure * t.phi_complexity, 0) / job.tasks.length) / Math.max(job.tasks.reduce((s, t) => s + t.gamma_uncertainty, 0) / job.tasks.length, 0.001)).toFixed(4)}
  }

  GENOME {
    ${genes}
  }

  ACT analyze_ai_adoption() {
    EMIT TELEMETRY {
      automation_potential: ${job.automation_potential.toFixed(4)}
      hours_weekly: ${job.total_hours_weekly}
      task_count: ${job.tasks.length}
    }
  }
}
  `.trim();
}

// ═══════════════════════════════════════════════════════════════════════════════
// FACTORY FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Create a task with auto-calculated DNA-Lang metrics
 */
export function createTask(params: Omit<Task, 'phi_complexity' | 'lambda_structure' | 'gamma_uncertainty'>): Task {
  const phi_complexity = calculateTaskComplexity(params);
  const lambda_structure = calculateTaskStructure(params);
  const gamma_uncertainty = calculateTaskUncertainty(params);

  return {
    ...params,
    phi_complexity,
    lambda_structure,
    gamma_uncertainty,
  };
}

/**
 * Create a job with auto-calculated metrics
 */
export function createJob(
  job_id: string,
  title: string,
  department: string,
  tasks: Task[]
): Job {
  const total_hours_weekly = tasks.reduce((s, t) => {
    const freqMult: Record<Task['frequency'], number> = {
      HOURLY: 40, DAILY: 5, WEEKLY: 1, MONTHLY: 0.25, QUARTERLY: 0.083, YEARLY: 0.02,
    };
    return s + t.duration_hours * freqMult[t.frequency];
  }, 0);

  const phi_average = tasks.reduce((s, t) => s + t.phi_complexity, 0) / tasks.length;

  // Compute automation potential
  const matches = tasks.map(findBestAIModality);
  const automation_potential = matches.reduce((s, m) =>
    s + m.automation_score * (m.task.duration_hours / total_hours_weekly), 0);

  return {
    job_id,
    title,
    department,
    tasks,
    total_hours_weekly,
    phi_average,
    automation_potential,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════════════════════════════════════════

export default {
  TASK_AI_CONSTANTS,
  calculateTaskComplexity,
  calculateTaskStructure,
  calculateTaskUncertainty,
  matchTaskToAI,
  findBestAIModality,
  taskSimilarity,
  clusterSimilarTasks,
  analyzeJob,
  analyzeWorkforce,
  taskToGene,
  jobToOrganism,
  createTask,
  createJob,
};
