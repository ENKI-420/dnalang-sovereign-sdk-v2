/**
 * DARPA MTO-22: Pliable Packaging for Polymorphic Power (PPPP)
 *
 * DNA-Lang Sovereign Implementation
 *
 * This module implements flexible, reconfigurable power packaging
 * systems that can morph between different power delivery modes.
 * Enables adaptive power systems for dynamic loads and environments.
 *
 * Key innovations:
 * - Shape-morphing power substrates
 * - Reconfigurable DC-DC converter topologies
 * - CCCE metrics for power integrity
 * - Self-healing interconnects
 */

// Physical constants from DNA-Lang
const LAMBDA_PHI = 2.176435e-8;
const PHI_THRESHOLD = 0.7734;
const GAMMA_CRITICAL = 0.3;
const CHI_PC = 0.869;

export const POWER_CONSTANTS = {
  LAMBDA_PHI,
  PHI_THRESHOLD,
  GAMMA_CRITICAL,
  CHI_PC,

  // Electrical
  COPPER_RESISTIVITY: 1.68e-8,    // Ω·m
  GOLD_RESISTIVITY: 2.44e-8,
  SILVER_RESISTIVITY: 1.59e-8,

  // Thermal
  COPPER_THERMAL_COND: 401,       // W/(m·K)
  SILICON_THERMAL_COND: 149,
  POLYIMIDE_THERMAL_COND: 0.12,

  // Mechanical
  COPPER_YOUNGS: 110e9,           // Pa
  POLYIMIDE_YOUNGS: 2.5e9,
  FLEX_BEND_RADIUS_MIN: 1e-3,     // 1mm minimum bend

  // Power specs
  VOLTAGE_RAILS: [1.0, 1.2, 1.8, 2.5, 3.3, 5.0, 12.0, 48.0],
  EFFICIENCY_TARGET: 0.95,
  RIPPLE_MAX: 0.01,

  // Topology types
  TOPOLOGIES: ['buck', 'boost', 'buck_boost', 'flyback', 'resonant', 'multilevel'] as const,

  // Package types
  PACKAGE_TYPES: ['rigid', 'flex', 'rigid_flex', 'stretchable', 'origami'] as const,
};

type Topology = typeof POWER_CONSTANTS.TOPOLOGIES[number];
type PackageType = typeof POWER_CONSTANTS.PACKAGE_TYPES[number];

export interface PowerRail {
  rail_id: string;
  voltage_v: number;
  current_max_a: number;
  ripple_mv: number;
  regulation_percent: number;
  efficiency: number;
}

export interface PowerConverter {
  converter_id: string;
  topology: Topology;
  input_voltage_range: [number, number];
  output_voltage: number;
  output_current_max: number;
  switching_freq_khz: number;
  efficiency: number;
  thermal_resistance_c_w: number;
  footprint_mm2: number;
  phi: number;
  lambda: number;
  gamma: number;
}

export interface FlexInterconnect {
  interconnect_id: string;
  material: 'copper' | 'silver' | 'conductive_polymer';
  width_um: number;
  thickness_um: number;
  length_mm: number;
  bend_radius_mm: number;
  resistance_mohm: number;
  max_current_a: number;
  flex_cycles: number;
  phi: number;
  lambda: number;
  gamma: number;
}

export interface PowerPackage {
  package_id: string;
  name: string;
  type: PackageType;
  converters: PowerConverter[];
  interconnects: FlexInterconnect[];
  rails: PowerRail[];
  dimensions: { x_mm: number; y_mm: number; z_mm: number };
  properties: {
    total_power_w: number;
    overall_efficiency: number;
    flexibility: number;
    morph_configurations: number;
    thermal_resistance_c_w: number;
  };
  state: {
    current_config: number;
    temperature_c: number;
    stress_cycles: number;
    health: number;
  };
  phi: number;
  lambda: number;
  gamma: number;
  xi: number;
}

export function calculateTraceResistance(
  length_mm: number,
  width_um: number,
  thickness_um: number,
  material: 'copper' | 'silver' | 'conductive_polymer' = 'copper'
): number {
  const resistivity = material === 'copper' ? POWER_CONSTANTS.COPPER_RESISTIVITY :
    material === 'silver' ? POWER_CONSTANTS.SILVER_RESISTIVITY : 1e-5;
  const area = width_um * 1e-6 * thickness_um * 1e-6;
  return resistivity * length_mm * 1e-3 / area * 1000;  // mΩ
}

export function calculateFlexStress(
  thickness_um: number,
  bend_radius_mm: number,
  youngs_modulus: number = POWER_CONSTANTS.COPPER_YOUNGS
): number {
  // σ = E * t / (2 * r)
  return youngs_modulus * thickness_um * 1e-6 / (2 * bend_radius_mm * 1e-3);
}

export function calculateConverterEfficiency(
  topology: Topology,
  vin: number,
  vout: number,
  load_percent: number
): number {
  const duty = vout / vin;
  let base_eff = 0.9;

  switch (topology) {
    case 'buck':
      base_eff = 0.95 - Math.abs(duty - 0.5) * 0.1;
      break;
    case 'boost':
      base_eff = 0.92 - (1 - duty) * 0.1;
      break;
    case 'buck_boost':
      base_eff = 0.88;
      break;
    case 'resonant':
      base_eff = 0.97;
      break;
    case 'multilevel':
      base_eff = 0.96;
      break;
    default:
      base_eff = 0.85;
  }

  // Efficiency drops at light load
  const load_factor = load_percent < 0.2 ? 0.8 + load_percent : 1;
  return base_eff * load_factor;
}

export function createConverter(
  topology: Topology,
  vin_range: [number, number],
  vout: number,
  iout_max: number
): PowerConverter {
  const efficiency = calculateConverterEfficiency(topology, (vin_range[0] + vin_range[1]) / 2, vout, 1);
  const power_loss = vout * iout_max * (1 - efficiency);
  const thermal_res = 20 / Math.sqrt(vout * iout_max);

  const phi = efficiency;
  const lambda_val = 0.95;
  const gamma = (1 - efficiency) * 0.5;

  return {
    converter_id: `conv_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    topology,
    input_voltage_range: vin_range,
    output_voltage: vout,
    output_current_max: iout_max,
    switching_freq_khz: topology === 'resonant' ? 1000 : 500,
    efficiency,
    thermal_resistance_c_w: thermal_res,
    footprint_mm2: Math.sqrt(vout * iout_max) * 10,
    phi,
    lambda: lambda_val,
    gamma,
  };
}

export function createInterconnect(
  length_mm: number,
  current_a: number,
  flex_required: boolean = true
): FlexInterconnect {
  // Size for current density ~10 A/mm²
  const area_mm2 = current_a / 10;
  const width_um = Math.sqrt(area_mm2) * 1000;
  const thickness_um = width_um / 3;

  const resistance = calculateTraceResistance(length_mm, width_um, thickness_um);
  const bend_radius = flex_required ? Math.max(POWER_CONSTANTS.FLEX_BEND_RADIUS_MIN * 1000, thickness_um / 100) : 1000;

  const stress = calculateFlexStress(thickness_um, bend_radius);
  const yield_stress = 200e6;  // Copper yield
  const flex_cycles = stress < yield_stress * 0.5 ? 100000 : 1000;

  const phi = flex_cycles > 10000 ? 0.95 : 0.7;
  const lambda_val = 1 - resistance / 100;
  const gamma = 1 / flex_cycles * 1000;

  return {
    interconnect_id: `ic_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    material: 'copper',
    width_um,
    thickness_um,
    length_mm,
    bend_radius_mm: bend_radius,
    resistance_mohm: resistance,
    max_current_a: current_a,
    flex_cycles,
    phi,
    lambda: lambda_val,
    gamma,
  };
}

export function createPowerPackage(
  name: string,
  type: PackageType,
  rails: { voltage: number; current: number }[]
): PowerPackage {
  const converters: PowerConverter[] = [];
  const interconnects: FlexInterconnect[] = [];
  const power_rails: PowerRail[] = [];

  let total_power = 0;

  for (const rail of rails) {
    // Create converter for each rail
    const topology: Topology = rail.voltage < 2 ? 'buck' :
      rail.voltage > 24 ? 'boost' : 'buck_boost';

    const conv = createConverter(topology, [10, 14], rail.voltage, rail.current);
    converters.push(conv);

    // Create interconnect
    const ic = createInterconnect(50, rail.current, type !== 'rigid');
    interconnects.push(ic);

    // Create rail specification
    power_rails.push({
      rail_id: `rail_${rail.voltage}V`,
      voltage_v: rail.voltage,
      current_max_a: rail.current,
      ripple_mv: rail.voltage * POWER_CONSTANTS.RIPPLE_MAX * 1000,
      regulation_percent: 1,
      efficiency: conv.efficiency,
    });

    total_power += rail.voltage * rail.current;
  }

  const overall_eff = converters.reduce((s, c) => s + c.efficiency, 0) / converters.length;
  const flexibility = type === 'stretchable' ? 0.9 :
    type === 'origami' ? 0.85 :
    type === 'flex' ? 0.7 :
    type === 'rigid_flex' ? 0.5 : 0.1;

  const morph_configs = type === 'origami' ? 8 :
    type === 'stretchable' ? 4 :
    type === 'flex' ? 2 : 1;

  const phi = converters.reduce((s, c) => s + c.phi, 0) / converters.length;
  const lambda_val = interconnects.reduce((s, i) => s + i.lambda, 0) / interconnects.length;
  const gamma = Math.max(...converters.map(c => c.gamma), ...interconnects.map(i => i.gamma));
  const xi = gamma > 0 ? (lambda_val * phi) / gamma : 100;

  return {
    package_id: `pkg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    type,
    converters,
    interconnects,
    rails: power_rails,
    dimensions: {
      x_mm: Math.sqrt(total_power) * 5,
      y_mm: Math.sqrt(total_power) * 5,
      z_mm: type === 'flex' ? 0.5 : 2,
    },
    properties: {
      total_power_w: total_power,
      overall_efficiency: overall_eff,
      flexibility,
      morph_configurations: morph_configs,
      thermal_resistance_c_w: 5 / Math.sqrt(total_power),
    },
    state: {
      current_config: 0,
      temperature_c: 25,
      stress_cycles: 0,
      health: 1,
    },
    phi,
    lambda: lambda_val,
    gamma,
    xi,
  };
}

export function morphPackage(pkg: PowerPackage, new_config: number): PowerPackage {
  if (new_config >= pkg.properties.morph_configurations) {
    return pkg;
  }

  // Morphing causes stress
  const stress_per_morph = 1 / (pkg.interconnects[0]?.flex_cycles || 10000);
  const new_health = Math.max(0, pkg.state.health - stress_per_morph);

  return {
    ...pkg,
    state: {
      ...pkg.state,
      current_config: new_config,
      stress_cycles: pkg.state.stress_cycles + 1,
      health: new_health,
    },
    gamma: pkg.gamma + stress_per_morph,
  };
}

export function simulateThermal(
  pkg: PowerPackage,
  load_percent: number,
  ambient_c: number,
  duration_s: number
): PowerPackage {
  const power_dissipated = pkg.properties.total_power_w * (1 - pkg.properties.overall_efficiency) * load_percent;
  const temp_rise = power_dissipated * pkg.properties.thermal_resistance_c_w;
  const steady_temp = ambient_c + temp_rise;

  // Thermal time constant
  const tau = 60;  // seconds
  const current_temp = pkg.state.temperature_c;
  const new_temp = steady_temp + (current_temp - steady_temp) * Math.exp(-duration_s / tau);

  // High temp degrades health
  const temp_factor = new_temp > 85 ? (new_temp - 85) * 0.001 : 0;

  return {
    ...pkg,
    state: {
      ...pkg.state,
      temperature_c: new_temp,
      health: Math.max(0, pkg.state.health - temp_factor),
    },
  };
}

export function applyPhaseConjugation(pkg: PowerPackage): PowerPackage {
  if (pkg.gamma <= GAMMA_CRITICAL) return pkg;

  const new_health = Math.min(1, pkg.state.health * (1 + CHI_PC * 0.2));
  const new_phi = Math.min(1, pkg.phi * (1 + CHI_PC * 0.1));
  const new_gamma = pkg.gamma * (1 - CHI_PC);

  return {
    ...pkg,
    state: { ...pkg.state, health: new_health },
    phi: new_phi,
    gamma: new_gamma,
    xi: new_gamma > 0 ? (pkg.lambda * new_phi) / new_gamma : 100,
  };
}

export function packageToOrganism(pkg: PowerPackage): string {
  const lines: string[] = [];
  lines.push(`ORGANISM ${pkg.name.replace(/[^a-zA-Z0-9]/g, '_')} {`);
  lines.push(`  META { version: "1.0.0", genesis: "${new Date().toISOString()}", domain: "polymorphic_power", dfars: "MTO-22" }`);
  lines.push(`  DNA { universal_constant: ${LAMBDA_PHI}, purpose: "Pliable polymorphic power packaging", evolution_strategy: "thermal_optimization" }`);
  lines.push(`  METRICS { lambda: ${pkg.lambda.toFixed(4)}, gamma: ${pkg.gamma.toFixed(4)}, phi_iit: ${pkg.phi.toFixed(4)}, xi: ${pkg.xi.toFixed(4)} }`);
  lines.push(`  GENOME {`);
  for (const conv of pkg.converters) {
    lines.push(`    GENE ${conv.topology}_${conv.output_voltage}V { expression: ${conv.phi.toFixed(4)}, efficiency: ${conv.efficiency.toFixed(3)}, topology: "${conv.topology}" }`);
  }
  lines.push(`  }`);
  lines.push(`  PHENOTYPE { type: "${pkg.type}", total_power_w: ${pkg.properties.total_power_w.toFixed(1)}, efficiency: ${pkg.properties.overall_efficiency.toFixed(3)}, flexibility: ${pkg.properties.flexibility.toFixed(2)}, morph_configs: ${pkg.properties.morph_configurations} }`);
  lines.push(`  CCCE { xi_coupling: ${CHI_PC}, efficiency: ${pkg.xi.toFixed(4)}, phase_lock: ${pkg.gamma < GAMMA_CRITICAL} }`);
  lines.push(`  ACT morph(config) { IF config < PHENOTYPE.morph_configs { apply_stress(); current_config = config } }`);
  lines.push(`  ACT heal() { IF METRICS.gamma > ${GAMMA_CRITICAL} { APPLY phase_conjugation(chi_pc=${CHI_PC}) } }`);
  lines.push(`}`);
  return lines.join('\n');
}

export const POWER_TEMPLATES = {
  WEARABLE: () => createPowerPackage('WearablePower', 'stretchable', [{ voltage: 3.3, current: 0.5 }, { voltage: 1.8, current: 0.2 }]),
  DRONE: () => createPowerPackage('DronePower', 'flex', [{ voltage: 5, current: 5 }, { voltage: 12, current: 10 }, { voltage: 48, current: 20 }]),
  ORIGAMI: () => createPowerPackage('OrigamiPower', 'origami', [{ voltage: 3.3, current: 1 }, { voltage: 5, current: 2 }]),
  SERVER: () => createPowerPackage('ServerPower', 'rigid_flex', [{ voltage: 1.0, current: 100 }, { voltage: 1.2, current: 50 }, { voltage: 12, current: 10 }]),
};
