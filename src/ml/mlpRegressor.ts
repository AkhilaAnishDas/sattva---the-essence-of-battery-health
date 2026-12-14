import { createSeededRng } from './dataGenerator.ts';
import type {
  BatteryDatasetRecord,
  BatteryDiagnosticsInput,
  ModelEvaluationMetrics,
  TrainedMLPArtifact,
} from './types.ts';

export const FEATURE_ORDER = [
  'charge_cycles',
  'avg_temperature',
  'age_months',
  'fast_charge_share_fraction',
] as const;

/**
 * Converts raw smartphone diagnostics into the exact feature vector expected by StandardScaler & MLPRegressor.
 * Crucially converts fast_charge_share from percentage [0, 100] to fraction [0.0, 1.0].
 */
export function extractFeatureVector(input: BatteryDiagnosticsInput): number[] {
  return [
    input.charge_cycles,
    input.avg_temperature,
    input.age_months,
    input.fast_charge_share / 100.0,
  ];
}

function deterministicShuffle<T>(items: T[], seed: number): T[] {
  const rng = createSeededRng(seed);
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function computeStandardScaler(X: number[][]): { mean: number[]; std: number[] } {
  const n = X.length;
  const d = X[0].length;
  const mean = new Array(d).fill(0);
  const std = new Array(d).fill(0);

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < d; j++) {
      mean[j] += X[i][j];
    }
  }
  for (let j = 0; j < d; j++) mean[j] /= n;

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < d; j++) {
      const diff = X[i][j] - mean[j];
      std[j] += diff * diff;
    }
  }
  for (let j = 0; j < d; j++) {
    std[j] = Math.sqrt(std[j] / n) || 1.0;
  }

  return { mean, std };
}

export function scaleFeatures(
  X: number[][],
  scaler: { mean: number[]; std: number[] }
): number[][] {
  return X.map((row) =>
    row.map((val, j) => (val - scaler.mean[j]) / (scaler.std[j] || 1.0))
  );
}

function forwardPass(
  x: number[],
  weights: number[][][],
  biases: number[][]
): { output: number; activations: number[][]; preActivations: number[][] } {
  const activations: number[][] = [x];
  const preActivations: number[][] = [];
  let current = x;

  for (let l = 0; l < weights.length; l++) {
    const W = weights[l];
    const b = biases[l];
    const outSize = b.length;
    const z = new Array(outSize);
    const a = new Array(outSize);
    const isOutputLayer = l === weights.length - 1;

    for (let j = 0; j < outSize; j++) {
      let sum = b[j];
      for (let i = 0; i < current.length; i++) {
        sum += current[i] * W[i][j];
      }
      z[j] = sum;
      // ReLU for hidden layers, Identity for regression output layer
      a[j] = isOutputLayer ? sum : sum > 0 ? sum : 0;
    }

    preActivations.push(z);
    activations.push(a);
    current = a;
  }

  return { output: current[0], activations, preActivations };
}

export function predictSingleFromArtifact(
  artifact: TrainedMLPArtifact,
  input: BatteryDiagnosticsInput
): number {
  const rawVec = extractFeatureVector(input);
  const scaledVec = scaleFeatures([rawVec], artifact.scaler)[0];
  const { output } = forwardPass(scaledVec, artifact.weights, artifact.biases);
  return Math.round(Math.min(100, Math.max(0, output)) * 100) / 100;
}

function computeR2(actual: number[], predicted: number[]): number {
  const n = actual.length;
  const meanY = actual.reduce((s, v) => s + v, 0) / n;
  let ssRes = 0;
  let ssTot = 0;
  for (let i = 0; i < n; i++) {
    const err = actual[i] - predicted[i];
    ssRes += err * err;
    const diff = actual[i] - meanY;
    ssTot += diff * diff;
  }
  return ssTot === 0 ? 0 : 1 - ssRes / ssTot;
}

function computeRegressionMetrics(actual: number[], predicted: number[]) {
  const n = actual.length;
  let absSum = 0;
  let sqSum = 0;
  for (let i = 0; i < n; i++) {
    const err = actual[i] - predicted[i];
    absSum += Math.abs(err);
    sqSum += err * err;
  }
  const mae = absSum / n;
  const mse = sqSum / n;
  const rmse = Math.sqrt(mse);
  const r2 = computeR2(actual, predicted);
  return {
    mae: Math.round(mae * 10000) / 10000,
    mse: Math.round(mse * 10000) / 10000,
    rmse: Math.round(rmse * 10000) / 10000,
    r2: Math.round(r2 * 10000) / 10000,
  };
}

function cloneWeights(weights: number[][][]): number[][][] {
  return weights.map((layer) => layer.map((row) => [...row]));
}

function cloneBiases(biases: number[][]): number[][] {
  return biases.map((layer) => [...layer]);
}

/**
 * Trains a genuine Multi-Layer Perceptron Regressor (MLPRegressor)
 * - 80:20 train/test split (fixed random_state = 42)
 * - StandardScaler fit strictly on training data (zero data leakage)
 * - Architecture: 4 -> 64 (ReLU) -> 32 (ReLU) -> 1 (Linear)
 * - Adam optimizer + L2 regularization (alpha = 0.001)
 * - Early stopping (validation_fraction = 0.1, n_iter_no_change = 18, tol = 1e-4)
 */
export function trainMLPRegressor(
  records: BatteryDatasetRecord[],
  randomState = 42
): TrainedMLPArtifact {
  const shuffled = deterministicShuffle(records, randomState);
  const splitIdx = Math.floor(shuffled.length * 0.8);
  const trainFull = shuffled.slice(0, splitIdx);
  const testSet = shuffled.slice(splitIdx);

  // Validation split from training set for early_stopping=True (10%)
  const valCount = Math.max(16, Math.floor(trainFull.length * 0.1));
  const valSet = trainFull.slice(0, valCount);
  const trainSet = trainFull.slice(valCount);

  const XTrainRaw = trainFull.map((r) => extractFeatureVector(r));
  const scalerParams = computeStandardScaler(XTrainRaw);

  const XTrain = scaleFeatures(
    trainSet.map((r) => extractFeatureVector(r)),
    scalerParams
  );
  const yTrain = trainSet.map((r) => r.battery_health);

  const XVal = scaleFeatures(
    valSet.map((r) => extractFeatureVector(r)),
    scalerParams
  );
  const yVal = valSet.map((r) => r.battery_health);

  const XTest = scaleFeatures(
    testSet.map((r) => extractFeatureVector(r)),
    scalerParams
  );
  const yTest = testSet.map((r) => r.battery_health);

  const layerDims = [4, 64, 32, 1];
  const hiddenLayerSizes = [64, 32];
  const rng = createSeededRng(randomState + 101);

  // He initialization for ReLU layers
  const weights: number[][][] = [];
  const biases: number[][] = [];
  const mW: number[][][] = [];
  const vW: number[][][] = [];
  const mB: number[][] = [];
  const vB: number[][] = [];

  for (let l = 0; l < layerDims.length - 1; l++) {
    const inDim = layerDims[l];
    const outDim = layerDims[l + 1];
    const scale = l < layerDims.length - 2 ? Math.sqrt(2 / inDim) : Math.sqrt(1 / inDim);
    const W: number[][] = [];
    const mwL: number[][] = [];
    const vwL: number[][] = [];
    for (let i = 0; i < inDim; i++) {
      const row = new Array(outDim);
      for (let j = 0; j < outDim; j++) {
        // Box-Muller normal * He scale
        const u1 = Math.max(1e-12, rng());
        const u2 = rng();
        const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
        row[j] = z * scale;
      }
      W.push(row);
      mwL.push(new Array(outDim).fill(0));
      vwL.push(new Array(outDim).fill(0));
    }
    weights.push(W);
    mW.push(mwL);
    vW.push(vwL);

    // Initialize output bias near mean target (~80) for rapid stable convergence
    const initB = l === layerDims.length - 2 ? 80.0 : 0.01;
    biases.push(new Array(outDim).fill(initB));
    mB.push(new Array(outDim).fill(0));
    vB.push(new Array(outDim).fill(0));
  }

  const learningRate = 0.008;
  const beta1 = 0.9;
  const beta2 = 0.999;
  const eps = 1e-8;
  const alpha = 0.001; // L2 penalty
  const batchSize = 32;
  const maxIter = 350;
  const tol = 1e-4;
  const patience = 18;

  let adamStep = 0;
  let bestValScore = -Infinity;
  let noImprovementCount = 0;
  let bestWeights = cloneWeights(weights);
  let bestBiases = cloneBiases(biases);
  let earlyStopped = false;

  const lossCurve: number[] = [];
  const validationScores: number[] = [];

  const indices = Array.from({ length: XTrain.length }, (_, i) => i);

  for (let epoch = 1; epoch <= maxIter; epoch++) {
    // Shuffle mini-batches deterministically per epoch
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    let epochSqErr = 0;

    for (let start = 0; start < indices.length; start += batchSize) {
      const batchIndices = indices.slice(start, start + batchSize);
      const bLen = batchIndices.length;

      // Accumulate gradients
      const gradW: number[][][] = weights.map((layer) =>
        layer.map((row) => new Array(row.length).fill(0))
      );
      const gradB: number[][] = biases.map((layer) => new Array(layer.length).fill(0));

      for (const idx of batchIndices) {
        const x = XTrain[idx];
        const yTrue = yTrain[idx];
        const { output, activations, preActivations } = forwardPass(x, weights, biases);
        const err = output - yTrue;
        epochSqErr += 0.5 * err * err;

        // Backpropagation
        let delta = [err]; // dL/dz_out for MSE/2
        for (let l = weights.length - 1; l >= 0; l--) {
          const aPrev = activations[l];
          for (let j = 0; j < delta.length; j++) {
            gradB[l][j] += delta[j];
            for (let i = 0; i < aPrev.length; i++) {
              gradW[l][i][j] += aPrev[i] * delta[j];
            }
          }

          if (l > 0) {
            const nextDelta = new Array(aPrev.length).fill(0);
            const zPrev = preActivations[l - 1];
            for (let i = 0; i < aPrev.length; i++) {
              if (zPrev[i] > 0) {
                let sum = 0;
                for (let j = 0; j < delta.length; j++) {
                  sum += weights[l][i][j] * delta[j];
                }
                nextDelta[i] = sum;
              }
            }
            delta = nextDelta;
          }
        }
      }

      // Adam parameter update
      adamStep++;
      const b1Corr = 1 - Math.pow(beta1, adamStep);
      const b2Corr = 1 - Math.pow(beta2, adamStep);

      for (let l = 0; l < weights.length; l++) {
        for (let j = 0; j < biases[l].length; j++) {
          const gB = gradB[l][j] / bLen;
          mB[l][j] = beta1 * mB[l][j] + (1 - beta1) * gB;
          vB[l][j] = beta2 * vB[l][j] + (1 - beta2) * gB * gB;
          const mHat = mB[l][j] / b1Corr;
          const vHat = vB[l][j] / b2Corr;
          biases[l][j] -= (learningRate * mHat) / (Math.sqrt(vHat) + eps);

          for (let i = 0; i < weights[l].length; i++) {
            const gW = gradW[l][i][j] / bLen + alpha * weights[l][i][j];
            mW[l][i][j] = beta1 * mW[l][i][j] + (1 - beta1) * gW;
            vW[l][i][j] = beta2 * vW[l][i][j] + (1 - beta2) * gW * gW;
            const mHatW = mW[l][i][j] / b1Corr;
            const vHatW = vW[l][i][j] / b2Corr;
            weights[l][i][j] -= (learningRate * mHatW) / (Math.sqrt(vHatW) + eps);
          }
        }
      }
    }

    const trainLoss = epochSqErr / XTrain.length;
    lossCurve.push(Math.round(trainLoss * 10000) / 10000);

    // Validation score (R^2) check for early_stopping=True
    const valPreds = XVal.map((x) => forwardPass(x, weights, biases).output);
    const valR2 = computeR2(yVal, valPreds);
    validationScores.push(Math.round(valR2 * 10000) / 10000);

    if (valR2 > bestValScore + tol) {
      bestValScore = valR2;
      bestWeights = cloneWeights(weights);
      bestBiases = cloneBiases(biases);
      noImprovementCount = 0;
    } else {
      noImprovementCount++;
    }

    if (noImprovementCount >= patience && epoch >= 40) {
      earlyStopped = true;
      break;
    }
  }

  // Restore best validation weights
  const finalWeights = bestWeights;
  const finalBiases = bestBiases;

  // Evaluate on held-out 20% test split (160 samples)
  const testPreds = XTest.map((x) => {
    const p = forwardPass(x, finalWeights, finalBiases).output;
    return Math.round(Math.min(100, Math.max(0, p)) * 100) / 100;
  });

  const testMetrics = computeRegressionMetrics(yTest, testPreds);
  const actualVsPredicted = yTest.map((actual, idx) => ({
    actual,
    predicted: testPreds[idx],
    residual: Math.round((actual - testPreds[idx]) * 100) / 100,
  }));

  const metrics: ModelEvaluationMetrics = {
    ...testMetrics,
    trainCount: trainFull.length,
    testCount: testSet.length,
    totalCount: records.length,
    epochsTrained: lossCurve.length,
    earlyStopped,
    bestValidationScore: Math.round(bestValScore * 10000) / 10000,
    lossCurve,
    validationScores,
    actualVsPredicted,
    trainedAt: new Date().toISOString(),
    architecture: {
      algorithm: 'MLPRegressor (Multi-Layer Perceptron Neural Network)',
      hiddenLayerSizes,
      activation: 'relu',
      solver: 'adam',
      earlyStopping: true,
      validationFraction: 0.1,
      learningRateInit: learningRate,
      alpha,
      maxIter,
      randomState,
      featureOrder: [...FEATURE_ORDER],
    },
  };

  return {
    version: '1.0.0',
    scaler: {
      mean: scalerParams.mean,
      std: scalerParams.std,
      featureNames: [...FEATURE_ORDER],
    },
    weights: finalWeights,
    biases: finalBiases,
    metrics,
  };
}
