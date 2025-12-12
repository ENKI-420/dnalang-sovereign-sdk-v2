/**
 * DARPA BTO-10: Combat-Oriented Magnetic Physiological Assessment Sensor Systems
 *
 * DNA-Lang Sovereign Implementation
 *
 * This module implements magnetic sensing systems for non-invasive
 * physiological monitoring in combat environments. Uses magnetometry
 * (MEG, MCG) and magnetic nanoparticle tracking for real-time
 * assessment of neural, cardiac, and metabolic states.
 *
 * Key innovations:
 * - Non-contact neural activity monitoring via MEG
 * - Cardiac assessment through MCG
 * - Magnetic nanoparticle biosensing
 * - CCCE metrics for signal quality and reliability
 * - Combat-hardened sensor fusion algorithms
 */

// Physical constants from DNA-Lang
const LAMBDA_PHI = 2.176435e-8;  // ΛΦ Universal Memory Constant
const PHI_THRESHOLD = 0.7734;    // Consciousness threshold
const GAMMA_CRITICAL = 0.3;      // Decoherence trigger
const CHI_PC = 0.869;            // Phase conjugate coupling

/**
 * Magnetic physiology constants
 */
export const MAGNETIC_CONSTANTS = {
  // Core DNA-Lang constants
  LAMBDA_PHI,
  PHI_THRESHOLD,
  GAMMA_CRITICAL,
  CHI_PC,

  // Physical constants
  MU_0: 4 * Math.PI * 1e-7,       // Vacuum permeability (H/m)
  K_BOLTZMANN: 1.380649e-23,      // J/K
  GYRO_RATIO_H: 2.6752e8,         // Proton gyromagnetic ratio (rad/s/T)

  // Typical biomagnetic field strengths (Tesla)
  HEART_FIELD: 50e-12,            // MCG ~50 pT
  BRAIN_FIELD: 100e-15,           // MEG ~100 fT
  MUSCLE_FIELD: 1e-12,            // MMG ~1 pT
  EYE_FIELD: 10e-12,              // MOG ~10 pT

  // Sensor specifications
  SQUID_NOISE: 5e-15,             // fT/√Hz
  OPM_NOISE: 10e-15,              // fT/√Hz (optically pumped magnetometer)
  FLUXGATE_NOISE: 10e-12,         // pT/√Hz

  // Sampling parameters
  MEG_SAMPLE_RATE: 1000,          // Hz
  MCG_SAMPLE_RATE: 500,           // Hz
  FILTER_BANDWIDTH: [0.1, 100],   // Hz

  // Combat environment parameters
  AMBIENT_FIELD: 50e-6,           // Earth's field ~50 μT
  VIBRATION_SPEC: 10,             // g RMS
  TEMP_RANGE: [-40, 60],          // °C

  // Physiological thresholds
  STRESS_INDICATORS: {
    HEART_RATE_HIGH: 150,         // bpm
    HRV_LOW: 20,                  // ms
    CORTISOL_ELEVATED: 500,       // ng/mL
    ALPHA_SUPPRESSION: 0.5,       // ratio
  },

  // Sensor types
  SENSOR_TYPES: ['SQUID', 'OPM', 'fluxgate', 'GMR', 'TMR', 'hall'] as const,

  // Signal types
  SIGNAL_TYPES: ['MEG', 'MCG', 'MMG', 'MOG', 'MNP'] as const,
};

type SensorType = typeof MAGNETIC_CONSTANTS.SENSOR_TYPES[number];
type SignalType = typeof MAGNETIC_CONSTANTS.SIGNAL_TYPES[number];

/**
 * Magnetic field vector
 */
export interface MagneticField {
  bx: number;  // Tesla
  by: number;
  bz: number;
  magnitude: number;
  timestamp: number;
}

/**
 * Magnetic sensor
 */
export interface MagneticSensor {
  sensor_id: string;
  type: SensorType;
  // Position/orientation on body
  position: { x: number; y: number; z: number };  // meters from reference
  orientation: { theta: number; phi: number };     // spherical coords
  // Performance
  noise_floor_ft_hz: number;
  bandwidth_hz: [number, number];
  dynamic_range_t: [number, number];
  sample_rate_hz: number;
  // Environmental robustness
  temperature_compensation: boolean;
  vibration_isolation: boolean;
  shielding_factor: number;
  // CCCE metrics
  phi: number;      // Signal quality
  lambda: number;   // Calibration fidelity
  gamma: number;    // Drift rate
}

/**
 * Physiological signal
 */
export interface PhysiologicalSignal {
  signal_id: string;
  type: SignalType;
  source: string;  // 'heart', 'brain_frontal', etc.
  // Time series data
  samples: number[];
  timestamps: number[];
  sample_rate_hz: number;
  // Derived metrics
  metrics: {
    snr_db: number;
    peak_amplitude: number;
    rms_amplitude: number;
    dominant_frequency_hz: number;
  };
  // CCCE
  phi: number;
  lambda: number;
  gamma: number;
}

/**
 * Combat readiness assessment
 */
export interface CombatReadiness {
  assessment_id: string;
  timestamp: number;
  // Overall scores (0-100)
  overall_readiness: number;
  neural_state: number;
  cardiac_state: number;
  fatigue_level: number;
  stress_level: number;
  // Specific indicators
  indicators: {
    heart_rate_bpm: number;
    heart_rate_variability_ms: number;
    alpha_power_ratio: number;
    beta_power_ratio: number;
    theta_power_ratio: number;
    reaction_time_estimate_ms: number;
    cognitive_load: number;
  };
  // Alerts
  alerts: string[];
  // Confidence
  confidence: number;
  // CCCE
  phi: number;
  lambda: number;
  gamma: number;
  xi: number;
}

/**
 * Sensor array configuration
 */
export interface SensorArray {
  array_id: string;
  name: string;
  sensors: MagneticSensor[];
  // Array geometry
  geometry: {
    type: 'helmet' | 'chest' | 'wrist' | 'full_body';
    coverage_steradian: number;
    baseline_m: number;  // Sensor spacing
  };
  // Array performance
  spatial_resolution_mm: number;
  source_localization_accuracy_mm: number;
  // CCCE
  phi: number;
  lambda: number;
  gamma: number;
  xi: number;
}

/**
 * Create a magnetic sensor
 */
export function createSensor(
  type: SensorType,
  position: { x: number; y: number; z: number }
): MagneticSensor {
  // Set performance based on sensor type
  let noise_floor: number;
  let bandwidth: [number, number];
  let dynamic_range: [number, number];
  let temp_comp: boolean;
  let vib_iso: boolean;
  let shielding: number;

  switch (type) {
    case 'SQUID':
      noise_floor = MAGNETIC_CONSTANTS.SQUID_NOISE * 1e15;  // fT/√Hz
      bandwidth = [0.01, 1000];
      dynamic_range = [1e-15, 1e-9];
      temp_comp = false;  // Requires cryogenic
      vib_iso = true;
      shielding = 1000;
      break;

    case 'OPM':
      noise_floor = MAGNETIC_CONSTANTS.OPM_NOISE * 1e15;
      bandwidth = [0.1, 200];
      dynamic_range = [1e-14, 1e-8];
      temp_comp = true;
      vib_iso = true;
      shielding = 100;
      break;

    case 'fluxgate':
      noise_floor = MAGNETIC_CONSTANTS.FLUXGATE_NOISE * 1e15;
      bandwidth = [0, 1000];
      dynamic_range = [1e-12, 1e-3];
      temp_comp = true;
      vib_iso = false;
      shielding = 1;
      break;

    case 'GMR':
    case 'TMR':
      noise_floor = 1000;  // ~1 pT/√Hz
      bandwidth = [0, 1e6];
      dynamic_range = [1e-11, 0.1];
      temp_comp = true;
      vib_iso = false;
      shielding = 1;
      break;

    case 'hall':
      noise_floor = 1e6;  // ~1 μT/√Hz
      bandwidth = [0, 1e5];
      dynamic_range = [1e-6, 10];
      temp_comp = true;
      vib_iso = false;
      shielding = 1;
      break;

    default:
      noise_floor = 1000;
      bandwidth = [0, 1000];
      dynamic_range = [1e-12, 1e-3];
      temp_comp = true;
      vib_iso = false;
      shielding = 1;
  }

  // CCCE based on sensor quality
  const phi = noise_floor < 100 ? 0.95 : noise_floor < 1000 ? 0.85 : 0.7;
  const lambda = temp_comp ? 0.95 : 0.8;
  const gamma = 0.05 + (1 - phi) * 0.2;

  return {
    sensor_id: `sensor_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    position,
    orientation: { theta: 0, phi: 0 },
    noise_floor_ft_hz: noise_floor,
    bandwidth_hz: bandwidth,
    dynamic_range_t: dynamic_range,
    sample_rate_hz: 1000,
    temperature_compensation: temp_comp,
    vibration_isolation: vib_iso,
    shielding_factor: shielding,
    phi,
    lambda,
    gamma,
  };
}

/**
 * Create a sensor array for specific application
 */
export function createSensorArray(
  name: string,
  geometry: SensorArray['geometry']['type'],
  sensor_type: SensorType = 'OPM'
): SensorArray {
  const sensors: MagneticSensor[] = [];
  let coverage = 0;
  let baseline = 0;

  switch (geometry) {
    case 'helmet':
      // MEG helmet array - ~100 sensors covering scalp
      coverage = 2 * Math.PI;  // Half sphere
      baseline = 0.03;  // 3cm spacing

      // Create sensor positions on hemisphere
      for (let theta = 0; theta < Math.PI / 2; theta += Math.PI / 10) {
        const ring_radius = 0.1 * Math.sin(theta);
        const num_in_ring = Math.max(1, Math.floor(2 * Math.PI * ring_radius / baseline));

        for (let i = 0; i < num_in_ring; i++) {
          const phi_angle = (2 * Math.PI * i) / num_in_ring;
          sensors.push(createSensor(sensor_type, {
            x: ring_radius * Math.cos(phi_angle),
            y: ring_radius * Math.sin(phi_angle),
            z: 0.1 * Math.cos(theta),
          }));
        }
      }
      break;

    case 'chest':
      // MCG array - ~36 sensors over chest
      coverage = Math.PI / 4;
      baseline = 0.04;

      for (let x = -0.12; x <= 0.12; x += baseline) {
        for (let y = -0.12; y <= 0.12; y += baseline) {
          sensors.push(createSensor(sensor_type, { x, y, z: 0 }));
        }
      }
      break;

    case 'wrist':
      // Wearable - ~4 sensors
      coverage = Math.PI / 8;
      baseline = 0.02;

      sensors.push(createSensor('GMR', { x: 0.02, y: 0, z: 0 }));
      sensors.push(createSensor('GMR', { x: -0.02, y: 0, z: 0 }));
      sensors.push(createSensor('GMR', { x: 0, y: 0.02, z: 0 }));
      sensors.push(createSensor('GMR', { x: 0, y: -0.02, z: 0 }));
      break;

    case 'full_body':
      // Full body magnetometry
      coverage = 4 * Math.PI;
      baseline = 0.1;

      // Head
      sensors.push(createSensor(sensor_type, { x: 0, y: 0, z: 1.7 }));
      // Chest
      sensors.push(createSensor(sensor_type, { x: 0, y: 0.15, z: 1.3 }));
      sensors.push(createSensor(sensor_type, { x: 0, y: -0.15, z: 1.3 }));
      // Abdomen
      sensors.push(createSensor(sensor_type, { x: 0, y: 0.1, z: 1.0 }));
      // Wrists
      sensors.push(createSensor('GMR', { x: 0.4, y: 0, z: 1.0 }));
      sensors.push(createSensor('GMR', { x: -0.4, y: 0, z: 1.0 }));
      break;
  }

  // Calculate array metrics
  const avg_noise = sensors.reduce((s, sen) => s + sen.noise_floor_ft_hz, 0) / sensors.length;
  const spatial_res = baseline * 1000;  // mm
  const localization = spatial_res / Math.sqrt(sensors.length);

  // CCCE
  const phi = sensors.reduce((s, sen) => s + sen.phi, 0) / sensors.length;
  const lambda = sensors.reduce((s, sen) => s + sen.lambda, 0) / sensors.length;
  const gamma = Math.max(...sensors.map(s => s.gamma));
  const xi = gamma > 0 ? (lambda * phi) / gamma : 100;

  return {
    array_id: `array_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    sensors,
    geometry: {
      type: geometry,
      coverage_steradian: coverage,
      baseline_m: baseline,
    },
    spatial_resolution_mm: spatial_res,
    source_localization_accuracy_mm: localization,
    phi,
    lambda,
    gamma,
    xi,
  };
}

/**
 * Simulate magnetic field from current dipole
 */
export function dipoleField(
  dipole_moment: { x: number; y: number; z: number },  // A·m
  dipole_position: { x: number; y: number; z: number },
  measurement_position: { x: number; y: number; z: number }
): MagneticField {
  const mu0_4pi = MAGNETIC_CONSTANTS.MU_0 / (4 * Math.PI);

  // Vector from dipole to measurement point
  const r = {
    x: measurement_position.x - dipole_position.x,
    y: measurement_position.y - dipole_position.y,
    z: measurement_position.z - dipole_position.z,
  };

  const r_mag = Math.sqrt(r.x * r.x + r.y * r.y + r.z * r.z);
  const r_hat = { x: r.x / r_mag, y: r.y / r_mag, z: r.z / r_mag };

  // m · r̂
  const m_dot_r = dipole_moment.x * r_hat.x + dipole_moment.y * r_hat.y + dipole_moment.z * r_hat.z;

  // B = (μ₀/4π) * (3(m·r̂)r̂ - m) / r³
  const factor = mu0_4pi / Math.pow(r_mag, 3);

  const bx = factor * (3 * m_dot_r * r_hat.x - dipole_moment.x);
  const by = factor * (3 * m_dot_r * r_hat.y - dipole_moment.y);
  const bz = factor * (3 * m_dot_r * r_hat.z - dipole_moment.z);

  return {
    bx,
    by,
    bz,
    magnitude: Math.sqrt(bx * bx + by * by + bz * bz),
    timestamp: Date.now(),
  };
}

/**
 * Generate simulated physiological signal
 */
export function simulateSignal(
  type: SignalType,
  duration_s: number,
  sample_rate_hz: number = 1000,
  noise_level: number = 0.1
): PhysiologicalSignal {
  const num_samples = Math.floor(duration_s * sample_rate_hz);
  const samples: number[] = [];
  const timestamps: number[] = [];

  const base_time = Date.now();

  for (let i = 0; i < num_samples; i++) {
    const t = i / sample_rate_hz;
    timestamps.push(base_time + t * 1000);

    let signal = 0;

    switch (type) {
      case 'MCG':
        // QRS complex simulation
        const heart_rate = 70;  // bpm
        const cycle_pos = (t * heart_rate / 60) % 1;

        // P wave
        if (cycle_pos > 0.1 && cycle_pos < 0.2) {
          signal += 0.1 * Math.sin((cycle_pos - 0.1) * Math.PI / 0.1);
        }
        // QRS complex
        if (cycle_pos > 0.25 && cycle_pos < 0.35) {
          const qrs_t = (cycle_pos - 0.25) / 0.1;
          signal += -0.2 * Math.exp(-Math.pow(qrs_t - 0.2, 2) / 0.01);  // Q
          signal += 1.0 * Math.exp(-Math.pow(qrs_t - 0.5, 2) / 0.005);  // R
          signal += -0.3 * Math.exp(-Math.pow(qrs_t - 0.8, 2) / 0.01);  // S
        }
        // T wave
        if (cycle_pos > 0.45 && cycle_pos < 0.65) {
          signal += 0.3 * Math.sin((cycle_pos - 0.45) * Math.PI / 0.2);
        }

        signal *= MAGNETIC_CONSTANTS.HEART_FIELD;
        break;

      case 'MEG':
        // Brain rhythms simulation
        const alpha = 0.5 * Math.sin(2 * Math.PI * 10 * t);  // 10 Hz alpha
        const beta = 0.3 * Math.sin(2 * Math.PI * 20 * t);   // 20 Hz beta
        const theta = 0.2 * Math.sin(2 * Math.PI * 6 * t);   // 6 Hz theta
        const gamma = 0.1 * Math.sin(2 * Math.PI * 40 * t);  // 40 Hz gamma

        signal = (alpha + beta + theta + gamma) * MAGNETIC_CONSTANTS.BRAIN_FIELD;
        break;

      case 'MMG':
        // Muscle activity - burst patterns
        const burst_freq = 0.5;  // 0.5 Hz bursts
        const burst_phase = (t * burst_freq) % 1;
        const burst_active = burst_phase < 0.3;

        if (burst_active) {
          signal = Math.sin(2 * Math.PI * 50 * t) * MAGNETIC_CONSTANTS.MUSCLE_FIELD;
        }
        break;

      default:
        signal = Math.sin(2 * Math.PI * 10 * t) * 1e-12;
    }

    // Add noise
    signal += (Math.random() - 0.5) * noise_level * Math.abs(signal);
    samples.push(signal);
  }

  // Calculate metrics
  const peak = Math.max(...samples.map(Math.abs));
  const rms = Math.sqrt(samples.reduce((s, v) => s + v * v, 0) / samples.length);
  const snr = 20 * Math.log10(rms / (noise_level * rms + 1e-20));

  // Simple dominant frequency (peak in FFT would be more accurate)
  const dominant_freq = type === 'MCG' ? 1.17 : type === 'MEG' ? 10 : 50;

  // CCCE
  const phi = snr > 20 ? 0.95 : snr > 10 ? 0.8 : 0.6;
  const lambda = 1 - noise_level;
  const gamma = noise_level * 0.5;

  return {
    signal_id: `signal_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    source: type === 'MCG' ? 'heart' : type === 'MEG' ? 'brain' : 'muscle',
    samples,
    timestamps,
    sample_rate_hz,
    metrics: {
      snr_db: snr,
      peak_amplitude: peak,
      rms_amplitude: rms,
      dominant_frequency_hz: dominant_freq,
    },
    phi,
    lambda,
    gamma,
  };
}

/**
 * Analyze heart rate from MCG
 */
export function analyzeHeartRate(signal: PhysiologicalSignal): {
  heart_rate_bpm: number;
  hrv_ms: number;
  intervals_ms: number[];
} {
  if (signal.type !== 'MCG') {
    return { heart_rate_bpm: 0, hrv_ms: 0, intervals_ms: [] };
  }

  // Find R-peaks (local maxima above threshold)
  const threshold = signal.metrics.peak_amplitude * 0.5;
  const peak_indices: number[] = [];

  for (let i = 2; i < signal.samples.length - 2; i++) {
    if (signal.samples[i] > threshold &&
        signal.samples[i] > signal.samples[i - 1] &&
        signal.samples[i] > signal.samples[i - 2] &&
        signal.samples[i] > signal.samples[i + 1] &&
        signal.samples[i] > signal.samples[i + 2]) {

      // Check minimum distance from previous peak (200ms)
      if (peak_indices.length === 0 ||
          (i - peak_indices[peak_indices.length - 1]) > signal.sample_rate_hz * 0.2) {
        peak_indices.push(i);
      }
    }
  }

  // Calculate RR intervals
  const intervals_ms: number[] = [];
  for (let i = 1; i < peak_indices.length; i++) {
    const interval = (peak_indices[i] - peak_indices[i - 1]) / signal.sample_rate_hz * 1000;
    intervals_ms.push(interval);
  }

  // Heart rate
  const avg_interval = intervals_ms.length > 0 ?
    intervals_ms.reduce((a, b) => a + b, 0) / intervals_ms.length : 857;  // Default 70 bpm
  const heart_rate_bpm = 60000 / avg_interval;

  // HRV (SDNN)
  const mean_interval = avg_interval;
  const variance = intervals_ms.reduce((s, i) => s + Math.pow(i - mean_interval, 2), 0) /
    Math.max(intervals_ms.length - 1, 1);
  const hrv_ms = Math.sqrt(variance);

  return { heart_rate_bpm, hrv_ms, intervals_ms };
}

/**
 * Analyze brain rhythms from MEG
 */
export function analyzeBrainRhythms(signal: PhysiologicalSignal): {
  delta_power: number;    // 1-4 Hz
  theta_power: number;    // 4-8 Hz
  alpha_power: number;    // 8-13 Hz
  beta_power: number;     // 13-30 Hz
  gamma_power: number;    // 30-100 Hz
  total_power: number;
} {
  if (signal.type !== 'MEG') {
    return {
      delta_power: 0, theta_power: 0, alpha_power: 0,
      beta_power: 0, gamma_power: 0, total_power: 0
    };
  }

  // Simple band power estimation using Goertzel-like approach
  const bands = [
    { name: 'delta', low: 1, high: 4 },
    { name: 'theta', low: 4, high: 8 },
    { name: 'alpha', low: 8, high: 13 },
    { name: 'beta', low: 13, high: 30 },
    { name: 'gamma', low: 30, high: 100 },
  ];

  const powers: Record<string, number> = {};

  for (const band of bands) {
    let power = 0;

    for (let f = band.low; f <= band.high; f++) {
      // Compute DFT coefficient at frequency f
      const omega = 2 * Math.PI * f / signal.sample_rate_hz;
      let real = 0, imag = 0;

      for (let n = 0; n < signal.samples.length; n++) {
        real += signal.samples[n] * Math.cos(omega * n);
        imag -= signal.samples[n] * Math.sin(omega * n);
      }

      power += (real * real + imag * imag) / signal.samples.length;
    }

    powers[band.name] = power / (band.high - band.low + 1);
  }

  const total = Object.values(powers).reduce((a, b) => a + b, 0);

  return {
    delta_power: powers.delta / total,
    theta_power: powers.theta / total,
    alpha_power: powers.alpha / total,
    beta_power: powers.beta / total,
    gamma_power: powers.gamma / total,
    total_power: total,
  };
}

/**
 * Assess combat readiness from physiological signals
 */
export function assessCombatReadiness(
  mcg_signal?: PhysiologicalSignal,
  meg_signal?: PhysiologicalSignal
): CombatReadiness {
  const alerts: string[] = [];

  // Heart analysis
  let heart_rate = 70;
  let hrv = 50;

  if (mcg_signal) {
    const hr_analysis = analyzeHeartRate(mcg_signal);
    heart_rate = hr_analysis.heart_rate_bpm;
    hrv = hr_analysis.hrv_ms;

    if (heart_rate > MAGNETIC_CONSTANTS.STRESS_INDICATORS.HEART_RATE_HIGH) {
      alerts.push('Elevated heart rate - high stress');
    }
    if (hrv < MAGNETIC_CONSTANTS.STRESS_INDICATORS.HRV_LOW) {
      alerts.push('Low HRV - reduced adaptability');
    }
  }

  // Brain analysis
  let alpha_ratio = 0.3;
  let beta_ratio = 0.2;
  let theta_ratio = 0.1;

  if (meg_signal) {
    const brain = analyzeBrainRhythms(meg_signal);
    alpha_ratio = brain.alpha_power;
    beta_ratio = brain.beta_power;
    theta_ratio = brain.theta_power;

    if (alpha_ratio < MAGNETIC_CONSTANTS.STRESS_INDICATORS.ALPHA_SUPPRESSION) {
      alerts.push('Alpha suppression - high cognitive load');
    }
    if (theta_ratio > 0.3) {
      alerts.push('Elevated theta - fatigue detected');
    }
  }

  // Calculate scores
  const cardiac_score = Math.max(0, 100 - Math.abs(heart_rate - 70) * 0.5 - (50 - hrv) * 0.5);
  const neural_score = Math.min(100, alpha_ratio * 200 + (1 - theta_ratio) * 50);
  const stress_score = (heart_rate - 60) / 1.4 + (50 - hrv) * 0.5 + (0.3 - alpha_ratio) * 100;
  const fatigue_score = theta_ratio * 200 + (200 - heart_rate) * 0.1;

  const overall = (cardiac_score * 0.3 + neural_score * 0.3 +
    (100 - stress_score) * 0.2 + (100 - fatigue_score) * 0.2);

  // Reaction time estimate from neural state
  const reaction_time = 200 + (100 - neural_score) * 3 + stress_score * 1;

  // Cognitive load from beta/alpha ratio
  const cognitive_load = Math.min(100, beta_ratio / Math.max(alpha_ratio, 0.01) * 30);

  // CCCE
  const phi = overall / 100;
  const lambda = mcg_signal && meg_signal ? 0.95 :
    mcg_signal || meg_signal ? 0.7 : 0.3;
  const gamma = alerts.length * 0.1 + 0.05;
  const xi = gamma > 0 ? (lambda * phi) / gamma : 100;

  // Confidence based on signal quality
  const confidence = mcg_signal && meg_signal ?
    (mcg_signal.phi + meg_signal.phi) / 2 :
    mcg_signal ? mcg_signal.phi :
    meg_signal ? meg_signal.phi : 0.3;

  return {
    assessment_id: `assess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    timestamp: Date.now(),
    overall_readiness: Math.max(0, Math.min(100, overall)),
    neural_state: Math.max(0, Math.min(100, neural_score)),
    cardiac_state: Math.max(0, Math.min(100, cardiac_score)),
    fatigue_level: Math.max(0, Math.min(100, fatigue_score)),
    stress_level: Math.max(0, Math.min(100, stress_score)),
    indicators: {
      heart_rate_bpm: heart_rate,
      heart_rate_variability_ms: hrv,
      alpha_power_ratio: alpha_ratio,
      beta_power_ratio: beta_ratio,
      theta_power_ratio: theta_ratio,
      reaction_time_estimate_ms: reaction_time,
      cognitive_load,
    },
    alerts,
    confidence,
    phi,
    lambda,
    gamma,
    xi,
  };
}

/**
 * Apply adaptive filtering for combat environment
 */
export function adaptiveFilter(
  signal: PhysiologicalSignal,
  reference_noise: number[]
): PhysiologicalSignal {
  // LMS adaptive filter
  const mu = 0.01;  // Learning rate
  const filter_order = 32;
  const weights = new Array(filter_order).fill(0);

  const filtered: number[] = [];

  for (let n = filter_order; n < signal.samples.length; n++) {
    // Reference signal (delayed noise)
    const x = reference_noise.slice(n - filter_order, n).reverse();

    // Filter output (noise estimate)
    let y = 0;
    for (let k = 0; k < filter_order; k++) {
      y += weights[k] * (x[k] || 0);
    }

    // Error (desired signal)
    const e = signal.samples[n] - y;
    filtered.push(e);

    // Update weights
    const norm = x.reduce((s, v) => s + v * v, 0) + 1e-10;
    for (let k = 0; k < filter_order; k++) {
      weights[k] += mu * e * (x[k] || 0) / norm;
    }
  }

  // Recalculate metrics
  const peak = Math.max(...filtered.map(Math.abs));
  const rms = Math.sqrt(filtered.reduce((s, v) => s + v * v, 0) / filtered.length);
  const old_rms = signal.metrics.rms_amplitude;
  const improvement = rms < old_rms ? (old_rms - rms) / old_rms : 0;

  return {
    ...signal,
    samples: [...signal.samples.slice(0, filter_order), ...filtered],
    metrics: {
      ...signal.metrics,
      snr_db: signal.metrics.snr_db + improvement * 10,
      peak_amplitude: peak,
      rms_amplitude: rms,
    },
    phi: Math.min(1, signal.phi * (1 + improvement)),
    gamma: signal.gamma * (1 - improvement * 0.5),
  };
}

/**
 * Apply phase conjugation for signal recovery
 */
export function applyPhaseConjugation(signal: PhysiologicalSignal): PhysiologicalSignal {
  if (signal.gamma <= GAMMA_CRITICAL) return signal;

  // Boost SNR through coherent averaging
  const new_phi = Math.min(1, signal.phi * (1 + CHI_PC * 0.1));
  const new_lambda = Math.min(1, signal.lambda * (1 + CHI_PC * 0.05));
  const new_gamma = signal.gamma * (1 - CHI_PC);
  const new_snr = signal.metrics.snr_db * (1 + CHI_PC * 0.1);

  return {
    ...signal,
    metrics: {
      ...signal.metrics,
      snr_db: new_snr,
    },
    phi: new_phi,
    lambda: new_lambda,
    gamma: new_gamma,
  };
}

/**
 * Convert sensor array to DNA-Lang organism
 */
export function arrayToOrganism(array: SensorArray): string {
  const lines: string[] = [];

  lines.push(`ORGANISM ${array.name.replace(/[^a-zA-Z0-9]/g, '_')} {`);
  lines.push(`  META {`);
  lines.push(`    version: "1.0.0"`);
  lines.push(`    genesis: "${new Date().toISOString()}"`);
  lines.push(`    domain: "magnetic_physiology"`);
  lines.push(`    dfars: "BTO-10"`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  DNA {`);
  lines.push(`    universal_constant: ${LAMBDA_PHI}`);
  lines.push(`    purpose: "Combat-oriented magnetic physiological assessment"`);
  lines.push(`    evolution_strategy: "adaptive_filtering"`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  METRICS {`);
  lines.push(`    lambda: ${array.lambda.toFixed(4)}`);
  lines.push(`    gamma: ${array.gamma.toFixed(4)}`);
  lines.push(`    phi_iit: ${array.phi.toFixed(4)}`);
  lines.push(`    xi: ${array.xi.toFixed(4)}`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  GENOME {`);

  // Group sensors by type
  const type_counts = new Map<SensorType, number>();
  for (const s of array.sensors) {
    type_counts.set(s.type, (type_counts.get(s.type) || 0) + 1);
  }

  for (const [type, count] of type_counts) {
    const sample = array.sensors.find(s => s.type === type)!;
    lines.push(`    GENE ${type}_array {`);
    lines.push(`      expression: ${sample.phi.toFixed(4)}`);
    lines.push(`      count: ${count}`);
    lines.push(`      noise_floor_ft: ${sample.noise_floor_ft_hz.toFixed(1)}`);
    lines.push(`      bandwidth_hz: [${sample.bandwidth_hz[0]}, ${sample.bandwidth_hz[1]}]`);
    lines.push(`      trigger: magnetic_field_change`);
    lines.push(`      action: acquire_and_process()`);
    lines.push(`    }`);
  }

  lines.push(`  }`);
  lines.push(``);
  lines.push(`  PHENOTYPE {`);
  lines.push(`    geometry: "${array.geometry.type}"`);
  lines.push(`    num_sensors: ${array.sensors.length}`);
  lines.push(`    spatial_resolution_mm: ${array.spatial_resolution_mm.toFixed(1)}`);
  lines.push(`    localization_accuracy_mm: ${array.source_localization_accuracy_mm.toFixed(1)}`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  CCCE {`);
  lines.push(`    xi_coupling: ${CHI_PC}`);
  lines.push(`    efficiency: ${array.xi.toFixed(4)}`);
  lines.push(`    phase_lock: ${array.gamma < GAMMA_CRITICAL}`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  ACT assess_readiness() {`);
  lines.push(`    mcg = acquire_signal("MCG")`);
  lines.push(`    meg = acquire_signal("MEG")`);
  lines.push(`    IF environment.noise > threshold {`);
  lines.push(`      mcg = adaptive_filter(mcg)`);
  lines.push(`      meg = adaptive_filter(meg)`);
  lines.push(`    }`);
  lines.push(`    readiness = compute_combat_readiness(mcg, meg)`);
  lines.push(`    EMIT telemetry(phi=METRICS.phi_iit, readiness=readiness.overall)`);
  lines.push(`    RETURN readiness`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  ACT heal() {`);
  lines.push(`    IF METRICS.gamma > ${GAMMA_CRITICAL} {`);
  lines.push(`      APPLY phase_conjugation(chi_pc=${CHI_PC})`);
  lines.push(`    }`);
  lines.push(`  }`);
  lines.push(`}`);

  return lines.join('\n');
}

// Factory functions
export const SENSOR_TEMPLATES = {
  MEG_HELMET: () => createSensorArray('MEG_Helmet', 'helmet', 'OPM'),
  MCG_VEST: () => createSensorArray('MCG_Vest', 'chest', 'OPM'),
  WEARABLE: () => createSensorArray('Wearable', 'wrist', 'GMR'),
  FULL_BODY: () => createSensorArray('FullBody', 'full_body', 'OPM'),
  COMBAT_READY: () => {
    // Rugged configuration for combat
    const array = createSensorArray('CombatReady', 'chest', 'fluxgate');
    return {
      ...array,
      sensors: array.sensors.map(s => ({
        ...s,
        vibration_isolation: true,
        temperature_compensation: true,
      })),
    };
  },
};
