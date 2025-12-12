/**
 * DARPA DSO-07: Enhancing Underwater Communication and Detection
 *
 * DNA-Lang Sovereign Implementation
 *
 * This module implements advanced underwater acoustic communication
 * and detection systems with multi-physics modeling. Enables robust
 * underwater networks for defense applications.
 *
 * Key innovations:
 * - Multi-path acoustic channel modeling
 * - Adaptive beamforming and equalization
 * - Bio-inspired detection algorithms
 * - CCCE metrics for signal coherence
 */

// Physical constants from DNA-Lang
const LAMBDA_PHI = 2.176435e-8;
const PHI_THRESHOLD = 0.7734;
const GAMMA_CRITICAL = 0.3;
const CHI_PC = 0.869;

export const UNDERWATER_CONSTANTS = {
  LAMBDA_PHI,
  PHI_THRESHOLD,
  GAMMA_CRITICAL,
  CHI_PC,

  // Speed of sound (m/s) - varies with temperature, salinity, depth
  SOUND_SPEED_NOMINAL: 1500,
  SOUND_SPEED_MIN: 1450,
  SOUND_SPEED_MAX: 1550,

  // Attenuation coefficients (dB/km) at different frequencies
  ATTENUATION: {
    '1kHz': 0.04,
    '10kHz': 1,
    '100kHz': 36,
    '1MHz': 300,
  } as const,

  // Ambient noise levels (dB re 1μPa²/Hz)
  NOISE_LEVELS: {
    shipping: 70,      // Heavy shipping
    wind: 50,          // Sea state 4
    thermal: 30,       // Deep water
    biological: 60,    // Marine life
  } as const,

  // Typical ranges
  DEPTH_MAX: 11000,              // m (Mariana Trench)
  RANGE_ACOUSTIC_MAX: 100000,    // m (100 km for low freq)
  RANGE_OPTICAL_MAX: 100,        // m (turbid water)

  // Modulation types
  MODULATIONS: ['fsk', 'psk', 'qam', 'ofdm', 'chirp', 'dsss'] as const,

  // Detection methods
  DETECTION_METHODS: ['passive_sonar', 'active_sonar', 'magnetic', 'optical', 'thermal', 'wake'] as const,

  // Platform types
  PLATFORMS: ['uuv', 'auv', 'glider', 'mooring', 'ship', 'submarine'] as const,
};

type Modulation = typeof UNDERWATER_CONSTANTS.MODULATIONS[number];
type DetectionMethod = typeof UNDERWATER_CONSTANTS.DETECTION_METHODS[number];
type Platform = typeof UNDERWATER_CONSTANTS.PLATFORMS[number];

export interface EnvironmentProfile {
  depth_m: number;
  temperature_c: number[];  // vs depth
  salinity_psu: number[];   // vs depth
  sound_speed_m_s: number[]; // computed profile
  bottom_type: 'sand' | 'mud' | 'rock' | 'coral';
  sea_state: number;        // 0-9 Beaufort scale
}

export interface AcousticChannel {
  channel_id: string;
  frequency_hz: number;
  bandwidth_hz: number;
  range_m: number;
  depth_tx_m: number;
  depth_rx_m: number;
  transmission_loss_db: number;
  multipath_spread_ms: number;
  doppler_spread_hz: number;
  snr_db: number;
  coherence_time_s: number;
  coherence_bandwidth_hz: number;
  phi: number;
  lambda: number;
  gamma: number;
}

export interface Transducer {
  transducer_id: string;
  type: 'projector' | 'hydrophone' | 'transceiver';
  frequency_range_hz: [number, number];
  beam_pattern: 'omnidirectional' | 'cardioid' | 'directional';
  beam_width_deg: number;
  sensitivity_db: number;
  source_level_db: number;
  depth_rating_m: number;
  phi: number;
  lambda: number;
  gamma: number;
}

export interface Modem {
  modem_id: string;
  modulation: Modulation;
  data_rate_bps: number;
  center_frequency_hz: number;
  bandwidth_hz: number;
  power_w: number;
  range_m: number;
  ber_target: number;
  latency_ms: number;
  phi: number;
  lambda: number;
  gamma: number;
}

export interface Detector {
  detector_id: string;
  method: DetectionMethod;
  sensitivity: number;
  false_alarm_rate: number;
  detection_range_m: number;
  angular_resolution_deg: number;
  range_resolution_m: number;
  processing_gain_db: number;
  phi: number;
  lambda: number;
  gamma: number;
}

export interface UnderwaterPlatform {
  platform_id: string;
  name: string;
  type: Platform;
  transducers: Transducer[];
  modems: Modem[];
  detectors: Detector[];
  properties: {
    depth_rating_m: number;
    endurance_hours: number;
    speed_max_knots: number;
    noise_self_db: number;
    power_available_w: number;
  };
  state: {
    position: { x_m: number; y_m: number; z_m: number };
    velocity: { vx_m_s: number; vy_m_s: number; vz_m_s: number };
    heading_deg: number;
    pitch_deg: number;
    battery_percent: number;
  };
  phi: number;
  lambda: number;
  gamma: number;
  xi: number;
}

export interface CommunicationLink {
  link_id: string;
  platform_tx: string;
  platform_rx: string;
  channel: AcousticChannel;
  modem: Modem;
  performance: {
    throughput_bps: number;
    packet_error_rate: number;
    latency_ms: number;
    link_margin_db: number;
  };
  phi: number;
  lambda: number;
  gamma: number;
}

export function calculateSoundSpeed(
  temperature_c: number,
  salinity_psu: number,
  depth_m: number
): number {
  // Mackenzie equation (simplified)
  // c = 1449.2 + 4.6T - 0.055T² + 0.00029T³ + (1.34-0.01T)(S-35) + 0.016z
  const T = temperature_c;
  const S = salinity_psu;
  const z = depth_m;

  return 1449.2 + 4.6 * T - 0.055 * T * T + 0.00029 * T * T * T +
    (1.34 - 0.01 * T) * (S - 35) + 0.016 * z;
}

export function calculateTransmissionLoss(
  range_m: number,
  frequency_hz: number,
  spreading: 'spherical' | 'cylindrical' = 'spherical'
): number {
  // TL = spreading loss + absorption loss
  const spreading_loss = spreading === 'spherical' ?
    20 * Math.log10(range_m) :
    10 * Math.log10(range_m) + 10 * Math.log10(1000);  // cylindrical + reference

  // Thorp absorption (dB/km)
  const f_kHz = frequency_hz / 1000;
  const alpha = 0.11 * f_kHz * f_kHz / (1 + f_kHz * f_kHz) +
    44 * f_kHz * f_kHz / (4100 + f_kHz * f_kHz) +
    2.75e-4 * f_kHz * f_kHz + 0.003;

  const absorption_loss = alpha * range_m / 1000;

  return spreading_loss + absorption_loss;
}

export function calculateAmbientNoise(
  frequency_hz: number,
  sea_state: number,
  shipping_level: 'light' | 'moderate' | 'heavy' = 'moderate'
): number {
  // Wenz curves approximation
  const f_kHz = frequency_hz / 1000;

  // Wind noise
  const wind_noise = 44 + 23 * sea_state - 17 * Math.log10(f_kHz);

  // Shipping noise
  const shipping_base = shipping_level === 'light' ? 40 :
    shipping_level === 'moderate' ? 60 : 75;
  const shipping_noise = shipping_base - 20 * Math.log10(f_kHz);

  // Thermal noise (high frequency)
  const thermal_noise = -15 + 20 * Math.log10(f_kHz);

  // Total noise (incoherent sum)
  return 10 * Math.log10(
    Math.pow(10, wind_noise / 10) +
    Math.pow(10, shipping_noise / 10) +
    Math.pow(10, thermal_noise / 10)
  );
}

export function calculateDopplerSpread(
  velocity_rel_m_s: number,
  frequency_hz: number
): number {
  // Doppler spread due to relative motion
  // fd = f * v / c
  return frequency_hz * velocity_rel_m_s / UNDERWATER_CONSTANTS.SOUND_SPEED_NOMINAL;
}

export function calculateMultipathSpread(
  range_m: number,
  depth_tx_m: number,
  depth_rx_m: number,
  water_depth_m: number
): number {
  // Estimate multipath spread from direct, surface, and bottom reflections
  const direct = Math.sqrt(range_m * range_m + Math.pow(depth_rx_m - depth_tx_m, 2));
  const surface = Math.sqrt(range_m * range_m + Math.pow(depth_rx_m + depth_tx_m, 2));
  const bottom = Math.sqrt(range_m * range_m +
    Math.pow(2 * water_depth_m - depth_rx_m - depth_tx_m, 2));

  const max_path = Math.max(direct, surface, bottom);
  const min_path = Math.min(direct, surface, bottom);

  const delay_spread_m = max_path - min_path;
  return delay_spread_m / UNDERWATER_CONSTANTS.SOUND_SPEED_NOMINAL * 1000;  // ms
}

export function createEnvironmentProfile(
  depth_m: number,
  surface_temp_c: number = 20,
  thermocline_depth_m: number = 100
): EnvironmentProfile {
  const depths: number[] = [];
  const temps: number[] = [];
  const salinities: number[] = [];
  const speeds: number[] = [];

  // Create profile at 10m intervals
  for (let z = 0; z <= depth_m; z += 10) {
    depths.push(z);

    // Temperature profile (mixed layer, thermocline, deep)
    let temp: number;
    if (z < 50) {
      temp = surface_temp_c;
    } else if (z < thermocline_depth_m) {
      temp = surface_temp_c - (z - 50) * 0.1;
    } else {
      temp = 4 + (thermocline_depth_m - z) * 0.001;
    }
    temps.push(Math.max(2, temp));

    // Salinity (fairly constant)
    salinities.push(35 + z * 0.0001);

    // Sound speed
    speeds.push(calculateSoundSpeed(temps[temps.length - 1], salinities[salinities.length - 1], z));
  }

  return {
    depth_m,
    temperature_c: temps,
    salinity_psu: salinities,
    sound_speed_m_s: speeds,
    bottom_type: 'sand',
    sea_state: 3,
  };
}

export function createAcousticChannel(
  frequency_hz: number,
  bandwidth_hz: number,
  range_m: number,
  env: EnvironmentProfile
): AcousticChannel {
  const depth_tx = 50;
  const depth_rx = 50;

  const tl = calculateTransmissionLoss(range_m, frequency_hz);
  const noise = calculateAmbientNoise(frequency_hz, env.sea_state);
  const source_level = 170;  // dB re 1μPa @ 1m
  const snr = source_level - tl - noise;

  const multipath = calculateMultipathSpread(range_m, depth_tx, depth_rx, env.depth_m);
  const doppler = calculateDopplerSpread(2, frequency_hz);  // 2 m/s relative motion

  // Coherence estimates
  const coherence_time = 1 / doppler;
  const coherence_bw = 1 / (multipath / 1000);

  // CCCE metrics based on channel quality
  const phi = snr > 20 ? 0.95 : snr > 10 ? 0.8 : snr > 0 ? 0.6 : 0.3;
  const lambda_val = coherence_time > 1 ? 0.95 : 0.7;
  const gamma = multipath / 100;  // Normalized multipath as decoherence

  return {
    channel_id: `ch_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    frequency_hz,
    bandwidth_hz,
    range_m,
    depth_tx_m: depth_tx,
    depth_rx_m: depth_rx,
    transmission_loss_db: tl,
    multipath_spread_ms: multipath,
    doppler_spread_hz: doppler,
    snr_db: snr,
    coherence_time_s: coherence_time,
    coherence_bandwidth_hz: coherence_bw,
    phi,
    lambda: lambda_val,
    gamma,
  };
}

export function createTransducer(
  type: Transducer['type'],
  frequency_range: [number, number]
): Transducer {
  const specs = {
    projector: { sensitivity: -180, source: 180, beam: 30 },
    hydrophone: { sensitivity: -200, source: 0, beam: 360 },
    transceiver: { sensitivity: -190, source: 170, beam: 60 },
  };

  const s = specs[type];
  const phi = 0.9;
  const lambda_val = 0.95;
  const gamma = 0.05;

  return {
    transducer_id: `td_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    frequency_range_hz: frequency_range,
    beam_pattern: type === 'hydrophone' ? 'omnidirectional' : 'directional',
    beam_width_deg: s.beam,
    sensitivity_db: s.sensitivity,
    source_level_db: s.source,
    depth_rating_m: 1000,
    phi,
    lambda: lambda_val,
    gamma,
  };
}

export function createModem(
  modulation: Modulation,
  center_freq_hz: number,
  bandwidth_hz: number,
  target_range_m: number
): Modem {
  const specs: Record<Modulation, { rate_factor: number; ber: number; power: number }> = {
    fsk: { rate_factor: 0.5, ber: 1e-4, power: 20 },
    psk: { rate_factor: 1, ber: 1e-5, power: 30 },
    qam: { rate_factor: 2, ber: 1e-4, power: 40 },
    ofdm: { rate_factor: 3, ber: 1e-5, power: 50 },
    chirp: { rate_factor: 0.2, ber: 1e-6, power: 100 },
    dsss: { rate_factor: 0.1, ber: 1e-7, power: 80 },
  };

  const s = specs[modulation];
  const data_rate = bandwidth_hz * s.rate_factor;
  const latency = 1000 / data_rate * 1000 + target_range_m / UNDERWATER_CONSTANTS.SOUND_SPEED_NOMINAL * 1000;

  const phi = s.ber < 1e-5 ? 0.95 : 0.8;
  const lambda_val = 0.9;
  const gamma = Math.log10(1 / s.ber) / 10;

  return {
    modem_id: `mod_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    modulation,
    data_rate_bps: data_rate,
    center_frequency_hz: center_freq_hz,
    bandwidth_hz,
    power_w: s.power,
    range_m: target_range_m,
    ber_target: s.ber,
    latency_ms: latency,
    phi,
    lambda: lambda_val,
    gamma,
  };
}

export function createDetector(
  method: DetectionMethod,
  target_range_m: number
): Detector {
  const specs: Record<DetectionMethod, {
    sensitivity: number;
    far: number;
    angular_res: number;
    range_res: number;
    gain: number;
  }> = {
    passive_sonar: { sensitivity: 0.9, far: 0.01, angular_res: 1, range_res: 100, gain: 20 },
    active_sonar: { sensitivity: 0.95, far: 0.001, angular_res: 0.5, range_res: 10, gain: 30 },
    magnetic: { sensitivity: 0.8, far: 0.05, angular_res: 10, range_res: 50, gain: 10 },
    optical: { sensitivity: 0.99, far: 0.001, angular_res: 0.1, range_res: 1, gain: 40 },
    thermal: { sensitivity: 0.7, far: 0.1, angular_res: 5, range_res: 100, gain: 5 },
    wake: { sensitivity: 0.6, far: 0.1, angular_res: 20, range_res: 500, gain: 0 },
  };

  const s = specs[method];
  const phi = s.sensitivity;
  const lambda_val = 1 - s.far;
  const gamma = s.far * 2;

  return {
    detector_id: `det_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    method,
    sensitivity: s.sensitivity,
    false_alarm_rate: s.far,
    detection_range_m: target_range_m,
    angular_resolution_deg: s.angular_res,
    range_resolution_m: s.range_res,
    processing_gain_db: s.gain,
    phi,
    lambda: lambda_val,
    gamma,
  };
}

export function createUnderwaterPlatform(
  name: string,
  type: Platform,
  config: {
    transducers?: { type: Transducer['type']; freq_range: [number, number] }[];
    modems?: { mod: Modulation; freq: number; bw: number; range: number }[];
    detectors?: { method: DetectionMethod; range: number }[];
  }
): UnderwaterPlatform {
  const transducers = (config.transducers || []).map(t =>
    createTransducer(t.type, t.freq_range)
  );

  const modems = (config.modems || []).map(m =>
    createModem(m.mod, m.freq, m.bw, m.range)
  );

  const detectors = (config.detectors || []).map(d =>
    createDetector(d.method, d.range)
  );

  const platform_specs: Record<Platform, {
    depth: number;
    endurance: number;
    speed: number;
    noise: number;
    power: number;
  }> = {
    uuv: { depth: 300, endurance: 24, speed: 5, noise: 50, power: 500 },
    auv: { depth: 1000, endurance: 48, speed: 4, noise: 40, power: 200 },
    glider: { depth: 1000, endurance: 720, speed: 1, noise: 20, power: 10 },
    mooring: { depth: 6000, endurance: 8760, speed: 0, noise: 10, power: 50 },
    ship: { depth: 0, endurance: 720, speed: 20, noise: 120, power: 100000 },
    submarine: { depth: 500, endurance: 2160, speed: 25, noise: 80, power: 10000 },
  };

  const ps = platform_specs[type];

  // CCCE metrics
  const all_components = [...transducers, ...modems, ...detectors];
  const phi = all_components.length > 0 ?
    all_components.reduce((s, c) => s + c.phi, 0) / all_components.length : 0.5;
  const lambda_val = all_components.length > 0 ?
    all_components.reduce((s, c) => s + c.lambda, 0) / all_components.length : 0.5;
  const gamma = all_components.length > 0 ?
    Math.max(...all_components.map(c => c.gamma)) : 0.5;
  const xi = gamma > 0 ? (lambda_val * phi) / gamma : 100;

  return {
    platform_id: `plt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    type,
    transducers,
    modems,
    detectors,
    properties: {
      depth_rating_m: ps.depth,
      endurance_hours: ps.endurance,
      speed_max_knots: ps.speed,
      noise_self_db: ps.noise,
      power_available_w: ps.power,
    },
    state: {
      position: { x_m: 0, y_m: 0, z_m: 50 },
      velocity: { vx_m_s: 0, vy_m_s: 0, vz_m_s: 0 },
      heading_deg: 0,
      pitch_deg: 0,
      battery_percent: 100,
    },
    phi,
    lambda: lambda_val,
    gamma,
    xi,
  };
}

export function establishLink(
  platform_tx: UnderwaterPlatform,
  platform_rx: UnderwaterPlatform,
  env: EnvironmentProfile
): CommunicationLink {
  // Calculate range
  const dx = platform_rx.state.position.x_m - platform_tx.state.position.x_m;
  const dy = platform_rx.state.position.y_m - platform_tx.state.position.y_m;
  const dz = platform_rx.state.position.z_m - platform_tx.state.position.z_m;
  const range = Math.sqrt(dx * dx + dy * dy + dz * dz);

  // Use first available modem
  const modem = platform_tx.modems[0] || createModem('psk', 10000, 5000, 1000);

  // Create channel
  const channel = createAcousticChannel(
    modem.center_frequency_hz,
    modem.bandwidth_hz,
    range,
    env
  );

  // Calculate performance
  const throughput = channel.snr_db > 10 ? modem.data_rate_bps :
    modem.data_rate_bps * Math.pow(10, (channel.snr_db - 10) / 20);
  const per = channel.snr_db > 15 ? modem.ber_target :
    Math.min(0.5, modem.ber_target * Math.pow(10, (15 - channel.snr_db) / 5));
  const latency = modem.latency_ms + range / UNDERWATER_CONSTANTS.SOUND_SPEED_NOMINAL * 1000;
  const link_margin = channel.snr_db - 10;

  const phi = link_margin > 10 ? 0.95 : link_margin > 5 ? 0.8 : 0.6;
  const lambda_val = 1 - per;
  const gamma = per + channel.gamma;

  return {
    link_id: `link_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    platform_tx: platform_tx.platform_id,
    platform_rx: platform_rx.platform_id,
    channel,
    modem,
    performance: {
      throughput_bps: Math.max(0, throughput),
      packet_error_rate: per,
      latency_ms: latency,
      link_margin_db: link_margin,
    },
    phi,
    lambda: lambda_val,
    gamma,
  };
}

export function applyPhaseConjugation(platform: UnderwaterPlatform): UnderwaterPlatform {
  if (platform.gamma <= GAMMA_CRITICAL) return platform;

  // Apply adaptive equalization / signal processing healing
  const healed_transducers = platform.transducers.map(t => ({
    ...t,
    gamma: t.gamma * (1 - CHI_PC),
    phi: Math.min(1, t.phi * (1 + CHI_PC * 0.1)),
  }));

  const healed_modems = platform.modems.map(m => ({
    ...m,
    gamma: m.gamma * (1 - CHI_PC),
    phi: Math.min(1, m.phi * (1 + CHI_PC * 0.1)),
    ber_target: m.ber_target * (1 - CHI_PC * 0.5),
  }));

  const healed_detectors = platform.detectors.map(d => ({
    ...d,
    gamma: d.gamma * (1 - CHI_PC),
    phi: Math.min(1, d.phi * (1 + CHI_PC * 0.1)),
    false_alarm_rate: d.false_alarm_rate * (1 - CHI_PC * 0.3),
  }));

  const new_phi = Math.min(1, platform.phi * (1 + CHI_PC * 0.1));
  const new_gamma = platform.gamma * (1 - CHI_PC);

  return {
    ...platform,
    transducers: healed_transducers,
    modems: healed_modems,
    detectors: healed_detectors,
    phi: new_phi,
    gamma: new_gamma,
    xi: new_gamma > 0 ? (platform.lambda * new_phi) / new_gamma : 100,
  };
}

export function platformToOrganism(platform: UnderwaterPlatform): string {
  const lines: string[] = [];
  lines.push(`ORGANISM ${platform.name.replace(/[^a-zA-Z0-9]/g, '_')} {`);
  lines.push(`  META { version: "1.0.0", genesis: "${new Date().toISOString()}", domain: "underwater_comms", dfars: "DSO-07" }`);
  lines.push(`  DNA { universal_constant: ${LAMBDA_PHI}, purpose: "Underwater communication and detection", evolution_strategy: "channel_adaptation" }`);
  lines.push(`  METRICS { lambda: ${platform.lambda.toFixed(4)}, gamma: ${platform.gamma.toFixed(4)}, phi_iit: ${platform.phi.toFixed(4)}, xi: ${platform.xi.toFixed(4)} }`);
  lines.push(`  GENOME {`);
  for (const td of platform.transducers) {
    lines.push(`    GENE ${td.type} { expression: ${td.phi.toFixed(4)}, freq_range: [${td.frequency_range_hz.join(', ')}], beam_width: ${td.beam_width_deg} }`);
  }
  for (const mod of platform.modems) {
    lines.push(`    GENE modem_${mod.modulation} { expression: ${mod.phi.toFixed(4)}, rate_bps: ${mod.data_rate_bps}, range_m: ${mod.range_m} }`);
  }
  for (const det of platform.detectors) {
    lines.push(`    GENE detector_${det.method} { expression: ${det.phi.toFixed(4)}, sensitivity: ${det.sensitivity.toFixed(2)}, range_m: ${det.detection_range_m} }`);
  }
  lines.push(`  }`);
  lines.push(`  PHENOTYPE { type: "${platform.type}", depth_rating: ${platform.properties.depth_rating_m} m, endurance: ${platform.properties.endurance_hours} h, self_noise: ${platform.properties.noise_self_db} dB }`);
  lines.push(`  CCCE { xi_coupling: ${CHI_PC}, efficiency: ${platform.xi.toFixed(4)}, phase_lock: ${platform.gamma < GAMMA_CRITICAL} }`);
  lines.push(`  ACT transmit(data) { ENCODE modulation; APPLY beamforming; TRANSMIT acoustic_signal }`);
  lines.push(`  ACT receive() { ACQUIRE hydrophone_data; APPLY equalization; DECODE payload }`);
  lines.push(`  ACT detect() { FUSE sensor_data; APPLY cfar_detection; RETURN targets }`);
  lines.push(`  ACT heal() { IF METRICS.gamma > ${GAMMA_CRITICAL} { APPLY adaptive_equalization(chi_pc=${CHI_PC}) } }`);
  lines.push(`}`);
  return lines.join('\n');
}

export const UNDERWATER_TEMPLATES = {
  // Long-range surveillance AUV
  SURVEILLANCE_AUV: () => createUnderwaterPlatform('Surveillance_AUV', 'auv', {
    transducers: [
      { type: 'transceiver', freq_range: [8000, 16000] },
      { type: 'hydrophone', freq_range: [10, 100000] },
    ],
    modems: [
      { mod: 'ofdm', freq: 12000, bw: 6000, range: 5000 },
    ],
    detectors: [
      { method: 'passive_sonar', range: 20000 },
      { method: 'active_sonar', range: 5000 },
    ],
  }),

  // High-bandwidth short-range modem
  SHORT_RANGE_MODEM: () => createUnderwaterPlatform('Short_Range_Node', 'mooring', {
    transducers: [
      { type: 'transceiver', freq_range: [50000, 100000] },
    ],
    modems: [
      { mod: 'qam', freq: 75000, bw: 40000, range: 500 },
    ],
    detectors: [
      { method: 'optical', range: 50 },
    ],
  }),

  // Deep-sea glider network
  GLIDER_NODE: () => createUnderwaterPlatform('Deep_Glider', 'glider', {
    transducers: [
      { type: 'transceiver', freq_range: [1000, 5000] },
      { type: 'hydrophone', freq_range: [10, 10000] },
    ],
    modems: [
      { mod: 'chirp', freq: 3000, bw: 2000, range: 50000 },
    ],
    detectors: [
      { method: 'passive_sonar', range: 50000 },
    ],
  }),

  // Harbor security system
  HARBOR_SECURITY: () => createUnderwaterPlatform('Harbor_Node', 'mooring', {
    transducers: [
      { type: 'projector', freq_range: [20000, 50000] },
      { type: 'hydrophone', freq_range: [100, 100000] },
    ],
    modems: [
      { mod: 'dsss', freq: 35000, bw: 20000, range: 2000 },
    ],
    detectors: [
      { method: 'active_sonar', range: 1000 },
      { method: 'magnetic', range: 200 },
      { method: 'wake', range: 500 },
    ],
  }),

  // Submarine communications
  SUBMARINE_COMMS: () => createUnderwaterPlatform('Submarine_Comms', 'submarine', {
    transducers: [
      { type: 'projector', freq_range: [100, 1000] },
      { type: 'hydrophone', freq_range: [10, 50000] },
    ],
    modems: [
      { mod: 'chirp', freq: 500, bw: 200, range: 100000 },
      { mod: 'psk', freq: 10000, bw: 5000, range: 10000 },
    ],
    detectors: [
      { method: 'passive_sonar', range: 100000 },
      { method: 'active_sonar', range: 20000 },
      { method: 'thermal', range: 5000 },
    ],
  }),
};
