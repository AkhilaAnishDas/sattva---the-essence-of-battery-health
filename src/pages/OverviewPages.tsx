import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bot,
  Cpu,
  FileSpreadsheet,
  FileText,
  Sliders,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type {
  AppSettings,
  BatteryDatasetRecord,
  ModelEvaluationMetrics,
  PredictionResult,
} from '../ml/types.ts';
import {
  CorrelationHeatmap,
  HistogramChart,
  ScatterPlotChart,
} from '../components/Charts.tsx';
import { SattvaLogoMark } from '../components/SattvaLogo.tsx';
import { formatTemp, getConditionMeta } from '../utils/formatters.ts';

export type PageId =
  | 'home'
  | 'analytics'
  | 'manual'
  | 'dataset'
  | 'csv'
  | 'what-if'
  | 'ai'
  | 'recommendations'
  | 'history'
  | 'knowledge'
  | 'model'
  | 'reports'
  | 'settings'
  | 'about';

export const HomePage: React.FC<{
  dataset: BatteryDatasetRecord[];
  metrics: ModelEvaluationMetrics;
  latestPrediction: PredictionResult | null;
  settings: AppSettings;
  onNavigate: (page: PageId) => void;
}> = ({ dataset, metrics, latestPrediction, settings, onNavigate }) => {
  const summary = useMemo(() => {
    const n = dataset.length || 1;
    const avgHealth = dataset.reduce((s, r) => s + r.battery_health, 0) / n;
    const avgCycles = dataset.reduce((s, r) => s + r.charge_cycles, 0) / n;
    return { avgHealth, avgCycles };
  }, [dataset]);

  const featureCards: Array<{
    title: string;
    desc: string;
    page: PageId;
    icon: React.ReactNode;
  }> = [
    {
      title: 'Intelligent Prediction',
      desc: 'Estimate remaining battery capacity from cycles, thermal load, age, and fast-charge share via MLPRegressor.',
      page: 'manual',
      icon: <Cpu className="w-5 h-5 text-[#176B52] dark:text-[#D5B66F]" />,
    },
    {
      title: 'Battery Analytics',
      desc: 'Explore non-linear degradation patterns, thermal stress bands, and feature correlations across 800 records.',
      page: 'analytics',
      icon: <BarChart3 className="w-5 h-5 text-[#176B52] dark:text-[#D5B66F]" />,
    },
    {
      title: 'What-If Simulation',
      desc: 'Project estimated battery health across 0–1,000 charging cycles and compare thermal or charging scenarios.',
      page: 'what-if',
      icon: <TrendingUp className="w-5 h-5 text-[#176B52] dark:text-[#D5B66F]" />,
    },
    {
      title: 'CSV Batch Analysis',
      desc: 'Upload service-centre diagnostic sheets with automated schema mapping, strict validation, and CSV export.',
      page: 'csv',
      icon: <FileSpreadsheet className="w-5 h-5 text-[#176B52] dark:text-[#D5B66F]" />,
    },
    {
      title: 'Smart Recommendations',
      desc: 'Receive actionable thermal and charging care insights tailored directly to your diagnostic profile.',
      page: 'recommendations',
      icon: <Sliders className="w-5 h-5 text-[#176B52] dark:text-[#D5B66F]" />,
    },
    {
      title: 'PDF Health Reports',
      desc: 'Generate clean A4 diagnostic certificates for individual predictions, batch audits, and dataset analyses.',
      page: 'reports',
      icon: <FileText className="w-5 h-5 text-[#176B52] dark:text-[#D5B66F]" />,
    },
  ];

  const steps = [
    { num: '01', title: 'Provide Diagnostic Inputs', desc: 'Enter smartphone details manually, select a built-in record, or upload a CSV batch.' },
    { num: '02', title: 'Standardise Features', desc: 'Convert fast-charge percentage to fraction and scale features with the fitted StandardScaler.' },
    { num: '03', title: 'Run MLPRegressor', desc: 'Apply the unified neural network trained with early stopping on an 80:20 split.' },
    { num: '04', title: 'Classify Condition', desc: 'Translate predicted percentage into Excellent, Good, Fair, or Poor health bands.' },
    { num: '05', title: 'Simulate & Inspect', desc: 'Explore 0–1,000 cycle What-If curves, care recommendations, and SATTVA AI insights.' },
    { num: '06', title: 'Export A4 PDF Reports', desc: 'Download formal SATTVA diagnostic reports and structured CSV results.' },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="rounded-2xl bg-[#102D27] text-[#FAF9F4] p-7 md:p-10 border border-[#1E493F] relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex items-center gap-3">
              <SattvaLogoMark size={48} />
              <div>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display text-2xl font-extrabold tracking-tight text-white">
                    SATTVA
                  </span>
                  <span className="text-lg font-medium text-[#D5B66F]">सत्त्व</span>
                </div>
                <p className="text-xs tracking-[0.2em] uppercase text-[#B8D6C3] font-medium">
                  THE ESSENCE OF BATTERY HEALTH
                </p>
              </div>
            </div>

            <h1 className="font-display text-3xl md:text-4xl font-bold leading-tight text-white max-w-2xl text-balance">
              Smartphone Battery Intelligence Powered by Neural Network Regression
            </h1>

            <p className="text-[#B8D6C3] text-base leading-relaxed max-w-2xl">
              Estimate remaining lithium-ion battery health from charging cycles, average operating temperature,
              smartphone age, and fast-charging habits. Built for diagnostic clarity, batch service audits, and
              interactive What-If lifecycle analysis.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => onNavigate('manual')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#218565] hover:bg-[#176B52] text-white font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Start Prediction
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('analytics')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#153830] hover:bg-[#1E493F] text-[#E1EEE5] border border-[#2C6456] font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Explore Analytics
              </button>
              <button
                onClick={() => onNavigate('ai')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-transparent hover:bg-[#153830] text-[#D5B66F] border border-[#D5B66F]/40 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <Bot className="w-4 h-4" />
                Open SATTVA AI
              </button>
            </div>
          </div>

          {/* Minimalist Diagnostic Visual Card */}
          <div className="lg:col-span-4 rounded-xl bg-[#0B211C] border border-[#1E493F] p-5 space-y-4">
            <div className="flex items-center justify-between text-xs text-[#B8D6C3]">
              <span>Case Study 175 · Module IX</span>
              <span className="font-mono text-[#D5B66F]">CO5</span>
            </div>
            <div className="space-y-2">
              <p className="text-xs text-[#9DB8AA]">Active Model Architecture</p>
              <p className="font-display text-lg font-semibold text-white">
                MLPRegressor ({metrics.architecture.hiddenLayerSizes.join(' → ')})
              </p>
              <p className="text-xs text-[#B8D6C3]">
                ReLU Activation · Adam Solver · Early Stopping Enabled
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#1E493F]">
              <div>
                <p className="text-xs text-[#9DB8AA]">Test MAE</p>
                <p className="font-mono text-xl font-bold text-[#D5B66F] tabular-nums">
                  {metrics.mae.toFixed(2)}%
                </p>
              </div>
              <div>
                <p className="text-xs text-[#9DB8AA]">Test R² Score</p>
                <p className="font-mono text-xl font-bold text-[#6EE7B7] tabular-nums">
                  {metrics.r2.toFixed(3)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Overview KPI Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-4">
          <p className="text-xs text-[var(--sattva-text-muted)]">Diagnostic Records</p>
          <p className="font-mono text-2xl font-bold text-[var(--sattva-primary)] mt-1 tabular-nums">
            {dataset.length}
          </p>
          <p className="text-xs text-[var(--sattva-text-muted)] mt-1">Synthetic dataset</p>
        </div>
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-4">
          <p className="text-xs text-[var(--sattva-text-muted)]">Model Type</p>
          <p className="font-display text-lg font-bold text-[var(--sattva-primary)] mt-1.5">
            MLPRegressor
          </p>
          <p className="text-xs text-[var(--sattva-text-muted)] mt-1">80:20 Split · Scaled</p>
        </div>
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-4">
          <p className="text-xs text-[var(--sattva-text-muted)]">Dataset Avg Health</p>
          <p className="font-mono text-2xl font-bold text-[#176B52] dark:text-[#6EE7B7] mt-1 tabular-nums">
            {summary.avgHealth.toFixed(1)}%
          </p>
          <p className="text-xs text-[var(--sattva-text-muted)] mt-1">
            Avg {summary.avgCycles.toFixed(0)} cycles
          </p>
        </div>
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-4">
          <p className="text-xs text-[var(--sattva-text-muted)]">Model Test MAE</p>
          <p className="font-mono text-2xl font-bold text-[#B99A57] dark:text-[#D5B66F] mt-1 tabular-nums">
            {metrics.mae.toFixed(2)} pts
          </p>
          <p className="text-xs text-[var(--sattva-text-muted)] mt-1">RMSE {metrics.rmse.toFixed(2)}%</p>
        </div>
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-4 col-span-2 sm:col-span-1">
          <p className="text-xs text-[var(--sattva-text-muted)]">Latest Prediction</p>
          {latestPrediction ? (
            <>
              <p className="font-mono text-2xl font-bold text-[var(--sattva-primary)] mt-1 tabular-nums">
                {latestPrediction.predicted_health.toFixed(1)}%
              </p>
              <p className={`text-xs font-medium mt-1 ${getConditionMeta(latestPrediction.condition).textClass}`}>
                {latestPrediction.condition} · {latestPrediction.source}
              </p>
            </>
          ) : (
            <>
              <p className="font-mono text-xl font-semibold text-[var(--sattva-text-muted)] mt-1.5">
                No run yet
              </p>
              <button
                onClick={() => onNavigate('manual')}
                className="text-xs font-medium text-[#176B52] dark:text-[#D5B66F] hover:underline mt-1 cursor-pointer"
              >
                Run first estimate →
              </button>
            </>
          )}
        </div>
      </section>

      {/* Feature Showcase */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[var(--sattva-primary)]">
            Platform Capabilities
          </h2>
          <p className="text-sm text-[var(--sattva-text-muted)] mt-0.5">
            Three unified input methods connected to one trained neural network pipeline.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {featureCards.map((card) => (
            <button
              key={card.title}
              onClick={() => onNavigate(card.page)}
              className="text-left rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-5 hover:border-[#176B52] dark:hover:border-[#D5B66F] transition-colors cursor-pointer flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="w-9 h-9 rounded-lg bg-[var(--sattva-mint)] flex items-center justify-center">
                  {card.icon}
                </div>
                <h3 className="font-display text-base font-semibold text-[var(--sattva-primary)]">
                  {card.title}
                </h3>
                <p className="text-sm text-[var(--sattva-text-muted)] leading-relaxed">
                  {card.desc}
                </p>
              </div>
              <span className="text-xs font-medium text-[#176B52] dark:text-[#D5B66F] inline-flex items-center gap-1">
                Open workspace <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* How SATTVA Works */}
      <section className="rounded-2xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-6 space-y-5">
        <div>
          <h2 className="font-display text-xl font-bold text-[var(--sattva-primary)]">
            How SATTVA Works
          </h2>
          <p className="text-sm text-[var(--sattva-text-muted)]">
            End-to-end machine learning diagnostic workflow from input capture to A4 reporting.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {steps.map((s) => (
            <div
              key={s.num}
              className="rounded-xl bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)] p-4 space-y-1.5"
            >
              <span className="font-mono text-xs font-semibold text-[#B99A57] dark:text-[#D5B66F]">
                Step {s.num}
              </span>
              <h3 className="font-display text-sm font-semibold text-[var(--sattva-primary)]">
                {s.title}
              </h3>
              <p className="text-xs text-[var(--sattva-text-muted)] leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Educational Fact Bar */}
      <section className="rounded-xl bg-[var(--sattva-mint)] border border-[var(--sattva-border)] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-[#176B52] dark:text-[#D5B66F] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-display text-sm font-semibold text-[var(--sattva-primary)]">
              Did You Know? Thermal & Cycle Synergy in Lithium-Ion Cells
            </h3>
            <p className="text-xs text-[var(--sattva-text-muted)] mt-1 leading-relaxed">
              Operating consistently above {formatTemp(35, settings.tempUnit)} accelerates Solid Electrolyte Interphase (SEI) growth, compounding wear from fast-charging cycles. Built-in synthetic data is strictly simulated for Case Study 175 ML research.
            </p>
          </div>
        </div>
        <button
          onClick={() => onNavigate('knowledge')}
          className="px-4 py-2 rounded-lg bg-[#102D27] text-white text-xs font-medium hover:bg-[#176B52] transition-colors shrink-0 cursor-pointer whitespace-nowrap"
        >
          Battery Knowledge Centre
        </button>
      </section>
    </div>
  );
};

export const AnalyticsDashboardPage: React.FC<{
  dataset: BatteryDatasetRecord[];
  metrics: ModelEvaluationMetrics;
  settings: AppSettings;
}> = ({ dataset, metrics, settings }) => {
  const [conditionFilter, setConditionFilter] = useState<string>('All');
  const [maxAgeFilter, setMaxAgeFilter] = useState<number>(48);
  const [activeScatter, setActiveScatter] = useState<'cycles' | 'temp' | 'age' | 'fast'>('cycles');

  const filtered = useMemo(() => {
    return dataset.filter((r) => {
      if (conditionFilter !== 'All' && r.condition !== conditionFilter) return false;
      if (r.age_months > maxAgeFilter) return false;
      return true;
    });
  }, [dataset, conditionFilter, maxAgeFilter]);

  const kpis = useMemo(() => {
    const n = filtered.length || 1;
    return {
      count: filtered.length,
      avgHealth: filtered.reduce((s, r) => s + r.battery_health, 0) / n,
      avgCycles: filtered.reduce((s, r) => s + r.charge_cycles, 0) / n,
      avgTemp: filtered.reduce((s, r) => s + r.avg_temperature, 0) / n,
      avgAge: filtered.reduce((s, r) => s + r.age_months, 0) / n,
    };
  }, [filtered]);

  const conditionBreakdown = useMemo(() => {
    const counts = { Excellent: 0, Good: 0, Fair: 0, Poor: 0 };
    filtered.forEach((r) => {
      counts[r.condition]++;
    });
    return counts;
  }, [filtered]);

  const correlationMatrix = useMemo(() => {
    const keys: Array<keyof BatteryDatasetRecord> = [
      'charge_cycles',
      'avg_temperature',
      'age_months',
      'fast_charge_share',
      'battery_health',
    ];
    const vectors = keys.map((k) => filtered.map((r) => Number(r[k])));
    const pearson = (a: number[], b: number[]) => {
      if (a.length < 2) return 0;
      const ma = a.reduce((s, v) => s + v, 0) / a.length;
      const mb = b.reduce((s, v) => s + v, 0) / b.length;
      let num = 0;
      let da = 0;
      let db = 0;
      for (let i = 0; i < a.length; i++) {
        const xa = a[i] - ma;
        const xb = b[i] - mb;
        num += xa * xb;
        da += xa * xa;
        db += xb * xb;
      }
      return da && db ? num / Math.sqrt(da * db) : 0;
    };
    return vectors.map((va) => vectors.map((vb) => pearson(va, vb)));
  }, [filtered]);

  const scatterConfig = {
    cycles: {
      title: 'Charge Cycles vs Battery Health',
      xLabel: 'Charge Cycles',
      points: filtered.map((r) => ({
        x: r.charge_cycles,
        y: r.battery_health,
        label: `${r.condition} (${r.age_months} mo)`,
        color: getConditionMeta(r.condition).accentHex,
      })),
    },
    temp: {
      title: 'Average Temperature vs Battery Health',
      xLabel: 'Average Temperature (°C)',
      points: filtered.map((r) => ({
        x: r.avg_temperature,
        y: r.battery_health,
        label: `${r.condition} (${r.charge_cycles} cyc)`,
        color: getConditionMeta(r.condition).accentHex,
      })),
    },
    age: {
      title: 'Smartphone Age vs Battery Health',
      xLabel: 'Age (Months)',
      points: filtered.map((r) => ({
        x: r.age_months,
        y: r.battery_health,
        label: `${r.condition} (${r.charge_cycles} cyc)`,
        color: getConditionMeta(r.condition).accentHex,
      })),
    },
    fast: {
      title: 'Fast-Charging Share vs Battery Health',
      xLabel: 'Fast-Charge Share (%)',
      points: filtered.map((r) => ({
        x: r.fast_charge_share,
        y: r.battery_health,
        label: `${r.condition} (${r.avg_temperature}°C)`,
        color: getConditionMeta(r.condition).accentHex,
      })),
    },
  }[activeScatter];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--sattva-primary)]">
            Analytics Dashboard
          </h1>
          <p className="text-sm text-[var(--sattva-text-muted)] mt-0.5">
            Interactive exploratory insights across {filtered.length} filtered synthetic smartphone diagnostic records.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--sattva-surface)] border border-[var(--sattva-border)]">
            {['All', 'Excellent', 'Good', 'Fair', 'Poor'].map((cond) => (
              <button
                key={cond}
                onClick={() => setConditionFilter(cond)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  conditionFilter === cond
                    ? 'bg-[#176B52] text-white'
                    : 'text-[var(--sattva-text-muted)] hover:text-[var(--sattva-text)]'
                }`}
              >
                {cond}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--sattva-surface)] border border-[var(--sattva-border)] text-xs">
            <span className="text-[var(--sattva-text-muted)] whitespace-nowrap">Max Age:</span>
            <input
              type="range"
              min={6}
              max={48}
              step={2}
              value={maxAgeFilter}
              onChange={(e) => setMaxAgeFilter(Number(e.target.value))}
              className="sattva-slider w-24"
            />
            <span className="font-mono font-semibold text-[var(--sattva-primary)] tabular-nums">
              {maxAgeFilter} mo
            </span>
          </div>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-4">
          <p className="text-xs text-[var(--sattva-text-muted)]">Dataset Records</p>
          <p className="font-mono text-2xl font-bold text-[var(--sattva-primary)] mt-1 tabular-nums">
            {kpis.count}
          </p>
        </div>
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-4">
          <p className="text-xs text-[var(--sattva-text-muted)]">Avg Battery Health</p>
          <p className="font-mono text-2xl font-bold text-[#176B52] dark:text-[#6EE7B7] mt-1 tabular-nums">
            {kpis.avgHealth.toFixed(1)}%
          </p>
        </div>
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-4">
          <p className="text-xs text-[var(--sattva-text-muted)]">Avg Charge Cycles</p>
          <p className="font-mono text-2xl font-bold text-[var(--sattva-primary)] mt-1 tabular-nums">
            {kpis.avgCycles.toFixed(0)}
          </p>
        </div>
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-4">
          <p className="text-xs text-[var(--sattva-text-muted)]">Avg Temperature</p>
          <p className="font-mono text-2xl font-bold text-[var(--sattva-primary)] mt-1 tabular-nums">
            {formatTemp(kpis.avgTemp, settings.tempUnit)}
          </p>
        </div>
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-4">
          <p className="text-xs text-[var(--sattva-text-muted)]">Avg Device Age</p>
          <p className="font-mono text-2xl font-bold text-[var(--sattva-primary)] mt-1 tabular-nums">
            {kpis.avgAge.toFixed(1)} mo
          </p>
        </div>
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-4">
          <p className="text-xs text-[var(--sattva-text-muted)]">Model Test MAE</p>
          <p className="font-mono text-2xl font-bold text-[#B99A57] dark:text-[#D5B66F] mt-1 tabular-nums">
            {metrics.mae.toFixed(2)}%
          </p>
        </div>
      </div>

      {/* Main Scatter Relationship Explorer + Condition Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-base font-semibold text-[var(--sattva-primary)]">
              {scatterConfig.title}
            </h2>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)]">
              {[
                { id: 'cycles', label: 'Cycles' },
                { id: 'temp', label: 'Temp' },
                { id: 'age', label: 'Age' },
                { id: 'fast', label: 'Fast Charge' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveScatter(tab.id as typeof activeScatter)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    activeScatter === tab.id
                      ? 'bg-[#176B52] text-white'
                      : 'text-[var(--sattva-text-muted)] hover:text-[var(--sattva-text)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <ScatterPlotChart
            points={scatterConfig.points}
            xLabel={scatterConfig.xLabel}
            yLabel="Battery Health (%)"
            yMin={48}
            yMax={102}
          />
        </div>

        {/* Condition Distribution */}
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[var(--sattva-primary)]">
              Condition Distribution
            </h2>
            <Activity className="w-4 h-4 text-[var(--sattva-text-muted)]" />
          </div>
          <div className="space-y-4 pt-2">
            {(['Excellent', 'Good', 'Fair', 'Poor'] as const).map((cond) => {
              const count = conditionBreakdown[cond];
              const pct = filtered.length ? (count / filtered.length) * 100 : 0;
              const meta = getConditionMeta(cond);
              return (
                <div key={cond} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-semibold ${meta.textClass}`}>
                      {cond} ({meta.rangeLabel})
                    </span>
                    <span className="font-mono tabular-nums text-[var(--sattva-text)]">
                      {count} ({pct.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[var(--sattva-surface-alt)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: meta.accentHex }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-[var(--sattva-text-muted)] pt-3 border-t border-[var(--sattva-border)]">
            Thresholds follow standard smartphone service-centre guidance: 80%+ retains healthy peak capability.
          </p>
        </div>
      </div>

      {/* Distributions & Correlation Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-[var(--sattva-primary)]">
            Battery Health Distribution
          </h2>
          <HistogramChart
            values={filtered.map((r) => r.battery_health)}
            xLabel="Battery Health (%)"
            barColor="#176B52"
          />
        </div>
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-[var(--sattva-primary)]">
            Charge Cycles Distribution
          </h2>
          <HistogramChart
            values={filtered.map((r) => r.charge_cycles)}
            xLabel="Charge Cycles"
            barColor="#B99A57"
          />
        </div>
      </div>

      <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-5 space-y-3">
        <div>
          <h2 className="font-display text-base font-semibold text-[var(--sattva-primary)]">
            Pearson Feature Correlation Heatmap
          </h2>
          <p className="text-xs text-[var(--sattva-text-muted)]">
            Quantifies linear strength between usage diagnostics and battery health across filtered synthetic records.
          </p>
        </div>
        <CorrelationHeatmap
          matrix={correlationMatrix}
          labels={['Cycles', 'Temp (°C)', 'Age (mo)', 'Fast Charge', 'Battery Health']}
        />
      </div>
    </div>
  );
};
