/**
 * DARPA MTO-20: Energy Harvesting in Lunar Regolith
 *
 * DNA-Lang Sovereign Implementation
 *
 * This module implements energy harvesting systems designed for the
 * lunar environment, extracting power from regolith through various
 * mechanisms including thermoelectric, piezoelectric, triboelectric,
 * and nuclear decay harvesting.
 *
 * Key innovations:
 * - Multi-modal energy harvesting from lunar regolith
 * - Thermal gradient exploitation (day/night cycles)
 * - CCCE metrics for harvester efficiency
 * - Self-healing for radiation-damaged systems
 */

// Physical constants from DNA-Lang
const LAMBDA_PHI = 2.176435e-8;  // ΛΦ Universal Memory Constant
const PHI_THRESHOLD = 0.7734;    // Consciousness threshold
const GAMMA_CRITICAL = 0.3;      // Decoherence trigger
const CHI_PC = 0.869;            // Phase conjugate coupling

/**
 * Lunar environment constants
 */
export const LUNAR_CONSTANTS = {
  // Core DNA-Lang constants
  LAMBDA_PHI,
  PHI_THRESHOLD,
  GAMMA_CRITICAL,
  CHI_PC,

  // Physical constants
  STEFAN_BOLTZMANN: 5.670374419e-8,  // W/(m²·K⁴)
  SOLAR_CONSTANT: 1361,               // W/m² at 1 AU

  // Lunar environment
  LUNAR_DAY_HOURS: 354.37,            // ~14.75 Earth days
  LUNAR_NIGHT_HOURS: 354.37,
  GRAVITY: 1.62,                      // m/s²
  SOLAR_FLUX: 1361,                   // W/m²
  COSMIC_RAY_FLUX: 4,                 // particles/(cm²·s)

  // Temperature ranges (K)
  TEMP_DAY_MAX: 400,                  // Equatorial noon
  TEMP_DAY_MIN: 250,                  // Morning/evening
  TEMP_NIGHT_MIN: 100,                // Night minimum
  TEMP_POLES_SHADOW: 40,              // Permanently shadowed craters

  // Regolith properties
  REGOLITH: {
    BULK_DENSITY: 1500,               // kg/m³
    PARTICLE_SIZE_MEAN: 70e-6,        // m (70 μm)
    THERMAL_CONDUCTIVITY: 0.01,       // W/(m·K) - very low in vacuum
    SPECIFIC_HEAT: 840,               // J/(kg·K)
    ILMENITE_FRACTION: 0.05,          // FeTiO₃ for oxygen extraction
    HELIUM3_CONCENTRATION: 20e-9,     // 20 ppb
    THORIUM_CONCENTRATION: 3e-6,      // ~3 ppm in KREEP
    URANIUM_CONCENTRATION: 0.5e-6,    // ~0.5 ppm
  },

  // Material properties for harvesters
  BISMUTH_TELLURIDE: {
    ZT: 1.0,                          // Figure of merit at 300K
    SEEBECK: 200e-6,                  // V/K
    RESISTIVITY: 10e-6,               // Ω·m
    THERMAL_COND: 1.5,                // W/(m·K)
  },

  // Harvester types
  HARVESTER_TYPES: [
    'thermoelectric', 'photovoltaic', 'piezoelectric',
    'triboelectric', 'radioisotope', 'thermal_mass'
  ] as const,
};

type HarvesterType = typeof LUNAR_CONSTANTS.HARVESTER_TYPES[number];

/**
 * Lunar location
 */
export interface LunarLocation {
  latitude: number;       // degrees, -90 to 90
  longitude: number;      // degrees, -180 to 180
  elevation_m: number;    // relative to datum
  terrain: 'mare' | 'highland' | 'crater' | 'pole';
  illumination: {
    current_solar_angle: number;  // degrees from horizon
    hours_until_sunset: number;
    hours_until_sunrise: number;
    permanently_shadowed: boolean;
  };
}

/**
 * Energy harvester
 */
export interface EnergyHarvester {
  harvester_id: string;
  name: string;
  type: HarvesterType;
  // Physical parameters
  physical: {
    area_m2: number;
    mass_kg: number;
    volume_m3: number;
    operating_temp_range: [number, number];  // K
  };
  // Performance at reference conditions
  performance: {
    power_output_w: number;
    efficiency: number;
    capacity_factor: number;  // Average/peak
    degradation_rate_per_year: number;
  };
  // Current state
  state: {
    is_active: boolean;
    current_power_w: number;
    temperature_k: number;
    health: number;  // 0-1
  };
  // CCCE metrics
  phi: number;
  lambda: number;
  gamma: number;
  xi: number;
}

/**
 * Energy storage system
 */
export interface EnergyStorage {
  storage_id: string;
  type: 'battery' | 'flywheel' | 'thermal' | 'fuel_cell';
  capacity_wh: number;
  current_charge_wh: number;
  efficiency_charge: number;
  efficiency_discharge: number;
  max_power_w: number;
  cycle_life: number;
  // CCCE
  phi: number;
  lambda: number;
  gamma: number;
}

/**
 * Complete power system
 */
export interface LunarPowerSystem {
  system_id: string;
  name: string;
  location: LunarLocation;
  harvesters: EnergyHarvester[];
  storage: EnergyStorage[];
  // System performance
  total_capacity_w: number;
  current_generation_w: number;
  current_load_w: number;
  stored_energy_wh: number;
  // CCCE
  phi: number;
  lambda: number;
  gamma: number;
  xi: number;
}

/**
 * Calculate lunar surface temperature
 */
export function calculateSurfaceTemperature(
  location: LunarLocation,
  local_time_hours: number  // 0-708.74 (full lunar day)
): number {
  // Simplified thermal model
  const day_length = LUNAR_CONSTANTS.LUNAR_DAY_HOURS;

  if (location.illumination.permanently_shadowed) {
    return LUNAR_CONSTANTS.TEMP_POLES_SHADOW;
  }

  // Solar angle varies with time
  const phase = (local_time_hours / day_length) * Math.PI;  // 0 to π during day

  if (local_time_hours < day_length) {
    // Daytime
    const solar_flux = LUNAR_CONSTANTS.SOLAR_FLUX * Math.sin(phase) *
      Math.cos(location.latitude * Math.PI / 180);

    // Equilibrium temperature: T⁴ = flux / σ
    const T_eq = Math.pow(solar_flux / LUNAR_CONSTANTS.STEFAN_BOLTZMANN, 0.25);

    // Lag due to thermal mass
    return Math.min(LUNAR_CONSTANTS.TEMP_DAY_MAX,
      LUNAR_CONSTANTS.TEMP_NIGHT_MIN + (T_eq - LUNAR_CONSTANTS.TEMP_NIGHT_MIN) * 0.8);
  } else {
    // Nighttime - exponential cooling
    const night_progress = (local_time_hours - day_length) / LUNAR_CONSTANTS.LUNAR_NIGHT_HOURS;
    const temp = LUNAR_CONSTANTS.TEMP_DAY_MAX * Math.exp(-3 * night_progress) +
      LUNAR_CONSTANTS.TEMP_NIGHT_MIN * (1 - Math.exp(-3 * night_progress));
    return temp;
  }
}

/**
 * Calculate thermoelectric power output
 */
export function thermoelectricPower(
  hot_side_k: number,
  cold_side_k: number,
  area_m2: number,
  num_couples: number = 100
): { power_w: number; efficiency: number; voltage_v: number } {
  const mat = LUNAR_CONSTANTS.BISMUTH_TELLURIDE;
  const delta_t = hot_side_k - cold_side_k;

  if (delta_t <= 0) {
    return { power_w: 0, efficiency: 0, voltage_v: 0 };
  }

  // Seebeck voltage
  const voltage = mat.SEEBECK * delta_t * num_couples;

  // Internal resistance (approximate)
  const leg_length = 0.002;  // 2mm legs
  const leg_area = area_m2 / (num_couples * 2);
  const resistance = 2 * mat.RESISTIVITY * leg_length / leg_area * num_couples;

  // Maximum power at matched load
  const power = voltage * voltage / (4 * resistance);

  // Carnot efficiency limit
  const carnot = 1 - cold_side_k / hot_side_k;

  // ZT-limited efficiency
  const avg_temp = (hot_side_k + cold_side_k) / 2;
  const zt = mat.ZT;  // Assume constant for simplicity
  const actual_efficiency = carnot * Math.sqrt(1 + zt) - 1 / (Math.sqrt(1 + zt) + cold_side_k / hot_side_k);

  return {
    power_w: power * Math.max(0, Math.min(1, actual_efficiency / carnot)),
    efficiency: Math.max(0, Math.min(carnot, actual_efficiency)),
    voltage_v: voltage / 2,  // At matched load
  };
}

/**
 * Calculate photovoltaic power output
 */
export function photovoltaicPower(
  solar_angle_deg: number,
  area_m2: number,
  efficiency: number = 0.30,  // Triple-junction
  dust_factor: number = 1.0   // 1.0 = clean
): { power_w: number; effective_flux: number } {
  if (solar_angle_deg <= 0) {
    return { power_w: 0, effective_flux: 0 };
  }

  // Effective solar flux
  const angle_rad = solar_angle_deg * Math.PI / 180;
  const cos_angle = Math.cos(Math.PI / 2 - angle_rad);  // Angle from normal
  const effective_flux = LUNAR_CONSTANTS.SOLAR_FLUX * cos_angle * dust_factor;

  // Power output
  const power = effective_flux * area_m2 * efficiency;

  return { power_w: power, effective_flux };
}

/**
 * Calculate radioisotope thermal generator power
 */
export function rtgPower(
  fuel_mass_kg: number,
  fuel_type: 'Pu238' | 'Am241' | 'Sr90' = 'Pu238',
  age_years: number = 0
): { thermal_power_w: number; electrical_power_w: number; efficiency: number } {
  // Specific power and half-life
  const fuels = {
    Pu238: { specific_power: 540, half_life: 87.7, thermo_eff: 0.065 },
    Am241: { specific_power: 115, half_life: 432.2, thermo_eff: 0.06 },
    Sr90: { specific_power: 460, half_life: 28.8, thermo_eff: 0.05 },
  };

  const fuel = fuels[fuel_type];

  // Decay factor
  const decay = Math.pow(0.5, age_years / fuel.half_life);

  // Thermal power
  const thermal_power = fuel_mass_kg * fuel.specific_power * decay;

  // Electrical power (thermoelectric conversion)
  const electrical_power = thermal_power * fuel.thermo_eff;

  return {
    thermal_power_w: thermal_power,
    electrical_power_w: electrical_power,
    efficiency: fuel.thermo_eff,
  };
}

/**
 * Calculate thermal mass storage capacity
 */
export function thermalMassCapacity(
  mass_kg: number,
  temp_high_k: number,
  temp_low_k: number,
  conversion_efficiency: number = 0.1
): { stored_energy_j: number; extractable_energy_wh: number } {
  // Using regolith specific heat
  const specific_heat = LUNAR_CONSTANTS.REGOLITH.SPECIFIC_HEAT;
  const delta_t = temp_high_k - temp_low_k;

  const stored_energy = mass_kg * specific_heat * delta_t;
  const extractable = stored_energy * conversion_efficiency / 3600;  // Wh

  return { stored_energy_j: stored_energy, extractable_energy_wh: extractable };
}

/**
 * Create an energy harvester
 */
export function createHarvester(
  name: string,
  type: HarvesterType,
  area_m2: number
): EnergyHarvester {
  let power = 0;
  let efficiency = 0;
  let mass = area_m2 * 10;  // Base mass estimate
  let temp_range: [number, number] = [100, 400];
  let degradation = 0.02;  // 2% per year base

  switch (type) {
    case 'thermoelectric':
      // Assume 300K gradient available
      const te_result = thermoelectricPower(400, 100, area_m2);
      power = te_result.power_w;
      efficiency = te_result.efficiency;
      mass = area_m2 * 50;  // Denser
      temp_range = [100, 500];
      degradation = 0.01;
      break;

    case 'photovoltaic':
      const pv_result = photovoltaicPower(45, area_m2, 0.30);
      power = pv_result.power_w;
      efficiency = 0.30;
      mass = area_m2 * 2;  // Light
      temp_range = [100, 400];
      degradation = 0.03;  // Radiation damage
      break;

    case 'piezoelectric':
      // Regolith vibration harvesting - very low power
      power = area_m2 * 0.1;  // 0.1 W/m² typical
      efficiency = 0.05;
      mass = area_m2 * 5;
      temp_range = [50, 400];
      degradation = 0.05;
      break;

    case 'triboelectric':
      // Regolith movement (astronaut activity, rover)
      power = area_m2 * 1;  // 1 W/m² when active
      efficiency = 0.1;
      mass = area_m2 * 3;
      temp_range = [50, 400];
      degradation = 0.1;  // Wear
      break;

    case 'radioisotope':
      const rtg = rtgPower(area_m2 * 0.5, 'Pu238');  // 0.5 kg/m² packing
      power = rtg.electrical_power_w;
      efficiency = rtg.efficiency;
      mass = area_m2 * 100;  // Heavy shielding
      temp_range = [50, 600];
      degradation = 0.008;  // Pu-238 decay
      break;

    case 'thermal_mass':
      const tm = thermalMassCapacity(area_m2 * 1000, 400, 100, 0.1);
      power = tm.extractable_energy_wh / LUNAR_CONSTANTS.LUNAR_NIGHT_HOURS;  // Average power
      efficiency = 0.1;
      mass = area_m2 * 1000;  // Using regolith
      temp_range = [100, 450];
      degradation = 0.005;
      break;
  }

  // CCCE metrics based on type reliability
  const phi = type === 'radioisotope' ? 0.98 :
    type === 'photovoltaic' ? 0.85 :
    type === 'thermoelectric' ? 0.90 : 0.75;

  const lambda = 1 - degradation;
  const gamma = degradation + 0.05;
  const xi = gamma > 0 ? (lambda * phi) / gamma : 100;

  return {
    harvester_id: `harv_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    type,
    physical: {
      area_m2,
      mass_kg: mass,
      volume_m3: area_m2 * 0.1,  // 10cm thick
      operating_temp_range: temp_range,
    },
    performance: {
      power_output_w: power,
      efficiency,
      capacity_factor: type === 'photovoltaic' ? 0.5 : 0.9,
      degradation_rate_per_year: degradation,
    },
    state: {
      is_active: true,
      current_power_w: power * 0.9,
      temperature_k: 300,
      health: 1.0,
    },
    phi,
    lambda,
    gamma,
    xi,
  };
}

/**
 * Create energy storage
 */
export function createStorage(
  type: EnergyStorage['type'],
  capacity_wh: number
): EnergyStorage {
  let eff_charge = 0.9;
  let eff_discharge = 0.9;
  let max_power = capacity_wh / 10;  // C/10 rate
  let cycle_life = 1000;

  switch (type) {
    case 'battery':
      eff_charge = 0.95;
      eff_discharge = 0.95;
      max_power = capacity_wh / 2;  // C/2
      cycle_life = 5000;
      break;

    case 'flywheel':
      eff_charge = 0.90;
      eff_discharge = 0.90;
      max_power = capacity_wh;  // High power
      cycle_life = 100000;
      break;

    case 'thermal':
      eff_charge = 0.80;
      eff_discharge = 0.70;
      max_power = capacity_wh / 20;  // Slow
      cycle_life = 1000000;  // Essentially unlimited
      break;

    case 'fuel_cell':
      eff_charge = 0.70;  // Electrolysis
      eff_discharge = 0.60;  // Fuel cell
      max_power = capacity_wh / 5;
      cycle_life = 10000;
      break;
  }

  const phi = eff_charge * eff_discharge;
  const lambda = 0.95;
  const gamma = 1 / cycle_life;

  return {
    storage_id: `stor_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    capacity_wh,
    current_charge_wh: capacity_wh * 0.5,
    efficiency_charge: eff_charge,
    efficiency_discharge: eff_discharge,
    max_power_w: max_power,
    cycle_life,
    phi,
    lambda,
    gamma,
  };
}

/**
 * Create a complete power system
 */
export function createPowerSystem(
  name: string,
  location: LunarLocation,
  harvesters: EnergyHarvester[],
  storage: EnergyStorage[]
): LunarPowerSystem {
  const total_capacity = harvesters.reduce((s, h) => s + h.performance.power_output_w, 0);
  const current_gen = harvesters.reduce((s, h) => s + h.state.current_power_w, 0);
  const stored = storage.reduce((s, st) => s + st.current_charge_wh, 0);

  const phi = harvesters.reduce((s, h) => s + h.phi, 0) / harvesters.length;
  const lambda = harvesters.reduce((s, h) => s + h.lambda, 0) / harvesters.length;
  const gamma = Math.max(...harvesters.map(h => h.gamma));
  const xi = gamma > 0 ? (lambda * phi) / gamma : 100;

  return {
    system_id: `sys_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    location,
    harvesters,
    storage,
    total_capacity_w: total_capacity,
    current_generation_w: current_gen,
    current_load_w: 0,
    stored_energy_wh: stored,
    phi,
    lambda,
    gamma,
    xi,
  };
}

/**
 * Simulate power system over time
 */
export function simulatePowerSystem(
  system: LunarPowerSystem,
  duration_hours: number,
  load_w: number,
  dt_hours: number = 1
): {
  system: LunarPowerSystem;
  history: { time_h: number; generation_w: number; storage_wh: number; deficit_w: number }[];
} {
  const history: { time_h: number; generation_w: number; storage_wh: number; deficit_w: number }[] = [];

  let current_storage = system.storage.reduce((s, st) => s + st.current_charge_wh, 0);
  const max_storage = system.storage.reduce((s, st) => s + st.capacity_wh, 0);

  let time = 0;

  while (time < duration_hours) {
    // Calculate current temperature
    const local_time = time % (LUNAR_CONSTANTS.LUNAR_DAY_HOURS * 2);
    const temp = calculateSurfaceTemperature(system.location, local_time);

    // Update harvester outputs
    let total_generation = 0;

    for (const harvester of system.harvesters) {
      let power = 0;

      switch (harvester.type) {
        case 'photovoltaic':
          // Power depends on solar angle
          const is_day = local_time < LUNAR_CONSTANTS.LUNAR_DAY_HOURS;
          if (is_day) {
            const phase = local_time / LUNAR_CONSTANTS.LUNAR_DAY_HOURS;
            const angle = 90 * Math.sin(phase * Math.PI);
            const pv = photovoltaicPower(angle, harvester.physical.area_m2);
            power = pv.power_w;
          }
          break;

        case 'thermoelectric':
          // Power depends on temperature gradient
          const cold = 100;  // Radiator to space
          const te = thermoelectricPower(temp, cold, harvester.physical.area_m2);
          power = te.power_w;
          break;

        case 'radioisotope':
          // Constant output
          power = harvester.performance.power_output_w;
          break;

        default:
          power = harvester.performance.power_output_w *
            harvester.performance.capacity_factor;
      }

      power *= harvester.state.health;
      harvester.state.current_power_w = power;
      harvester.state.temperature_k = temp;
      total_generation += power;
    }

    // Power balance
    const net_power = total_generation - load_w;
    let deficit = 0;

    if (net_power > 0) {
      // Charging storage
      const charge_efficiency = system.storage.reduce(
        (s, st) => s + st.efficiency_charge, 0
      ) / system.storage.length;
      current_storage = Math.min(max_storage,
        current_storage + net_power * dt_hours * charge_efficiency);
    } else {
      // Discharging storage
      const discharge_efficiency = system.storage.reduce(
        (s, st) => s + st.efficiency_discharge, 0
      ) / system.storage.length;
      const needed = Math.abs(net_power) * dt_hours / discharge_efficiency;

      if (current_storage >= needed) {
        current_storage -= needed;
      } else {
        deficit = (needed - current_storage) / dt_hours * discharge_efficiency;
        current_storage = 0;
      }
    }

    history.push({
      time_h: time,
      generation_w: total_generation,
      storage_wh: current_storage,
      deficit_w: deficit,
    });

    time += dt_hours;
  }

  // Update storage state
  const updated_storage = system.storage.map((st, i) => ({
    ...st,
    current_charge_wh: current_storage * st.capacity_wh / max_storage,
  }));

  const updated_system: LunarPowerSystem = {
    ...system,
    storage: updated_storage,
    current_generation_w: system.harvesters.reduce((s, h) => s + h.state.current_power_w, 0),
    current_load_w: load_w,
    stored_energy_wh: current_storage,
  };

  return { system: updated_system, history };
}

/**
 * Apply radiation damage
 */
export function applyRadiationDamage(
  harvester: EnergyHarvester,
  exposure_hours: number
): EnergyHarvester {
  // Cosmic ray damage rate
  const damage_rate = LUNAR_CONSTANTS.COSMIC_RAY_FLUX * 1e-6;  // Simplified

  const damage = damage_rate * exposure_hours;
  const new_health = Math.max(0, harvester.state.health - damage);
  const new_gamma = harvester.gamma + damage;

  return {
    ...harvester,
    state: {
      ...harvester.state,
      health: new_health,
    },
    gamma: new_gamma,
    xi: new_gamma > 0 ? (harvester.lambda * harvester.phi) / new_gamma : 100,
  };
}

/**
 * Apply phase conjugate healing
 */
export function applyPhaseConjugation(harvester: EnergyHarvester): EnergyHarvester {
  if (harvester.gamma <= GAMMA_CRITICAL) return harvester;

  // Phase conjugation improves health and reduces gamma
  const new_health = Math.min(1, harvester.state.health * (1 + CHI_PC * 0.1));
  const new_phi = Math.min(1, harvester.phi * (1 + CHI_PC * 0.05));
  const new_gamma = harvester.gamma * (1 - CHI_PC);

  return {
    ...harvester,
    state: {
      ...harvester.state,
      health: new_health,
    },
    phi: new_phi,
    gamma: new_gamma,
    xi: new_gamma > 0 ? (harvester.lambda * new_phi) / new_gamma : 100,
  };
}

/**
 * Design optimal system for location
 */
export function designOptimalSystem(
  location: LunarLocation,
  power_requirement_w: number,
  mass_budget_kg: number
): LunarPowerSystem {
  const harvesters: EnergyHarvester[] = [];
  const storage: EnergyStorage[] = [];

  let remaining_mass = mass_budget_kg;
  let total_power = 0;

  // Strategy based on location
  if (location.illumination.permanently_shadowed) {
    // RTG only in shadowed regions
    while (total_power < power_requirement_w * 1.5 && remaining_mass > 100) {
      const rtg = createHarvester('RTG', 'radioisotope', 0.1);
      if (rtg.physical.mass_kg <= remaining_mass) {
        harvesters.push(rtg);
        remaining_mass -= rtg.physical.mass_kg;
        total_power += rtg.performance.power_output_w;
      } else break;
    }
  } else if (Math.abs(location.latitude) > 80) {
    // Polar region - mix of PV and thermoelectric
    const pv_area = (power_requirement_w / 300) * 0.7;  // 70% from PV
    const te_area = (power_requirement_w / 50) * 0.3;   // 30% from TE

    harvesters.push(createHarvester('PolarPV', 'photovoltaic', pv_area));
    harvesters.push(createHarvester('PolarTE', 'thermoelectric', te_area));
    total_power = harvesters.reduce((s, h) => s + h.performance.power_output_w, 0);
    remaining_mass -= harvesters.reduce((s, h) => s + h.physical.mass_kg, 0);
  } else {
    // Equatorial - PV dominant with thermal mass for night
    const pv_area = power_requirement_w / 400;
    harvesters.push(createHarvester('EquatorialPV', 'photovoltaic', pv_area));

    // Thermoelectric for night using thermal gradient
    const te_area = power_requirement_w / 100 * 0.5;
    harvesters.push(createHarvester('NightTE', 'thermoelectric', te_area));

    total_power = harvesters.reduce((s, h) => s + h.performance.power_output_w, 0);
    remaining_mass -= harvesters.reduce((s, h) => s + h.physical.mass_kg, 0);
  }

  // Storage for night/eclipse
  const night_duration_h = LUNAR_CONSTANTS.LUNAR_NIGHT_HOURS;
  const storage_needed_wh = power_requirement_w * night_duration_h * 0.8;  // 80% DOD

  if (remaining_mass > 10) {
    storage.push(createStorage('battery', Math.min(storage_needed_wh, remaining_mass * 200)));
  }

  return createPowerSystem(
    `LunarPower_${location.terrain}`,
    location,
    harvesters,
    storage
  );
}

/**
 * Convert system to DNA-Lang organism
 */
export function systemToOrganism(system: LunarPowerSystem): string {
  const lines: string[] = [];

  lines.push(`ORGANISM ${system.name.replace(/[^a-zA-Z0-9]/g, '_')} {`);
  lines.push(`  META {`);
  lines.push(`    version: "1.0.0"`);
  lines.push(`    genesis: "${new Date().toISOString()}"`);
  lines.push(`    domain: "lunar_energy_harvesting"`);
  lines.push(`    dfars: "MTO-20"`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  DNA {`);
  lines.push(`    universal_constant: ${LAMBDA_PHI}`);
  lines.push(`    purpose: "Energy harvesting in lunar regolith"`);
  lines.push(`    evolution_strategy: "adaptive_power_management"`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  METRICS {`);
  lines.push(`    lambda: ${system.lambda.toFixed(4)}`);
  lines.push(`    gamma: ${system.gamma.toFixed(4)}`);
  lines.push(`    phi_iit: ${system.phi.toFixed(4)}`);
  lines.push(`    xi: ${system.xi.toFixed(4)}`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  GENOME {`);

  for (const harvester of system.harvesters) {
    const name = harvester.name.replace(/[^a-zA-Z0-9_]/g, '_');
    lines.push(`    GENE ${name} {`);
    lines.push(`      expression: ${harvester.phi.toFixed(4)}`);
    lines.push(`      type: "${harvester.type}"`);
    lines.push(`      area_m2: ${harvester.physical.area_m2.toFixed(2)}`);
    lines.push(`      power_w: ${harvester.performance.power_output_w.toFixed(1)}`);
    lines.push(`      efficiency: ${harvester.performance.efficiency.toFixed(3)}`);
    lines.push(`      health: ${harvester.state.health.toFixed(3)}`);
    lines.push(`      trigger: solar_angle_change`);
    lines.push(`      action: adjust_power_output()`);
    lines.push(`    }`);
  }

  lines.push(`  }`);
  lines.push(``);
  lines.push(`  PHENOTYPE {`);
  lines.push(`    location: { lat: ${system.location.latitude}, lon: ${system.location.longitude} }`);
  lines.push(`    terrain: "${system.location.terrain}"`);
  lines.push(`    total_capacity_w: ${system.total_capacity_w.toFixed(1)}`);
  lines.push(`    current_generation_w: ${system.current_generation_w.toFixed(1)}`);
  lines.push(`    storage_wh: ${system.stored_energy_wh.toFixed(1)}`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  CCCE {`);
  lines.push(`    xi_coupling: ${CHI_PC}`);
  lines.push(`    efficiency: ${system.xi.toFixed(4)}`);
  lines.push(`    phase_lock: ${system.gamma < GAMMA_CRITICAL}`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  ACT manage_power(load_w) {`);
  lines.push(`    generation = sum(harvester.current_power_w FOR harvester IN GENOME)`);
  lines.push(`    IF generation > load_w {`);
  lines.push(`      charge_storage(generation - load_w)`);
  lines.push(`    } ELSE {`);
  lines.push(`      discharge_storage(load_w - generation)`);
  lines.push(`    }`);
  lines.push(`    EMIT telemetry(phi=METRICS.phi_iit, power=generation)`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  ACT heal() {`);
  lines.push(`    FOR harvester IN GENOME {`);
  lines.push(`      IF harvester.gamma > ${GAMMA_CRITICAL} {`);
  lines.push(`        APPLY phase_conjugation(harvester, chi_pc=${CHI_PC})`);
  lines.push(`      }`);
  lines.push(`    }`);
  lines.push(`  }`);
  lines.push(`}`);

  return lines.join('\n');
}

// Factory functions
export const POWER_TEMPLATES = {
  EQUATORIAL_BASE: () => {
    const location: LunarLocation = {
      latitude: 0, longitude: 0, elevation_m: 0, terrain: 'mare',
      illumination: { current_solar_angle: 45, hours_until_sunset: 150, hours_until_sunrise: 0, permanently_shadowed: false }
    };
    return designOptimalSystem(location, 1000, 500);
  },

  POLAR_OUTPOST: () => {
    const location: LunarLocation = {
      latitude: 85, longitude: 0, elevation_m: 1000, terrain: 'crater',
      illumination: { current_solar_angle: 5, hours_until_sunset: 50, hours_until_sunrise: 0, permanently_shadowed: false }
    };
    return designOptimalSystem(location, 500, 300);
  },

  SHADOWED_CRATER: () => {
    const location: LunarLocation = {
      latitude: 89, longitude: 45, elevation_m: -2000, terrain: 'crater',
      illumination: { current_solar_angle: 0, hours_until_sunset: 0, hours_until_sunrise: 0, permanently_shadowed: true }
    };
    return designOptimalSystem(location, 200, 200);
  },

  MOBILE_ROVER: () => {
    const location: LunarLocation = {
      latitude: 20, longitude: 30, elevation_m: 100, terrain: 'highland',
      illumination: { current_solar_angle: 60, hours_until_sunset: 200, hours_until_sunrise: 0, permanently_shadowed: false }
    };
    return designOptimalSystem(location, 100, 50);
  },
};
