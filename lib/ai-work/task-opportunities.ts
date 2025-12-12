/**
 * DARPA I2O-15: AI and the Future of Work - Surfacing Task-Level Opportunities for AI Adoption
 *
 * DNA-Lang Sovereign Implementation
 *
 * This module implements comprehensive task-level analysis for identifying
 * AI adoption opportunities in workforce workflows. Enables strategic
 * human-AI teaming optimization.
 *
 * Key innovations:
 * - Task decomposition and capability matching
 * - Automation potential scoring with uncertainty
 * - Human-AI collaboration pattern analysis
 * - CCCE metrics for organizational coherence
 */

// Physical constants from DNA-Lang (adapted for organizational dynamics)
const LAMBDA_PHI = 2.176435e-8;
const PHI_THRESHOLD = 0.7734;
const GAMMA_CRITICAL = 0.3;
const CHI_PC = 0.869;

export const WORK_CONSTANTS = {
  LAMBDA_PHI,
  PHI_THRESHOLD,
  GAMMA_CRITICAL,
  CHI_PC,

  // Capability dimensions (O*NET aligned)
  CAPABILITY_DIMENSIONS: [
    'cognitive_analytical',
    'cognitive_creative',
    'cognitive_interpersonal',
    'physical_strength',
    'physical_dexterity',
    'physical_sensory',
    'technical_domain',
    'technical_digital',
  ] as const,

  // AI capability levels (current state)
  AI_CAPABILITY_LEVELS: {
    cognitive_analytical: 0.85,
    cognitive_creative: 0.60,
    cognitive_interpersonal: 0.40,
    physical_strength: 0.70,
    physical_dexterity: 0.50,
    physical_sensory: 0.80,
    technical_domain: 0.75,
    technical_digital: 0.95,
  } as const,

  // Task types
  TASK_TYPES: [
    'routine_cognitive',
    'nonroutine_cognitive',
    'routine_manual',
    'nonroutine_manual',
    'interpersonal',
    'creative',
  ] as const,

  // Collaboration patterns
  COLLAB_PATTERNS: [
    'full_automation',
    'ai_led_human_review',
    'human_led_ai_assist',
    'parallel_collaboration',
    'sequential_handoff',
    'human_only',
  ] as const,

  // Risk categories
  RISK_LEVELS: ['low', 'medium', 'high', 'critical'] as const,

  // Impact dimensions
  IMPACT_TYPES: ['efficiency', 'quality', 'safety', 'job_satisfaction', 'cost'] as const,
};

type CapabilityDimension = typeof WORK_CONSTANTS.CAPABILITY_DIMENSIONS[number];
type TaskType = typeof WORK_CONSTANTS.TASK_TYPES[number];
type CollabPattern = typeof WORK_CONSTANTS.COLLAB_PATTERNS[number];
type RiskLevel = typeof WORK_CONSTANTS.RISK_LEVELS[number];
type ImpactType = typeof WORK_CONSTANTS.IMPACT_TYPES[number];

export interface CapabilityProfile {
  dimension: CapabilityDimension;
  human_capability: number;     // 0-1
  ai_current_capability: number; // 0-1
  ai_projected_capability: number; // 0-1 (5 year projection)
  importance_weight: number;     // 0-1 task importance
}

export interface Task {
  task_id: string;
  name: string;
  description: string;
  type: TaskType;
  capabilities_required: CapabilityProfile[];
  time_hours_per_week: number;
  frequency: 'continuous' | 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annual';
  criticality: RiskLevel;
  data_availability: number;    // 0-1
  process_standardization: number; // 0-1
  error_tolerance: number;      // 0-1
  phi: number;
  lambda: number;
  gamma: number;
}

export interface Job {
  job_id: string;
  title: string;
  department: string;
  tasks: Task[];
  headcount: number;
  avg_salary: number;
  properties: {
    total_hours_per_week: number;
    automation_potential: number;
    augmentation_potential: number;
    transformation_score: number;
  };
  phi: number;
  lambda: number;
  gamma: number;
  xi: number;
}

export interface AutomationOpportunity {
  opportunity_id: string;
  task: Task;
  recommended_pattern: CollabPattern;
  automation_score: number;
  confidence: number;
  expected_impact: Record<ImpactType, number>;
  implementation_complexity: RiskLevel;
  estimated_roi_percent: number;
  time_to_value_months: number;
  prerequisites: string[];
  risks: { risk: string; level: RiskLevel; mitigation: string }[];
  phi: number;
  lambda: number;
  gamma: number;
}

export interface WorkforceAnalysis {
  analysis_id: string;
  organization_name: string;
  jobs: Job[];
  opportunities: AutomationOpportunity[];
  summary: {
    total_fte: number;
    total_hours_analyzed: number;
    automatable_hours: number;
    augmentable_hours: number;
    human_essential_hours: number;
    potential_efficiency_gain_percent: number;
    estimated_annual_savings: number;
  };
  recommendations: {
    priority: 'immediate' | 'short_term' | 'medium_term' | 'long_term';
    action: string;
    rationale: string;
    impact_score: number;
  }[];
  phi: number;
  lambda: number;
  gamma: number;
  xi: number;
}

export function calculateAutomationPotential(task: Task): number {
  let score = 0;
  let weight_sum = 0;

  for (const cap of task.capabilities_required) {
    const ai_capability = WORK_CONSTANTS.AI_CAPABILITY_LEVELS[cap.dimension];
    const gap = ai_capability - cap.human_capability;
    const potential = Math.min(1, Math.max(0, ai_capability / cap.human_capability));

    score += potential * cap.importance_weight;
    weight_sum += cap.importance_weight;
  }

  // Adjust for task characteristics
  const base_score = weight_sum > 0 ? score / weight_sum : 0;

  // Data availability boost
  const data_factor = 0.5 + 0.5 * task.data_availability;

  // Standardization boost
  const standard_factor = 0.6 + 0.4 * task.process_standardization;

  // Error tolerance (lower tolerance = lower automation potential for critical tasks)
  const error_factor = task.criticality === 'critical' ?
    Math.max(0.3, task.error_tolerance) : 0.7 + 0.3 * task.error_tolerance;

  return Math.min(1, base_score * data_factor * standard_factor * error_factor);
}

export function determineCollaborationPattern(
  automation_score: number,
  task: Task
): CollabPattern {
  if (automation_score > 0.9 && task.criticality !== 'critical') {
    return 'full_automation';
  }
  if (automation_score > 0.75) {
    return 'ai_led_human_review';
  }
  if (automation_score > 0.5) {
    return task.type.includes('interpersonal') ? 'human_led_ai_assist' : 'parallel_collaboration';
  }
  if (automation_score > 0.25) {
    return 'sequential_handoff';
  }
  return 'human_only';
}

export function calculateExpectedImpact(
  task: Task,
  pattern: CollabPattern
): Record<ImpactType, number> {
  const base_impacts: Record<CollabPattern, Record<ImpactType, number>> = {
    full_automation: {
      efficiency: 0.8, quality: 0.6, safety: 0.5, job_satisfaction: -0.2, cost: 0.7,
    },
    ai_led_human_review: {
      efficiency: 0.6, quality: 0.7, safety: 0.7, job_satisfaction: 0.1, cost: 0.5,
    },
    human_led_ai_assist: {
      efficiency: 0.4, quality: 0.5, safety: 0.6, job_satisfaction: 0.4, cost: 0.3,
    },
    parallel_collaboration: {
      efficiency: 0.5, quality: 0.6, safety: 0.5, job_satisfaction: 0.3, cost: 0.4,
    },
    sequential_handoff: {
      efficiency: 0.3, quality: 0.4, safety: 0.4, job_satisfaction: 0.2, cost: 0.2,
    },
    human_only: {
      efficiency: 0, quality: 0, safety: 0, job_satisfaction: 0, cost: 0,
    },
  };

  const impacts = { ...base_impacts[pattern] };

  // Adjust based on task type
  if (task.type === 'creative') {
    impacts.quality *= 0.7;  // AI less impactful on creative quality
    impacts.job_satisfaction += 0.2;  // Workers prefer AI assist on creative
  }

  if (task.type === 'interpersonal') {
    impacts.quality *= 0.5;  // AI less capable in interpersonal
    impacts.efficiency *= 0.6;
  }

  if (task.criticality === 'critical') {
    impacts.safety *= 0.5;  // Conservative on critical tasks
  }

  return impacts;
}

export function assessImplementationComplexity(
  task: Task,
  pattern: CollabPattern
): RiskLevel {
  let score = 0;

  // Pattern complexity
  const pattern_scores: Record<CollabPattern, number> = {
    full_automation: 0.8,
    ai_led_human_review: 0.6,
    human_led_ai_assist: 0.4,
    parallel_collaboration: 0.7,
    sequential_handoff: 0.5,
    human_only: 0,
  };
  score += pattern_scores[pattern];

  // Data availability (less data = more complex)
  score += (1 - task.data_availability) * 0.3;

  // Process standardization (less standard = more complex)
  score += (1 - task.process_standardization) * 0.3;

  // Task criticality
  const crit_scores: Record<RiskLevel, number> = {
    low: 0, medium: 0.1, high: 0.2, critical: 0.4,
  };
  score += crit_scores[task.criticality];

  if (score > 0.7) return 'critical';
  if (score > 0.5) return 'high';
  if (score > 0.3) return 'medium';
  return 'low';
}

export function estimateROI(
  task: Task,
  job: Job,
  impacts: Record<ImpactType, number>,
  complexity: RiskLevel
): { roi_percent: number; time_months: number } {
  // Estimate annual value of task
  const task_fraction = task.time_hours_per_week / 40;
  const annual_labor_cost = job.avg_salary * job.headcount * task_fraction;

  // Efficiency savings
  const efficiency_savings = annual_labor_cost * impacts.efficiency * 0.5;

  // Quality improvement value (assume 10% of labor cost)
  const quality_value = annual_labor_cost * impacts.quality * 0.1;

  // Implementation cost by complexity
  const impl_costs: Record<RiskLevel, number> = {
    low: 50000,
    medium: 150000,
    high: 400000,
    critical: 1000000,
  };

  const impl_cost = impl_costs[complexity];
  const annual_benefit = efficiency_savings + quality_value;
  const roi = annual_benefit > 0 ? ((annual_benefit - impl_cost / 3) / impl_cost) * 100 : 0;

  // Time to value
  const time_months: Record<RiskLevel, number> = {
    low: 3,
    medium: 6,
    high: 12,
    critical: 24,
  };

  return {
    roi_percent: Math.max(-50, Math.min(500, roi)),
    time_months: time_months[complexity],
  };
}

export function createTask(
  name: string,
  type: TaskType,
  capabilities: { dimension: CapabilityDimension; human_req: number; importance: number }[],
  time_hours: number,
  options: {
    criticality?: RiskLevel;
    data_availability?: number;
    standardization?: number;
    error_tolerance?: number;
  } = {}
): Task {
  const caps: CapabilityProfile[] = capabilities.map(c => ({
    dimension: c.dimension,
    human_capability: c.human_req,
    ai_current_capability: WORK_CONSTANTS.AI_CAPABILITY_LEVELS[c.dimension],
    ai_projected_capability: Math.min(1, WORK_CONSTANTS.AI_CAPABILITY_LEVELS[c.dimension] * 1.3),
    importance_weight: c.importance,
  }));

  const phi = (options.standardization || 0.5) * (options.data_availability || 0.5);
  const lambda_val = 0.9;
  const gamma = (1 - (options.error_tolerance || 0.5)) * 0.3;

  return {
    task_id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    description: `${type} task: ${name}`,
    type,
    capabilities_required: caps,
    time_hours_per_week: time_hours,
    frequency: time_hours > 20 ? 'continuous' : time_hours > 5 ? 'daily' : 'weekly',
    criticality: options.criticality || 'medium',
    data_availability: options.data_availability || 0.5,
    process_standardization: options.standardization || 0.5,
    error_tolerance: options.error_tolerance || 0.5,
    phi,
    lambda: lambda_val,
    gamma,
  };
}

export function createJob(
  title: string,
  department: string,
  tasks: Task[],
  headcount: number,
  avg_salary: number
): Job {
  const total_hours = tasks.reduce((s, t) => s + t.time_hours_per_week, 0);

  // Calculate potentials
  let auto_hours = 0;
  let aug_hours = 0;

  for (const task of tasks) {
    const auto_score = calculateAutomationPotential(task);
    if (auto_score > 0.7) {
      auto_hours += task.time_hours_per_week * auto_score;
    } else if (auto_score > 0.3) {
      aug_hours += task.time_hours_per_week * auto_score;
    }
  }

  const automation_potential = auto_hours / total_hours;
  const augmentation_potential = aug_hours / total_hours;
  const transformation_score = automation_potential * 0.4 + augmentation_potential * 0.6;

  // CCCE metrics
  const phi = tasks.reduce((s, t) => s + t.phi, 0) / tasks.length;
  const lambda_val = tasks.reduce((s, t) => s + t.lambda, 0) / tasks.length;
  const gamma = Math.max(...tasks.map(t => t.gamma));
  const xi = gamma > 0 ? (lambda_val * phi) / gamma : 100;

  return {
    job_id: `job_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    title,
    department,
    tasks,
    headcount,
    avg_salary,
    properties: {
      total_hours_per_week: total_hours,
      automation_potential,
      augmentation_potential,
      transformation_score,
    },
    phi,
    lambda: lambda_val,
    gamma,
    xi,
  };
}

export function analyzeOpportunity(task: Task, job: Job): AutomationOpportunity {
  const automation_score = calculateAutomationPotential(task);
  const pattern = determineCollaborationPattern(automation_score, task);
  const impacts = calculateExpectedImpact(task, pattern);
  const complexity = assessImplementationComplexity(task, pattern);
  const { roi_percent, time_months } = estimateROI(task, job, impacts, complexity);

  // Generate prerequisites
  const prereqs: string[] = [];
  if (task.data_availability < 0.5) prereqs.push('Data infrastructure improvement');
  if (task.process_standardization < 0.5) prereqs.push('Process documentation');
  if (automation_score > 0.7) prereqs.push('Change management program');

  // Generate risks
  const risks: { risk: string; level: RiskLevel; mitigation: string }[] = [];
  if (pattern !== 'human_only') {
    risks.push({
      risk: 'Worker displacement concerns',
      level: automation_score > 0.8 ? 'high' : 'medium',
      mitigation: 'Reskilling program and transition support',
    });
  }
  if (task.criticality === 'critical') {
    risks.push({
      risk: 'Critical process failure',
      level: 'high',
      mitigation: 'Phased rollout with human oversight',
    });
  }

  // Confidence based on data availability and standardization
  const confidence = (task.data_availability + task.process_standardization) / 2 * 0.8 + 0.2;

  const phi = automation_score * confidence;
  const lambda_val = confidence;
  const gamma = complexity === 'critical' ? 0.4 :
    complexity === 'high' ? 0.3 :
    complexity === 'medium' ? 0.2 : 0.1;

  return {
    opportunity_id: `opp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    task,
    recommended_pattern: pattern,
    automation_score,
    confidence,
    expected_impact: impacts,
    implementation_complexity: complexity,
    estimated_roi_percent: roi_percent,
    time_to_value_months: time_months,
    prerequisites: prereqs,
    risks,
    phi,
    lambda: lambda_val,
    gamma,
  };
}

export function analyzeWorkforce(
  organization_name: string,
  jobs: Job[]
): WorkforceAnalysis {
  const opportunities: AutomationOpportunity[] = [];

  for (const job of jobs) {
    for (const task of job.tasks) {
      const opp = analyzeOpportunity(task, job);
      if (opp.automation_score > 0.2) {  // Only include meaningful opportunities
        opportunities.push(opp);
      }
    }
  }

  // Sort by ROI
  opportunities.sort((a, b) => b.estimated_roi_percent - a.estimated_roi_percent);

  // Calculate summary
  const total_fte = jobs.reduce((s, j) => s + j.headcount, 0);
  const total_hours = jobs.reduce((s, j) => s + j.properties.total_hours_per_week * j.headcount, 0);

  let auto_hours = 0;
  let aug_hours = 0;
  let human_hours = 0;

  for (const job of jobs) {
    for (const task of job.tasks) {
      const score = calculateAutomationPotential(task);
      const hours = task.time_hours_per_week * job.headcount;
      if (score > 0.7) {
        auto_hours += hours * score;
      } else if (score > 0.3) {
        aug_hours += hours * score;
      } else {
        human_hours += hours;
      }
    }
  }

  const efficiency_gain = (auto_hours * 0.8 + aug_hours * 0.3) / total_hours * 100;
  const avg_salary = jobs.reduce((s, j) => s + j.avg_salary * j.headcount, 0) / total_fte;
  const estimated_savings = efficiency_gain / 100 * avg_salary * total_fte;

  // Generate recommendations
  const recommendations: WorkforceAnalysis['recommendations'][] = [];

  const high_roi = opportunities.filter(o => o.estimated_roi_percent > 100 && o.implementation_complexity !== 'critical');
  if (high_roi.length > 0) {
    recommendations.push({
      priority: 'immediate',
      action: `Implement ${high_roi.length} high-ROI opportunities`,
      rationale: `Average ROI of ${(high_roi.reduce((s, o) => s + o.estimated_roi_percent, 0) / high_roi.length).toFixed(0)}%`,
      impact_score: 0.9,
    });
  }

  const full_auto = opportunities.filter(o => o.recommended_pattern === 'full_automation');
  if (full_auto.length > 0) {
    recommendations.push({
      priority: 'short_term',
      action: `Automate ${full_auto.length} routine tasks`,
      rationale: 'These tasks have high automation potential with low risk',
      impact_score: 0.7,
    });
  }

  const augment = opportunities.filter(o =>
    o.recommended_pattern === 'human_led_ai_assist' ||
    o.recommended_pattern === 'ai_led_human_review'
  );
  if (augment.length > 0) {
    recommendations.push({
      priority: 'medium_term',
      action: `Deploy AI augmentation for ${augment.length} tasks`,
      rationale: 'Human-AI collaboration will improve quality and efficiency',
      impact_score: 0.8,
    });
  }

  // CCCE metrics
  const phi = opportunities.reduce((s, o) => s + o.phi, 0) / Math.max(1, opportunities.length);
  const lambda_val = opportunities.reduce((s, o) => s + o.lambda, 0) / Math.max(1, opportunities.length);
  const gamma = Math.max(...opportunities.map(o => o.gamma), 0.1);
  const xi = gamma > 0 ? (lambda_val * phi) / gamma : 100;

  return {
    analysis_id: `wfa_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    organization_name,
    jobs,
    opportunities,
    summary: {
      total_fte,
      total_hours_analyzed: total_hours,
      automatable_hours: auto_hours,
      augmentable_hours: aug_hours,
      human_essential_hours: human_hours,
      potential_efficiency_gain_percent: efficiency_gain,
      estimated_annual_savings: estimated_savings,
    },
    recommendations,
    phi,
    lambda: lambda_val,
    gamma,
    xi,
  };
}

export function applyPhaseConjugation(analysis: WorkforceAnalysis): WorkforceAnalysis {
  if (analysis.gamma <= GAMMA_CRITICAL) return analysis;

  // Organizational healing through change management
  const healed_opportunities = analysis.opportunities.map(o => ({
    ...o,
    confidence: Math.min(1, o.confidence * (1 + CHI_PC * 0.2)),
    gamma: o.gamma * (1 - CHI_PC),
    phi: Math.min(1, o.phi * (1 + CHI_PC * 0.1)),
  }));

  const new_phi = Math.min(1, analysis.phi * (1 + CHI_PC * 0.1));
  const new_gamma = analysis.gamma * (1 - CHI_PC);

  return {
    ...analysis,
    opportunities: healed_opportunities,
    phi: new_phi,
    gamma: new_gamma,
    xi: new_gamma > 0 ? (analysis.lambda * new_phi) / new_gamma : 100,
  };
}

export function analysisToOrganism(analysis: WorkforceAnalysis): string {
  const lines: string[] = [];
  lines.push(`ORGANISM ${analysis.organization_name.replace(/[^a-zA-Z0-9]/g, '_')}_WorkforceAI {`);
  lines.push(`  META { version: "1.0.0", genesis: "${new Date().toISOString()}", domain: "ai_future_work", dfars: "I2O-15" }`);
  lines.push(`  DNA { universal_constant: ${LAMBDA_PHI}, purpose: "Task-level AI adoption opportunities", evolution_strategy: "roi_optimization" }`);
  lines.push(`  METRICS { lambda: ${analysis.lambda.toFixed(4)}, gamma: ${analysis.gamma.toFixed(4)}, phi_iit: ${analysis.phi.toFixed(4)}, xi: ${analysis.xi.toFixed(4)} }`);
  lines.push(`  GENOME {`);
  for (const job of analysis.jobs.slice(0, 5)) {
    lines.push(`    GENE ${job.title.replace(/[^a-zA-Z0-9]/g, '_')} { expression: ${job.phi.toFixed(4)}, automation_potential: ${job.properties.automation_potential.toFixed(2)}, headcount: ${job.headcount} }`);
  }
  lines.push(`  }`);
  lines.push(`  PHENOTYPE { total_fte: ${analysis.summary.total_fte}, efficiency_gain: ${analysis.summary.potential_efficiency_gain_percent.toFixed(1)}%, annual_savings: $${(analysis.summary.estimated_annual_savings / 1e6).toFixed(2)}M }`);
  lines.push(`  CCCE { xi_coupling: ${CHI_PC}, efficiency: ${analysis.xi.toFixed(4)}, phase_lock: ${analysis.gamma < GAMMA_CRITICAL} }`);
  lines.push(`  ACT analyze_task(task) { DECOMPOSE capabilities; MATCH ai_capabilities; SCORE automation_potential; RETURN opportunity }`);
  lines.push(`  ACT recommend() { PRIORITIZE opportunities(by=roi); GENERATE implementation_plan; ASSESS risks }`);
  lines.push(`  ACT heal() { IF METRICS.gamma > ${GAMMA_CRITICAL} { APPLY change_management(chi_pc=${CHI_PC}) } }`);
  lines.push(`}`);
  return lines.join('\n');
}

export const WORK_TEMPLATES = {
  // Financial services back office
  FINANCE_BACKOFFICE: () => {
    const tasks = [
      createTask('Data entry', 'routine_cognitive',
        [{ dimension: 'cognitive_analytical', human_req: 0.4, importance: 0.8 },
         { dimension: 'technical_digital', human_req: 0.5, importance: 0.9 }],
        15, { standardization: 0.9, data_availability: 0.9, error_tolerance: 0.3 }),
      createTask('Report generation', 'routine_cognitive',
        [{ dimension: 'cognitive_analytical', human_req: 0.6, importance: 0.9 },
         { dimension: 'technical_digital', human_req: 0.7, importance: 0.8 }],
        10, { standardization: 0.8, data_availability: 0.85 }),
      createTask('Client communication', 'interpersonal',
        [{ dimension: 'cognitive_interpersonal', human_req: 0.8, importance: 0.9 },
         { dimension: 'cognitive_creative', human_req: 0.5, importance: 0.4 }],
        12, { standardization: 0.4, data_availability: 0.6 }),
    ];
    const job = createJob('Back Office Analyst', 'Operations', tasks, 50, 65000);
    return analyzeWorkforce('Financial Services Corp', [job]);
  },

  // Healthcare administration
  HEALTHCARE_ADMIN: () => {
    const tasks = [
      createTask('Insurance verification', 'routine_cognitive',
        [{ dimension: 'cognitive_analytical', human_req: 0.5, importance: 0.9 },
         { dimension: 'technical_domain', human_req: 0.6, importance: 0.8 }],
        8, { criticality: 'high', standardization: 0.7, data_availability: 0.6 }),
      createTask('Appointment scheduling', 'routine_cognitive',
        [{ dimension: 'cognitive_analytical', human_req: 0.3, importance: 0.7 },
         { dimension: 'cognitive_interpersonal', human_req: 0.4, importance: 0.6 }],
        10, { standardization: 0.8, data_availability: 0.9 }),
      createTask('Patient intake', 'interpersonal',
        [{ dimension: 'cognitive_interpersonal', human_req: 0.7, importance: 0.9 },
         { dimension: 'cognitive_analytical', human_req: 0.4, importance: 0.5 }],
        15, { standardization: 0.5, data_availability: 0.5 }),
    ];
    const job = createJob('Medical Office Coordinator', 'Administration', tasks, 30, 45000);
    return analyzeWorkforce('Regional Health System', [job]);
  },

  // Manufacturing quality
  MANUFACTURING_QA: () => {
    const tasks = [
      createTask('Visual inspection', 'routine_manual',
        [{ dimension: 'physical_sensory', human_req: 0.7, importance: 0.95 },
         { dimension: 'cognitive_analytical', human_req: 0.5, importance: 0.7 }],
        20, { criticality: 'high', standardization: 0.9, error_tolerance: 0.2 }),
      createTask('Measurement recording', 'routine_cognitive',
        [{ dimension: 'technical_domain', human_req: 0.6, importance: 0.9 },
         { dimension: 'physical_dexterity', human_req: 0.4, importance: 0.5 }],
        10, { standardization: 0.95, data_availability: 0.9 }),
      createTask('Defect analysis', 'nonroutine_cognitive',
        [{ dimension: 'cognitive_analytical', human_req: 0.8, importance: 0.9 },
         { dimension: 'cognitive_creative', human_req: 0.6, importance: 0.7 }],
        8, { standardization: 0.3, data_availability: 0.7 }),
    ];
    const job = createJob('Quality Inspector', 'Quality', tasks, 25, 52000);
    return analyzeWorkforce('Precision Manufacturing Inc', [job]);
  },

  // Legal services
  LEGAL_SERVICES: () => {
    const tasks = [
      createTask('Document review', 'routine_cognitive',
        [{ dimension: 'cognitive_analytical', human_req: 0.7, importance: 0.95 },
         { dimension: 'technical_domain', human_req: 0.8, importance: 0.9 }],
        15, { criticality: 'high', standardization: 0.6, data_availability: 0.8 }),
      createTask('Legal research', 'nonroutine_cognitive',
        [{ dimension: 'cognitive_analytical', human_req: 0.9, importance: 0.95 },
         { dimension: 'cognitive_creative', human_req: 0.7, importance: 0.6 }],
        12, { standardization: 0.4, data_availability: 0.9 }),
      createTask('Client counseling', 'interpersonal',
        [{ dimension: 'cognitive_interpersonal', human_req: 0.9, importance: 0.95 },
         { dimension: 'cognitive_creative', human_req: 0.6, importance: 0.7 }],
        8, { standardization: 0.2, data_availability: 0.3 }),
      createTask('Contract drafting', 'nonroutine_cognitive',
        [{ dimension: 'cognitive_analytical', human_req: 0.8, importance: 0.9 },
         { dimension: 'cognitive_creative', human_req: 0.7, importance: 0.8 }],
        10, { standardization: 0.5, data_availability: 0.7 }),
    ];
    const job = createJob('Associate Attorney', 'Legal', tasks, 15, 120000);
    return analyzeWorkforce('Law Firm LLP', [job]);
  },

  // Defense contractor
  DEFENSE_ANALYST: () => {
    const tasks = [
      createTask('Intelligence analysis', 'nonroutine_cognitive',
        [{ dimension: 'cognitive_analytical', human_req: 0.9, importance: 0.95 },
         { dimension: 'cognitive_creative', human_req: 0.8, importance: 0.8 }],
        15, { criticality: 'critical', standardization: 0.3, data_availability: 0.6, error_tolerance: 0.1 }),
      createTask('Report writing', 'nonroutine_cognitive',
        [{ dimension: 'cognitive_analytical', human_req: 0.8, importance: 0.9 },
         { dimension: 'cognitive_creative', human_req: 0.7, importance: 0.8 }],
        12, { standardization: 0.5, data_availability: 0.7 }),
      createTask('Data fusion', 'routine_cognitive',
        [{ dimension: 'cognitive_analytical', human_req: 0.7, importance: 0.9 },
         { dimension: 'technical_digital', human_req: 0.8, importance: 0.85 }],
        10, { standardization: 0.7, data_availability: 0.8 }),
    ];
    const job = createJob('Intelligence Analyst', 'Analysis', tasks, 100, 95000);
    return analyzeWorkforce('Defense Contractor', [job]);
  },
};
