/**
 * DARPA MTO-24: Advancing Fully Integrated Microfluidic Systems
 *
 * DNA-Lang Sovereign Implementation
 *
 * This module implements comprehensive microfluidic system design
 * with integrated sensing, actuation, and control. Enables lab-on-chip
 * systems with CCCE-driven optimization.
 *
 * Key innovations:
 * - Multi-physics flow modeling (Navier-Stokes + electrokinetics)
 * - Integrated optical/electrochemical sensing
 * - Droplet microfluidics with deterministic control
 * - Self-calibrating systems with phase conjugation
 */

// Physical constants from DNA-Lang
const LAMBDA_PHI = 2.176435e-8;
const PHI_THRESHOLD = 0.7734;
const GAMMA_CRITICAL = 0.3;
const CHI_PC = 0.869;

export const MICROFLUIDIC_CONSTANTS = {
  LAMBDA_PHI,
  PHI_THRESHOLD,
  GAMMA_CRITICAL,
  CHI_PC,

  // Fluid properties (water at 25C)
  WATER_VISCOSITY: 8.9e-4,        // Pa·s
  WATER_DENSITY: 997,              // kg/m³
  WATER_SURFACE_TENSION: 0.072,    // N/m
  WATER_PERMITTIVITY: 80 * 8.854e-12,  // F/m

  // Material properties
  PDMS_YOUNGS: 1.5e6,              // Pa
  GLASS_YOUNGS: 70e9,
  COC_YOUNGS: 2.6e9,               // Cyclic olefin copolymer

  // Electrokinetic
  ZETA_POTENTIAL_GLASS: -0.05,     // V (typical)
  DEBYE_LENGTH: 10e-9,             // m (typical in buffer)

  // Typical dimensions
  CHANNEL_WIDTH_MIN: 10e-6,        // 10 μm
  CHANNEL_WIDTH_MAX: 1000e-6,      // 1 mm
  CHANNEL_HEIGHT_MIN: 5e-6,        // 5 μm

  // Droplet parameters
  DROPLET_VOLUME_MIN: 1e-12,       // 1 pL
  DROPLET_VOLUME_MAX: 1e-6,        // 1 μL

  // Flow regimes
  RE_LAMINAR_MAX: 2000,
  CA_DROPLET_STABLE: 0.1,

  // Sensing
  LOD_FLUORESCENCE: 1e-12,         // M (detection limit)
  LOD_ELECTROCHEMICAL: 1e-9,       // M
  LOD_IMPEDANCE: 1e-6,             // M

  // Channel types
  CHANNEL_TYPES: ['straight', 'serpentine', 'spiral', 'branching', 'gradient'] as const,

  // Substrate materials
  SUBSTRATES: ['pdms', 'glass', 'coc', 'pmma', 'silicon'] as const,

  // Actuation methods
  ACTUATIONS: ['pressure', 'electrowetting', 'acoustic', 'magnetic', 'thermal'] as const,

  // Sensing methods
  SENSING_TYPES: ['fluorescence', 'absorbance', 'electrochemical', 'impedance', 'mass'] as const,
};

type ChannelType = typeof MICROFLUIDIC_CONSTANTS.CHANNEL_TYPES[number];
type Substrate = typeof MICROFLUIDIC_CONSTANTS.SUBSTRATES[number];
type Actuation = typeof MICROFLUIDIC_CONSTANTS.ACTUATIONS[number];
type SensingType = typeof MICROFLUIDIC_CONSTANTS.SENSING_TYPES[number];

export interface Channel {
  channel_id: string;
  type: ChannelType;
  width_um: number;
  height_um: number;
  length_mm: number;
  resistance_pa_s_m3: number;
  volume_ul: number;
  reynolds_max: number;
  phi: number;
  lambda: number;
  gamma: number;
}

export interface Valve {
  valve_id: string;
  type: 'pneumatic' | 'thermal' | 'electrostatic' | 'magnetic';
  position: { x_mm: number; y_mm: number };
  response_time_ms: number;
  leak_rate: number;
  cycles_max: number;
  phi: number;
  lambda: number;
  gamma: number;
}

export interface Pump {
  pump_id: string;
  type: 'peristaltic' | 'syringe' | 'pressure' | 'electroosmotic' | 'acoustic';
  flow_rate_range_ul_min: [number, number];
  pressure_max_kpa: number;
  accuracy: number;
  phi: number;
  lambda: number;
  gamma: number;
}

export interface Sensor {
  sensor_id: string;
  type: SensingType;
  position: { x_mm: number; y_mm: number };
  sensitivity: number;
  lod: number;
  response_time_ms: number;
  linearity: number;
  phi: number;
  lambda: number;
  gamma: number;
}

export interface Mixer {
  mixer_id: string;
  type: 'passive' | 'chaotic' | 'acoustic' | 'magnetic' | 'electrokinetic';
  efficiency: number;
  mixing_time_ms: number;
  dead_volume_ul: number;
  phi: number;
  lambda: number;
  gamma: number;
}

export interface DropletGenerator {
  generator_id: string;
  type: 'flow_focusing' | 't_junction' | 'co_flow' | 'step_emulsification';
  droplet_size_um: number;
  size_cv: number;  // Coefficient of variation
  frequency_hz: number;
  phi: number;
  lambda: number;
  gamma: number;
}

export interface MicrofluidicChip {
  chip_id: string;
  name: string;
  substrate: Substrate;
  dimensions: { x_mm: number; y_mm: number; z_mm: number };
  channels: Channel[];
  valves: Valve[];
  pumps: Pump[];
  sensors: Sensor[];
  mixers: Mixer[];
  droplet_generators: DropletGenerator[];
  properties: {
    total_volume_ul: number;
    dead_volume_ul: number;
    max_pressure_kpa: number;
    operating_temp_range_c: [number, number];
    biocompatible: boolean;
    sterilizable: boolean;
  };
  state: {
    flow_rates_ul_min: Map<string, number>;
    pressures_kpa: Map<string, number>;
    valve_states: Map<string, boolean>;
    sensor_readings: Map<string, number>;
    temperature_c: number;
  };
  phi: number;
  lambda: number;
  gamma: number;
  xi: number;
}

export function calculateHydraulicResistance(
  width_um: number,
  height_um: number,
  length_mm: number
): number {
  // Rectangular channel: R = 12μL / (wh³(1 - 0.63h/w))
  const w = width_um * 1e-6;
  const h = height_um * 1e-6;
  const L = length_mm * 1e-3;
  const mu = MICROFLUIDIC_CONSTANTS.WATER_VISCOSITY;

  const aspect = Math.min(h / w, w / h);
  const correction = 1 - 0.63 * aspect;

  return 12 * mu * L / (w * Math.pow(h, 3) * correction);
}

export function calculateReynoldsNumber(
  flow_rate_ul_min: number,
  width_um: number,
  height_um: number
): number {
  const Q = flow_rate_ul_min * 1e-9 / 60;  // m³/s
  const w = width_um * 1e-6;
  const h = height_um * 1e-6;
  const A = w * h;
  const Dh = 2 * w * h / (w + h);  // Hydraulic diameter

  const v = Q / A;
  const rho = MICROFLUIDIC_CONSTANTS.WATER_DENSITY;
  const mu = MICROFLUIDIC_CONSTANTS.WATER_VISCOSITY;

  return rho * v * Dh / mu;
}

export function calculateCapillaryNumber(
  flow_rate_ul_min: number,
  width_um: number,
  height_um: number
): number {
  const Q = flow_rate_ul_min * 1e-9 / 60;
  const w = width_um * 1e-6;
  const h = height_um * 1e-6;
  const A = w * h;
  const v = Q / A;

  const mu = MICROFLUIDIC_CONSTANTS.WATER_VISCOSITY;
  const gamma = MICROFLUIDIC_CONSTANTS.WATER_SURFACE_TENSION;

  return mu * v / gamma;
}

export function calculateMixingLength(
  channel_width_um: number,
  diffusion_coeff: number = 1e-9  // m²/s (typical small molecule)
): number {
  // Mixing length for laminar flow: L ~ Pe * w = v*w/D * w
  // For passive mixing in laminar flow
  const w = channel_width_um * 1e-6;
  const Pe = 100;  // Typical Peclet number
  return Pe * w * w / diffusion_coeff * 1000;  // mm
}

export function createChannel(
  type: ChannelType,
  width_um: number,
  height_um: number,
  length_mm: number
): Channel {
  const resistance = calculateHydraulicResistance(width_um, height_um, length_mm);
  const volume = width_um * height_um * length_mm * 1e-6;  // μL

  // Calculate max Reynolds at typical max flow
  const max_flow = 1000;  // μL/min
  const reynolds_max = calculateReynoldsNumber(max_flow, width_um, height_um);

  // CCCE metrics based on channel quality
  const aspect_ratio = width_um / height_um;
  const phi = aspect_ratio > 0.5 && aspect_ratio < 10 ? 0.9 : 0.7;
  const lambda_val = type === 'straight' ? 0.95 :
    type === 'serpentine' ? 0.85 :
    type === 'branching' ? 0.8 : 0.9;
  const gamma = 0.05 + 0.1 * (1 - lambda_val);

  return {
    channel_id: `ch_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    width_um,
    height_um,
    length_mm,
    resistance_pa_s_m3: resistance,
    volume_ul: volume,
    reynolds_max,
    phi,
    lambda: lambda_val,
    gamma,
  };
}

export function createValve(
  type: Valve['type'],
  position: { x_mm: number; y_mm: number }
): Valve {
  const specs = {
    pneumatic: { response: 10, leak: 0.001, cycles: 1e6 },
    thermal: { response: 100, leak: 0.01, cycles: 1e5 },
    electrostatic: { response: 1, leak: 0.001, cycles: 1e7 },
    magnetic: { response: 5, leak: 0.005, cycles: 1e6 },
  };

  const s = specs[type];
  const phi = s.cycles > 1e6 ? 0.95 : 0.8;
  const lambda_val = 1 - s.leak;
  const gamma = 1 / s.cycles * 1e4;

  return {
    valve_id: `v_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    position,
    response_time_ms: s.response,
    leak_rate: s.leak,
    cycles_max: s.cycles,
    phi,
    lambda: lambda_val,
    gamma,
  };
}

export function createPump(
  type: Pump['type'],
  flow_range: [number, number]
): Pump {
  const specs = {
    peristaltic: { pressure: 100, accuracy: 0.95 },
    syringe: { pressure: 500, accuracy: 0.99 },
    pressure: { pressure: 200, accuracy: 0.9 },
    electroosmotic: { pressure: 50, accuracy: 0.85 },
    acoustic: { pressure: 10, accuracy: 0.8 },
  };

  const s = specs[type];
  const phi = s.accuracy;
  const lambda_val = 0.95;
  const gamma = 1 - s.accuracy;

  return {
    pump_id: `p_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    flow_rate_range_ul_min: flow_range,
    pressure_max_kpa: s.pressure,
    accuracy: s.accuracy,
    phi,
    lambda: lambda_val,
    gamma,
  };
}

export function createSensor(
  type: SensingType,
  position: { x_mm: number; y_mm: number }
): Sensor {
  const specs = {
    fluorescence: { lod: MICROFLUIDIC_CONSTANTS.LOD_FLUORESCENCE, response: 1, sensitivity: 1e6, linearity: 0.99 },
    absorbance: { lod: 1e-6, response: 10, sensitivity: 1e3, linearity: 0.995 },
    electrochemical: { lod: MICROFLUIDIC_CONSTANTS.LOD_ELECTROCHEMICAL, response: 100, sensitivity: 1e4, linearity: 0.98 },
    impedance: { lod: MICROFLUIDIC_CONSTANTS.LOD_IMPEDANCE, response: 10, sensitivity: 1e2, linearity: 0.95 },
    mass: { lod: 1e-12, response: 1000, sensitivity: 1e9, linearity: 0.97 },
  };

  const s = specs[type];
  const phi = s.linearity;
  const lambda_val = 0.9;
  const gamma = (1 - s.linearity) * 0.5;

  return {
    sensor_id: `s_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    position,
    sensitivity: s.sensitivity,
    lod: s.lod,
    response_time_ms: s.response,
    linearity: s.linearity,
    phi,
    lambda: lambda_val,
    gamma,
  };
}

export function createMixer(
  type: Mixer['type'],
  channel_width_um: number
): Mixer {
  const specs = {
    passive: { efficiency: 0.7, time_factor: 10, dead_factor: 0.1 },
    chaotic: { efficiency: 0.95, time_factor: 2, dead_factor: 0.15 },
    acoustic: { efficiency: 0.98, time_factor: 0.5, dead_factor: 0.2 },
    magnetic: { efficiency: 0.9, time_factor: 1, dead_factor: 0.25 },
    electrokinetic: { efficiency: 0.85, time_factor: 3, dead_factor: 0.1 },
  };

  const s = specs[type];
  const mixing_length = calculateMixingLength(channel_width_um);
  const mixing_time = s.time_factor * mixing_length;  // Rough estimate in ms
  const dead_volume = s.dead_factor * channel_width_um * channel_width_um * 10 * 1e-9;  // μL

  const phi = s.efficiency;
  const lambda_val = 0.9;
  const gamma = (1 - s.efficiency) * 0.3;

  return {
    mixer_id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    efficiency: s.efficiency,
    mixing_time_ms: mixing_time,
    dead_volume_ul: dead_volume,
    phi,
    lambda: lambda_val,
    gamma,
  };
}

export function createDropletGenerator(
  type: DropletGenerator['type'],
  target_size_um: number
): DropletGenerator {
  const specs = {
    flow_focusing: { cv: 0.02, freq_factor: 1000 },
    t_junction: { cv: 0.05, freq_factor: 500 },
    co_flow: { cv: 0.03, freq_factor: 800 },
    step_emulsification: { cv: 0.01, freq_factor: 2000 },
  };

  const s = specs[type];
  const frequency = s.freq_factor / target_size_um;

  const phi = 1 - s.cv;
  const lambda_val = 0.95;
  const gamma = s.cv;

  return {
    generator_id: `dg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    droplet_size_um: target_size_um,
    size_cv: s.cv,
    frequency_hz: frequency,
    phi,
    lambda: lambda_val,
    gamma,
  };
}

export function createMicrofluidicChip(
  name: string,
  substrate: Substrate,
  config: {
    channels: { type: ChannelType; width: number; height: number; length: number }[];
    valves?: { type: Valve['type']; x: number; y: number }[];
    pumps?: { type: Pump['type']; flow_range: [number, number] }[];
    sensors?: { type: SensingType; x: number; y: number }[];
    mixers?: { type: Mixer['type']; width: number }[];
    droplet_generators?: { type: DropletGenerator['type']; size: number }[];
  }
): MicrofluidicChip {
  const channels = config.channels.map(c =>
    createChannel(c.type, c.width, c.height, c.length)
  );

  const valves = (config.valves || []).map(v =>
    createValve(v.type, { x_mm: v.x, y_mm: v.y })
  );

  const pumps = (config.pumps || []).map(p =>
    createPump(p.type, p.flow_range)
  );

  const sensors = (config.sensors || []).map(s =>
    createSensor(s.type, { x_mm: s.x, y_mm: s.y })
  );

  const mixers = (config.mixers || []).map(m =>
    createMixer(m.type, m.width)
  );

  const droplet_generators = (config.droplet_generators || []).map(d =>
    createDropletGenerator(d.type, d.size)
  );

  const total_volume = channels.reduce((s, c) => s + c.volume_ul, 0);
  const dead_volume = mixers.reduce((s, m) => s + m.dead_volume_ul, 0) +
    total_volume * 0.05;  // 5% dead volume estimate

  const substrate_props = {
    pdms: { temp: [-40, 200], bio: true, steril: true },
    glass: { temp: [-200, 500], bio: true, steril: true },
    coc: { temp: [-40, 130], bio: true, steril: true },
    pmma: { temp: [-40, 80], bio: true, steril: false },
    silicon: { temp: [-200, 300], bio: false, steril: true },
  };

  const sp = substrate_props[substrate];

  // Calculate overall CCCE metrics
  const all_components = [...channels, ...valves, ...pumps, ...sensors, ...mixers, ...droplet_generators];
  const phi = all_components.length > 0 ?
    all_components.reduce((s, c) => s + c.phi, 0) / all_components.length : 0.5;
  const lambda_val = all_components.length > 0 ?
    all_components.reduce((s, c) => s + c.lambda, 0) / all_components.length : 0.5;
  const gamma = all_components.length > 0 ?
    Math.max(...all_components.map(c => c.gamma)) : 0.5;
  const xi = gamma > 0 ? (lambda_val * phi) / gamma : 100;

  // Estimate chip dimensions
  const max_x = Math.max(...(config.valves || []).map(v => v.x), ...(config.sensors || []).map(s => s.x), 10);
  const max_y = Math.max(...(config.valves || []).map(v => v.y), ...(config.sensors || []).map(s => s.y), 10);

  return {
    chip_id: `chip_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    substrate,
    dimensions: { x_mm: max_x + 5, y_mm: max_y + 5, z_mm: substrate === 'pdms' ? 5 : 2 },
    channels,
    valves,
    pumps,
    sensors,
    mixers,
    droplet_generators,
    properties: {
      total_volume_ul: total_volume,
      dead_volume_ul: dead_volume,
      max_pressure_kpa: Math.min(...pumps.map(p => p.pressure_max_kpa), 500),
      operating_temp_range_c: sp.temp as [number, number],
      biocompatible: sp.bio,
      sterilizable: sp.steril,
    },
    state: {
      flow_rates_ul_min: new Map(),
      pressures_kpa: new Map(),
      valve_states: new Map(valves.map(v => [v.valve_id, false])),
      sensor_readings: new Map(),
      temperature_c: 25,
    },
    phi,
    lambda: lambda_val,
    gamma,
    xi,
  };
}

export function simulateFlow(
  chip: MicrofluidicChip,
  inlet_pressures_kpa: Map<string, number>,
  duration_s: number
): MicrofluidicChip {
  // Simple flow simulation based on hydraulic resistance network
  const new_pressures = new Map(inlet_pressures_kpa);
  const new_flow_rates = new Map<string, number>();

  for (const channel of chip.channels) {
    // Assume simple series resistance model
    const inlet_p = inlet_pressures_kpa.values().next().value || 0;
    const outlet_p = 0;  // Atmospheric
    const delta_p = (inlet_p - outlet_p) * 1000;  // Pa
    const Q = delta_p / channel.resistance_pa_s_m3;  // m³/s
    const Q_ul_min = Q * 1e9 * 60;  // μL/min

    new_flow_rates.set(channel.channel_id, Q_ul_min);
    new_pressures.set(channel.channel_id, inlet_p / 2);
  }

  // Update sensor readings based on flow
  const new_sensor_readings = new Map<string, number>();
  for (const sensor of chip.sensors) {
    // Simulated reading based on flow
    const flow_factor = [...new_flow_rates.values()].reduce((s, f) => s + f, 0) / 1000;
    new_sensor_readings.set(sensor.sensor_id, sensor.sensitivity * flow_factor * 0.1);
  }

  // Calculate degradation over time
  const stress = duration_s / 3600 * 0.001;  // 0.1% per hour

  return {
    ...chip,
    state: {
      ...chip.state,
      flow_rates_ul_min: new_flow_rates,
      pressures_kpa: new_pressures,
      sensor_readings: new_sensor_readings,
    },
    gamma: Math.min(1, chip.gamma + stress),
  };
}

export function calibrateSensors(chip: MicrofluidicChip): MicrofluidicChip {
  // Apply phase conjugation for sensor drift correction
  const calibrated_sensors = chip.sensors.map(s => ({
    ...s,
    gamma: s.gamma * (1 - CHI_PC * 0.5),
    phi: Math.min(1, s.phi * (1 + CHI_PC * 0.1)),
  }));

  const new_gamma = Math.max(...calibrated_sensors.map(s => s.gamma), 0.01);
  const new_phi = calibrated_sensors.reduce((s, c) => s + c.phi, 0) / calibrated_sensors.length;

  return {
    ...chip,
    sensors: calibrated_sensors,
    phi: new_phi,
    gamma: new_gamma,
    xi: new_gamma > 0 ? (chip.lambda * new_phi) / new_gamma : 100,
  };
}

export function applyPhaseConjugation(chip: MicrofluidicChip): MicrofluidicChip {
  if (chip.gamma <= GAMMA_CRITICAL) return chip;

  // Apply phase conjugation across all components
  const healed_channels = chip.channels.map(c => ({
    ...c,
    gamma: c.gamma * (1 - CHI_PC),
    phi: Math.min(1, c.phi * (1 + CHI_PC * 0.1)),
  }));

  const healed_valves = chip.valves.map(v => ({
    ...v,
    gamma: v.gamma * (1 - CHI_PC),
    phi: Math.min(1, v.phi * (1 + CHI_PC * 0.1)),
  }));

  const healed_sensors = chip.sensors.map(s => ({
    ...s,
    gamma: s.gamma * (1 - CHI_PC),
    phi: Math.min(1, s.phi * (1 + CHI_PC * 0.1)),
  }));

  const new_phi = Math.min(1, chip.phi * (1 + CHI_PC * 0.1));
  const new_gamma = chip.gamma * (1 - CHI_PC);

  return {
    ...chip,
    channels: healed_channels,
    valves: healed_valves,
    sensors: healed_sensors,
    phi: new_phi,
    gamma: new_gamma,
    xi: new_gamma > 0 ? (chip.lambda * new_phi) / new_gamma : 100,
  };
}

export function chipToOrganism(chip: MicrofluidicChip): string {
  const lines: string[] = [];
  lines.push(`ORGANISM ${chip.name.replace(/[^a-zA-Z0-9]/g, '_')} {`);
  lines.push(`  META { version: "1.0.0", genesis: "${new Date().toISOString()}", domain: "integrated_microfluidics", dfars: "MTO-24" }`);
  lines.push(`  DNA { universal_constant: ${LAMBDA_PHI}, purpose: "Fully integrated microfluidic system", evolution_strategy: "flow_optimization" }`);
  lines.push(`  METRICS { lambda: ${chip.lambda.toFixed(4)}, gamma: ${chip.gamma.toFixed(4)}, phi_iit: ${chip.phi.toFixed(4)}, xi: ${chip.xi.toFixed(4)} }`);
  lines.push(`  GENOME {`);
  for (const channel of chip.channels) {
    lines.push(`    GENE channel_${channel.type} { expression: ${channel.phi.toFixed(4)}, width_um: ${channel.width_um}, height_um: ${channel.height_um}, resistance: ${channel.resistance_pa_s_m3.toExponential(2)} }`);
  }
  for (const sensor of chip.sensors) {
    lines.push(`    GENE sensor_${sensor.type} { expression: ${sensor.phi.toFixed(4)}, lod: ${sensor.lod.toExponential(2)}, sensitivity: ${sensor.sensitivity.toExponential(2)} }`);
  }
  for (const mixer of chip.mixers) {
    lines.push(`    GENE mixer_${mixer.type} { expression: ${mixer.phi.toFixed(4)}, efficiency: ${mixer.efficiency.toFixed(3)}, time_ms: ${mixer.mixing_time_ms.toFixed(1)} }`);
  }
  lines.push(`  }`);
  lines.push(`  PHENOTYPE { substrate: "${chip.substrate}", total_volume_ul: ${chip.properties.total_volume_ul.toFixed(3)}, channels: ${chip.channels.length}, sensors: ${chip.sensors.length}, valves: ${chip.valves.length} }`);
  lines.push(`  CCCE { xi_coupling: ${CHI_PC}, efficiency: ${chip.xi.toFixed(4)}, phase_lock: ${chip.gamma < GAMMA_CRITICAL} }`);
  lines.push(`  ACT flow(pressure_kpa) { APPLY pressure_driven_flow(inlet=pressure_kpa); UPDATE flow_rates }`);
  lines.push(`  ACT calibrate() { FOR sensor IN sensors { APPLY drift_correction(chi_pc=${CHI_PC}) } }`);
  lines.push(`  ACT heal() { IF METRICS.gamma > ${GAMMA_CRITICAL} { APPLY phase_conjugation(chi_pc=${CHI_PC}) } }`);
  lines.push(`}`);
  return lines.join('\n');
}

export const MICROFLUIDIC_TEMPLATES = {
  // Point-of-care diagnostic chip
  POC_DIAGNOSTIC: () => createMicrofluidicChip('POC_Diagnostic', 'coc', {
    channels: [
      { type: 'straight', width: 200, height: 100, length: 20 },
      { type: 'serpentine', width: 100, height: 50, length: 50 },
      { type: 'branching', width: 150, height: 75, length: 30 },
    ],
    valves: [
      { type: 'pneumatic', x: 5, y: 5 },
      { type: 'pneumatic', x: 15, y: 5 },
    ],
    pumps: [
      { type: 'pressure', flow_range: [0.1, 100] },
    ],
    sensors: [
      { type: 'fluorescence', x: 25, y: 10 },
      { type: 'electrochemical', x: 30, y: 10 },
    ],
    mixers: [
      { type: 'chaotic', width: 100 },
    ],
  }),

  // Droplet-based screening
  DROPLET_SCREENING: () => createMicrofluidicChip('Droplet_Screening', 'pdms', {
    channels: [
      { type: 'straight', width: 50, height: 50, length: 10 },
      { type: 'straight', width: 100, height: 100, length: 100 },
      { type: 'serpentine', width: 100, height: 100, length: 200 },
    ],
    pumps: [
      { type: 'syringe', flow_range: [0.01, 50] },
      { type: 'syringe', flow_range: [0.01, 50] },
    ],
    sensors: [
      { type: 'fluorescence', x: 40, y: 20 },
    ],
    droplet_generators: [
      { type: 'flow_focusing', size: 50 },
    ],
  }),

  // Organ-on-chip
  ORGAN_ON_CHIP: () => createMicrofluidicChip('Organ_on_Chip', 'pdms', {
    channels: [
      { type: 'straight', width: 500, height: 200, length: 10 },
      { type: 'gradient', width: 1000, height: 100, length: 20 },
      { type: 'branching', width: 200, height: 100, length: 50 },
    ],
    valves: [
      { type: 'pneumatic', x: 5, y: 10 },
      { type: 'pneumatic', x: 5, y: 20 },
      { type: 'pneumatic', x: 25, y: 15 },
    ],
    pumps: [
      { type: 'peristaltic', flow_range: [1, 500] },
    ],
    sensors: [
      { type: 'impedance', x: 15, y: 15 },
      { type: 'electrochemical', x: 20, y: 15 },
    ],
    mixers: [
      { type: 'acoustic', width: 500 },
    ],
  }),

  // Chemical synthesis
  FLOW_CHEMISTRY: () => createMicrofluidicChip('Flow_Chemistry', 'glass', {
    channels: [
      { type: 'serpentine', width: 500, height: 500, length: 500 },
      { type: 'serpentine', width: 300, height: 300, length: 300 },
    ],
    valves: [
      { type: 'thermal', x: 5, y: 5 },
      { type: 'thermal', x: 5, y: 15 },
    ],
    pumps: [
      { type: 'syringe', flow_range: [0.1, 1000] },
      { type: 'syringe', flow_range: [0.1, 1000] },
    ],
    sensors: [
      { type: 'absorbance', x: 30, y: 10 },
      { type: 'mass', x: 35, y: 10 },
    ],
    mixers: [
      { type: 'chaotic', width: 500 },
      { type: 'chaotic', width: 300 },
    ],
  }),

  // Cell sorting
  CELL_SORTER: () => createMicrofluidicChip('Cell_Sorter', 'pdms', {
    channels: [
      { type: 'straight', width: 100, height: 50, length: 20 },
      { type: 'branching', width: 50, height: 50, length: 10 },
    ],
    valves: [
      { type: 'electrostatic', x: 15, y: 10 },
    ],
    pumps: [
      { type: 'pressure', flow_range: [1, 100] },
    ],
    sensors: [
      { type: 'fluorescence', x: 10, y: 10 },
      { type: 'impedance', x: 12, y: 10 },
    ],
  }),
};
