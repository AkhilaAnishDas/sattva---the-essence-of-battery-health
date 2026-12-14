import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import type {
  AppSettings,
  BatchPredictionRow,
  BatchSessionSummary,
  BatteryCondition,
  BatteryDatasetRecord,
  BatteryDiagnosticsInput,
  CsvValidationSummary,
  ModelEvaluationMetrics,
  PredictionResult,
} from '../ml/types.ts';
import { classifyBatteryHealth, datasetToCsv } from '../ml/dataGenerator.ts';
import { generateRecommendations } from '../ml/recommendations.ts';
import { autoDetectColumnMapping, parseCsvText, validateCsvRows } from '../ml/validation.ts';
import { BatteryHealthGauge } from '../components/SattvaLogo.tsx';
import { InteractiveLineChart, type LineSeries } from '../components/Charts.tsx';
import { generateBatchPdfReport, generateIndividualPdfReport } from '../utils/pdfReport.ts';
import {
  downloadTextFile,
  formatFileSize,
  formatTemp,
  fromCelsius,
  getConditionMeta,
  toCelsius,
} from '../utils/formatters.ts';
import type { PageId } from './OverviewPages.tsx';

export const ManualPredictionPage: React.FC<{
  settings: AppSettings;
  metrics: ModelEvaluationMetrics;
  datasetCount: number;
  latestPrediction: PredictionResult | null;
  onPredict: (inputs: BatteryDiagnosticsInput, source: 'Manual Input', saveToHistory: boolean) => Promise<PredictionResult>;
  onGenerateWhatIf: (age: number, temp: number, fast: number) => Promise<Array<{ charge_cycles: number; predicted_health: number }>>;
  onNavigate: (page: PageId) => void;
}> = ({
  settings,
  metrics,
  datasetCount,
  latestPrediction,
  onPredict,
  onGenerateWhatIf,
  onNavigate,
}) => {
  const [cycles, setCycles] = useState<number>(380);
  const [tempC, setTempC] = useState<number>(31.0);
  const [ageMonths, setAgeMonths] = useState<number>(16);
  const [usesFastCharging, setUsesFastCharging] = useState<boolean>(true);
  const [fastChargeShare, setFastChargeShare] = useState<number>(45);
  const [saveHistory, setSaveHistory] = useState<boolean>(settings.autoSaveHistory);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(latestPrediction);
  const [pdfNotice, setPdfNotice] = useState<string | null>(null);

  const effectiveFastShare = usesFastCharging ? fastChargeShare : 0;
  const displayTemp = fromCelsius(tempC, settings.tempUnit);
  const minDisplayTemp = settings.tempUnit === 'F' ? 59 : 15;
  const maxDisplayTemp = settings.tempUnit === 'F' ? 122 : 50;

  const handleReset = () => {
    setCycles(380);
    setTempC(31.0);
    setAgeMonths(16);
    setUsesFastCharging(true);
    setFastChargeShare(45);
    setError(null);
    setPdfNotice(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPdfNotice(null);
    setLoading(true);
    try {
      const pred = await onPredict(
        {
          charge_cycles: cycles,
          avg_temperature: Math.round(tempC * 10) / 10,
          age_months: ageMonths,
          fast_charge_share: effectiveFastShare,
        },
        'Manual Input',
        saveHistory
      );
      setResult(pred);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Prediction failed.');
    } finally {
      setLoading(false);
    }
  };

  const recommendations = useMemo(() => {
    if (!result) return [];
    return generateRecommendations(result.inputs, result.predicted_health);
  }, [result]);

  const handleDownloadPdf = async () => {
    if (!result) return;
    const curve = await onGenerateWhatIf(
      result.inputs.age_months,
      result.inputs.avg_temperature,
      result.inputs.fast_charge_share
    );
    const { filename } = generateIndividualPdfReport({
      prediction: result,
      recommendations,
      whatIfPoints: curve,
      metrics,
      datasetCount,
    });
    setPdfNotice(`Downloaded ${filename}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--sattva-primary)]">
            Manual Battery Health Prediction
          </h1>
          <p className="text-sm text-[var(--sattva-text-muted)] mt-0.5">
            Enter smartphone diagnostic parameters to run a real-time estimate via our trained MLPRegressor.
          </p>
        </div>
        <span className="text-xs font-mono text-[var(--sattva-text-muted)]">
          Unified Engine · Test MAE {metrics.mae.toFixed(2)}%
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-6 space-y-5"
        >
          {/* Charge Cycles */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <label className="font-medium text-[var(--sattva-primary)]">Charge Cycles</label>
              <span className="font-mono font-semibold text-[#176B52] dark:text-[#D5B66F] tabular-nums">
                {cycles} cycles
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={1500}
                step={5}
                value={cycles}
                onChange={(e) => setCycles(Number(e.target.value))}
                className="sattva-slider flex-1"
              />
              <input
                type="number"
                min={0}
                max={1500}
                value={cycles}
                onChange={(e) => setCycles(Math.min(1500, Math.max(0, Number(e.target.value) || 0)))}
                className="w-20 px-2.5 py-1.5 rounded-lg border border-[var(--sattva-border)] bg-[var(--sattva-surface-alt)] font-mono text-xs text-right tabular-nums"
              />
            </div>
            <p className="text-xs text-[var(--sattva-text-muted)]">
              Cumulative full 0–100% equivalent charge cycles (0 to 1,500).
            </p>
          </div>

          {/* Average Temperature */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <label className="font-medium text-[var(--sattva-primary)]">
                Average Operating Temperature
              </label>
              <span className="font-mono font-semibold text-[#176B52] dark:text-[#D5B66F] tabular-nums">
                {formatTemp(tempC, settings.tempUnit)}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={minDisplayTemp}
                max={maxDisplayTemp}
                step={0.5}
                value={displayTemp}
                onChange={(e) => setTempC(toCelsius(Number(e.target.value), settings.tempUnit))}
                className="sattva-slider flex-1"
              />
              <input
                type="number"
                min={minDisplayTemp}
                max={maxDisplayTemp}
                step={0.5}
                value={displayTemp}
                onChange={(e) =>
                  setTempC(
                    Math.min(
                      50,
                      Math.max(15, toCelsius(Number(e.target.value) || minDisplayTemp, settings.tempUnit))
                    )
                  )
                }
                className="w-20 px-2.5 py-1.5 rounded-lg border border-[var(--sattva-border)] bg-[var(--sattva-surface-alt)] font-mono text-xs text-right tabular-nums"
              />
            </div>
            <p className="text-xs text-[var(--sattva-text-muted)]">
              Typical thermal environment during usage & charging (15°C – 50°C internal).
            </p>
          </div>

          {/* Smartphone Age */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <label className="font-medium text-[var(--sattva-primary)]">
                Smartphone Age (Months)
              </label>
              <span className="font-mono font-semibold text-[#176B52] dark:text-[#D5B66F] tabular-nums">
                {ageMonths} mo
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={48}
                step={0.5}
                value={ageMonths}
                onChange={(e) => setAgeMonths(Number(e.target.value))}
                className="sattva-slider flex-1"
              />
              <input
                type="number"
                min={0}
                max={48}
                step={0.5}
                value={ageMonths}
                onChange={(e) => setAgeMonths(Math.min(48, Math.max(0, Number(e.target.value) || 0)))}
                className="w-20 px-2.5 py-1.5 rounded-lg border border-[var(--sattva-border)] bg-[var(--sattva-surface-alt)] font-mono text-xs text-right tabular-nums"
              />
            </div>
            <p className="text-xs text-[var(--sattva-text-muted)]">
              Months since first battery activation (0 to 48 months).
            </p>
          </div>

          {/* Fast Charging Convenience Checkbox + Share Slider */}
          <div className="rounded-xl bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)] p-4 space-y-3">
            <label className="flex items-center gap-2.5 cursor-pointer text-sm font-medium text-[var(--sattva-primary)]">
              <input
                type="checkbox"
                checked={usesFastCharging}
                onChange={(e) => setUsesFastCharging(e.target.checked)}
                className="w-4 h-4 accent-[#176B52] rounded"
              />
              Smartphone regularly uses fast charging
            </label>

            {usesFastCharging ? (
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--sattva-text-muted)]">Fast-Charge Share (%)</span>
                  <span className="font-mono font-semibold text-[#176B52] dark:text-[#D5B66F] tabular-nums">
                    {fastChargeShare}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={fastChargeShare}
                  onChange={(e) => setFastChargeShare(Number(e.target.value))}
                  className="sattva-slider w-full"
                />
              </div>
            ) : (
              <p className="text-xs text-[var(--sattva-text-muted)]">
                Fast charging unchecked — fast-charge share passed to model as <strong className="font-mono">0%</strong>.
              </p>
            )}
          </div>

          <label className="flex items-center gap-2 text-xs text-[var(--sattva-text-muted)] cursor-pointer">
            <input
              type="checkbox"
              checked={saveHistory}
              onChange={(e) => setSaveHistory(e.target.checked)}
              className="w-3.5 h-3.5 accent-[#176B52]"
            />
            Save this estimate to persistent Prediction History
          </label>

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 rounded-lg bg-[#176B52] hover:bg-[#102D27] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Evaluating Neural Network...' : 'Predict Battery Health'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-2.5 rounded-lg border border-[var(--sattva-border)] hover:bg-[var(--sattva-surface-alt)] text-[var(--sattva-text-muted)] text-sm font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>
        </form>

        {/* Prediction Result Panel */}
        <div className="lg:col-span-7 space-y-5">
          {result ? (
            <div className="rounded-2xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--sattva-border)]">
                <div>
                  <p className="text-xs font-mono text-[var(--sattva-text-muted)]">
                    {result.id} · {new Date(result.timestamp).toLocaleString()}
                  </p>
                  <h2 className="font-display text-lg font-bold text-[var(--sattva-primary)] mt-0.5">
                    Diagnostic Prediction Result
                  </h2>
                </div>
                <span className="text-xs font-mono text-[var(--sattva-text-muted)]">
                  MLPRegressor · {result.source}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <BatteryHealthGauge
                  percentage={result.predicted_health}
                  condition={result.condition}
                />
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="p-3 rounded-lg bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)]">
                      <span className="text-[var(--sattva-text-muted)]">Cycles</span>
                      <p className="font-mono font-semibold text-sm text-[var(--sattva-primary)] mt-0.5 tabular-nums">
                        {result.inputs.charge_cycles}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)]">
                      <span className="text-[var(--sattva-text-muted)]">Avg Temp</span>
                      <p className="font-mono font-semibold text-sm text-[var(--sattva-primary)] mt-0.5 tabular-nums">
                        {formatTemp(result.inputs.avg_temperature, settings.tempUnit)}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)]">
                      <span className="text-[var(--sattva-text-muted)]">Phone Age</span>
                      <p className="font-mono font-semibold text-sm text-[var(--sattva-primary)] mt-0.5 tabular-nums">
                        {result.inputs.age_months} mo
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)]">
                      <span className="text-[var(--sattva-text-muted)]">Fast Charge</span>
                      <p className="font-mono font-semibold text-sm text-[var(--sattva-primary)] mt-0.5 tabular-nums">
                        {result.inputs.fast_charge_share}%
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-sm text-[var(--sattva-text)] leading-relaxed bg-[var(--sattva-surface-alt)] p-4 rounded-xl border border-[var(--sattva-border)]">
                {result.explanation}
              </p>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#102D27] hover:bg-[#176B52] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-[#D5B66F]" />
                  Download A4 PDF Report
                </button>
                <button
                  onClick={() => onNavigate('ai')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--sattva-border)] hover:bg-[var(--sattva-surface-alt)] text-[var(--sattva-primary)] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Bot className="w-4 h-4 text-[#176B52] dark:text-[#D5B66F]" />
                  Ask SATTVA AI About Result
                </button>
                <button
                  onClick={() => onNavigate('what-if')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--sattva-border)] hover:bg-[var(--sattva-surface-alt)] text-[var(--sattva-primary)] text-xs font-semibold transition-colors cursor-pointer"
                >
                  Explore What-If Curve
                </button>
              </div>
              {pdfNotice && (
                <p className="text-xs font-medium text-[#176B52] dark:text-[#6EE7B7]">
                  ✓ {pdfNotice}
                </p>
              )}

              {/* Top Recommendations */}
              <div className="pt-2 border-t border-[var(--sattva-border)] space-y-2.5">
                <h3 className="font-display text-sm font-semibold text-[var(--sattva-primary)]">
                  Personalised Care Guidance
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {recommendations.slice(0, 4).map((rec) => (
                    <div
                      key={rec.id}
                      className="p-3.5 rounded-xl bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)] space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[var(--sattva-primary)]">{rec.title}</span>
                        <span className="font-mono text-[#B99A57] dark:text-[#D5B66F]">
                          {rec.priority}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--sattva-text-muted)] leading-relaxed">
                        {rec.action}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-10 text-center space-y-3">
              <h2 className="font-display text-lg font-semibold text-[var(--sattva-primary)]">
                Ready for Diagnostic Estimation
              </h2>
              <p className="text-sm text-[var(--sattva-text-muted)] max-w-md mx-auto">
                Adjust charge cycles, average temperature, smartphone age, and fast-charging share on the left, then click Predict Battery Health to generate your MLPRegressor analysis.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const BuiltinDatasetPage: React.FC<{
  dataset: BatteryDatasetRecord[];
  settings: AppSettings;
  onPredict: (inputs: BatteryDiagnosticsInput, source: 'Built-in Dataset', saveToHistory: boolean) => Promise<PredictionResult>;
}> = ({ dataset, settings, onPredict }) => {
  const [search, setSearch] = useState('');
  const [maxCycles, setMaxCycles] = useState(1500);
  const [maxTemp, setMaxTemp] = useState(50);
  const [maxAge, setMaxAge] = useState(48);
  const [maxFast, setMaxFast] = useState(100);
  const [page, setPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState<BatteryDatasetRecord | null>(null);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);

  const pageSize = 15;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dataset.filter((r) => {
      if (r.charge_cycles > maxCycles) return false;
      if (r.avg_temperature > maxTemp) return false;
      if (r.age_months > maxAge) return false;
      if (r.fast_charge_share > maxFast) return false;
      if (q) {
        const hay = `${r.id} ${r.condition} ${r.charge_cycles} ${r.battery_health}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [dataset, search, maxCycles, maxTemp, maxAge, maxFast]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentRows = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handlePredictRow = async (row: BatteryDatasetRecord) => {
    setSelectedRecord(row);
    setLoading(true);
    try {
      const res = await onPredict(
        {
          charge_cycles: row.charge_cycles,
          avg_temperature: row.avg_temperature,
          age_months: row.age_months,
          fast_charge_share: row.fast_charge_share,
        },
        'Built-in Dataset',
        true
      );
      setPrediction(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--sattva-primary)]">
            Built-in Synthetic Dataset Explorer
          </h1>
          <p className="text-sm text-[var(--sattva-text-muted)] mt-0.5">
            Explore {dataset.length} reproducible synthetic smartphone battery records (battery_data.csv). Synthetic records are not real physical measurements.
          </p>
        </div>
        <button
          onClick={() => downloadTextFile('battery_data_filtered.csv', datasetToCsv(filtered))}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#176B52] hover:bg-[#102D27] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
        >
          <Download className="w-4 h-4" />
          Export Filtered CSV ({filtered.length})
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-4 grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[var(--sattva-text-muted)]">Search ID / Condition</label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-[var(--sattva-text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="e.g. Fair or 42"
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[var(--sattva-border)] bg-[var(--sattva-surface-alt)] text-xs"
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-[var(--sattva-text-muted)]">Max Cycles</span>
            <span className="font-mono font-semibold tabular-nums">{maxCycles}</span>
          </div>
          <input
            type="range"
            min={50}
            max={1500}
            step={50}
            value={maxCycles}
            onChange={(e) => {
              setMaxCycles(Number(e.target.value));
              setPage(1);
            }}
            className="sattva-slider w-full"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-[var(--sattva-text-muted)]">Max Temp</span>
            <span className="font-mono font-semibold tabular-nums">
              {formatTemp(maxTemp, settings.tempUnit)}
            </span>
          </div>
          <input
            type="range"
            min={20}
            max={50}
            step={1}
            value={maxTemp}
            onChange={(e) => {
              setMaxTemp(Number(e.target.value));
              setPage(1);
            }}
            className="sattva-slider w-full"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-[var(--sattva-text-muted)]">Max Age</span>
            <span className="font-mono font-semibold tabular-nums">{maxAge} mo</span>
          </div>
          <input
            type="range"
            min={6}
            max={48}
            step={2}
            value={maxAge}
            onChange={(e) => {
              setMaxAge(Number(e.target.value));
              setPage(1);
            }}
            className="sattva-slider w-full"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-[var(--sattva-text-muted)]">Max Fast Share</span>
            <span className="font-mono font-semibold tabular-nums">{maxFast}%</span>
          </div>
          <input
            type="range"
            min={10}
            max={100}
            step={5}
            value={maxFast}
            onChange={(e) => {
              setMaxFast(Number(e.target.value));
              setPage(1);
            }}
            className="sattva-slider w-full"
          />
        </div>
      </div>

      {/* Selected Record Prediction Drawer */}
      {selectedRecord && prediction && (
        <div className="rounded-xl bg-[var(--sattva-mint)] border border-[#176B52]/30 p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-mono text-[var(--sattva-text-muted)]">
              Record #{selectedRecord.id} · Unified MLPRegressor Prediction
            </p>
            <div className="flex flex-wrap items-baseline gap-4">
              <span className="font-mono text-2xl font-bold text-[var(--sattva-primary)] tabular-nums">
                Predicted: {prediction.predicted_health.toFixed(2)}% ({prediction.condition})
              </span>
              <span className="font-mono text-sm text-[var(--sattva-text-muted)] tabular-nums">
                Synthetic Ground Truth: {selectedRecord.battery_health.toFixed(2)}% (Δ{' '}
                {Math.abs(prediction.predicted_health - selectedRecord.battery_health).toFixed(2)}%)
              </span>
            </div>
          </div>
          <button
            onClick={() => {
              setSelectedRecord(null);
              setPrediction(null);
            }}
            className="text-xs font-medium text-[var(--sattva-text-muted)] hover:text-[var(--sattva-primary)] cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Records Table */}
      <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--sattva-surface-alt)] border-b border-[var(--sattva-border)] text-[var(--sattva-text-muted)]">
              <tr>
                <th className="py-3 px-4 font-semibold">ID</th>
                <th className="py-3 px-4 font-semibold text-right">Charge Cycles</th>
                <th className="py-3 px-4 font-semibold text-right">Avg Temp</th>
                <th className="py-3 px-4 font-semibold text-right">Age (mo)</th>
                <th className="py-3 px-4 font-semibold text-right">Fast Charge</th>
                <th className="py-3 px-4 font-semibold text-right">Synthetic Health</th>
                <th className="py-3 px-4 font-semibold">Condition</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--sattva-border)]">
              {currentRows.map((r) => (
                <tr key={r.id} className="hover:bg-[var(--sattva-surface-alt)] transition-colors">
                  <td className="py-2.5 px-4 font-mono text-[var(--sattva-text-muted)]">#{r.id}</td>
                  <td className="py-2.5 px-4 font-mono text-right tabular-nums">{r.charge_cycles}</td>
                  <td className="py-2.5 px-4 font-mono text-right tabular-nums">
                    {formatTemp(r.avg_temperature, settings.tempUnit)}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-right tabular-nums">{r.age_months.toFixed(1)}</td>
                  <td className="py-2.5 px-4 font-mono text-right tabular-nums">{r.fast_charge_share.toFixed(1)}%</td>
                  <td className="py-2.5 px-4 font-mono font-semibold text-right tabular-nums text-[var(--sattva-primary)]">
                    {r.battery_health.toFixed(2)}%
                  </td>
                  <td className={`py-2.5 px-4 font-medium ${getConditionMeta(r.condition).textClass}`}>
                    {r.condition}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <button
                      onClick={() => handlePredictRow(r)}
                      disabled={loading}
                      className="px-2.5 py-1 rounded bg-[#176B52] hover:bg-[#102D27] text-white text-[11px] font-medium cursor-pointer transition-colors"
                    >
                      Run Model
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-3 border-t border-[var(--sattva-border)] text-xs text-[var(--sattva-text-muted)]">
          <span>
            Showing {currentRows.length} of {filtered.length} matching records
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-2.5 py-1 rounded border border-[var(--sattva-border)] disabled:opacity-40 cursor-pointer"
            >
              Prev
            </button>
            <span className="font-mono tabular-nums">
              Page {page} / {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-2.5 py-1 rounded border border-[var(--sattva-border)] disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CsvUploadPage: React.FC<{
  metrics: ModelEvaluationMetrics;
  batchSession: BatchSessionSummary | null;
  onBatchComplete: (summary: BatchSessionSummary) => void;
  onPredictBatch: (rows: BatteryDiagnosticsInput[]) => Promise<PredictionResult[]>;
}> = ({ metrics, batchSession, onBatchComplete, onPredictBatch }) => {
  const [fileMeta, setFileMeta] = useState<{ name: string; size: number } | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, string>[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [validation, setValidation] = useState<CsvValidationSummary | null>(null);
  const [running, setRunning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setErrorMsg(null);
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setErrorMsg('Please upload a valid .csv file.');
      return;
    }
    const text = await file.text();
    if (!text.trim()) {
      setErrorMsg('Uploaded CSV file is empty.');
      return;
    }
    const parsed = parseCsvText(text);
    if (parsed.headers.length === 0 || parsed.rows.length === 0) {
      setErrorMsg('CSV contains no data rows.');
      return;
    }
    const detected = autoDetectColumnMapping(parsed.headers);
    setFileMeta({ name: file.name, size: file.size });
    setHeaders(parsed.headers);
    setRawRows(parsed.rows);
    setMapping(detected);
    setValidation(validateCsvRows(parsed.rows, detected));
  };

  const handleMappingChange = (targetCol: string, csvCol: string) => {
    const updated = { ...mapping, [targetCol]: csvCol };
    setMapping(updated);
    setValidation(validateCsvRows(rawRows, updated));
  };

  const loadSampleBatchCsv = () => {
    const sample = [
      'device_id,charge_cycles,avg_temperature,age_months,fast_charge_share,battery_health',
      'PH-101,180,27.4,8,25,95.2',
      'PH-102,620,34.8,22,70,83.4',
      'PH-103,1150,41.2,39,90,64.8',
      'PH-104,450,29.0,15,40,89.1',
      'PH-105,,31.0,12,50,',
      'PH-106,1950,62.0,18,45,',
    ].join('\n');
    const blob = new File([sample], 'sample_service_batch.csv', { type: 'text/csv' });
    handleFile(blob);
  };

  const handleRunBatch = async () => {
    if (!validation || validation.validRecords.length === 0 || !fileMeta) return;
    setRunning(true);
    setErrorMsg(null);
    try {
      const inputsList = validation.validRecords.map((v) => v.inputs);
      const preds = await onPredictBatch(inputsList);

      const conditionCounts: Record<BatteryCondition, number> = {
        Excellent: 0,
        Good: 0,
        Fair: 0,
        Poor: 0,
      };
      let sum = 0;
      let min = 100;
      let max = 0;
      let errSum = 0;
      let errCount = 0;

      const results: BatchPredictionRow[] = validation.validRecords.map((rec, i) => {
        const predHealth = preds[i].predicted_health;
        const cond = classifyBatteryHealth(predHealth);
        conditionCounts[cond]++;
        sum += predHealth;
        if (predHealth < min) min = predHealth;
        if (predHealth > max) max = predHealth;

        let predictionError: number | undefined;
        if (rec.actual_battery_health !== undefined) {
          predictionError = Math.round(Math.abs(predHealth - rec.actual_battery_health) * 100) / 100;
          errSum += predictionError;
          errCount++;
        }

        return {
          ...rec.originalRow,
          row_number: rec.rowIndex,
          charge_cycles: rec.inputs.charge_cycles,
          avg_temperature: rec.inputs.avg_temperature,
          age_months: rec.inputs.age_months,
          fast_charge_share: rec.inputs.fast_charge_share,
          predicted_health: predHealth,
          condition: cond,
          actual_battery_health: rec.actual_battery_health,
          prediction_error: predictionError,
        };
      });

      const summary: BatchSessionSummary = {
        filename: fileMeta.name,
        uploadedAt: new Date().toISOString(),
        fileSizeBytes: fileMeta.size,
        totalRows: validation.totalRows,
        validCount: validation.validCount,
        invalidCount: validation.invalidCount,
        duplicateCount: validation.duplicateCount,
        avgPredictedHealth: Math.round((sum / results.length) * 100) / 100,
        minPredictedHealth: min,
        maxPredictedHealth: max,
        conditionCounts,
        hasActualTarget: validation.hasActualTarget,
        batchMae: errCount > 0 ? Math.round((errSum / errCount) * 100) / 100 : undefined,
        results,
        invalidRecords: validation.invalidRecords,
      };

      onBatchComplete(summary);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Batch prediction failed.');
    } finally {
      setRunning(false);
    }
  };

  const exportValidResultsCsv = () => {
    if (!batchSession || batchSession.results.length === 0) return;
    const keys = Object.keys(batchSession.results[0]);
    const lines = [
      keys.join(','),
      ...batchSession.results.map((row) =>
        keys.map((k) => JSON.stringify(row[k] ?? '')).join(',')
      ),
    ];
    downloadTextFile(`SATTVA_Batch_Predictions_${batchSession.filename}`, lines.join('\n'));
  };

  const exportErrorCsv = () => {
    if (!validation || validation.invalidRecords.length === 0) return;
    const rawHeaders = headers.length ? headers : ['rowIndex'];
    const lines = [
      [...rawHeaders, 'validation_errors'].join(','),
      ...validation.invalidRecords.map((err) =>
        [
          ...rawHeaders.map((h) => JSON.stringify(err.rawRow[h] ?? '')),
          JSON.stringify(err.reasons.join('; ')),
        ].join(',')
      ),
    ];
    downloadTextFile('SATTVA_Invalid_Records_Report.csv', lines.join('\n'));
  };

  const missingRequiredMappings = ['charge_cycles', 'avg_temperature', 'age_months', 'fast_charge_share'].filter(
    (col) => !mapping[col]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--sattva-primary)]">
            CSV Upload & Batch Prediction Studio
          </h1>
          <p className="text-sm text-[var(--sattva-text-muted)] mt-0.5">
            Upload diagnostic CSV sheets for automated column mapping, strict row validation, and batch predictions using the unified MLPRegressor. Uploading never retrains the model.
          </p>
        </div>
        <button
          onClick={loadSampleBatchCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--sattva-border)] bg-[var(--sattva-surface)] hover:bg-[var(--sattva-surface-alt)] text-xs font-semibold text-[var(--sattva-primary)] cursor-pointer shrink-0"
        >
          <FileSpreadsheet className="w-4 h-4 text-[#176B52] dark:text-[#D5B66F]" />
          Load Sample Mixed CSV (4 Valid + 2 Invalid)
        </button>
      </div>

      {/* Upload Dropzone */}
      <label className="block rounded-2xl border-2 border-dashed border-[#176B52]/40 hover:border-[#176B52] bg-[var(--sattva-surface)] p-8 text-center cursor-pointer transition-colors">
        <input
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
        <UploadCloud className="w-10 h-10 mx-auto text-[#176B52] dark:text-[#D5B66F]" />
        <p className="font-display text-base font-semibold text-[var(--sattva-primary)] mt-3">
          Click to upload or drop a smartphone diagnostics CSV file
        </p>
        <p className="text-xs text-[var(--sattva-text-muted)] mt-1">
          Required columns: <span className="font-mono">charge_cycles, avg_temperature, age_months, fast_charge_share</span> · Optional: <span className="font-mono">battery_health</span>
        </p>
      </label>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-700 dark:text-red-300">
          {errorMsg}
        </div>
      )}

      {/* Column Mapping & Validation Quality Summary */}
      {fileMeta && validation && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[var(--sattva-primary)]">
                Column Mapping
              </h2>
              <span className="text-xs font-mono text-[var(--sattva-text-muted)]">
                {fileMeta.name} · {formatFileSize(fileMeta.size)}
              </span>
            </div>

            <div className="space-y-3">
              {[
                { key: 'charge_cycles', label: 'Charge Cycles (0–1500)', required: true },
                { key: 'avg_temperature', label: 'Avg Temperature (15–50°C)', required: true },
                { key: 'age_months', label: 'Phone Age (0–48 mo)', required: true },
                { key: 'fast_charge_share', label: 'Fast-Charge Share (0–100%)', required: true },
                { key: 'battery_health', label: 'Known Health % (Optional)', required: false },
              ].map((field) => (
                <div key={field.key} className="flex items-center justify-between gap-3 text-xs">
                  <span className="text-[var(--sattva-text)] font-medium">
                    {field.label} {field.required && <span className="text-red-500">*</span>}
                  </span>
                  <select
                    value={mapping[field.key] ?? ''}
                    onChange={(e) => handleMappingChange(field.key, e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-[var(--sattva-border)] bg-[var(--sattva-surface-alt)] text-xs min-w-[160px]"
                  >
                    <option value="">-- Select column --</option>
                    {headers.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            {missingRequiredMappings.length > 0 && (
              <p className="text-xs text-red-600 dark:text-red-400">
                Missing required mappings: {missingRequiredMappings.join(', ')}
              </p>
            )}

            <button
              disabled={missingRequiredMappings.length > 0 || validation.validCount === 0 || running}
              onClick={handleRunBatch}
              className="w-full py-2.5 rounded-lg bg-[#176B52] hover:bg-[#102D27] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              {running
                ? 'Running MLPRegressor Batch...'
                : `Run Batch Prediction on ${validation.validCount} Valid Rows`}
            </button>
          </div>

          <div className="lg:col-span-7 rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-5 space-y-4">
            <h2 className="font-display text-base font-semibold text-[var(--sattva-primary)]">
              Data Quality & Validation Report
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)]">
                <p className="text-xs text-[var(--sattva-text-muted)]">Total Rows</p>
                <p className="font-mono text-xl font-bold tabular-nums mt-0.5">{validation.totalRows}</p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)]">
                <p className="text-xs text-[var(--sattva-text-muted)]">Valid Rows</p>
                <p className="font-mono text-xl font-bold text-[#176B52] dark:text-[#6EE7B7] tabular-nums mt-0.5">
                  {validation.validCount}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)]">
                <p className="text-xs text-[var(--sattva-text-muted)]">Invalid Rows</p>
                <p className="font-mono text-xl font-bold text-red-600 dark:text-red-400 tabular-nums mt-0.5">
                  {validation.invalidCount}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)]">
                <p className="text-xs text-[var(--sattva-text-muted)]">Duplicates</p>
                <p className="font-mono text-xl font-bold text-[#B99A57] tabular-nums mt-0.5">
                  {validation.duplicateCount}
                </p>
              </div>
            </div>

            {validation.invalidRecords.length > 0 ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-red-600 dark:text-red-400 inline-flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Invalid rows are excluded from prediction (never silently coerced)
                  </span>
                  <button
                    onClick={exportErrorCsv}
                    className="text-xs font-medium text-[#176B52] dark:text-[#D5B66F] hover:underline cursor-pointer"
                  >
                    Download Error CSV
                  </button>
                </div>
                <div className="max-h-40 overflow-y-auto rounded-lg border border-[var(--sattva-border)] divide-y divide-[var(--sattva-border)] text-xs">
                  {validation.invalidRecords.map((err) => (
                    <div key={err.rowIndex} className="p-2.5 flex items-start justify-between gap-3">
                      <span className="font-mono font-semibold text-[var(--sattva-primary)]">
                        Row {err.rowIndex}
                      </span>
                      <span className="text-[var(--sattva-text-muted)] flex-1">
                        {err.reasons.join(' · ')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-[var(--sattva-mint)] text-xs text-[#176B52] dark:text-[#6EE7B7] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                All {validation.totalRows} uploaded rows passed schema and range validation.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Batch Prediction Results */}
      {batchSession && (
        <div className="rounded-2xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--sattva-primary)]">
                Batch Prediction Results — {batchSession.filename}
              </h2>
              <p className="text-xs text-[var(--sattva-text-muted)] mt-0.5">
                Avg Predicted: <strong className="font-mono">{batchSession.avgPredictedHealth.toFixed(2)}%</strong> · Min:{' '}
                <strong className="font-mono">{batchSession.minPredictedHealth.toFixed(2)}%</strong> · Max:{' '}
                <strong className="font-mono">{batchSession.maxPredictedHealth.toFixed(2)}%</strong>
                {batchSession.batchMae !== undefined && (
                  <>
                    {' '}
                    · Actual vs Predicted MAE: <strong className="font-mono">{batchSession.batchMae.toFixed(2)}%</strong>
                  </>
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={exportValidResultsCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--sattva-border)] hover:bg-[var(--sattva-surface-alt)] text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download Results CSV
              </button>
              <button
                onClick={() => generateBatchPdfReport({ batch: batchSession, metrics })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#102D27] hover:bg-[#176B52] text-white text-xs font-semibold cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-[#D5B66F]" />
                Generate Batch PDF Report
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[var(--sattva-border)]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--sattva-surface-alt)] border-b border-[var(--sattva-border)] text-[var(--sattva-text-muted)]">
                <tr>
                  <th className="py-2.5 px-3">Row</th>
                  <th className="py-2.5 px-3 text-right">Cycles</th>
                  <th className="py-2.5 px-3 text-right">Temp (°C)</th>
                  <th className="py-2.5 px-3 text-right">Age (mo)</th>
                  <th className="py-2.5 px-3 text-right">Fast (%)</th>
                  <th className="py-2.5 px-3 text-right">Predicted Health</th>
                  <th className="py-2.5 px-3">Condition</th>
                  {batchSession.hasActualTarget && (
                    <th className="py-2.5 px-3 text-right">Actual / Δ Error</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--sattva-border)]">
                {batchSession.results.slice(0, 100).map((row) => (
                  <tr key={row.row_number} className="hover:bg-[var(--sattva-surface-alt)]">
                    <td className="py-2 px-3 font-mono text-[var(--sattva-text-muted)]">#{row.row_number}</td>
                    <td className="py-2 px-3 font-mono text-right tabular-nums">{row.charge_cycles}</td>
                    <td className="py-2 px-3 font-mono text-right tabular-nums">{row.avg_temperature.toFixed(1)}</td>
                    <td className="py-2 px-3 font-mono text-right tabular-nums">{row.age_months.toFixed(1)}</td>
                    <td className="py-2 px-3 font-mono text-right tabular-nums">{row.fast_charge_share.toFixed(1)}%</td>
                    <td className="py-2 px-3 font-mono font-bold text-right tabular-nums text-[#176B52] dark:text-[#6EE7B7]">
                      {row.predicted_health.toFixed(2)}%
                    </td>
                    <td className={`py-2 px-3 font-medium ${getConditionMeta(row.condition).textClass}`}>
                      {row.condition}
                    </td>
                    {batchSession.hasActualTarget && (
                      <td className="py-2 px-3 font-mono text-right tabular-nums text-[var(--sattva-text-muted)]">
                        {row.actual_battery_health !== undefined
                          ? `${row.actual_battery_health.toFixed(1)}% (Δ ${row.prediction_error?.toFixed(2)}%)`
                          : '—'}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

interface ScenarioItem {
  id: string;
  label: string;
  age: number;
  temp: number;
  fastShare: number;
  color: string;
  dashed?: boolean;
}

export const WhatIfAnalysisPage: React.FC<{
  settings: AppSettings;
  onGenerateWhatIf: (age: number, temp: number, fast: number) => Promise<Array<{ charge_cycles: number; predicted_health: number }>>;
}> = ({ settings, onGenerateWhatIf }) => {
  const [ageMonths, setAgeMonths] = useState(18);
  const [tempC, setTempC] = useState(30);
  const [fastShare, setFastShare] = useState(40);
  const [highlightCycle, setHighlightCycle] = useState(500);

  const [scenarios, setScenarios] = useState<ScenarioItem[]>([
    { id: 'scen-a', label: 'Scenario A: Normal Usage (28°C, 25% fast)', age: 18, temp: 28, fastShare: 25, color: '#176B52' },
    { id: 'scen-b', label: 'Scenario B: Higher Temp (42°C, 25% fast)', age: 18, temp: 42, fastShare: 25, color: '#D5B66F', dashed: true },
    { id: 'scen-c', label: 'Scenario C: Heavy Fast Charge (28°C, 90% fast)', age: 18, temp: 28, fastShare: 90, color: '#B91C1C', dashed: true },
  ]);

  const [primaryCurve, setPrimaryCurve] = useState<Array<{ charge_cycles: number; predicted_health: number }>>([]);
  const [scenarioCurves, setScenarioCurves] = useState<Record<string, Array<{ charge_cycles: number; predicted_health: number }>>>({});
  const [showComparisons, setShowComparisons] = useState(true);

  React.useEffect(() => {
    let active = true;
    (async () => {
      const main = await onGenerateWhatIf(ageMonths, tempC, fastShare);
      if (!active) return;
      setPrimaryCurve(main);

      if (showComparisons) {
        const entries = await Promise.all(
          scenarios.map(async (s) => [s.id, await onGenerateWhatIf(s.age, s.temp, s.fastShare)] as const)
        );
        if (!active) return;
        setScenarioCurves(Object.fromEntries(entries));
      }
    })();
    return () => {
      active = false;
    };
  }, [ageMonths, tempC, fastShare, scenarios, showComparisons, onGenerateWhatIf]);

  const lineSeries: LineSeries[] = useMemo(() => {
    const base: LineSeries[] = [
      {
        id: 'active',
        label: `Custom (${ageMonths}mo, ${formatTemp(tempC, settings.tempUnit)}, ${fastShare}% fast)`,
        color: '#102D27',
        data: primaryCurve.map((p) => ({ x: p.charge_cycles, y: p.predicted_health })),
      },
    ];
    if (showComparisons) {
      scenarios.forEach((s) => {
        const pts = scenarioCurves[s.id] ?? [];
        base.push({
          id: s.id,
          label: s.label,
          color: s.color,
          dashed: s.dashed,
          data: pts.map((p) => ({ x: p.charge_cycles, y: p.predicted_health })),
        });
      });
    }
    return base;
  }, [primaryCurve, scenarioCurves, scenarios, showComparisons, ageMonths, tempC, fastShare, settings.tempUnit]);

  const milestones = useMemo(() => {
    const targets = [100, 250, 500, 750, 1000];
    return targets.map((cyc) => {
      const pt = primaryCurve.find((p) => p.charge_cycles === cyc);
      const val = pt ? pt.predicted_health : 0;
      return {
        cycles: cyc,
        health: val,
        condition: classifyBatteryHealth(val),
      };
    });
  }, [primaryCurve]);

  const addCustomScenario = () => {
    const id = `scen-${Date.now().toString(36)}`;
    const colors = ['#218565', '#B99A57', '#2563EB', '#9333EA'];
    const color = colors[scenarios.length % colors.length];
    setScenarios((prev) => [
      ...prev,
      {
        id,
        label: `Saved (${ageMonths}mo, ${tempC.toFixed(0)}°C, ${fastShare}% fast)`,
        age: ageMonths,
        temp: tempC,
        fastShare,
        color,
        dashed: true,
      },
    ]);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--sattva-primary)]">
          What-If Charge Cycles Analysis (0–1,000 Cycles)
        </h1>
        <p className="text-sm text-[var(--sattva-text-muted)] mt-0.5">
          Explore how battery health may change as charging cycles increase while keeping other usage conditions constant. Every point is generated directly by the trained MLPRegressor.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls */}
        <div className="lg:col-span-4 rounded-2xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-5 space-y-5">
          <h2 className="font-display text-base font-semibold text-[var(--sattva-primary)]">
            Scenario Parameters
          </h2>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium">Smartphone Age</span>
              <span className="font-mono font-semibold tabular-nums">{ageMonths} months</span>
            </div>
            <input
              type="range"
              min={0}
              max={48}
              step={1}
              value={ageMonths}
              onChange={(e) => setAgeMonths(Number(e.target.value))}
              className="sattva-slider w-full"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium">Average Temperature</span>
              <span className="font-mono font-semibold tabular-nums">
                {formatTemp(tempC, settings.tempUnit)}
              </span>
            </div>
            <input
              type="range"
              min={15}
              max={50}
              step={0.5}
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              className="sattva-slider w-full"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium">Fast-Charge Share</span>
              <span className="font-mono font-semibold tabular-nums">{fastShare}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={fastShare}
              onChange={(e) => setFastShare(Number(e.target.value))}
              className="sattva-slider w-full"
            />
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[var(--sattva-border)]">
            <div className="flex justify-between text-xs">
              <span className="font-medium">Highlighted Cycle Marker</span>
              <span className="font-mono font-semibold text-[#B99A57] dark:text-[#D5B66F] tabular-nums">
                {highlightCycle} cycles
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1000}
              step={10}
              value={highlightCycle}
              onChange={(e) => setHighlightCycle(Number(e.target.value))}
              className="sattva-slider w-full"
            />
          </div>

          <div className="pt-2 border-t border-[var(--sattva-border)] space-y-2.5">
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={showComparisons}
                onChange={(e) => setShowComparisons(e.target.checked)}
                className="accent-[#176B52]"
              />
              Compare benchmark scenarios (A, B, C)
            </label>
            <button
              onClick={addCustomScenario}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-[var(--sattva-border)] hover:bg-[var(--sattva-surface-alt)] text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Pin Current Settings as Scenario
            </button>

            {scenarios.length > 0 && showComparisons && (
              <div className="space-y-1.5 pt-1">
                {scenarios.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-2 text-[11px] px-2.5 py-1.5 rounded bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)]"
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: s.color }}
                      />
                      <span className="truncate">{s.label}</span>
                    </span>
                    <button
                      onClick={() => setScenarios((prev) => prev.filter((item) => item.id !== s.id))}
                      className="text-[var(--sattva-text-muted)] hover:text-red-500 cursor-pointer"
                      aria-label="Remove scenario"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chart & Milestones */}
        <div className="lg:col-span-8 space-y-5">
          <div className="rounded-2xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-5 space-y-4">
            <h2 className="font-display text-base font-semibold text-[var(--sattva-primary)]">
              Predicted Battery Health vs Charge Cycles (0–1,000)
            </h2>
            <InteractiveLineChart
              series={lineSeries}
              xLabel="Charge Cycles (0 – 1,000)"
              yLabel="Predicted Battery Health (%)"
              xMin={0}
              xMax={1000}
              yMin={45}
              yMax={102}
              highlightX={highlightCycle}
              height={340}
            />
            <p className="text-xs text-[var(--sattva-text-muted)]">
              Note: This curve represents model-based scenario estimates from the trained MLPRegressor, not guaranteed future physical battery outcomes.
            </p>
          </div>

          {/* Milestones Table */}
          <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-5 space-y-3">
            <h3 className="font-display text-sm font-semibold text-[var(--sattva-primary)]">
              Cycle Milestone Projections (Custom Settings)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {milestones.map((m) => (
                <div
                  key={m.cycles}
                  className="p-3 rounded-lg bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)]"
                >
                  <p className="text-xs font-mono text-[var(--sattva-text-muted)]">{m.cycles} cycles</p>
                  <p className="font-mono text-lg font-bold text-[var(--sattva-primary)] mt-0.5 tabular-nums">
                    {m.health.toFixed(1)}%
                  </p>
                  <p className={`text-[11px] font-medium ${getConditionMeta(m.condition).textClass}`}>
                    {m.condition}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
