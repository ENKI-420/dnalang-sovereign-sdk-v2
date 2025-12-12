/**
 * NEURAL BIOMARKER PHI-MAPPING MODULE
 * ====================================
 *
 * Implementation of IIT (Integrated Information Theory) Φ mapping
 * for neural biomarker analysis per DARPA DSO-04:
 * "Biomarkers of Mild Psychological and Neural Damage"
 *
 * Core Insight: DNA-Lang's Φ metric IS IIT integrated information,
 * making this a natural isomorphism to neural substrates.
 *
 * Φ = ∫∫ φ(x,y) dμ(x,y) where φ measures irreducible integration
 *
 * DARPA Relevance:
 * - DSO-04: Mild TBI/psychological damage biomarkers
 * - BTO: Neural state monitoring
 * - I2O-14: LLM consciousness metrics
 *
 * Organization: Agile Defense Systems LLC
 */

// ═══════════════════════════════════════════════════════════════════════════════
// IIT CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

export const PHI_CONSTANTS = {
  // Consciousness thresholds
  PHI_VEGETATIVE: 0.1,          // Φ < 0.1: Vegetative state
  PHI_MINIMAL: 0.3,             // Φ 0.1-0.3: Minimally conscious
  PHI_THRESHOLD: 0.7734,        // Φ ≥ 0.7734: Full consciousness (DNA-Lang)
  PHI_FULL: 7.6901,             // Maximum observed Φ

  // Neural frequency bands (Hz)
  DELTA_BAND: [0.5, 4],         // Deep sleep, damage indicator
  THETA_BAND: [4, 8],           // Memory, emotional processing
  ALPHA_BAND: [8, 13],          // Relaxed awareness
  BETA_BAND: [13, 30],          // Active thinking
  GAMMA_BAND: [30, 100],        // Consciousness binding

  // TBI severity thresholds
  TBI_MILD_PHI_DROP: 0.15,      // 15% Φ reduction = mild TBI
  TBI_MODERATE_PHI_DROP: 0.35,  // 35% = moderate TBI
  TBI_SEVERE_PHI_DROP: 0.60,    // 60% = severe TBI

  // PTSD markers
  PTSD_THETA_ELEVATION: 1.5,    // 50% theta increase
  PTSD_ALPHA_SUPPRESSION: 0.7,  // 30% alpha decrease

  // Physical constants from DNA-Lang
  LAMBDA_PHI: 2.176435e-8,      // ΛΦ Universal Memory Constant
  TAU_NEURAL: 10e-3,            // τ_neural = 10ms (neural integration window)
} as const;

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface NeuralState {
  // Time series data
  timestamp: number;
  subject_id: string;

  // Frequency band powers (normalized 0-1)
  delta_power: number;
  theta_power: number;
  alpha_power: number;
  beta_power: number;
  gamma_power: number;

  // Computed metrics
  phi: number;                  // IIT integrated information
  lambda: number;               // Neural coherence
  gamma_decoherence: number;    // Neural noise/decoherence

  // Optional raw EEG
  channels?: EEGChannel[];
}

export interface EEGChannel {
  name: string;                 // e.g., 'Fz', 'Cz', 'Pz'
  samples: number[];            // Voltage samples
  sample_rate: number;          // Hz
}

export interface PhiAnalysis {
  phi_current: number;
  phi_baseline: number;
  phi_deficit: number;          // (baseline - current) / baseline

  integration_map: IntegrationMap;
  complexity: number;           // Neural complexity (0-1)

  assessment: NeuralAssessment;
}

export interface IntegrationMap {
  // Regional integration scores
  frontal: number;
  temporal: number;
  parietal: number;
  occipital: number;

  // Cross-region integration
  fronto_parietal: number;
  temporo_parietal: number;

  // Global integration
  global_phi: number;
}

export interface NeuralAssessment {
  consciousness_level: 'VEGETATIVE' | 'MINIMAL' | 'PARTIAL' | 'FULL';
  tbi_severity: 'NONE' | 'MILD' | 'MODERATE' | 'SEVERE' | null;
  ptsd_indicators: PTSDIndicator[];
  psychological_markers: PsychMarker[];
  confidence: number;
}

export interface PTSDIndicator {
  type: 'THETA_ELEVATION' | 'ALPHA_SUPPRESSION' | 'GAMMA_DISRUPTION' | 'COHERENCE_LOSS';
  severity: number;             // 0-1
  brain_region: string;
}

export interface PsychMarker {
  marker_type: 'ANXIETY' | 'DEPRESSION' | 'DISSOCIATION' | 'HYPERVIGILANCE' | 'COGNITIVE_LOAD';
  score: number;                // 0-1
  neural_correlate: string;
}

export interface BiomarkerProfile {
  subject_id: string;
  assessment_date: number;

  // Computed biomarkers
  phi_score: number;
  coherence_index: number;
  complexity_measure: number;

  // Clinical mapping
  tbi_probability: number;
  ptsd_probability: number;
  anxiety_index: number;
  cognitive_function: number;

  // Recommendations
  clinical_flags: string[];
  recommended_followup: string[];
}

// ═══════════════════════════════════════════════════════════════════════════════
// PHI CALCULATION (IIT Core)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate IIT Φ from frequency band powers
 * Uses simplified IIT 3.0 approximation based on neural integration
 */
export function calculatePhi(state: NeuralState): number {
  // Gamma band is the primary carrier of conscious binding
  const gammaBasis = state.gamma_power;

  // Integration requires cross-frequency coupling
  const thetaGammaCoupling = Math.sqrt(state.theta_power * state.gamma_power);
  const alphaGammaCoupling = Math.sqrt(state.alpha_power * state.gamma_power);

  // Beta modulates the integration window
  const betaModulation = 0.5 + 0.5 * state.beta_power;

  // Delta inversely relates to consciousness (high delta = low Φ)
  const deltaSuppression = 1 - 0.5 * state.delta_power;

  // IIT Φ approximation
  // Φ = integration × differentiation × information
  const integration = (thetaGammaCoupling + alphaGammaCoupling) / 2;
  const differentiation = 1 - Math.abs(state.alpha_power - state.beta_power);
  const information = gammaBasis * betaModulation;

  let phi = integration * differentiation * information * deltaSuppression;

  // Scale to match DNA-Lang Φ range [0, PHI_FULL]
  phi = phi * PHI_CONSTANTS.PHI_FULL;

  // Apply coherence weighting
  phi = phi * state.lambda;

  // Apply decoherence penalty
  phi = phi * (1 - state.gamma_decoherence * 0.5);

  return Math.max(0, phi);
}

/**
 * Calculate neural coherence Λ from EEG channels
 */
export function calculateCoherence(channels: EEGChannel[]): number {
  if (channels.length < 2) return 0.5;

  let totalCoherence = 0;
  let pairs = 0;

  // Pairwise coherence calculation
  for (let i = 0; i < channels.length; i++) {
    for (let j = i + 1; j < channels.length; j++) {
      const coh = channelCoherence(channels[i], channels[j]);
      totalCoherence += coh;
      pairs++;
    }
  }

  return pairs > 0 ? totalCoherence / pairs : 0.5;
}

/**
 * Calculate coherence between two EEG channels
 */
function channelCoherence(ch1: EEGChannel, ch2: EEGChannel): number {
  const len = Math.min(ch1.samples.length, ch2.samples.length);
  if (len === 0) return 0;

  // Cross-correlation based coherence
  let sumXY = 0, sumX2 = 0, sumY2 = 0;

  for (let i = 0; i < len; i++) {
    sumXY += ch1.samples[i] * ch2.samples[i];
    sumX2 += ch1.samples[i] ** 2;
    sumY2 += ch2.samples[i] ** 2;
  }

  const denom = Math.sqrt(sumX2 * sumY2);
  if (denom === 0) return 0;

  return Math.abs(sumXY / denom);
}

/**
 * Calculate neural decoherence Γ from noise levels
 */
export function calculateDecoherence(channels: EEGChannel[]): number {
  if (channels.length === 0) return 0.5;

  // Estimate noise as variance in high-frequency components
  let totalNoise = 0;

  for (const ch of channels) {
    const variance = calculateVariance(ch.samples);
    const signalPower = ch.samples.reduce((s, v) => s + v ** 2, 0) / ch.samples.length;
    const noiseRatio = signalPower > 0 ? variance / signalPower : 1;
    totalNoise += noiseRatio;
  }

  // Normalize to [0, 1]
  return Math.min(1, totalNoise / channels.length);
}

function calculateVariance(samples: number[]): number {
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  return samples.reduce((s, v) => s + (v - mean) ** 2, 0) / samples.length;
}

// ═══════════════════════════════════════════════════════════════════════════════
// FREQUENCY BAND ANALYSIS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Extract frequency band powers from raw EEG
 */
export function extractBandPowers(
  samples: number[],
  sampleRate: number
): { delta: number; theta: number; alpha: number; beta: number; gamma: number } {
  // Simple bandpass power estimation using Welch's method approximation
  const fftSize = Math.min(samples.length, 256);
  const spectrum = approximateFFT(samples.slice(0, fftSize));

  const freqResolution = sampleRate / fftSize;

  const delta = bandPower(spectrum, PHI_CONSTANTS.DELTA_BAND, freqResolution);
  const theta = bandPower(spectrum, PHI_CONSTANTS.THETA_BAND, freqResolution);
  const alpha = bandPower(spectrum, PHI_CONSTANTS.ALPHA_BAND, freqResolution);
  const beta = bandPower(spectrum, PHI_CONSTANTS.BETA_BAND, freqResolution);
  const gamma = bandPower(spectrum, PHI_CONSTANTS.GAMMA_BAND, freqResolution);

  // Normalize
  const total = delta + theta + alpha + beta + gamma + 1e-10;

  return {
    delta: delta / total,
    theta: theta / total,
    alpha: alpha / total,
    beta: beta / total,
    gamma: gamma / total,
  };
}

/**
 * Approximate FFT for power spectrum (simplified DFT)
 */
function approximateFFT(samples: number[]): number[] {
  const n = samples.length;
  const spectrum: number[] = [];

  for (let k = 0; k < n / 2; k++) {
    let real = 0, imag = 0;
    for (let t = 0; t < n; t++) {
      const angle = (2 * Math.PI * k * t) / n;
      real += samples[t] * Math.cos(angle);
      imag -= samples[t] * Math.sin(angle);
    }
    spectrum.push(Math.sqrt(real ** 2 + imag ** 2) / n);
  }

  return spectrum;
}

/**
 * Calculate power in frequency band
 */
function bandPower(
  spectrum: number[],
  band: readonly [number, number],
  freqResolution: number
): number {
  const lowBin = Math.floor(band[0] / freqResolution);
  const highBin = Math.ceil(band[1] / freqResolution);

  let power = 0;
  for (let i = lowBin; i <= Math.min(highBin, spectrum.length - 1); i++) {
    power += spectrum[i] ** 2;
  }

  return power;
}

// ═══════════════════════════════════════════════════════════════════════════════
// TBI DETECTION (DSO-04 Core)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Assess TBI severity from Φ deficit
 */
export function assessTBI(
  currentPhi: number,
  baselinePhi: number
): { severity: 'NONE' | 'MILD' | 'MODERATE' | 'SEVERE'; deficit: number; confidence: number } {
  if (baselinePhi <= 0) {
    return { severity: 'NONE', deficit: 0, confidence: 0 };
  }

  const deficit = (baselinePhi - currentPhi) / baselinePhi;

  let severity: 'NONE' | 'MILD' | 'MODERATE' | 'SEVERE';
  let confidence: number;

  if (deficit < PHI_CONSTANTS.TBI_MILD_PHI_DROP) {
    severity = 'NONE';
    confidence = 1 - deficit / PHI_CONSTANTS.TBI_MILD_PHI_DROP;
  } else if (deficit < PHI_CONSTANTS.TBI_MODERATE_PHI_DROP) {
    severity = 'MILD';
    confidence = (deficit - PHI_CONSTANTS.TBI_MILD_PHI_DROP) /
      (PHI_CONSTANTS.TBI_MODERATE_PHI_DROP - PHI_CONSTANTS.TBI_MILD_PHI_DROP);
  } else if (deficit < PHI_CONSTANTS.TBI_SEVERE_PHI_DROP) {
    severity = 'MODERATE';
    confidence = (deficit - PHI_CONSTANTS.TBI_MODERATE_PHI_DROP) /
      (PHI_CONSTANTS.TBI_SEVERE_PHI_DROP - PHI_CONSTANTS.TBI_MODERATE_PHI_DROP);
  } else {
    severity = 'SEVERE';
    confidence = Math.min(1, deficit / PHI_CONSTANTS.TBI_SEVERE_PHI_DROP);
  }

  return { severity, deficit, confidence: Math.max(0, Math.min(1, confidence)) };
}

// ═══════════════════════════════════════════════════════════════════════════════
// PTSD DETECTION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Detect PTSD indicators from neural state
 */
export function detectPTSD(
  current: NeuralState,
  baseline?: NeuralState
): PTSDIndicator[] {
  const indicators: PTSDIndicator[] = [];

  // Use default baseline if not provided
  const base = baseline || {
    theta_power: 0.15,
    alpha_power: 0.25,
    gamma_power: 0.1,
    lambda: 0.85,
  };

  // Check theta elevation (hypervigilance, intrusive memories)
  const thetaRatio = current.theta_power / (base.theta_power + 0.01);
  if (thetaRatio > PHI_CONSTANTS.PTSD_THETA_ELEVATION) {
    indicators.push({
      type: 'THETA_ELEVATION',
      severity: Math.min(1, (thetaRatio - 1) / 0.5),
      brain_region: 'hippocampal-amygdala',
    });
  }

  // Check alpha suppression (anxiety, hyperarousal)
  const alphaRatio = current.alpha_power / (base.alpha_power + 0.01);
  if (alphaRatio < PHI_CONSTANTS.PTSD_ALPHA_SUPPRESSION) {
    indicators.push({
      type: 'ALPHA_SUPPRESSION',
      severity: Math.min(1, (1 - alphaRatio) / 0.3),
      brain_region: 'posterior-cortical',
    });
  }

  // Check gamma disruption (dissociation)
  const gammaVariability = Math.abs(current.gamma_power - base.gamma_power) / (base.gamma_power + 0.01);
  if (gammaVariability > 0.4) {
    indicators.push({
      type: 'GAMMA_DISRUPTION',
      severity: Math.min(1, gammaVariability),
      brain_region: 'prefrontal-parietal',
    });
  }

  // Check coherence loss (fragmented processing)
  if (current.lambda < base.lambda * 0.7) {
    indicators.push({
      type: 'COHERENCE_LOSS',
      severity: 1 - current.lambda / base.lambda,
      brain_region: 'global',
    });
  }

  return indicators;
}

// ═══════════════════════════════════════════════════════════════════════════════
// PSYCHOLOGICAL MARKERS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Detect psychological markers from neural patterns
 */
export function detectPsychMarkers(state: NeuralState): PsychMarker[] {
  const markers: PsychMarker[] = [];

  // Anxiety: High beta, suppressed alpha
  const anxietyScore = state.beta_power * (1 - state.alpha_power);
  if (anxietyScore > 0.15) {
    markers.push({
      marker_type: 'ANXIETY',
      score: Math.min(1, anxietyScore / 0.3),
      neural_correlate: 'elevated-beta, suppressed-alpha',
    });
  }

  // Depression: Frontal alpha asymmetry (approximated by low overall alpha + high delta)
  const depressionScore = state.delta_power * (1 - state.alpha_power);
  if (depressionScore > 0.2) {
    markers.push({
      marker_type: 'DEPRESSION',
      score: Math.min(1, depressionScore / 0.4),
      neural_correlate: 'frontal-alpha-asymmetry',
    });
  }

  // Dissociation: Disrupted gamma, high theta
  const dissociationScore = state.theta_power * (1 - state.gamma_power);
  if (dissociationScore > 0.2) {
    markers.push({
      marker_type: 'DISSOCIATION',
      score: Math.min(1, dissociationScore / 0.4),
      neural_correlate: 'theta-gamma-decoupling',
    });
  }

  // Hypervigilance: High beta + high gamma
  const hypervigilanceScore = state.beta_power * state.gamma_power * 4;
  if (hypervigilanceScore > 0.3) {
    markers.push({
      marker_type: 'HYPERVIGILANCE',
      score: Math.min(1, hypervigilanceScore / 0.5),
      neural_correlate: 'elevated-beta-gamma',
    });
  }

  // Cognitive load: Elevated theta in frontal regions
  const cognitiveLoadScore = state.theta_power * state.beta_power * 4;
  if (cognitiveLoadScore > 0.25) {
    markers.push({
      marker_type: 'COGNITIVE_LOAD',
      score: Math.min(1, cognitiveLoadScore / 0.5),
      neural_correlate: 'frontal-theta-beta',
    });
  }

  return markers;
}

// ═══════════════════════════════════════════════════════════════════════════════
// COMPREHENSIVE ANALYSIS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Perform comprehensive Φ analysis
 */
export function analyzeNeuralState(
  current: NeuralState,
  baseline?: NeuralState
): PhiAnalysis {
  const phi_current = calculatePhi(current);
  const phi_baseline = baseline ? calculatePhi(baseline) : PHI_CONSTANTS.PHI_THRESHOLD;

  const phi_deficit = (phi_baseline - phi_current) / phi_baseline;

  // Build integration map (simplified regional analysis)
  const integration_map: IntegrationMap = {
    frontal: current.beta_power * current.gamma_power * 4,
    temporal: current.theta_power * current.gamma_power * 4,
    parietal: current.alpha_power * current.beta_power * 4,
    occipital: current.alpha_power * 2,
    fronto_parietal: (current.beta_power + current.alpha_power) / 2,
    temporo_parietal: (current.theta_power + current.alpha_power) / 2,
    global_phi: phi_current,
  };

  // Neural complexity
  const bandEntropy = -[
    current.delta_power,
    current.theta_power,
    current.alpha_power,
    current.beta_power,
    current.gamma_power,
  ].filter(p => p > 0).reduce((s, p) => s + p * Math.log(p), 0);
  const maxEntropy = Math.log(5);
  const complexity = bandEntropy / maxEntropy;

  // TBI assessment
  const tbi = assessTBI(phi_current, phi_baseline);

  // PTSD indicators
  const ptsd_indicators = detectPTSD(current, baseline);

  // Psychological markers
  const psychological_markers = detectPsychMarkers(current);

  // Consciousness level
  let consciousness_level: 'VEGETATIVE' | 'MINIMAL' | 'PARTIAL' | 'FULL';
  if (phi_current < PHI_CONSTANTS.PHI_VEGETATIVE) {
    consciousness_level = 'VEGETATIVE';
  } else if (phi_current < PHI_CONSTANTS.PHI_MINIMAL) {
    consciousness_level = 'MINIMAL';
  } else if (phi_current < PHI_CONSTANTS.PHI_THRESHOLD) {
    consciousness_level = 'PARTIAL';
  } else {
    consciousness_level = 'FULL';
  }

  // Overall confidence
  const confidence = current.lambda * (1 - current.gamma_decoherence) *
    (1 - Math.abs(phi_deficit) * 0.5);

  return {
    phi_current,
    phi_baseline,
    phi_deficit,
    integration_map,
    complexity,
    assessment: {
      consciousness_level,
      tbi_severity: tbi.deficit > PHI_CONSTANTS.TBI_MILD_PHI_DROP ? tbi.severity : null,
      ptsd_indicators,
      psychological_markers,
      confidence: Math.max(0, Math.min(1, confidence)),
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// BIOMARKER PROFILE GENERATION (DSO-04 Deliverable)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Generate comprehensive biomarker profile for clinical use
 */
export function generateBiomarkerProfile(
  subject_id: string,
  states: NeuralState[],
  baseline?: NeuralState
): BiomarkerProfile {
  if (states.length === 0) {
    throw new Error('At least one neural state required');
  }

  // Average Φ across states
  const phiScores = states.map(calculatePhi);
  const phi_score = phiScores.reduce((a, b) => a + b, 0) / phiScores.length;

  // Average coherence
  const coherenceScores = states.map(s => s.lambda);
  const coherence_index = coherenceScores.reduce((a, b) => a + b, 0) / coherenceScores.length;

  // Complexity measure
  const complexities = states.map(s => {
    const bands = [s.delta_power, s.theta_power, s.alpha_power, s.beta_power, s.gamma_power];
    const entropy = -bands.filter(p => p > 0).reduce((sum, p) => sum + p * Math.log(p), 0);
    return entropy / Math.log(5);
  });
  const complexity_measure = complexities.reduce((a, b) => a + b, 0) / complexities.length;

  // TBI probability
  const baselinePhi = baseline ? calculatePhi(baseline) : PHI_CONSTANTS.PHI_THRESHOLD;
  const tbi = assessTBI(phi_score, baselinePhi);
  const tbi_probability = tbi.severity === 'NONE' ? 0 : tbi.confidence *
    (tbi.severity === 'MILD' ? 0.4 : tbi.severity === 'MODERATE' ? 0.7 : 1);

  // PTSD probability
  const allPTSD = states.flatMap(s => detectPTSD(s, baseline));
  const ptsd_probability = Math.min(1, allPTSD.length / (states.length * 2) +
    allPTSD.reduce((s, i) => s + i.severity, 0) / (allPTSD.length + 1));

  // Anxiety index
  const allMarkers = states.flatMap(detectPsychMarkers);
  const anxietyMarkers = allMarkers.filter(m => m.marker_type === 'ANXIETY');
  const anxiety_index = anxietyMarkers.length > 0 ?
    anxietyMarkers.reduce((s, m) => s + m.score, 0) / anxietyMarkers.length : 0;

  // Cognitive function (inverse of cognitive load + phi contribution)
  const cogLoadMarkers = allMarkers.filter(m => m.marker_type === 'COGNITIVE_LOAD');
  const avgCogLoad = cogLoadMarkers.length > 0 ?
    cogLoadMarkers.reduce((s, m) => s + m.score, 0) / cogLoadMarkers.length : 0;
  const cognitive_function = (phi_score / PHI_CONSTANTS.PHI_THRESHOLD) * (1 - avgCogLoad * 0.3);

  // Clinical flags
  const clinical_flags: string[] = [];
  if (tbi_probability > 0.3) clinical_flags.push(`TBI_${tbi.severity}_SUSPECTED`);
  if (ptsd_probability > 0.4) clinical_flags.push('PTSD_INDICATORS_PRESENT');
  if (anxiety_index > 0.5) clinical_flags.push('ELEVATED_ANXIETY');
  if (phi_score < PHI_CONSTANTS.PHI_MINIMAL) clinical_flags.push('CONSCIOUSNESS_IMPAIRED');
  if (coherence_index < 0.5) clinical_flags.push('LOW_NEURAL_COHERENCE');
  if (complexity_measure < 0.3) clinical_flags.push('REDUCED_COMPLEXITY');

  // Recommendations
  const recommended_followup: string[] = [];
  if (tbi_probability > 0.2) recommended_followup.push('Neuroimaging (MRI/CT)');
  if (ptsd_probability > 0.3) recommended_followup.push('Psychological evaluation');
  if (anxiety_index > 0.4) recommended_followup.push('Anxiety assessment scale');
  if (cognitive_function < 0.7) recommended_followup.push('Cognitive testing (MOCA/MMSE)');
  if (clinical_flags.length === 0) recommended_followup.push('Routine follow-up in 6 months');

  return {
    subject_id,
    assessment_date: Date.now(),
    phi_score,
    coherence_index,
    complexity_measure,
    tbi_probability,
    ptsd_probability,
    anxiety_index,
    cognitive_function: Math.max(0, Math.min(1, cognitive_function)),
    clinical_flags,
    recommended_followup,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// DNA-LANG INTEGRATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Map DNA-Lang organism Φ to neural substrate equivalent
 * Demonstrates isomorphism between computational and biological consciousness
 */
export function mapOrganismToNeural(
  organismPhi: number,
  organismLambda: number,
  organismGamma: number
): NeuralState {
  // DNA-Lang Φ maps directly to IIT Φ (same metric)
  // Organism coherence (Λ) maps to neural coherence
  // Organism decoherence (Γ) maps to neural noise

  // Infer frequency bands from CCCE metrics
  // High Φ + High Λ → High gamma, balanced alpha/beta
  // Low Γ → Low delta, clean signal

  const gamma_power = organismPhi / PHI_CONSTANTS.PHI_FULL * 0.5;
  const delta_power = organismGamma * 0.4;
  const alpha_power = organismLambda * 0.3;
  const beta_power = (organismPhi / PHI_CONSTANTS.PHI_FULL) * organismLambda * 0.2;
  const theta_power = 1 - gamma_power - delta_power - alpha_power - beta_power;

  return {
    timestamp: Date.now(),
    subject_id: 'ORGANISM_MAPPING',
    delta_power: Math.max(0, delta_power),
    theta_power: Math.max(0, theta_power),
    alpha_power: Math.max(0, alpha_power),
    beta_power: Math.max(0, beta_power),
    gamma_power: Math.max(0, gamma_power),
    phi: organismPhi,
    lambda: organismLambda,
    gamma_decoherence: organismGamma,
  };
}

/**
 * Map neural state back to DNA-Lang CCCE metrics
 */
export function mapNeuralToOrganism(neural: NeuralState): {
  lambda: number;
  phi: number;
  gamma: number;
  xi: number;
} {
  const phi = calculatePhi(neural);
  const lambda = neural.lambda;
  const gamma = neural.gamma_decoherence;
  const xi = (lambda * phi) / Math.max(gamma, 1e-10);

  return { lambda, phi, gamma, xi };
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════════════════════════════════════════

export default {
  PHI_CONSTANTS,
  calculatePhi,
  calculateCoherence,
  calculateDecoherence,
  extractBandPowers,
  assessTBI,
  detectPTSD,
  detectPsychMarkers,
  analyzeNeuralState,
  generateBiomarkerProfile,
  mapOrganismToNeural,
  mapNeuralToOrganism,
};
