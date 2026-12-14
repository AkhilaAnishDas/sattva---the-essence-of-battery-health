import React, { useState } from 'react';
import { Download, Moon, RotateCcw, Sun, Trash2 } from 'lucide-react';
import type { AppSettings, ModelEvaluationMetrics } from '../ml/types.ts';
import { SattvaLogoMark } from '../components/SattvaLogo.tsx';

export const SettingsPage: React.FC<{
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetSettings: () => void;
  onClearHistory: () => Promise<void>;
  metrics: ModelEvaluationMetrics;
  datasetCount: number;
  historyCount: number;
  streamlitAvailable: boolean;
}> = ({
  settings,
  onUpdateSettings,
  onResetSettings,
  onClearHistory,
  metrics,
  datasetCount,
  historyCount,
  streamlitAvailable,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--sattva-primary)]">
          Settings & Preferences
        </h1>
        <p className="text-sm text-[var(--sattva-text-muted)] mt-0.5">
          Configure appearance mode, temperature display units, and inspect ML system status.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Theme & Display */}
        <div className="rounded-2xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-6 space-y-5">
          <h2 className="font-display text-base font-bold text-[var(--sattva-primary)]">
            Appearance & Units
          </h2>

          <div className="space-y-2">
            <label className="text-xs font-medium text-[var(--sattva-text-muted)]">Colour Theme</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => onUpdateSettings({ theme: 'light' })}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                  settings.theme === 'light'
                    ? 'bg-[#176B52] text-white border-[#176B52]'
                    : 'border-[var(--sattva-border)] hover:bg-[var(--sattva-surface-alt)]'
                }`}
              >
                <Sun className="w-4 h-4" />
                Light Mode (Warm Ivory)
              </button>
              <button
                onClick={() => onUpdateSettings({ theme: 'dark' })}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                  settings.theme === 'dark'
                    ? 'bg-[#176B52] text-white border-[#176B52]'
                    : 'border-[var(--sattva-border)] hover:bg-[var(--sattva-surface-alt)]'
                }`}
              >
                <Moon className="w-4 h-4" />
                Dark Mode (Deep Forest)
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-[var(--sattva-text-muted)]">
              Temperature Display Unit (Model computes internally in °C)
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => onUpdateSettings({ tempUnit: 'C' })}
                className={`py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                  settings.tempUnit === 'C'
                    ? 'bg-[#176B52] text-white border-[#176B52]'
                    : 'border-[var(--sattva-border)]'
                }`}
              >
                Celsius (°C)
              </button>
              <button
                onClick={() => onUpdateSettings({ tempUnit: 'F' })}
                className={`py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                  settings.tempUnit === 'F'
                    ? 'bg-[#176B52] text-white border-[#176B52]'
                    : 'border-[var(--sattva-border)]'
                }`}
              >
                Fahrenheit (°F)
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={settings.autoSaveHistory}
              onChange={(e) => onUpdateSettings({ autoSaveHistory: e.target.checked })}
              className="accent-[#176B52]"
            />
            Automatically save predictions to History by default
          </label>

          <div className="pt-3 border-t border-[var(--sattva-border)] flex flex-wrap gap-3">
            <button
              onClick={onResetSettings}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--sattva-border)] hover:bg-[var(--sattva-surface-alt)] text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Preferences
            </button>

            {!confirmClear ? (
              <button
                disabled={historyCount === 0}
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-semibold cursor-pointer disabled:opacity-40"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear History ({historyCount})
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={async () => {
                    await onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Confirm Clear
                </button>
                <button
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-2 rounded-lg border border-[var(--sattva-border)] text-xs cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* System Status & Python Streamlit Download */}
        <div className="rounded-2xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-6 space-y-5">
          <h2 className="font-display text-base font-bold text-[var(--sattva-primary)]">
            System Diagnostics & B.Tech Project Bundle
          </h2>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)]">
              <span className="text-[var(--sattva-text-muted)]">Application Version</span>
              <p className="font-mono font-semibold mt-0.5">v1.0.0 (2026)</p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)]">
              <span className="text-[var(--sattva-text-muted)]">Model Status</span>
              <p className="font-mono font-semibold text-[#176B52] dark:text-[#6EE7B7] mt-0.5">
                Trained · MAE {metrics.mae.toFixed(2)}%
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)]">
              <span className="text-[var(--sattva-text-muted)]">Dataset Records</span>
              <p className="font-mono font-semibold mt-0.5">{datasetCount} synthetic rows</p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)]">
              <span className="text-[var(--sattva-text-muted)]">History Entries</span>
              <p className="font-mono font-semibold mt-0.5">{historyCount} saved</p>
            </div>
          </div>

          {streamlitAvailable && (
            <div className="p-4 rounded-xl bg-[var(--sattva-mint)] border border-[#176B52]/30 space-y-3">
              <div>
                <h3 className="font-display text-sm font-bold text-[var(--sattva-primary)]">
                  Download Python & Streamlit Academic Project (.zip)
                </h3>
                <p className="text-xs text-[var(--sattva-text-muted)] mt-1 leading-relaxed">
                  Includes the complete modular <span className="font-mono">SATTVA/</span> source folder (<span className="font-mono">app.py</span>, <span className="font-mono">train_model.py</span>, <span className="font-mono">requirements.txt</span>, <span className="font-mono">battery_data.csv</span>, ReportLab PDF module, SQLite DB, and pytest suite) ready to run on macOS VS Code.
                </p>
              </div>
              <a
                href="/api/download/streamlit-project"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#102D27] hover:bg-[#176B52] text-white text-xs font-semibold transition-colors"
              >
                <Download className="w-4 h-4 text-[#D5B66F]" />
                Download SATTVA_Streamlit_Project.zip
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const AboutPage: React.FC<{
  metrics: ModelEvaluationMetrics;
  datasetCount: number;
  streamlitAvailable: boolean;
}> = ({ metrics, datasetCount, streamlitAvailable }) => (
  <div className="space-y-6">
    <div className="rounded-2xl bg-[#102D27] text-white p-7 border border-[#1E493F] flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div className="flex items-center gap-4">
        <SattvaLogoMark size={56} />
        <div>
          <div className="flex items-baseline gap-3">
            <h1 className="font-display text-3xl font-extrabold">SATTVA</h1>
            <span className="text-xl text-[#D5B66F]">सत्त्व</span>
          </div>
          <p className="text-xs tracking-[0.2em] uppercase text-[#B8D6C3] mt-0.5">
            THE ESSENCE OF BATTERY HEALTH
          </p>
        </div>
      </div>
      {streamlitAvailable && (
        <a
          href="/api/download/streamlit-project"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#218565] hover:bg-[#176B52] text-white text-xs font-semibold transition-colors shrink-0"
        >
          <Download className="w-4 h-4 text-[#D5B66F]" />
          Download Python Streamlit Folder (.zip)
        </a>
      )}
    </div>

    {/* Academic Details Grid */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
      <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-4">
        <span className="text-[var(--sattva-text-muted)]">Case Study & Subject</span>
        <p className="font-display text-sm font-bold text-[var(--sattva-primary)] mt-1">
          Case Study 175 · Machine Learning Fundamentals
        </p>
      </div>
      <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-4">
        <span className="text-[var(--sattva-text-muted)]">Module & Course Outcome</span>
        <p className="font-display text-sm font-bold text-[var(--sattva-primary)] mt-1">
          Module IX – Neural Networks & Deployment · CO5
        </p>
      </div>
      <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-4">
        <span className="text-[var(--sattva-text-muted)]">Developer</span>
        <p className="font-display text-sm font-bold text-[var(--sattva-primary)] mt-1">
          Akhila Anish Das
        </p>
      </div>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-6 space-y-3">
        <h2 className="font-display text-base font-bold text-[var(--sattva-primary)]">
          Problem Statement & Objectives
        </h2>
        <p className="text-sm text-[var(--sattva-text-muted)] leading-relaxed">
          A smartphone service centre wants to estimate battery health based on smartphone age and usage patterns so customers can understand when battery replacement may be worth discussing. SATTVA trains a Multi-Layer Perceptron neural network (<span className="font-mono">MLPRegressor</span>) with early stopping on {datasetCount} synthetic diagnostic records and provides an interactive 0–1,000 cycle What-If simulator.
        </p>
      </div>

      <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-6 space-y-3">
        <h2 className="font-display text-base font-bold text-[var(--sattva-primary)]">
          Methodology & Model Performance
        </h2>
        <p className="text-sm text-[var(--sattva-text-muted)] leading-relaxed">
          Fast-charge share percentages are converted to fractions [0, 1], split 80:20 into training and testing subsets, and scaled using <span className="font-mono">StandardScaler</span> fit solely on training records. On the unseen test split, the model achieves <strong className="font-mono text-[var(--sattva-primary)]">MAE = {metrics.mae.toFixed(2)}%</strong> and <strong className="font-mono text-[var(--sattva-primary)]">R² = {metrics.r2.toFixed(4)}</strong>.
        </p>
      </div>

      <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-6 space-y-3">
        <h2 className="font-display text-base font-bold text-[var(--sattva-primary)]">
          Limitations & Ethical Disclosure
        </h2>
        <p className="text-sm text-[var(--sattva-text-muted)] leading-relaxed">
          All training records are reproducible synthetic diagnostics rather than physical smartphone telemetry. Predictions represent statistical neural-network estimates and should complement—not replace—hardware impedance testing at a certified service centre.
        </p>
      </div>

      <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-6 space-y-3">
        <h2 className="font-display text-base font-bold text-[var(--sattva-primary)]">
          Future Enhancements
        </h2>
        <p className="text-sm text-[var(--sattva-text-muted)] leading-relaxed">
          Integration with real Android BatteryManager / iOS sysdiagnose logs, per-chemistry degradation curves (Si-C anodes vs graphite), and predictive Remaining Useful Life (RUL) confidence intervals.
        </p>
      </div>
    </div>
  </div>
);
