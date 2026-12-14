import { classifyBatteryHealth } from './dataGenerator.ts';
import { predictSingleFromArtifact } from './mlpRegressor.ts';
import type {
  BatteryDiagnosticsInput,
  InputSource,
  PredictionResult,
  TrainedMLPArtifact,
} from './types.ts';

export function validateManualInput(input: BatteryDiagnosticsInput): string[] {
  const errors: string[] = [];
  if (!Number.isFinite(input.charge_cycles) || input.charge_cycles < 0 || input.charge_cycles > 1500) {
    errors.push('Charge cycles must be between 0 and 1,500.');
  }
  if (!Number.isFinite(input.avg_temperature) || input.avg_temperature < 15 || input.avg_temperature > 50) {
    errors.push('Average temperature must be between 15°C and 50°C.');
  }
  if (!Number.isFinite(input.age_months) || input.age_months < 0 || input.age_months > 48) {
    errors.push('Smartphone age must be between 0 and 48 months.');
  }
  if (!Number.isFinite(input.fast_charge_share) || input.fast_charge_share < 0 || input.fast_charge_share > 100) {
    errors.push('Fast-charge share must be between 0% and 100%.');
  }
  return errors;
}

export function buildPredictionExplanation(
  inputs: BatteryDiagnosticsInput,
  health: number
): string {
  const drivers: string[] = [];

  if (inputs.charge_cycles >= 800) {
    drivers.push(`high cycle count (${inputs.charge_cycles} cycles)`);
  } else if (inputs.charge_cycles >= 400) {
    drivers.push(`moderate cycle count (${inputs.charge_cycles} cycles)`);
  } else {
    drivers.push(`low cycle wear (${inputs.charge_cycles} cycles)`);
  }

  if (inputs.avg_temperature >= 36) {
    drivers.push(`elevated operating temperature (${inputs.avg_temperature.toFixed(1)}°C)`);
  } else if (inputs.avg_temperature <= 20) {
    drivers.push(`cooler ambient conditions (${inputs.avg_temperature.toFixed(1)}°C)`);
  } else {
    drivers.push(`optimal thermal band (${inputs.avg_temperature.toFixed(1)}°C)`);
  }

  if (inputs.age_months >= 24) {
    drivers.push(`extended device age (${inputs.age_months.toFixed(1)} months)`);
  } else {
    drivers.push(`moderate calendar age (${inputs.age_months.toFixed(1)} months)`);
  }

  if (inputs.fast_charge_share >= 65) {
    drivers.push(`frequent fast charging (${inputs.fast_charge_share.toFixed(0)}%)`);
  }

  const condition = classifyBatteryHealth(health);
  const summaryTail =
    condition === 'Excellent'
      ? 'This indicates minimal estimated chemical capacity loss relative to original factory specification.'
      : condition === 'Good'
      ? 'The battery retains dependable everyday capacity with normal progressive wear.'
      : condition === 'Fair'
      ? 'Noticeable chemical degradation is estimated; runtime between charges may be shorter under heavy load.'
      : 'Significant capacity loss is estimated, making a professional service-centre battery inspection worth discussing.';

  return `Based on ${drivers.join(', ')}, the trained MLPRegressor estimates ${health.toFixed(2)}% battery health (${condition}). ${summaryTail} Note: this is a machine learning estimate, not a direct physical measurement of cell capacity.`;
}

/**
 * Unified single-record prediction entry point used across Manual, Built-in Dataset, and CSV workflows.
 */
export function runUnifiedPrediction(
  artifact: TrainedMLPArtifact,
  inputs: BatteryDiagnosticsInput,
  source: InputSource
): PredictionResult {
  const errors = validateManualInput(inputs);
  if (errors.length > 0) {
    throw new Error(errors.join(' '));
  }

  const predictedHealth = predictSingleFromArtifact(artifact, inputs);
  const condition = classifyBatteryHealth(predictedHealth);

  return {
    id: `PRED-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`,
    timestamp: new Date().toISOString(),
    source,
    inputs: {
      charge_cycles: Number(inputs.charge_cycles),
      avg_temperature: Number(inputs.avg_temperature),
      age_months: Number(inputs.age_months),
      fast_charge_share: Number(inputs.fast_charge_share),
    },
    predicted_health: predictedHealth,
    condition,
    model_name: artifact.metrics.architecture.algorithm,
    test_mae: artifact.metrics.mae,
    explanation: buildPredictionExplanation(inputs, predictedHealth),
  };
}

/**
 * Generates What-If Charge Cycles predictions from 0 to 1,000 cycles (step 10 or 20)
 * using the exact same trained MLPRegressor model.
 */
export function generateWhatIfCurve(
  artifact: TrainedMLPArtifact,
  ageMonths: number,
  avgTemperature: number,
  fastChargeShare: number,
  step = 10
): Array<{ charge_cycles: number; predicted_health: number }> {
  const points: Array<{ charge_cycles: number; predicted_health: number }> = [];
  for (let cycles = 0; cycles <= 1000; cycles += step) {
    const predicted_health = predictSingleFromArtifact(artifact, {
      charge_cycles: cycles,
      avg_temperature: avgTemperature,
      age_months: ageMonths,
      fast_charge_share: fastChargeShare,
    });
    points.push({ charge_cycles: cycles, predicted_health });
  }
  return points;
}
