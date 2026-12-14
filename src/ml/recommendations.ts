import type { BatteryDiagnosticsInput, RecommendationItem } from './types.ts';

/**
 * Generates personalised, scientifically grounded battery care recommendations
 * from actual diagnostic inputs and predicted battery health.
 * Never claims existing chemical degradation can be reversed.
 */
export function generateRecommendations(
  inputs: BatteryDiagnosticsInput,
  predictedHealth: number
): RecommendationItem[] {
  const recs: RecommendationItem[] = [];

  if (inputs.avg_temperature >= 35) {
    recs.push({
      id: 'rec-high-temp',
      title: 'Reduce Sustained Thermal Exposure',
      reason: `Average operating temperature of ${inputs.avg_temperature.toFixed(1)}°C exceeds the optimal 20–32°C lithium-ion operating window, accelerating electrolyte and SEI wear.`,
      priority: 'High',
      category: 'Thermal',
      action:
        'Avoid charging while running heavy 3D games or navigation, remove thick insulating cases during fast charges, and keep the device away from direct sunlight or dashboard heat.',
    });
  } else if (inputs.avg_temperature <= 18) {
    recs.push({
      id: 'rec-low-temp',
      title: 'Warm Device Gently Before High-Rate Charging',
      reason: `Cool average temperature (${inputs.avg_temperature.toFixed(1)}°C) increases internal resistance and can stress the anode during rapid charging.`,
      priority: 'Medium',
      category: 'Thermal',
      action:
        'Allow the smartphone to return closer to room temperature (20–25°C) before connecting high-wattage chargers.',
    });
  }

  if (inputs.fast_charge_share >= 60) {
    recs.push({
      id: 'rec-fast-charge',
      title: 'Balance Fast Charging with Standard Overnight Charging',
      reason: `Fast charging accounts for ${inputs.fast_charge_share.toFixed(0)}% of your cycles, raising cell temperature and peak current stress over time.`,
      priority: inputs.fast_charge_share >= 80 ? 'High' : 'Medium',
      category: 'Charging',
      action:
        'Reserve USB-PD fast charging for urgent top-ups and enable optimised/adaptive charging overnight using certified manufacturer-compatible adapters.',
    });
  }

  if (inputs.charge_cycles >= 700) {
    recs.push({
      id: 'rec-high-cycles',
      title: 'Monitor Peak Voltage & Runtime Stability',
      reason: `Accumulated usage (${inputs.charge_cycles} charge cycles) places the cell in a higher mechanical & chemical wear phase.`,
      priority: inputs.charge_cycles >= 1000 ? 'High' : 'Medium',
      category: 'Lifecycle',
      action:
        'Avoid frequent 0% deep discharges; topping up between 20% and 80% helps moderate further cycle stress.',
    });
  }

  if (inputs.age_months >= 24) {
    recs.push({
      id: 'rec-age',
      title: 'Schedule Periodic Diagnostic Health Checks',
      reason: `At ${inputs.age_months.toFixed(0)} months of calendar age, natural electrolyte aging occurs even during light daily usage.`,
      priority: 'Medium',
      category: 'Maintenance',
      action:
        'Review built-in OS battery diagnostics quarterly and monitor for unexpected shutdowns under cold weather or peak processor load.',
    });
  }

  if (predictedHealth < 70) {
    recs.push({
      id: 'rec-inspection',
      title: 'Consider Professional Service-Centre Battery Inspection',
      reason: `Predicted battery health of ${predictedHealth.toFixed(1)}% falls below the 70% Poor threshold, where reduced peak power delivery is common.`,
      priority: 'High',
      category: 'Inspection',
      action:
        'Discuss an official battery health test and replacement option at an authorised smartphone service centre. Note: software habits cannot reverse existing chemical degradation.',
    });
  } else if (predictedHealth < 80) {
    recs.push({
      id: 'rec-fair-monitor',
      title: 'Plan Ahead for Future Battery Servicing',
      reason: `Predicted battery health of ${predictedHealth.toFixed(1)}% (Fair) indicates noticeable capacity reduction from factory baseline.`,
      priority: 'Medium',
      category: 'Inspection',
      action:
        'Enable Low Power Mode during long travel days and track health trend over the next 3–6 months before deciding on battery replacement.',
    });
  }

  // Always include a constructive baseline best-practice recommendation
  recs.push({
    id: 'rec-baseline',
    title: 'Maintain Healthy Daily Charge Windows',
    reason:
      'Keeping lithium-ion cells away from sustained 100% trickle voltage and extreme heat helps slow future degradation.',
    priority: 'Low',
    category: 'Maintenance',
    action:
      'Use your phone’s built-in 80%–85% charge limit or Adaptive Charging setting whenever possible. Good habits preserve remaining capacity but cannot restore lost chemical capacity.',
  });

  return recs;
}
