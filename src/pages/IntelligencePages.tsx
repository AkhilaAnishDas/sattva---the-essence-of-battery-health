import React, { useMemo, useState } from 'react';
import { Bot, Download, FileText, Search, Send, Sparkles, Trash2 } from 'lucide-react';
import type {
  AppSettings,
  ChatMessage,
  ModelEvaluationMetrics,
  PredictionResult,
} from '../ml/types.ts';
import { generateRecommendations } from '../ml/recommendations.ts';
import { generateIndividualPdfReport } from '../utils/pdfReport.ts';
import { downloadTextFile, formatTemp, getConditionMeta } from '../utils/formatters.ts';

export const SattvaAiPage: React.FC<{
  geminiConfigured: boolean;
  latestPrediction: PredictionResult | null;
  onSendChat: (message: string, historyMessages: ChatMessage[]) => Promise<{ reply: string; mode: 'gemini' | 'rule-based' }>;
}> = ({ geminiConfigured, latestPrediction, onSendChat }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Hello! I am **SATTVA AI**, your intelligent battery companion. I can interpret your latest prediction${
        latestPrediction ? ` (${latestPrediction.predicted_health.toFixed(1)}% · ${latestPrediction.condition})` : ''
      }, explain lithium-ion charging cycles, thermal wear, fast charging, and practical battery care.`,
      timestamp: new Date().toISOString(),
      mode: geminiConfigured ? 'gemini' : 'rule-based',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const suggestedQuestions = [
    'Explain my latest battery prediction',
    'What is a charging cycle?',
    'Why is excessive heat harmful?',
    'Does fast charging affect degradation?',
    'How can I take better care of my battery?',
    'How accurate is the MLPRegressor model?',
  ];

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setSending(true);

    try {
      const { reply, mode } = await onSendChat(query, [...messages, userMsg]);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: reply,
          timestamp: new Date().toISOString(),
          mode,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content: 'Unable to reach SATTVA AI service right now. Please try again.',
          timestamp: new Date().toISOString(),
          mode: 'rule-based',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--sattva-primary)]">
            SATTVA AI
          </h1>
          <p className="text-sm text-[var(--sattva-text-muted)] mt-0.5">
            YOUR INTELLIGENT BATTERY COMPANION · Context-aware diagnostics assistant
          </p>
        </div>
        <span className="text-xs font-mono text-[var(--sattva-text-muted)]">
          Operating Mode:{' '}
          <strong className="text-[#176B52] dark:text-[#D5B66F]">
            {geminiConfigured ? 'Live Gemini AI (gemini-4-hydrogen)' : 'Built-in Rule-Based Assistant'}
          </strong>
        </span>
      </div>

      {/* Suggested Questions */}
      <div className="flex flex-wrap gap-2">
        {suggestedQuestions.map((q) => (
          <button
            key={q}
            onClick={() => handleSend(q)}
            className="px-3 py-1.5 rounded-lg bg-[var(--sattva-surface)] border border-[var(--sattva-border)] hover:border-[#176B52] text-xs font-medium text-[var(--sattva-text)] transition-colors cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Container */}
      <div className="rounded-2xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] flex flex-col h-[520px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed space-y-1.5 ${
                  m.role === 'user'
                    ? 'bg-[#176B52] text-white'
                    : 'bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)] text-[var(--sattva-text)]'
                }`}
              >
                <div className="flex items-center justify-between gap-4 text-[11px] opacity-75">
                  <span className="font-semibold inline-flex items-center gap-1">
                    {m.role === 'assistant' ? <Bot className="w-3.5 h-3.5" /> : null}
                    {m.role === 'assistant' ? 'SATTVA AI' : 'You'}
                  </span>
                  {m.mode && (
                    <span className="font-mono">
                      {m.mode === 'gemini' ? 'Gemini API' : 'Rule-Based'}
                    </span>
                  )}
                </div>
                <div className="whitespace-pre-wrap">{m.content}</div>
              </div>
            </div>
          ))}
          {sending && (
            <div className="text-xs text-[var(--sattva-text-muted)] font-mono">
              SATTVA AI is analysing context...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3.5 border-t border-[var(--sattva-border)] bg-[var(--sattva-surface-alt)] flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about battery health, cycles, heat, fast charging, or your latest report..."
            className="flex-1 px-3.5 py-2.5 rounded-lg border border-[var(--sattva-border)] bg-[var(--sattva-surface)] text-sm focus:outline-none focus:border-[#176B52]"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#176B52] hover:bg-[#102D27] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
};

export const RecommendationsPage: React.FC<{
  latestPrediction: PredictionResult | null;
  settings: AppSettings;
}> = ({ latestPrediction, settings }) => {
  const [cycles, setCycles] = useState(latestPrediction?.inputs.charge_cycles ?? 520);
  const [temp, setTemp] = useState(latestPrediction?.inputs.avg_temperature ?? 36.5);
  const [age, setAge] = useState(latestPrediction?.inputs.age_months ?? 24);
  const [fast, setFast] = useState(latestPrediction?.inputs.fast_charge_share ?? 72);
  const [health, setHealth] = useState(latestPrediction?.predicted_health ?? 78.4);

  const recs = useMemo(
    () =>
      generateRecommendations(
        {
          charge_cycles: cycles,
          avg_temperature: temp,
          age_months: age,
          fast_charge_share: fast,
        },
        health
      ),
    [cycles, temp, age, fast, health]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--sattva-primary)]">
          Personalised Battery Recommendations
        </h1>
        <p className="text-sm text-[var(--sattva-text-muted)] mt-0.5">
          Tailored battery care guidance derived from diagnostic conditions. Good habits moderate future wear, though chemical degradation cannot be reversed.
        </p>
      </div>

      {/* Active Diagnostic Basis */}
      <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-5 grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="space-y-1">
          <span className="text-xs text-[var(--sattva-text-muted)]">Cycles</span>
          <input
            type="number"
            min={0}
            max={1500}
            value={cycles}
            onChange={(e) => setCycles(Number(e.target.value) || 0)}
            className="w-full px-2.5 py-1.5 rounded border border-[var(--sattva-border)] bg-[var(--sattva-surface-alt)] font-mono text-sm"
          />
        </div>
        <div className="space-y-1">
          <span className="text-xs text-[var(--sattva-text-muted)]">
            Temp ({settings.tempUnit === 'F' ? '°C model' : '°C'})
          </span>
          <input
            type="number"
            min={15}
            max={50}
            step={0.5}
            value={temp}
            onChange={(e) => setTemp(Number(e.target.value) || 25)}
            className="w-full px-2.5 py-1.5 rounded border border-[var(--sattva-border)] bg-[var(--sattva-surface-alt)] font-mono text-sm"
          />
        </div>
        <div className="space-y-1">
          <span className="text-xs text-[var(--sattva-text-muted)]">Age (Months)</span>
          <input
            type="number"
            min={0}
            max={48}
            value={age}
            onChange={(e) => setAge(Number(e.target.value) || 0)}
            className="w-full px-2.5 py-1.5 rounded border border-[var(--sattva-border)] bg-[var(--sattva-surface-alt)] font-mono text-sm"
          />
        </div>
        <div className="space-y-1">
          <span className="text-xs text-[var(--sattva-text-muted)]">Fast Share (%)</span>
          <input
            type="number"
            min={0}
            max={100}
            value={fast}
            onChange={(e) => setFast(Number(e.target.value) || 0)}
            className="w-full px-2.5 py-1.5 rounded border border-[var(--sattva-border)] bg-[var(--sattva-surface-alt)] font-mono text-sm"
          />
        </div>
        <div className="space-y-1">
          <span className="text-xs text-[var(--sattva-text-muted)]">Predicted Health (%)</span>
          <input
            type="number"
            min={40}
            max={100}
            step={0.5}
            value={health}
            onChange={(e) => setHealth(Number(e.target.value) || 80)}
            className="w-full px-2.5 py-1.5 rounded border border-[var(--sattva-border)] bg-[var(--sattva-surface-alt)] font-mono text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {recs.map((r) => (
          <div
            key={r.id}
            className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-5 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-mono text-[var(--sattva-text-muted)]">{r.category}</span>
              <span
                className={`font-mono font-semibold ${
                  r.priority === 'High'
                    ? 'text-red-600 dark:text-red-400'
                    : r.priority === 'Medium'
                    ? 'text-[#B99A57] dark:text-[#D5B66F]'
                    : 'text-[#176B52] dark:text-[#6EE7B7]'
                }`}
              >
                {r.priority} Priority
              </span>
            </div>
            <h3 className="font-display text-base font-bold text-[var(--sattva-primary)]">
              {r.title}
            </h3>
            <p className="text-xs text-[var(--sattva-text-muted)] leading-relaxed">{r.reason}</p>
            <div className="pt-2 border-t border-[var(--sattva-border)] text-xs text-[var(--sattva-text)]">
              <strong className="text-[#176B52] dark:text-[#D5B66F]">Practical Action:</strong> {r.action}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)] p-4 flex items-center gap-3 text-xs text-[var(--sattva-text-muted)]">
        <Sparkles className="w-4 h-4 text-[#D5B66F] shrink-0" />
        Basis: {latestPrediction ? `Synchronized with prediction ${latestPrediction.id} (${formatTemp(temp, settings.tempUnit)})` : 'Custom diagnostic simulation values'}.
      </div>
    </div>
  );
};

export const PredictionHistoryPage: React.FC<{
  history: PredictionResult[];
  settings: AppSettings;
  metrics: ModelEvaluationMetrics;
  datasetCount: number;
  onDeleteItem: (id: string) => Promise<void>;
  onClearAll: () => Promise<void>;
  onGenerateWhatIf: (age: number, temp: number, fast: number) => Promise<Array<{ charge_cycles: number; predicted_health: number }>>;
}> = ({ history, settings, metrics, datasetCount, onDeleteItem, onClearAll, onGenerateWhatIf }) => {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'health-desc' | 'health-asc'>('newest');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = history.filter((item) => {
      if (!q) return true;
      return `${item.id} ${item.source} ${item.condition}`.toLowerCase().includes(q);
    });
    if (sortBy === 'health-desc') {
      return [...list].sort((a, b) => b.predicted_health - a.predicted_health);
    }
    if (sortBy === 'health-asc') {
      return [...list].sort((a, b) => a.predicted_health - b.predicted_health);
    }
    return list;
  }, [history, search, sortBy]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const compared = compareIds
    .map((id) => history.find((h) => h.id === id))
    .filter((x): x is PredictionResult => Boolean(x));

  const exportHistoryCsv = () => {
    if (history.length === 0) return;
    const header =
      'id,timestamp,source,charge_cycles,avg_temperature_c,age_months,fast_charge_share,predicted_health,condition';
    const rows = history.map(
      (h) =>
        `${h.id},${h.timestamp},${h.source},${h.inputs.charge_cycles},${h.inputs.avg_temperature},${h.inputs.age_months},${h.inputs.fast_charge_share},${h.predicted_health},${h.condition}`
    );
    downloadTextFile('SATTVA_Prediction_History.csv', [header, ...rows].join('\n'));
  };

  const handleReportForRecord = async (item: PredictionResult) => {
    const curve = await onGenerateWhatIf(
      item.inputs.age_months,
      item.inputs.avg_temperature,
      item.inputs.fast_charge_share
    );
    const recs = generateRecommendations(item.inputs, item.predicted_health);
    generateIndividualPdfReport({
      prediction: item,
      recommendations: recs,
      whatIfPoints: curve,
      metrics,
      datasetCount,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--sattva-primary)]">
            Prediction History
          </h1>
          <p className="text-sm text-[var(--sattva-text-muted)] mt-0.5">
            Persistent log of predictions ({history.length} saved entries). Select up to 2 entries to compare side-by-side.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            disabled={history.length === 0}
            onClick={exportHistoryCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--sattva-border)] bg-[var(--sattva-surface)] text-xs font-semibold cursor-pointer disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          {!confirmClear ? (
            <button
              disabled={history.length === 0}
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-semibold cursor-pointer disabled:opacity-40"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear History
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={async () => {
                  await onClearAll();
                  setConfirmClear(false);
                  setCompareIds([]);
                }}
                className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Clear All
              </button>
              <button
                onClick={() => setConfirmClear(false)}
                className="px-2.5 py-1.5 rounded-lg border border-[var(--sattva-border)] text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Search & Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[var(--sattva-text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, source, condition..."
            className="w-full pl-8 pr-3 py-2 rounded-lg border border-[var(--sattva-border)] bg-[var(--sattva-surface)] text-xs"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="px-3 py-2 rounded-lg border border-[var(--sattva-border)] bg-[var(--sattva-surface)] text-xs"
        >
          <option value="newest">Sort: Most Recent</option>
          <option value="health-desc">Sort: Highest Health %</option>
          <option value="health-asc">Sort: Lowest Health %</option>
        </select>
      </div>

      {/* Side-by-Side Comparison */}
      {compared.length === 2 && (
        <div className="rounded-xl bg-[var(--sattva-mint)] border border-[#176B52]/30 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[var(--sattva-primary)]">
              Side-by-Side Prediction Comparison
            </h2>
            <button
              onClick={() => setCompareIds([])}
              className="text-xs text-[var(--sattva-text-muted)] hover:underline cursor-pointer"
            >
              Clear selection
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {compared.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] space-y-1.5"
              >
                <div className="flex justify-between font-mono">
                  <span>{c.id}</span>
                  <span className={`font-semibold ${getConditionMeta(c.condition).textClass}`}>
                    {c.predicted_health.toFixed(2)}% ({c.condition})
                  </span>
                </div>
                <p className="text-[var(--sattva-text-muted)] font-mono">
                  Cycles: {c.inputs.charge_cycles} · Temp: {formatTemp(c.inputs.avg_temperature, settings.tempUnit)} · Age:{' '}
                  {c.inputs.age_months}mo · Fast: {c.inputs.fast_charge_share}%
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* History Table */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] p-10 text-center text-sm text-[var(--sattva-text-muted)]">
          No predictions recorded yet. Run a prediction in Manual Prediction or Built-in Dataset to populate history.
        </div>
      ) : (
        <div className="rounded-xl bg-[var(--sattva-surface)] border border-[var(--sattva-border)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--sattva-surface-alt)] border-b border-[var(--sattva-border)] text-[var(--sattva-text-muted)]">
                <tr>
                  <th className="py-3 px-3">Compare</th>
                  <th className="py-3 px-3">Prediction ID & Time</th>
                  <th className="py-3 px-3">Source</th>
                  <th className="py-3 px-3 text-right">Cycles</th>
                  <th className="py-3 px-3 text-right">Temp</th>
                  <th className="py-3 px-3 text-right">Age</th>
                  <th className="py-3 px-3 text-right">Fast</th>
                  <th className="py-3 px-3 text-right">Predicted</th>
                  <th className="py-3 px-3">Condition</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--sattva-border)]">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[var(--sattva-surface-alt)]">
                    <td className="py-2.5 px-3">
                      <input
                        type="checkbox"
                        checked={compareIds.includes(item.id)}
                        onChange={() => toggleCompare(item.id)}
                        className="accent-[#176B52] cursor-pointer"
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-mono font-semibold text-[var(--sattva-primary)]">{item.id}</div>
                      <div className="text-[11px] text-[var(--sattva-text-muted)]">
                        {new Date(item.timestamp).toLocaleString()}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">{item.source}</td>
                    <td className="py-2.5 px-3 font-mono text-right tabular-nums">{item.inputs.charge_cycles}</td>
                    <td className="py-2.5 px-3 font-mono text-right tabular-nums">
                      {formatTemp(item.inputs.avg_temperature, settings.tempUnit)}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-right tabular-nums">{item.inputs.age_months}mo</td>
                    <td className="py-2.5 px-3 font-mono text-right tabular-nums">{item.inputs.fast_charge_share}%</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-right tabular-nums text-[var(--sattva-primary)]">
                      {item.predicted_health.toFixed(2)}%
                    </td>
                    <td className={`py-2.5 px-3 font-semibold ${getConditionMeta(item.condition).textClass}`}>
                      {item.condition}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap space-x-2">
                      <button
                        onClick={() => handleReportForRecord(item)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--sattva-border)] hover:bg-[var(--sattva-surface-alt)] text-[11px] cursor-pointer"
                        title="Generate A4 PDF Report"
                      >
                        <FileText className="w-3 h-3" />
                        PDF
                      </button>
                      <button
                        onClick={() => onDeleteItem(item.id)}
                        className="inline-flex items-center px-2 py-1 rounded text-red-600 dark:text-red-400 hover:bg-red-500/10 text-[11px] cursor-pointer"
                        title="Delete record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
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
