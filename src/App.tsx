import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Bot,
  Cpu,
  Database,
  FileSpreadsheet,
  FileText,
  History,
  Home,
  Info,
  Menu,
  Moon,
  Settings,
  Sliders,
  Sparkles,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';
import type {
  AppSettings,
  BatchSessionSummary,
  BatteryDatasetRecord,
  BatteryDiagnosticsInput,
  ChatMessage,
  InputSource,
  ModelEvaluationMetrics,
  PredictionResult,
} from './ml/types.ts';
import { SattvaLogoMark } from './components/SattvaLogo.tsx';
import { AnalyticsDashboardPage, HomePage, type PageId } from './pages/OverviewPages.tsx';
import {
  BuiltinDatasetPage,
  CsvUploadPage,
  ManualPredictionPage,
  WhatIfAnalysisPage,
} from './pages/BatteryIntelligencePages.tsx';
import {
  PredictionHistoryPage,
  RecommendationsPage,
  SattvaAiPage,
} from './pages/IntelligencePages.tsx';
import {
  BatteryKnowledgePage,
  GenerateReportsPage,
  ModelInformationPage,
} from './pages/KnowledgeAndReportingPages.tsx';
import { AboutPage, SettingsPage } from './pages/SystemPages.tsx';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  tempUnit: 'C',
  autoSaveHistory: true,
  showSyntheticNotice: true,
};

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [dataset, setDataset] = useState<BatteryDatasetRecord[]>([]);
  const [metrics, setMetrics] = useState<ModelEvaluationMetrics | null>(null);
  const [history, setHistory] = useState<PredictionResult[]>([]);
  const [latestPrediction, setLatestPrediction] = useState<PredictionResult | null>(null);
  const [batchSession, setBatchSession] = useState<BatchSessionSummary | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [streamlitAvailable, setStreamlitAvailable] = useState(false);
  const [loadingBootstrap, setLoadingBootstrap] = useState(true);

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem('sattva_settings_v1');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('sattva_settings_v1', JSON.stringify(settings));
  }, [settings]);

  const loadBootstrap = useCallback(async () => {
    setLoadingBootstrap(true);
    try {
      const res = await fetch('/api/bootstrap');
      const data = await res.json();
      setDataset(data.dataset ?? []);
      setMetrics(data.modelArtifact?.metrics ?? null);
      const hist = data.history ?? [];
      setHistory(hist);
      setLatestPrediction(hist[0] ?? null);
      setGeminiConfigured(Boolean(data.geminiConfigured));
      setStreamlitAvailable(Boolean(data.streamlitAvailable));
    } finally {
      setLoadingBootstrap(false);
    }
  }, []);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  const handlePredict = useCallback(
    async (inputs: BatteryDiagnosticsInput, source: InputSource, saveToHistory: boolean) => {
      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputs, source, saveToHistory }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Prediction error');
      const result = data.result as PredictionResult;
      setLatestPrediction(result);
      if (saveToHistory) {
        setHistory((prev) => [result, ...prev]);
      }
      return result;
    },
    []
  );

  const handlePredictBatch = useCallback(async (rows: BatteryDiagnosticsInput[]) => {
    const res = await fetch('/api/predict-batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rows }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Batch prediction failed');
    return data.predictions as PredictionResult[];
  }, []);

  const handleGenerateWhatIf = useCallback(
    async (age_months: number, avg_temperature: number, fast_charge_share: number) => {
      const res = await fetch('/api/what-if', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ age_months, avg_temperature, fast_charge_share, step: 10 }),
      });
      const data = await res.json();
      return (data.curve ?? []) as Array<{ charge_cycles: number; predicted_health: number }>;
    },
    []
  );

  const handleRetrain = useCallback(async () => {
    const res = await fetch('/api/model/retrain', { method: 'POST' });
    const data = await res.json();
    if (res.ok && data.modelArtifact?.metrics) {
      setMetrics(data.modelArtifact.metrics);
    }
  }, []);

  const handleDeleteHistoryItem = useCallback(async (id: string) => {
    const res = await fetch(`/api/history/${encodeURIComponent(id)}`, { method: 'DELETE' });
    const data = await res.json();
    setHistory(data.history ?? []);
  }, []);

  const handleClearHistory = useCallback(async () => {
    await fetch('/api/history', { method: 'DELETE' });
    setHistory([]);
  }, []);

  const handleSendChat = useCallback(
    async (message: string, historyMessages: ChatMessage[]) => {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          historyMessages: historyMessages.map((m) => ({ role: m.role, content: m.content })),
          latestPrediction,
        }),
      });
      const data = await res.json();
      return {
        reply: data.reply as string,
        mode: (data.mode ?? 'rule-based') as 'gemini' | 'rule-based',
      };
    },
    [latestPrediction]
  );

  const navSections: Array<{
    section: string;
    items: Array<{ id: PageId; label: string; icon: React.ReactNode }>;
  }> = [
    {
      section: 'OVERVIEW',
      items: [
        { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
        { id: 'analytics', label: 'Analytics Dashboard', icon: <BarChart3 className="w-4 h-4" /> },
      ],
    },
    {
      section: 'BATTERY INTELLIGENCE',
      items: [
        { id: 'manual', label: 'Manual Prediction', icon: <Sliders className="w-4 h-4" /> },
        { id: 'dataset', label: 'Built-in Dataset', icon: <Database className="w-4 h-4" /> },
        { id: 'csv', label: 'CSV Upload & Prediction', icon: <FileSpreadsheet className="w-4 h-4" /> },
        { id: 'what-if', label: 'What-If Analysis', icon: <TrendingUp className="w-4 h-4" /> },
      ],
    },
    {
      section: 'SATTVA INTELLIGENCE',
      items: [
        { id: 'ai', label: 'SATTVA AI', icon: <Bot className="w-4 h-4" /> },
        { id: 'recommendations', label: 'Recommendations', icon: <Sparkles className="w-4 h-4" /> },
        { id: 'history', label: 'Prediction History', icon: <History className="w-4 h-4" /> },
      ],
    },
    {
      section: 'KNOWLEDGE CENTRE',
      items: [
        { id: 'knowledge', label: 'Battery Knowledge', icon: <BookOpen className="w-4 h-4" /> },
        { id: 'model', label: 'Model Information', icon: <Cpu className="w-4 h-4" /> },
      ],
    },
    {
      section: 'REPORTING',
      items: [{ id: 'reports', label: 'Generate Reports', icon: <FileText className="w-4 h-4" /> }],
    },
    {
      section: 'SYSTEM',
      items: [
        { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
        { id: 'about', label: 'About SATTVA', icon: <Info className="w-4 h-4" /> },
      ],
    },
  ];

  const navigate = (page: PageId) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#102D27] text-[#E1EEE5] border-r border-[#1E493F]">
      {/* Brand Block */}
      <div className="p-5 border-b border-[#1E493F]">
        <button
          onClick={() => navigate('home')}
          className="flex items-center gap-3 text-left w-full cursor-pointer"
        >
          <SattvaLogoMark size={38} />
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-lg font-extrabold tracking-tight text-white">
                SATTVA
              </span>
              <span className="text-sm text-[#D5B66F]">सत्त्व</span>
            </div>
            <p className="text-[9.5px] tracking-[0.16em] uppercase text-[#B8D6C3] font-medium">
              THE ESSENCE OF BATTERY HEALTH
            </p>
          </div>
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navSections.map((group) => (
          <div key={group.section} className="space-y-1">
            <p className="px-3 text-[10px] font-semibold tracking-[0.14em] text-[#9DB8AA]">
              {group.section}
            </p>
            {group.items.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#176B52] text-white font-semibold'
                      : 'text-[#B8D6C3] hover:bg-[#153830] hover:text-white'
                  }`}
                >
                  <span className={isActive ? 'text-[#D5B66F]' : 'text-[#9DB8AA]'}>
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Sidebar Version Footer */}
      <div className="p-4 border-t border-[#1E493F] flex items-center justify-between text-[11px] text-[#9DB8AA]">
        <span>SATTVA v1.0.0</span>
        <button
          onClick={() =>
            setSettings((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }))
          }
          className="p-1.5 rounded-md bg-[#153830] hover:bg-[#1E493F] text-[#D5B66F] cursor-pointer"
          aria-label="Toggle theme"
          title="Switch Light / Dark theme"
        >
          {settings.theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--sattva-bg)] text-[var(--sattva-text)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-68 h-full">
            <SidebarContent />
          </div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean 3-Zone Top Bar */}
        <header className="sticky top-0 z-30 bg-[var(--sattva-surface)]/95 backdrop-blur border-b border-[var(--sattva-border)] px-5 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-1.5 rounded-lg border border-[var(--sattva-border)] text-[var(--sattva-primary)] cursor-pointer"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <span className="font-display text-sm font-bold text-[var(--sattva-primary)] whitespace-nowrap shrink-0">
              SATTVA Battery Intelligence
            </span>
          </div>

          <div className="hidden md:flex items-center gap-5 text-xs font-medium text-[var(--sattva-text-muted)]">
            <button onClick={() => navigate('manual')} className="hover:text-[var(--sattva-primary)] cursor-pointer whitespace-nowrap">
              Manual Predict
            </button>
            <button onClick={() => navigate('csv')} className="hover:text-[var(--sattva-primary)] cursor-pointer whitespace-nowrap">
              CSV Studio
            </button>
            <button onClick={() => navigate('what-if')} className="hover:text-[var(--sattva-primary)] cursor-pointer whitespace-nowrap">
              What-If Cycles
            </button>
            <button onClick={() => navigate('reports')} className="hover:text-[var(--sattva-primary)] cursor-pointer whitespace-nowrap">
              PDF Reports
            </button>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => navigate('manual')}
              className="px-3.5 py-1.5 rounded-lg bg-[#176B52] hover:bg-[#102D27] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              New Prediction
            </button>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 p-5 md:p-8 max-w-7xl w-full mx-auto">
          {loadingBootstrap || !metrics ? (
            <div className="rounded-2xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-12 text-center space-y-3">
              <Activity className="w-7 h-7 mx-auto text-[#176B52] animate-pulse" />
              <p className="font-display text-base font-semibold text-[var(--sattva-primary)]">
                Initialising SATTVA MLPRegressor Engine...
              </p>
              <p className="text-xs text-[var(--sattva-text-muted)]">
                Loading 800 synthetic battery diagnostics records and trained neural network weights.
              </p>
            </div>
          ) : (
            <>
              {activePage === 'home' && (
                <HomePage
                  dataset={dataset}
                  metrics={metrics}
                  latestPrediction={latestPrediction}
                  settings={settings}
                  onNavigate={navigate}
                />
              )}
              {activePage === 'analytics' && (
                <AnalyticsDashboardPage dataset={dataset} metrics={metrics} settings={settings} />
              )}
              {activePage === 'manual' && (
                <ManualPredictionPage
                  settings={settings}
                  metrics={metrics}
                  datasetCount={dataset.length}
                  latestPrediction={latestPrediction}
                  onPredict={handlePredict}
                  onGenerateWhatIf={handleGenerateWhatIf}
                  onNavigate={navigate}
                />
              )}
              {activePage === 'dataset' && (
                <BuiltinDatasetPage
                  dataset={dataset}
                  settings={settings}
                  onPredict={handlePredict}
                />
              )}
              {activePage === 'csv' && (
                <CsvUploadPage
                  metrics={metrics}
                  batchSession={batchSession}
                  onBatchComplete={setBatchSession}
                  onPredictBatch={handlePredictBatch}
                />
              )}
              {activePage === 'what-if' && (
                <WhatIfAnalysisPage
                  settings={settings}
                  onGenerateWhatIf={handleGenerateWhatIf}
                />
              )}
              {activePage === 'ai' && (
                <SattvaAiPage
                  geminiConfigured={geminiConfigured}
                  latestPrediction={latestPrediction}
                  onSendChat={handleSendChat}
                />
              )}
              {activePage === 'recommendations' && (
                <RecommendationsPage latestPrediction={latestPrediction} settings={settings} />
              )}
              {activePage === 'history' && (
                <PredictionHistoryPage
                  history={history}
                  settings={settings}
                  metrics={metrics}
                  datasetCount={dataset.length}
                  onDeleteItem={handleDeleteHistoryItem}
                  onClearAll={handleClearHistory}
                  onGenerateWhatIf={handleGenerateWhatIf}
                />
              )}
              {activePage === 'knowledge' && <BatteryKnowledgePage />}
              {activePage === 'model' && (
                <ModelInformationPage
                  metrics={metrics}
                  datasetCount={dataset.length}
                  onRetrainModel={handleRetrain}
                />
              )}
              {activePage === 'reports' && (
                <GenerateReportsPage
                  dataset={dataset}
                  metrics={metrics}
                  latestPrediction={latestPrediction}
                  history={history}
                  batchSession={batchSession}
                  onGenerateWhatIf={handleGenerateWhatIf}
                />
              )}
              {activePage === 'settings' && (
                <SettingsPage
                  settings={settings}
                  onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
                  onResetSettings={() => setSettings(DEFAULT_SETTINGS)}
                  onClearHistory={handleClearHistory}
                  metrics={metrics}
                  datasetCount={dataset.length}
                  historyCount={history.length}
                  streamlitAvailable={streamlitAvailable}
                />
              )}
              {activePage === 'about' && (
                <AboutPage
                  metrics={metrics}
                  datasetCount={dataset.length}
                  streamlitAvailable={streamlitAvailable}
                />
              )}
            </>
          )}
        </main>

        {/* Official SATTVA Footer */}
        <footer className="border-t border-[var(--sattva-border)] bg-[var(--sattva-surface)] px-6 py-6 text-center space-y-1.5 text-xs text-[var(--sattva-text-muted)]">
          <p className="font-medium text-[var(--sattva-primary)]">
            Powered by Machine Learning · Built with Python &amp; Streamlit
          </p>
          <p>© 2026 SATTVA. All Rights Reserved.</p>
          <p>Made with care in India 🇮🇳 By Akhila ⚡️</p>
        </footer>
      </div>
    </div>
  );
}
