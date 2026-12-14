export type BatteryCondition = 'Excellent' | 'Good' | 'Fair' | 'Poor';

export type InputSource = 'Manual Input' | 'Built-in Dataset' | 'CSV Upload';

export interface BatteryDiagnosticsInput {
  charge_cycles: number;
  avg_temperature: number; // Always stored internally in Celsius
  age_months: number;
  fast_charge_share: number; // 0 to 100 percentage
}

export interface BatteryDatasetRecord extends BatteryDiagnosticsInput {
  id: number;
  battery_health: number;
  condition: BatteryCondition;
}

export interface PredictionResult {
  id: string;
  timestamp: string;
  source: InputSource;
  inputs: BatteryDiagnosticsInput;
  predicted_health: number;
  condition: BatteryCondition;
  model_name: string;
  test_mae: number;
  explanation: string;
}

export interface RecommendationItem {
  id: string;
  title: string;
  reason: string;
  priority: 'High' | 'Medium' | 'Low';
  action: string;
  category: 'Thermal' | 'Charging' | 'Lifecycle' | 'Inspection' | 'Maintenance';
}

export interface ModelEvaluationMetrics {
  mae: number;
  mse: number;
  rmse: number;
  r2: number;
  trainCount: number;
  testCount: number;
  totalCount: number;
  epochsTrained: number;
  earlyStopped: boolean;
  bestValidationScore: number;
  lossCurve: number[];
  validationScores: number[];
  actualVsPredicted: Array<{ actual: number; predicted: number; residual: number }>;
  trainedAt: string;
  architecture: {
    algorithm: string;
    hiddenLayerSizes: number[];
    activation: string;
    solver: string;
    earlyStopping: boolean;
    validationFraction: number;
    learningRateInit: number;
    alpha: number;
    maxIter: number;
    randomState: number;
    featureOrder: string[];
  };
}

export interface TrainedMLPArtifact {
  version: string;
  scaler: {
    mean: number[];
    std: number[];
    featureNames: string[];
  };
  weights: number[][][]; // [layer][in][out]
  biases: number[][];    // [layer][out]
  metrics: ModelEvaluationMetrics;
}

export interface ValidationRowError {
  rowIndex: number;
  rawRow: Record<string, string>;
  reasons: string[];
}

export interface CsvValidationSummary {
  totalRows: number;
  validCount: number;
  invalidCount: number;
  duplicateCount: number;
  missingValueCount: number;
  outOfRangeCount: number;
  hasActualTarget: boolean;
  validRecords: Array<{
    rowIndex: number;
    inputs: BatteryDiagnosticsInput;
    actual_battery_health?: number;
    originalRow: Record<string, string>;
  }>;
  invalidRecords: ValidationRowError[];
}

export interface BatchPredictionRow extends Record<string, string | number | undefined> {
  row_number: number;
  charge_cycles: number;
  avg_temperature: number;
  age_months: number;
  fast_charge_share: number;
  predicted_health: number;
  condition: BatteryCondition;
  actual_battery_health?: number;
  prediction_error?: number;
}

export interface BatchSessionSummary {
  filename: string;
  uploadedAt: string;
  fileSizeBytes: number;
  totalRows: number;
  validCount: number;
  invalidCount: number;
  duplicateCount: number;
  avgPredictedHealth: number;
  minPredictedHealth: number;
  maxPredictedHealth: number;
  conditionCounts: Record<BatteryCondition, number>;
  hasActualTarget: boolean;
  batchMae?: number;
  results: BatchPredictionRow[];
  invalidRecords: ValidationRowError[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode?: 'gemini' | 'rule-based';
}

export interface AppSettings {
  theme: 'light' | 'dark';
  tempUnit: 'C' | 'F';
  autoSaveHistory: boolean;
  showSyntheticNotice: boolean;
}
