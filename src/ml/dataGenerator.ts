import type { BatteryCondition, BatteryDatasetRecord } from './types.ts';

/**
 * Mulberry32 deterministic pseudo-random number generator.
 * Ensures 100% reproducible synthetic battery diagnostic records.
 */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleNormal(rng: () => number, mean = 0, std = 1): number {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  const z = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  return mean + z * std;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function classifyBatteryHealth(health: number): BatteryCondition {
  if (health >= 90) return 'Excellent';
  if (health >= 80) return 'Good';
  if (health >= 70) return 'Fair';
  return 'Poor';
}

/**
 * Generates approximately 800 realistic synthetic smartphone battery diagnostic records.
 * Incorporates non-linear electrochemical degradation factors:
 * - SEI layer growth proportional to sqrt(charge_cycles) + linear cycle fatigue
 * - Non-linear thermal stress acceleration above 30°C
 * - Calendar aging over smartphone age_months
 * - Fast-charging stress amplification under elevated temperature
 * - Realistic controlled environmental & measurement noise
 */
export function generateSyntheticBatteryDataset(
  count = 800,
  seed = 42
): BatteryDatasetRecord[] {
  const rng = createSeededRng(seed);
  const records: BatteryDatasetRecord[] = [];

  for (let i = 1; i <= count; i++) {
    // Correlated realistic usage profiles
    const ageMonths = Math.round(clamp(rng() * 48, 0.5, 48) * 10) / 10;

    // Older phones tend to accumulate more cycles, with realistic user variation
    const avgCyclesPerMonth = 14 + rng() * 19; // ~14 to 33 cycles/month
    const rawCycles = ageMonths * avgCyclesPerMonth + sampleNormal(rng, 0, 55);
    const chargeCycles = Math.round(clamp(rawCycles, 5, 1500));

    // Average operating temperature: centered around 29°C with climate/gaming spread
    const rawTemp = 28.5 + sampleNormal(rng, 0, 6.2) + (rng() > 0.88 ? 6.5 : 0);
    const avgTemperature = Math.round(clamp(rawTemp, 15, 50) * 10) / 10;

    // Fast-charge share percentage (0 - 100%)
    const fastChargeShare = Math.round(clamp(rng() * 100, 0, 100) * 10) / 10;
    const fastFrac = fastChargeShare / 100;

    // Non-linear electrochemical capacity fade simulation
    const cycleWear =
      0.0155 * chargeCycles + 0.19 * Math.sqrt(chargeCycles);
    const thermalExcess = Math.max(0, avgTemperature - 27);
    const thermalWear =
      0.032 * Math.pow(thermalExcess, 1.48) * (0.4 + ageMonths / 36);
    const coldStress = Math.max(0, 20 - avgTemperature) * 0.14;
    const calendarWear = 0.14 * ageMonths + 0.0018 * Math.pow(ageMonths, 1.45);
    const fastChargeWear =
      (2.4 * fastFrac + 3.2 * Math.pow(fastFrac, 1.6)) *
      (0.35 + chargeCycles / 950) *
      (1 + Math.max(0, avgTemperature - 30) * 0.035);

    const noise = sampleNormal(rng, 0, 1.35);

    const rawHealth =
      100.0 -
      cycleWear -
      thermalWear -
      coldStress -
      calendarWear -
      fastChargeWear +
      noise;

    const batteryHealth = Math.round(clamp(rawHealth, 50, 100) * 100) / 100;

    records.push({
      id: i,
      charge_cycles: chargeCycles,
      avg_temperature: avgTemperature,
      age_months: ageMonths,
      fast_charge_share: fastChargeShare,
      battery_health: batteryHealth,
      condition: classifyBatteryHealth(batteryHealth),
    });
  }

  return records;
}

export function datasetToCsv(records: BatteryDatasetRecord[]): string {
  const header = 'charge_cycles,avg_temperature,age_months,fast_charge_share,battery_health';
  const rows = records.map(
    (r) =>
      `${r.charge_cycles},${r.avg_temperature},${r.age_months},${r.fast_charge_share},${r.battery_health}`
  );
  return [header, ...rows].join('\n');
}
