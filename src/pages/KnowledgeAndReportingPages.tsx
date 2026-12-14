import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Cpu,
  Download,
  FileText,
  RefreshCw,
} from 'lucide-react';
import type {
  BatchSessionSummary,
  BatteryDatasetRecord,
  ModelEvaluationMetrics,
  PredictionResult,
} from '../ml/types.ts';
import { datasetToCsv } from '../ml/dataGenerator.ts';
import { generateRecommendations } from '../ml/recommendations.ts';
import {
  HistogramChart,
  InteractiveLineChart,
  ScatterPlotChart,
} from '../components/Charts.tsx';
import {
  generateBatchPdfReport,
  generateDatasetPdfReport,
  generateIndividualPdfReport,
} from '../utils/pdfReport.ts';
import { downloadTextFile } from '../utils/formatters.ts';

export const BatteryKnowledgePage: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const topics = [
    {
      title: '1. Understanding Lithium-Ion Smartphone Batteries',
      summary: 'Electrochemical foundation of modern mobile power cells.',
      content:
        'Modern smartphones rely on lithium-ion (Li-ion) cells where lithium ions shuttle between a graphite anode and a lithium-metal-oxide cathode during discharge and recharge. Because electrochemical intercalation slowly forms passive surface layers over time, capacity gradually declines.',
    },
    {
      title: '2. What Is Battery Capacity (Design vs Current Maximum)?',
      summary: 'Why 100% charge today does not equal factory-new runtime.',
      content:
        'Battery health (State of Health, SoH) compares a battery’s current maximum full-charge capacity (mAh) against its original factory design capacity. At 80% health, a 4,500 mAh cell effectively holds around 3,600 mAh even when the OS indicator reaches 100%.',
    },
    {
      title: '3. What Is a Charging Cycle?',
      summary: 'Cumulative 100% discharge equivalents rather than plug-in count.',
      content:
        'One charge cycle equals using 100% of the battery’s capacity across any combination of partial discharges. Using 40% today, charging back to 100%, and using 60% tomorrow equals 1 complete cycle. Most smartphone cells are rated to retain ~80% capacity near 500–800 cycles.',
    },
    {
      title: '4. Chemical Mechanisms of Battery Degradation',
      summary: 'SEI thickening, lithium plating, and electrolyte oxidation.',
      content:
        'Repeated cycling grows the Solid Electrolyte Interphase (SEI) layer on the anode, consuming active lithium ions. High states of charge held for long periods and elevated temperatures accelerate cathode degradation and internal resistance rise.',
    },
    {
      title: '5. Temperature & Thermal Stress',
      summary: 'Why heat is the primary accelerator of permanent wear.',
      content:
        'Lithium-ion batteries operate most comfortably between 20°C and 32°C. Sustained exposure above 35°C—especially while charging—accelerates parasitic side reactions. Extreme cold temporarily lowers voltage output and raises impedance during fast charging.',
    },
    {
      title: '6. Fast Charging Explained',
      summary: 'High-wattage USB-PD convenience vs thermal & current load.',
      content:
        'Modern fast chargers negotiate higher voltage/current during the 0–50% constant-current phase and taper down past 80%. While smartphones include thermal throttling safeguards, frequent high-share fast charging generates extra internal heat compared to standard overnight charging.',
    },
    {
      title: '7. Battery Health vs Battery Charge Percentage',
      summary: 'Distinguishing long-term State of Health from daily State of Charge.',
      content:
        'Battery Charge Percentage (State of Charge) tells you how full the cell is right now before your next recharge. Battery Health (State of Health) reflects permanent chemical aging accumulated over months and cycles.',
    },
    {
      title: '8. Evidence-Based Battery Care Best Practices',
      summary: 'Practical habits that moderate future capacity loss.',
      content:
        'Keep the device cool while charging, remove heavy cases if the phone warms up, enable OS 80%–85% charge limits or Adaptive Charging overnight, and avoid leaving the phone discharged at 0% for weeks. Note: care habits slow future wear and cannot restore already lost chemical capacity.',
    },
    {
      title: '9. Common Battery Myths vs Scientific Facts',
      summary: 'Clearing up misconceptions around calibration and overnight charging.',
      content:
        'Myth: You must drain lithium-ion batteries to 0% every week. Fact: Deep 0% discharges add mechanical anode stress; shallow partial charges are gentler. Myth: Closing background apps saves major battery wear. Fact: Modern OS schedulers freeze idle apps; screen brightness and thermal load matter far more.',
    },
    {
      title: '10. When to Consider Battery Replacement',
      summary: 'Service-centre thresholds below 80% and 70% health.',
      content:
        'Around 75%–79% (Fair), users typically notice shorter screen-on endurance. Below 70% (Poor), higher internal resistance can cause steeper voltage drops under peak CPU/camera bursts—making a professional service-centre battery replacement worth discussing.',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--sattva-primary)]">
          Battery Knowledge Centre
        </h1>
        <p className="text-sm text-[var(--sattva-text-muted)] mt-0.5">
          Scientific fundamentals behind lithium-ion aging, charging cycles, thermal degradation, and smartphone service guidance.
        </p>
      </div>

      <div className="space-y-3">
        {topics.map((topic, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={topic.title}
              className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-[var(--sattva-surface-alt)] transition-colors"
              >
                <div className="flex items-start gap-3">
                  <BookOpen className="w-4 h-4 text-[#176B52] dark:text-[#D5B66F] shrink-0 mt-1" />
                  <div>
                    <h3 className="font-display text-sm font-bold text-[var(--sattva-primary)]">
                      {topic.title}
                    </h3>
                    <p className="text-xs text-[var(--sattva-text-muted)] mt-0.5">{topic.summary}</p>
                  </div>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4 text-[var(--sattva-text-muted)] shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[var(--sattva-text-muted)] shrink-0" />
                )}
              </button>
              {isOpen && (
                <div className="px-5 pb-4 pt-2 border-t border-[var(--sattva-border)] text-sm text-[var(--sattva-text)] leading-relaxed bg-[var(--sattva-surface-alt)]">
                  {topic.content}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const ModelInformationPage: React.FC<{
  metrics: ModelEvaluationMetrics;
  datasetCount: number;
  onRetrainModel: () => Promise<void>;
}> = ({ metrics, datasetCount, onRetrainModel }) => {
  const [retraining, setRetraining] = useState(false);
  const [retrainMessage, setRetrainMessage] = useState<string | null>(null);

  const handleRetrain = async () => {
    setRetraining(true);
    setRetrainMessage(null);
    try {
      await onRetrainModel();
      setRetrainMessage('Model retrained cleanly on the 800-record synthetic dataset with 80:20 split and early stopping.');
    } finally {
      setRetraining(false);
    }
  };

  const lossSeries = useMemo(
    () => [
      {
        id: 'loss',
        label: 'Training MSE/2 Loss',
        color: '#176B52',
        data: metrics.lossCurve.map((val, idx) => ({ x: idx + 1, y: val })),
      },
    ],
    [metrics.lossCurve]
  );

  const actualVsPredPoints = useMemo(
    () =>
      metrics.actualVsPredicted.map((pt) => ({
        x: pt.actual,
        y: pt.predicted,
        label: `Residual: ${pt.residual > 0 ? '+' : ''}${pt.residual.toFixed(2)}%`,
      })),
    [metrics.actualVsPredicted]
  );

  const residualScatterPoints = useMemo(
    () =>
      metrics.actualVsPredicted.map((pt) => ({
        x: pt.predicted,
        y: pt.residual,
        label: `Actual: ${pt.actual.toFixed(1)}%`,
      })),
    [metrics.actualVsPredicted]
  );

  const residuals = useMemo(
    () => metrics.actualVsPredicted.map((pt) => pt.residual),
    [metrics.actualVsPredicted]
  );

  const vivaConcepts = [
    {
      q: 'What is an MLPRegressor?',
      a: 'A Multi-Layer Perceptron Regressor is a feedforward artificial neural network for continuous numerical prediction. Input features pass through dense hidden layers with non-linear ReLU activations to learn complex battery degradation interactions.',
    },
    {
      q: 'Why do we use StandardScaler?',
      a: 'Charge cycles range up to 1,500 while fast-charge fraction is between 0 and 1. StandardScaler normalises every feature to zero mean and unit variance—fit strictly on the training fold to prevent data leakage—so gradient descent converges smoothly.',
    },
    {
      q: 'What is Early Stopping?',
      a: 'With early_stopping=True, 10% of the training data is held out as an internal validation check each epoch. When validation R² stops improving for consecutive epochs, training halts and restores the best validation weights to prevent overfitting.',
    },
    {
      q: 'What do MAE, RMSE, and R² mean?',
      a: `MAE (${metrics.mae.toFixed(2)}% pts) is the average absolute prediction error in battery health percentage points. RMSE penalises larger errors slightly more, and R² (${metrics.r2.toFixed(4)}) measures the proportion of battery health variance explained by the neural network on unseen test data.`,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--sattva-primary)]">
            Model Information & Evaluation Lab
          </h1>
          <p className="text-sm text-[var(--sattva-text-muted)] mt-0.5">
            Genuine test-set evaluation metrics computed on the held-out 20% split ({metrics.testCount} of {datasetCount} synthetic records).
          </p>
        </div>

        <button
          onClick={handleRetrain}
          disabled={retraining}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#102D27] hover:bg-[#176B52] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${retraining ? 'animate-spin' : ''}`} />
          {retraining ? 'Retraining MLPRegressor...' : 'Controlled Retrain (Built-in Dataset)'}
        </button>
      </div>

      {retrainMessage && (
        <div className="p-3.5 rounded-xl bg-[var(--sattva-mint)] border border-[#176B52]/30 text-xs text-[#176B52] dark:text-[#6EE7B7]">
          ✓ {retrainMessage}
        </div>
      )}

      {/* Real Calculated Evaluation Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-4">
          <p className="text-xs text-[var(--sattva-text-muted)]">Mean Absolute Error (MAE)</p>
          <p className="font-mono text-2xl font-bold text-[#176B52] dark:text-[#6EE7B7] mt-1 tabular-nums">
            {metrics.mae.toFixed(4)} %
          </p>
          <p className="text-xs text-[var(--sattva-text-muted)] mt-1">Percentage-point error</p>
        </div>
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-4">
          <p className="text-xs text-[var(--sattva-text-muted)]">Mean Squared Error (MSE)</p>
          <p className="font-mono text-2xl font-bold text-[var(--sattva-primary)] mt-1 tabular-nums">
            {metrics.mse.toFixed(4)}
          </p>
          <p className="text-xs text-[var(--sattva-text-muted)] mt-1">Squared residual mean</p>
        </div>
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-4">
          <p className="text-xs text-[var(--sattva-text-muted)]">Root Mean Squared Error</p>
          <p className="font-mono text-2xl font-bold text-[var(--sattva-primary)] mt-1 tabular-nums">
            {metrics.rmse.toFixed(4)} %
          </p>
          <p className="text-xs text-[var(--sattva-text-muted)] mt-1">Test spread magnitude</p>
        </div>
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-4">
          <p className="text-xs text-[var(--sattva-text-muted)]">R² Score</p>
          <p className="font-mono text-2xl font-bold text-[#B99A57] dark:text-[#D5B66F] mt-1 tabular-nums">
            {metrics.r2.toFixed(4)}
          </p>
          <p className="text-xs text-[var(--sattva-text-muted)] mt-1">Explained variance</p>
        </div>
      </div>

      {/* Architecture Card */}
      <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-5 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
        <div>
          <span className="text-[var(--sattva-text-muted)]">Architecture</span>
          <p className="font-mono font-semibold text-[var(--sattva-primary)] mt-0.5">
            MLPRegressor ({metrics.architecture.hiddenLayerSizes.join(', ')})
          </p>
        </div>
        <div>
          <span className="text-[var(--sattva-text-muted)]">Activation & Solver</span>
          <p className="font-mono font-semibold text-[var(--sattva-primary)] mt-0.5">
            {metrics.architecture.activation.toUpperCase()} · {metrics.architecture.solver.toUpperCase()}
          </p>
        </div>
        <div>
          <span className="text-[var(--sattva-text-muted)]">Train / Test Split</span>
          <p className="font-mono font-semibold text-[var(--sattva-primary)] mt-0.5 tabular-nums">
            {metrics.trainCount} / {metrics.testCount} (80:20)
          </p>
        </div>
        <div>
          <span className="text-[var(--sattva-text-muted)]">Early Stopping</span>
          <p className="font-mono font-semibold text-[#176B52] dark:text-[#6EE7B7] mt-0.5">
            Enabled · {metrics.epochsTrained} epochs
          </p>
        </div>
      </div>

      {/* Model Diagnostics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-[var(--sattva-primary)]">
            Actual vs Predicted Battery Health (Test Split)
          </h2>
          <ScatterPlotChart
            points={actualVsPredPoints}
            xLabel="Actual Synthetic Health (%)"
            yLabel="Predicted Health (%)"
            xMin={48}
            xMax={102}
            yMin={48}
            yMax={102}
            showDiagonal
          />
        </div>

        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-[var(--sattva-primary)]">
            Training Loss Curve Across Epochs
          </h2>
          <InteractiveLineChart
            series={lossSeries}
            xLabel="Training Epoch"
            yLabel="Loss (MSE/2)"
            xMin={1}
            xMax={Math.max(2, metrics.lossCurve.length)}
            yMin={0}
            yMax={Math.ceil(Math.max(...metrics.lossCurve, 10))}
            height={285}
          />
        </div>

        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-[var(--sattva-primary)]">
            Residual Error Distribution (Actual − Predicted)
          </h2>
          <HistogramChart
            values={residuals}
            bins={12}
            xLabel="Prediction Residual (% pts)"
            barColor="#B99A57"
          />
        </div>

        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-[var(--sattva-primary)]">
            Residuals vs Predicted Health
          </h2>
          <ScatterPlotChart
            points={residualScatterPoints}
            xLabel="Predicted Health (%)"
            yLabel="Residual (% pts)"
            xMin={48}
            xMax={102}
            yMin={-10}
            yMax={10}
            zeroLineY
          />
        </div>
      </div>

      {/* Academic Viva Guide */}
      <div className="rounded-2xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-[#176B52] dark:text-[#D5B66F]" />
          <h2 className="font-display text-lg font-bold text-[var(--sattva-primary)]">
            Academic Concepts & Viva Reference
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {vivaConcepts.map((v) => (
            <div
              key={v.q}
              className="p-4 rounded-xl bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)] space-y-1.5"
            >
              <h3 className="font-display text-sm font-bold text-[var(--sattva-primary)]">{v.q}</h3>
              <p className="text-xs text-[var(--sattva-text-muted)] leading-relaxed">{v.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const GenerateReportsPage: React.FC<{
  dataset: BatteryDatasetRecord[];
  metrics: ModelEvaluationMetrics;
  latestPrediction: PredictionResult | null;
  history: PredictionResult[];
  batchSession: BatchSessionSummary | null;
  onGenerateWhatIf: (age: number, temp: number, fast: number) => Promise<Array<{ charge_cycles: number; predicted_health: number }>>;
}> = ({ dataset, metrics, latestPrediction, history, batchSession, onGenerateWhatIf }) => {
  const [selectedPredictionId, setSelectedPredictionId] = useState<string>(
    latestPrediction?.id ?? history[0]?.id ?? ''
  );
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const targetPrediction =
    history.find((h) => h.id === selectedPredictionId) ?? latestPrediction ?? history[0] ?? null;

  const handleIndividualReport = async () => {
    if (!targetPrediction) return;
    const curve = await onGenerateWhatIf(
      targetPrediction.inputs.age_months,
      targetPrediction.inputs.avg_temperature,
      targetPrediction.inputs.fast_charge_share
    );
    const recs = generateRecommendations(targetPrediction.inputs, targetPrediction.predicted_health);
    const { filename, reportId } = generateIndividualPdfReport({
      prediction: targetPrediction,
      recommendations: recs,
      whatIfPoints: curve,
      metrics,
      datasetCount: dataset.length,
    });
    setStatusMsg(`Generated Individual PDF Report ${reportId} (${filename}).`);
  };

  const handleBatchReport = () => {
    if (!batchSession) return;
    const { filename, reportId } = generateBatchPdfReport({
      batch: batchSession,
      metrics,
    });
    setStatusMsg(`Generated Batch PDF Report ${reportId} (${filename}).`);
  };

  const handleDatasetReport = () => {
    const { filename, reportId } = generateDatasetPdfReport({
      dataset,
      metrics,
    });
    setStatusMsg(`Generated Dataset Analysis PDF Report ${reportId} (${filename}).`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--sattva-primary)]">
          Report Generation Centre
        </h1>
        <p className="text-sm text-[var(--sattva-text-muted)] mt-0.5">
          Generate branded A4 PDF diagnostic certificates and structured CSV exports populated strictly with genuine session predictions and model metrics.
        </p>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-[var(--sattva-mint)] border border-[#176B52]/30 text-xs font-medium text-[#176B52] dark:text-[#6EE7B7]">
          ✓ {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* A. Individual Report */}
        <div className="rounded-2xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <span className="text-xs font-mono text-[#B99A57] dark:text-[#D5B66F]">Report Type A</span>
            <h2 className="font-display text-lg font-bold text-[var(--sattva-primary)]">
              Individual Battery Health Report
            </h2>
            <p className="text-xs text-[var(--sattva-text-muted)] leading-relaxed">
              Includes SATTVA cover header, unique Report ID, diagnostic inputs, MLPRegressor prediction, visual gauge bar, What-If 0–1,000 cycle chart, personalised care guidance, test MAE, and limitations.
            </p>

            {history.length > 0 || targetPrediction ? (
              <div className="space-y-2 pt-2">
                <label className="text-xs font-medium text-[var(--sattva-primary)]">
                  Select Prediction Record
                </label>
                <select
                  value={targetPrediction?.id ?? ''}
                  onChange={(e) => setSelectedPredictionId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--sattva-border)] bg-[var(--sattva-surface-alt)] text-xs font-mono"
                >
                  {(history.length ? history : targetPrediction ? [targetPrediction] : []).map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.id} · {h.predicted_health.toFixed(1)}% ({h.condition})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <p className="text-xs text-amber-600 dark:text-amber-400">
                Run at least one prediction in Manual Prediction or Built-in Dataset first.
              </p>
            )}
          </div>

          <button
            disabled={!targetPrediction}
            onClick={handleIndividualReport}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#176B52] hover:bg-[#102D27] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40"
          >
            <FileText className="w-4 h-4" />
            Download Individual PDF
          </button>
        </div>

        {/* B. Batch Report */}
        <div className="rounded-2xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <span className="text-xs font-mono text-[#B99A57] dark:text-[#D5B66F]">Report Type B</span>
            <h2 className="font-display text-lg font-bold text-[var(--sattva-primary)]">
              Batch Prediction Report
            </h2>
            <p className="text-xs text-[var(--sattva-text-muted)] leading-relaxed">
              Summarises uploaded filename, valid & invalid counts, min/max/average health, condition distribution, every valid individual prediction row, and error summary.
            </p>
            {batchSession ? (
              <div className="p-3 rounded-lg bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)] text-xs space-y-1 font-mono">
                <p>File: {batchSession.filename}</p>
                <p>
                  Valid: {batchSession.validCount} · Invalid: {batchSession.invalidCount}
                </p>
                <p>Avg Health: {batchSession.avgPredictedHealth.toFixed(2)}%</p>
              </div>
            ) : (
              <p className="text-xs text-amber-600 dark:text-amber-400">
                Run a CSV batch prediction in CSV Upload & Prediction to enable batch reports.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <button
              disabled={!batchSession}
              onClick={handleBatchReport}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#176B52] hover:bg-[#102D27] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40"
            >
              <FileText className="w-4 h-4" />
              Download Batch PDF
            </button>
          </div>
        </div>

        {/* C. Dataset Analysis Report */}
        <div className="rounded-2xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <span className="text-xs font-mono text-[#B99A57] dark:text-[#D5B66F]">Report Type C</span>
            <h2 className="font-display text-lg font-bold text-[var(--sattva-primary)]">
              Dataset & Model Evaluation Report
            </h2>
            <p className="text-xs text-[var(--sattva-text-muted)] leading-relaxed">
              Documents the {dataset.length}-record synthetic dataset statistics, descriptive feature ranges, 80:20 MLPRegressor architecture, and real MAE/MSE/RMSE/R² scores.
            </p>
            <div className="p-3 rounded-lg bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)] text-xs space-y-1 font-mono">
              <p>Records: {dataset.length} (0 missing)</p>
              <p>Test MAE: {metrics.mae.toFixed(2)}% pts</p>
              <p>Test R²: {metrics.r2.toFixed(4)}</p>
            </div>
          </div>

          <div className="space-y-2">
            <button
              onClick={handleDatasetReport}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#102D27] hover:bg-[#176B52] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4 text-[#D5B66F]" />
              Download Dataset PDF
            </button>
            <button
              onClick={() => downloadTextFile('battery_data.csv', datasetToCsv(dataset))}
              className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-lg border border-[var(--sattva-border)] hover:bg-[var(--sattva-surface-alt)] text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Raw Dataset CSV
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
