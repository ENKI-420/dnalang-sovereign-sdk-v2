/**
 * GROUNDING SYMBOLIC ROBOTIC KNOWLEDGE
 * =====================================
 *
 * Implementation for DARPA I2O-17: "Grounding Symbolic Robotic Knowledge"
 *
 * Bridges symbolic AI (logic, planning) with subsymbolic perception/control
 * using DNA-Lang's GENE/ACT structure as the grounding medium.
 *
 * Key Insight: DNA-Lang organisms naturally ground symbols:
 * - Symbols = GENE names (abstract concepts)
 * - Grounding = PHENOTYPE (concrete sensor/actuator bindings)
 * - Coherence (Λ) = quality of grounding
 *
 * DARPA Relevance:
 * - I2O-17: Grounding symbolic robotic knowledge
 * - I2O: AI/ML for robotics
 * - TTO: Tactical robotics
 *
 * Organization: Agile Defense Systems LLC
 */

// ═══════════════════════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

export const GROUNDING_CONSTANTS = {
  // Confidence thresholds
  GROUNDING_STRONG: 0.9,          // Symbol strongly grounded
  GROUNDING_ADEQUATE: 0.7,        // Usable grounding
  GROUNDING_WEAK: 0.5,            // May need refinement
  GROUNDING_UNGROUNDED: 0.3,      // Symbol not reliably grounded

  // Perception parameters
  SENSOR_NOISE_STD: 0.1,          // Standard deviation of sensor noise
  PERCEPTION_LATENCY_MS: 50,      // Typical perception delay

  // Action parameters
  ACTION_PRECISION: 0.05,         // 5% action precision
  ACTION_LATENCY_MS: 100,         // Typical action delay

  // Learning rates
  GROUNDING_LEARNING_RATE: 0.01,
  SYMBOL_DECAY_RATE: 0.001,

  // DNA-Lang integration
  LAMBDA_PHI: 2.176435e-8,
  PHI_THRESHOLD: 0.7734,
} as const;

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface Symbol {
  symbol_id: string;
  name: string;
  type: SymbolType;

  // Semantic properties
  definition: string;
  properties: SymbolProperty[];
  relations: SymbolRelation[];

  // Grounding
  groundings: Grounding[];
  grounding_confidence: number;   // 0-1

  // Usage statistics
  usage_count: number;
  last_grounded: number;
  grounding_history: GroundingEvent[];
}

export type SymbolType =
  | 'OBJECT'
  | 'LOCATION'
  | 'ACTION'
  | 'PROPERTY'
  | 'RELATION'
  | 'STATE'
  | 'GOAL'
  | 'CONSTRAINT';

export interface SymbolProperty {
  property_name: string;
  value_type: 'NUMERIC' | 'CATEGORICAL' | 'BOOLEAN' | 'VECTOR';
  default_value?: unknown;
  constraints?: string;
}

export interface SymbolRelation {
  relation_type: string;
  target_symbol: string;
  bidirectional: boolean;
}

export interface Grounding {
  grounding_id: string;
  modality: GroundingModality;

  // Perception grounding
  sensor_type?: string;
  feature_extractor?: string;
  recognition_model?: string;

  // Action grounding
  actuator_type?: string;
  controller?: string;
  motion_primitive?: string;

  // Spatial grounding
  reference_frame?: string;
  coordinate_transform?: number[][];

  // Confidence and reliability
  confidence: number;
  reliability: number;
  sample_count: number;

  // CCCE metrics
  lambda_binding: number;         // Binding strength
  gamma_noise: number;            // Measurement noise
}

export type GroundingModality =
  | 'VISUAL'
  | 'TACTILE'
  | 'PROPRIOCEPTIVE'
  | 'AUDITORY'
  | 'SPATIAL'
  | 'MOTOR'
  | 'FORCE'
  | 'MULTIMODAL';

export interface GroundingEvent {
  timestamp: number;
  modality: GroundingModality;
  success: boolean;
  confidence_delta: number;
  context?: string;
}

export interface SensorReading {
  sensor_id: string;
  modality: GroundingModality;
  timestamp: number;

  // Raw data
  raw_data: number[] | Float32Array;
  data_shape: number[];

  // Processed features
  features?: number[];
  confidence: number;

  // Metadata
  reference_frame?: string;
  noise_estimate?: number;
}

export interface MotorCommand {
  command_id: string;
  actuator_id: string;
  timestamp: number;

  // Command
  target_position?: number[];
  target_velocity?: number[];
  target_force?: number[];

  // Execution
  duration_ms: number;
  interpolation: 'LINEAR' | 'CUBIC' | 'MINIMUM_JERK';

  // Feedback
  expected_outcome?: string;
  success_criteria?: (feedback: SensorReading) => boolean;
}

export interface RobotState {
  state_id: string;
  timestamp: number;

  // Joint state
  joint_positions: number[];
  joint_velocities: number[];
  joint_efforts: number[];

  // End effector state
  ee_position: [number, number, number];
  ee_orientation: [number, number, number, number];  // Quaternion

  // Sensor readings
  sensor_readings: Map<string, SensorReading>;

  // Grounded symbols
  perceived_objects: GroundedObject[];
  current_location: GroundedLocation;
  active_goals: string[];
}

export interface GroundedObject {
  symbol: Symbol;
  pose: ObjectPose;
  confidence: number;
  features: number[];
  bounding_box?: BoundingBox;
}

export interface ObjectPose {
  position: [number, number, number];
  orientation: [number, number, number, number];
  reference_frame: string;
}

export interface BoundingBox {
  min: [number, number, number];
  max: [number, number, number];
}

export interface GroundedLocation {
  symbol: Symbol;
  coordinates: [number, number, number];
  uncertainty: number;
  landmarks: string[];
}

export interface SymbolicPlan {
  plan_id: string;
  goal: Symbol;

  steps: PlanStep[];
  preconditions: Symbol[];
  postconditions: Symbol[];

  // Grounding status
  fully_grounded: boolean;
  ungrounded_symbols: string[];
}

export interface PlanStep {
  step_number: number;
  action_symbol: Symbol;
  parameters: Map<string, Symbol>;

  // Grounded execution
  motor_commands?: MotorCommand[];
  expected_duration_ms: number;
  success_probability: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// SYMBOL MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Create a new symbol
 */
export function createSymbol(
  name: string,
  type: SymbolType,
  definition: string,
  properties: SymbolProperty[] = []
): Symbol {
  return {
    symbol_id: `SYM_${name.toUpperCase()}_${Date.now().toString(36)}`,
    name,
    type,
    definition,
    properties,
    relations: [],
    groundings: [],
    grounding_confidence: 0,
    usage_count: 0,
    last_grounded: 0,
    grounding_history: [],
  };
}

/**
 * Add grounding to symbol
 */
export function addGrounding(
  symbol: Symbol,
  grounding: Omit<Grounding, 'grounding_id'>
): Symbol {
  const newGrounding: Grounding = {
    ...grounding,
    grounding_id: `GND_${Date.now().toString(36)}`,
  };

  const newGroundings = [...symbol.groundings, newGrounding];

  // Recalculate overall confidence
  const grounding_confidence = calculateGroundingConfidence(newGroundings);

  return {
    ...symbol,
    groundings: newGroundings,
    grounding_confidence,
  };
}

/**
 * Calculate overall grounding confidence from all groundings
 */
function calculateGroundingConfidence(groundings: Grounding[]): number {
  if (groundings.length === 0) return 0;

  // Weighted average by reliability
  let totalWeight = 0;
  let weightedSum = 0;

  for (const g of groundings) {
    const weight = g.reliability * g.sample_count;
    weightedSum += g.confidence * weight;
    totalWeight += weight;
  }

  return totalWeight > 0 ? weightedSum / totalWeight : 0;
}

/**
 * Update grounding based on new observation
 */
export function updateGrounding(
  symbol: Symbol,
  grounding_id: string,
  observation: { success: boolean; confidence: number }
): Symbol {
  const groundings = symbol.groundings.map(g => {
    if (g.grounding_id !== grounding_id) return g;

    // Update confidence using exponential moving average
    const alpha = GROUNDING_CONSTANTS.GROUNDING_LEARNING_RATE;
    const new_confidence = g.confidence * (1 - alpha) + observation.confidence * alpha;

    // Update reliability based on consistency
    const new_reliability = observation.success ?
      Math.min(1, g.reliability + 0.01) :
      Math.max(0, g.reliability - 0.02);

    return {
      ...g,
      confidence: new_confidence,
      reliability: new_reliability,
      sample_count: g.sample_count + 1,
    };
  });

  // Record event
  const event: GroundingEvent = {
    timestamp: Date.now(),
    modality: symbol.groundings.find(g => g.grounding_id === grounding_id)?.modality || 'VISUAL',
    success: observation.success,
    confidence_delta: observation.confidence - symbol.grounding_confidence,
  };

  return {
    ...symbol,
    groundings,
    grounding_confidence: calculateGroundingConfidence(groundings),
    usage_count: symbol.usage_count + 1,
    last_grounded: Date.now(),
    grounding_history: [...symbol.grounding_history.slice(-99), event],
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// PERCEPTION GROUNDING
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Ground symbol from sensor reading
 */
export function groundFromPerception(
  symbol: Symbol,
  reading: SensorReading,
  recognitionThreshold: number = GROUNDING_CONSTANTS.GROUNDING_ADEQUATE
): { grounded: boolean; confidence: number; features?: number[] } {
  // Check if symbol has grounding for this modality
  const grounding = symbol.groundings.find(g => g.modality === reading.modality);

  if (!grounding) {
    return { grounded: false, confidence: 0 };
  }

  // Simulate recognition (in production, would use actual ML model)
  const features = reading.features || extractFeatures(reading);
  const similarity = computeSimilarity(features, grounding);
  const confidence = similarity * grounding.reliability * reading.confidence;

  const grounded = confidence >= recognitionThreshold;

  return { grounded, confidence, features };
}

/**
 * Extract features from sensor reading (placeholder)
 */
function extractFeatures(reading: SensorReading): number[] {
  // Simplified feature extraction
  // In production, would use CNN, point cloud processing, etc.
  const data = Array.from(reading.raw_data);
  const mean = data.reduce((a, b) => a + b, 0) / data.length;
  const std = Math.sqrt(data.reduce((s, x) => s + (x - mean) ** 2, 0) / data.length);
  const max = Math.max(...data);
  const min = Math.min(...data);

  return [mean, std, max, min, data.length];
}

/**
 * Compute similarity between features and grounding model
 */
function computeSimilarity(features: number[], grounding: Grounding): number {
  // Simplified similarity based on CCCE binding strength
  // In production, would use learned similarity metric
  return grounding.lambda_binding * (1 - grounding.gamma_noise);
}

/**
 * Recognize objects in scene
 */
export function recognizeObjects(
  symbols: Symbol[],
  readings: SensorReading[]
): GroundedObject[] {
  const grounded: GroundedObject[] = [];

  for (const symbol of symbols.filter(s => s.type === 'OBJECT')) {
    for (const reading of readings) {
      const result = groundFromPerception(symbol, reading);

      if (result.grounded && result.features) {
        grounded.push({
          symbol,
          pose: estimatePose(reading),
          confidence: result.confidence,
          features: result.features,
        });
      }
    }
  }

  return grounded;
}

/**
 * Estimate object pose from sensor reading
 */
function estimatePose(reading: SensorReading): ObjectPose {
  // Simplified pose estimation
  // In production, would use PnP, ICP, or learned pose estimation
  return {
    position: [0, 0, 0],
    orientation: [1, 0, 0, 0],
    reference_frame: reading.reference_frame || 'world',
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ACTION GROUNDING
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Ground action symbol to motor commands
 */
export function groundAction(
  actionSymbol: Symbol,
  parameters: Map<string, GroundedObject | GroundedLocation>,
  robotState: RobotState
): MotorCommand[] {
  // Check action grounding exists
  const grounding = actionSymbol.groundings.find(g => g.modality === 'MOTOR');

  if (!grounding || !grounding.motion_primitive) {
    return [];
  }

  // Generate motor commands based on primitive type
  const primitive = grounding.motion_primitive;
  const commands: MotorCommand[] = [];

  switch (primitive) {
    case 'REACH':
      commands.push(...generateReachCommands(parameters, robotState));
      break;
    case 'GRASP':
      commands.push(...generateGraspCommands(parameters, robotState));
      break;
    case 'PLACE':
      commands.push(...generatePlaceCommands(parameters, robotState));
      break;
    case 'PUSH':
      commands.push(...generatePushCommands(parameters, robotState));
      break;
    default:
      // Generic movement
      commands.push(createGenericCommand(parameters, robotState));
  }

  return commands;
}

function generateReachCommands(
  params: Map<string, GroundedObject | GroundedLocation>,
  state: RobotState
): MotorCommand[] {
  const target = params.get('target');
  if (!target) return [];

  const targetPos = 'pose' in target ? target.pose.position : target.coordinates;

  return [{
    command_id: `CMD_REACH_${Date.now().toString(36)}`,
    actuator_id: 'arm',
    timestamp: Date.now(),
    target_position: targetPos,
    duration_ms: 1000,
    interpolation: 'MINIMUM_JERK',
    expected_outcome: 'end_effector_at_target',
  }];
}

function generateGraspCommands(
  params: Map<string, GroundedObject | GroundedLocation>,
  state: RobotState
): MotorCommand[] {
  const object = params.get('object');
  if (!object || !('pose' in object)) return [];

  return [
    // Approach
    {
      command_id: `CMD_APPROACH_${Date.now().toString(36)}`,
      actuator_id: 'arm',
      timestamp: Date.now(),
      target_position: [object.pose.position[0], object.pose.position[1], object.pose.position[2] + 0.1],
      duration_ms: 500,
      interpolation: 'MINIMUM_JERK',
    },
    // Lower
    {
      command_id: `CMD_LOWER_${Date.now().toString(36)}`,
      actuator_id: 'arm',
      timestamp: Date.now() + 500,
      target_position: object.pose.position,
      duration_ms: 300,
      interpolation: 'LINEAR',
    },
    // Close gripper
    {
      command_id: `CMD_CLOSE_${Date.now().toString(36)}`,
      actuator_id: 'gripper',
      timestamp: Date.now() + 800,
      target_position: [0],  // Closed
      duration_ms: 200,
      interpolation: 'LINEAR',
      expected_outcome: 'object_grasped',
    },
  ];
}

function generatePlaceCommands(
  params: Map<string, GroundedObject | GroundedLocation>,
  state: RobotState
): MotorCommand[] {
  const location = params.get('location');
  if (!location || !('coordinates' in location)) return [];

  return [
    // Move to location
    {
      command_id: `CMD_MOVE_${Date.now().toString(36)}`,
      actuator_id: 'arm',
      timestamp: Date.now(),
      target_position: [location.coordinates[0], location.coordinates[1], location.coordinates[2] + 0.1],
      duration_ms: 800,
      interpolation: 'MINIMUM_JERK',
    },
    // Lower
    {
      command_id: `CMD_LOWER_${Date.now().toString(36)}`,
      actuator_id: 'arm',
      timestamp: Date.now() + 800,
      target_position: location.coordinates,
      duration_ms: 300,
      interpolation: 'LINEAR',
    },
    // Open gripper
    {
      command_id: `CMD_OPEN_${Date.now().toString(36)}`,
      actuator_id: 'gripper',
      timestamp: Date.now() + 1100,
      target_position: [1],  // Open
      duration_ms: 200,
      interpolation: 'LINEAR',
      expected_outcome: 'object_placed',
    },
  ];
}

function generatePushCommands(
  params: Map<string, GroundedObject | GroundedLocation>,
  state: RobotState
): MotorCommand[] {
  const object = params.get('object');
  const direction = params.get('direction');
  if (!object || !('pose' in object)) return [];

  return [{
    command_id: `CMD_PUSH_${Date.now().toString(36)}`,
    actuator_id: 'arm',
    timestamp: Date.now(),
    target_position: object.pose.position,
    target_force: [5, 0, 0],  // Push force
    duration_ms: 500,
    interpolation: 'LINEAR',
    expected_outcome: 'object_moved',
  }];
}

function createGenericCommand(
  params: Map<string, GroundedObject | GroundedLocation>,
  state: RobotState
): MotorCommand {
  return {
    command_id: `CMD_GENERIC_${Date.now().toString(36)}`,
    actuator_id: 'arm',
    timestamp: Date.now(),
    target_position: state.ee_position,
    duration_ms: 1000,
    interpolation: 'MINIMUM_JERK',
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// PLAN GROUNDING
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Ground a symbolic plan to executable commands
 */
export function groundPlan(
  plan: SymbolicPlan,
  symbolDatabase: Symbol[],
  robotState: RobotState
): { groundedPlan: SymbolicPlan; executable: boolean; errors: string[] } {
  const errors: string[] = [];
  const ungrounded: string[] = [];

  // Check all symbols are grounded
  const allSymbols = [
    plan.goal,
    ...plan.preconditions,
    ...plan.postconditions,
    ...plan.steps.flatMap(s => [s.action_symbol, ...Array.from(s.parameters.values())]),
  ];

  for (const symbol of allSymbols) {
    if (symbol.grounding_confidence < GROUNDING_CONSTANTS.GROUNDING_ADEQUATE) {
      ungrounded.push(symbol.name);
    }
  }

  if (ungrounded.length > 0) {
    errors.push(`Ungrounded symbols: ${ungrounded.join(', ')}`);
  }

  // Ground each step
  const groundedSteps = plan.steps.map(step => {
    const params = new Map<string, GroundedObject | GroundedLocation>();

    // Convert symbol parameters to grounded objects/locations
    for (const [key, symbol] of step.parameters) {
      if (symbol.type === 'OBJECT') {
        const grounded = robotState.perceived_objects.find(o =>
          o.symbol.symbol_id === symbol.symbol_id);
        if (grounded) {
          params.set(key, grounded);
        } else {
          errors.push(`Object ${symbol.name} not perceived in current state`);
        }
      } else if (symbol.type === 'LOCATION') {
        const loc: GroundedLocation = {
          symbol,
          coordinates: [0, 0, 0],  // Would be looked up from map
          uncertainty: 0.1,
          landmarks: [],
        };
        params.set(key, loc);
      }
    }

    const motor_commands = groundAction(step.action_symbol, params, robotState);

    return {
      ...step,
      motor_commands,
      success_probability: motor_commands.length > 0 ? 0.9 : 0,
    };
  });

  const groundedPlan: SymbolicPlan = {
    ...plan,
    steps: groundedSteps,
    fully_grounded: ungrounded.length === 0 && errors.length === 0,
    ungrounded_symbols: ungrounded,
  };

  return {
    groundedPlan,
    executable: groundedPlan.fully_grounded,
    errors,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// DNA-LANG ORGANISM GENERATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Convert symbol to DNA-Lang GENE
 */
export function symbolToGene(symbol: Symbol): string {
  const groundingsStr = symbol.groundings.map(g =>
    `${g.modality}[${g.confidence.toFixed(2)}]`
  ).join(', ');

  return `
    GENE ${symbol.symbol_id} {
      expression: ${symbol.grounding_confidence.toFixed(4)}
      trigger: ${symbol.type.toLowerCase()}_query

      PHENOTYPE: {
        name: "${symbol.name}"
        type: "${symbol.type}"
        definition: "${symbol.definition.slice(0, 50)}..."
        groundings: [${groundingsStr}]
        usage_count: ${symbol.usage_count}
        last_grounded: ${symbol.last_grounded}
      }
    }
  `.trim();
}

/**
 * Convert symbol database to DNA-Lang ORGANISM
 */
export function symbolDatabaseToOrganism(symbols: Symbol[], name: string): string {
  const objectGenes = symbols.filter(s => s.type === 'OBJECT').map(symbolToGene).join('\n\n    ');
  const actionGenes = symbols.filter(s => s.type === 'ACTION').map(symbolToGene).join('\n\n    ');
  const locationGenes = symbols.filter(s => s.type === 'LOCATION').map(symbolToGene).join('\n\n    ');

  const avgConfidence = symbols.length > 0 ?
    symbols.reduce((s, sym) => s + sym.grounding_confidence, 0) / symbols.length : 0;

  return `
ORGANISM SymbolDatabase_${name} {
  META {
    version: "1.0.0"
    genesis: ${Date.now()}
    domain: "robotic_grounding"
    dfars: true
  }

  DNA {
    universal_constant: "${GROUNDING_CONSTANTS.LAMBDA_PHI}"
    purpose: "Ground symbolic knowledge for robotic execution"
    evolution_strategy: "grounding_refinement"
  }

  METRICS {
    lambda: ${avgConfidence.toFixed(6)}
    gamma: ${(1 - avgConfidence).toFixed(6)}
    phi_iit: ${GROUNDING_CONSTANTS.PHI_THRESHOLD.toFixed(6)}
    xi: ${(avgConfidence * GROUNDING_CONSTANTS.PHI_THRESHOLD / (1 - avgConfidence + 0.001)).toFixed(6)}
  }

  GENOME {
    // OBJECTS
${objectGenes}

    // ACTIONS
${actionGenes}

    // LOCATIONS
${locationGenes}
  }

  ACT ground_symbol(symbol_id: string, reading: SensorReading) {
    symbol := LOOKUP symbol_id IN GENOME
    result := ground_from_perception(symbol, reading)

    IF result.grounded THEN {
      update_grounding(symbol, result)
      EMIT TELEMETRY { grounded: true, symbol: symbol_id, confidence: result.confidence }
    } ELSE {
      EMIT TELEMETRY { grounded: false, symbol: symbol_id, confidence: result.confidence }
    }

    RETURN result
  }

  ACT execute_action(action_symbol: Symbol, params: Map) {
    commands := ground_action(action_symbol, params, robot_state)

    IF commands.length > 0 THEN {
      FOREACH cmd IN commands DO {
        execute_command(cmd)
        await_completion(cmd)
      }
      EMIT TELEMETRY { executed: true, action: action_symbol.name }
    } ELSE {
      EMIT TELEMETRY { executed: false, action: action_symbol.name, reason: "ungrounded" }
    }
  }

  ACT refine_grounding(symbol_id: string, observation: Observation) {
    symbol := LOOKUP symbol_id IN GENOME
    updated := update_grounding(symbol, observation)

    lambda := lambda * 0.99 + updated.grounding_confidence * 0.01

    EMIT TELEMETRY { refined: true, symbol: symbol_id, new_confidence: updated.grounding_confidence }
  }
}
  `.trim();
}

// ═══════════════════════════════════════════════════════════════════════════════
// FACTORY FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Create common object symbols
 */
export function createObjectSymbol(
  name: string,
  definition: string,
  visualGrounding: boolean = true
): Symbol {
  const symbol = createSymbol(name, 'OBJECT', definition, [
    { property_name: 'color', value_type: 'CATEGORICAL' },
    { property_name: 'size', value_type: 'NUMERIC' },
    { property_name: 'graspable', value_type: 'BOOLEAN', default_value: true },
  ]);

  if (visualGrounding) {
    return addGrounding(symbol, {
      modality: 'VISUAL',
      sensor_type: 'RGB_CAMERA',
      feature_extractor: 'ResNet50',
      recognition_model: 'YOLO',
      confidence: 0.5,
      reliability: 0.8,
      sample_count: 0,
      lambda_binding: 0.7,
      gamma_noise: 0.1,
    });
  }

  return symbol;
}

/**
 * Create action symbol with motor grounding
 */
export function createActionSymbol(
  name: string,
  definition: string,
  motionPrimitive: string
): Symbol {
  const symbol = createSymbol(name, 'ACTION', definition, [
    { property_name: 'duration_ms', value_type: 'NUMERIC', default_value: 1000 },
    { property_name: 'force_required', value_type: 'NUMERIC' },
  ]);

  return addGrounding(symbol, {
    modality: 'MOTOR',
    actuator_type: 'ARM_7DOF',
    controller: 'IMPEDANCE',
    motion_primitive: motionPrimitive,
    confidence: 0.9,
    reliability: 0.95,
    sample_count: 100,
    lambda_binding: 0.9,
    gamma_noise: 0.05,
  });
}

/**
 * Create standard robotic symbol database
 */
export function createStandardSymbolDatabase(): Symbol[] {
  return [
    createObjectSymbol('cup', 'A cylindrical container for liquids'),
    createObjectSymbol('plate', 'A flat circular dish'),
    createObjectSymbol('bottle', 'A container with a narrow neck'),
    createObjectSymbol('box', 'A rectangular container'),
    createActionSymbol('pick', 'Grasp and lift an object', 'GRASP'),
    createActionSymbol('place', 'Put down a held object', 'PLACE'),
    createActionSymbol('push', 'Apply force to move object', 'PUSH'),
    createActionSymbol('pour', 'Transfer liquid from container', 'POUR'),
    createSymbol('table', 'LOCATION', 'A flat elevated surface'),
    createSymbol('shelf', 'LOCATION', 'A horizontal storage surface'),
  ];
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════════════════════════════════════════

export default {
  GROUNDING_CONSTANTS,
  createSymbol,
  addGrounding,
  updateGrounding,
  groundFromPerception,
  recognizeObjects,
  groundAction,
  groundPlan,
  symbolToGene,
  symbolDatabaseToOrganism,
  createObjectSymbol,
  createActionSymbol,
  createStandardSymbolDatabase,
};
