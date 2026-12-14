import express from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import JSZip from 'jszip';

import {
  datasetToCsv,
  generateSyntheticBatteryDataset,
} from './src/ml/dataGenerator.ts';
import { trainMLPRegressor } from './src/ml/mlpRegressor.ts';
import {
  generateWhatIfCurve,
  runUnifiedPrediction,
} from './src/ml/predictionEngine.ts';
import type {
  BatteryDatasetRecord,
  BatteryDiagnosticsInput,
  InputSource,
  PredictionResult,
  TrainedMLPArtifact,
} from './src/ml/types.ts';

dotenv.config();

const ROOT_DIR = process.cwd();
const MODELS_DIR = path.join(ROOT_DIR, 'models');
const DB_DIR = path.join(ROOT_DIR, 'database');
const DATASET_PATH = path.join(ROOT_DIR, 'battery_data.csv');
const MODEL_PATH = path.join(MODELS_DIR, 'battery_health_model.json');
const HISTORY_PATH = path.join(DB_DIR, 'history.json');

function ensureDirectories() {
  if (!fs.existsSync(MODELS_DIR)) fs.mkdirSync(MODELS_DIR, { recursive: true });
  if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
}

function loadOrGenerateDataset(): BatteryDatasetRecord[] {
  ensureDirectories();
  const records = generateSyntheticBatteryDataset(800, 42);
  if (!fs.existsSync(DATASET_PATH)) {
    fs.writeFileSync(DATASET_PATH, datasetToCsv(records), 'utf-8');
  }
  return records;
}

function loadOrTrainModel(records: BatteryDatasetRecord[]): TrainedMLPArtifact {
  ensureDirectories();
  if (fs.existsSync(MODEL_PATH)) {
    try {
      const raw = fs.readFileSync(MODEL_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as TrainedMLPArtifact;
      if (parsed && parsed.weights && parsed.scaler && parsed.metrics) {
        return parsed;
      }
    } catch {
      // Fall through to retrain if file is corrupted
    }
  }
  const artifact = trainMLPRegressor(records, 42);
  fs.writeFileSync(MODEL_PATH, JSON.stringify(artifact, null, 2), 'utf-8');
  return artifact;
}

function readHistory(): PredictionResult[] {
  ensureDirectories();
  if (!fs.existsSync(HISTORY_PATH)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(HISTORY_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeHistory(items: PredictionResult[]) {
  ensureDirectories();
  fs.writeFileSync(HISTORY_PATH, JSON.stringify(items.slice(0, 500), null, 2), 'utf-8');
}

function buildRuleBasedBatteryReply(
  message: string,
  context: {
    latestPrediction?: PredictionResult | null;
    metrics: TrainedMLPArtifact['metrics'];
    datasetStats: { count: number; avgHealth: number; avgCycles: number; avgTemp: number };
    historyCount: number;
  }
): string {
  const q = message.toLowerCase();
  const latest = context.latestPrediction;

  if (q.includes('latest') || q.includes('my prediction') || q.includes('report') || q.includes('my result')) {
    if (!latest) {
      return `No prediction has been run yet in this session. Head to **Manual Prediction** or select a record in **Built-in Dataset** to generate your first MLPRegressor battery health estimate, and I can interpret it in detail.`;
    }
    return `Your latest prediction (${latest.id}, via ${latest.source}) estimated **${latest.predicted_health.toFixed(2)}% battery health** (**${latest.condition}**). Inputs were **${latest.inputs.charge_cycles} cycles**, **${latest.inputs.avg_temperature.toFixed(1)}°C** average temperature, **${latest.inputs.age_months.toFixed(1)} months** age, and **${latest.inputs.fast_charge_share.toFixed(0)}%** fast-charge share. Note that our MLPRegressor has a test MAE of **${context.metrics.mae.toFixed(2)} percentage points** and provides ML estimates rather than direct physical cell measurements.`;
  }

  if (q.includes('cycle')) {
    return `A **charging cycle** equals using 100% of a battery's capacity, even across multiple partial charges (for example, discharging 50% one day, recharging, and discharging 50% the next day = 1 full cycle). In our 800-record synthetic dataset (mean ${context.datasetStats.avgCycles.toFixed(0)} cycles), cycle count is one of the strongest predictors of lithium-ion capacity fade due to Solid Electrolyte Interphase (SEI) layer growth.`;
  }

  if (q.includes('heat') || q.includes('temperature') || q.includes('hot') || q.includes('warm')) {
    return `Excessive heat (above ~35°C) accelerates chemical side reactions inside lithium-ion cells, permanently degrading electrolyte stability and cathode integrity. Keeping average operating temperatures inside the 20–32°C comfort band helps slow future capacity loss—though cooling down cannot reverse existing chemical wear.`;
  }

  if (q.includes('fast charg') || q.includes('watt') || q.includes('pd')) {
    return `Frequent fast charging delivers higher current, which generates additional internal heat and lithium plating risk—especially when paired with warm ambient temperatures. Using fast charging selectively for urgent top-ups while relying on standard or adaptive overnight charging helps moderate long-term thermal stress.`;
  }

  if (q.includes('age') || q.includes('month') || q.includes('old')) {
    return `Smartphone age drives **calendar aging**: even when a phone is lightly cycled, lithium-ion chemistry slowly oxidises over months. Typically, devices past 24–36 months show noticeable cumulative wear alongside cycle count.`;
  }

  if (q.includes('care') || q.includes('improve') || q.includes('tips') || q.includes('protect') || q.includes('better')) {
    return `To care for remaining battery longevity:\n1. Keep the phone out of direct sunlight or dashboard heat during charging.\n2. Enable your OS 80%–85% charge limit or Adaptive Charging overnight.\n3. Reserve fast charging for when you actually need rapid turnaround.\n4. Avoid frequent 0% deep discharges.\n\nRemember: good habits slow *future* wear, while existing chemical degradation cannot be reversed by software.`;
  }

  if (q.includes('model') || q.includes('mlp') || q.includes('accuracy') || q.includes('mae')) {
    return `SATTVA runs a Scikit-Learn-equivalent **MLPRegressor** neural network with hidden layers \`(64, 32)\`, ReLU activation, Adam solver, \`StandardScaler\` preprocessing (fit strictly on the 80% training split), and \`early_stopping=True\`. On the held-out 20% test set (${context.metrics.testCount} records), it achieved **MAE = ${context.metrics.mae.toFixed(2)}%**, **RMSE = ${context.metrics.rmse.toFixed(2)}%**, and **R² = ${context.metrics.r2.toFixed(4)}**.`;
  }

  if (q.includes('battery health') || q.includes('capacity') || q.includes('what is')) {
    return `**Battery health** measures a lithium-ion battery's current maximum full-charge capacity compared to when it was brand new (100%). As health drops below 80% (Fair) or 70% (Poor), users experience shorter screen-on time and lower peak voltage stability. SATTVA estimates this percentage from usage diagnostics using its trained MLPRegressor.`;
  }

  return `I'm **SATTVA AI** (currently running in Built-in Rule-Based Assistant mode). I can explain your latest prediction (${latest ? `${latest.predicted_health.toFixed(1)}% · ${latest.condition}` : 'none yet'}), charging cycles, thermal stress, fast charging, smartphone age, or our MLPRegressor model performance (Test MAE: ${context.metrics.mae.toFixed(2)}%). Ask any battery intelligence question!`;
}

function addDirToZip(zip: JSZip, dirPath: string, zipFolder: JSZip) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === '__pycache__' || entry.name === '.DS_Store' || entry.name === 'venv') continue;
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      const sub = zipFolder.folder(entry.name);
      if (sub) addDirToZip(zip, fullPath, sub);
    } else {
      const content = fs.readFileSync(fullPath);
      zipFolder.file(entry.name, content);
    }
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  let dataset = loadOrGenerateDataset();
  let modelArtifact = loadOrTrainModel(dataset);

  const computeDatasetSummary = (rows: BatteryDatasetRecord[]) => ({
    count: rows.length,
    avgHealth: Math.round((rows.reduce((s, r) => s + r.battery_health, 0) / rows.length) * 100) / 100,
    avgCycles: Math.round((rows.reduce((s, r) => s + r.charge_cycles, 0) / rows.length) * 10) / 10,
    avgTemp: Math.round((rows.reduce((s, r) => s + r.avg_temperature, 0) / rows.length) * 10) / 10,
    avgAge: Math.round((rows.reduce((s, r) => s + r.age_months, 0) / rows.length) * 10) / 10,
    avgFastShare: Math.round((rows.reduce((s, r) => s + r.fast_charge_share, 0) / rows.length) * 10) / 10,
  });

  app.get('/api/bootstrap', (_req, res) => {
    const history = readHistory();
    const geminiConfigured = Boolean(
      process.env.GEMINI_API_KEY &&
      process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY' &&
      process.env.GEMINI_API_KEY.trim().length > 10
    );
    res.json({
      dataset,
      datasetSummary: computeDatasetSummary(dataset),
      modelArtifact: {
        version: modelArtifact.version,
        scaler: modelArtifact.scaler,
        metrics: modelArtifact.metrics,
      },
      history,
      geminiConfigured,
      streamlitAvailable: fs.existsSync(path.join(ROOT_DIR, 'SATTVA', 'app.py')),
    });
  });

  app.post('/api/predict', (req, res) => {
    try {
      const { inputs, source = 'Manual Input', saveToHistory = true } = req.body as {
        inputs: BatteryDiagnosticsInput;
        source?: InputSource;
        saveToHistory?: boolean;
      };
      const result = runUnifiedPrediction(modelArtifact, inputs, source);
      if (saveToHistory) {
        const existing = readHistory();
        writeHistory([result, ...existing]);
      }
      res.json({ result });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid prediction input' });
    }
  });

  app.post('/api/predict-batch', (req, res) => {
    try {
      const { rows } = req.body as { rows: BatteryDiagnosticsInput[] };
      if (!Array.isArray(rows) || rows.length === 0) {
        return res.status(400).json({ error: 'No valid records provided for batch prediction.' });
      }
      const predictions = rows.map((row) =>
        runUnifiedPrediction(modelArtifact, row, 'CSV Upload')
      );
      res.json({ predictions });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Batch prediction failed' });
    }
  });

  app.post('/api/what-if', (req, res) => {
    try {
      const { age_months, avg_temperature, fast_charge_share, step = 10 } = req.body as {
        age_months: number;
        avg_temperature: number;
        fast_charge_share: number;
        step?: number;
      };
      const curve = generateWhatIfCurve(
        modelArtifact,
        Number(age_months),
        Number(avg_temperature),
        Number(fast_charge_share),
        Number(step)
      );
      res.json({ curve });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'What-If generation failed' });
    }
  });

  app.post('/api/model/retrain', (_req, res) => {
    try {
      dataset = loadOrGenerateDataset();
      modelArtifact = trainMLPRegressor(dataset, 42);
      fs.writeFileSync(MODEL_PATH, JSON.stringify(modelArtifact, null, 2), 'utf-8');
      res.json({
        modelArtifact: {
          version: modelArtifact.version,
          scaler: modelArtifact.scaler,
          metrics: modelArtifact.metrics,
        },
      });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Model retraining failed' });
    }
  });

  app.get('/api/history', (_req, res) => {
    res.json({ history: readHistory() });
  });

  app.delete('/api/history/:id', (req, res) => {
    const existing = readHistory();
    const filtered = existing.filter((item) => item.id !== req.params.id);
    writeHistory(filtered);
    res.json({ history: filtered });
  });

  app.delete('/api/history', (_req, res) => {
    writeHistory([]);
    res.json({ history: [] });
  });

  app.post('/api/ai/chat', async (req, res) => {
    const { message, historyMessages = [], latestPrediction } = req.body as {
      message: string;
      historyMessages?: Array<{ role: 'user' | 'assistant'; content: string }>;
      latestPrediction?: PredictionResult | null;
    };

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required.' });
    }

    const summary = computeDatasetSummary(dataset);
    const savedHistory = readHistory();
    const activeLatest = latestPrediction || savedHistory[0] || null;
    const apiKey = process.env.GEMINI_API_KEY;
    const hasRealKey =
      Boolean(apiKey) && apiKey !== 'MY_GEMINI_API_KEY' && (apiKey?.trim().length ?? 0) > 10;

    if (hasRealKey) {
      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });

        const systemInstruction = `You are SATTVA AI — "Your Intelligent Battery Companion" inside SATTVA (सत्त्व · The Essence of Battery Health), a smartphone battery health estimation platform built with an MLPRegressor neural network.
Keep answers concise, scientifically accurate, approachable, and structured in clean markdown.
Never claim that software recommendations can reverse existing chemical battery degradation, and never claim ML predictions are direct physical cell measurements.

LIVE SESSION CONTEXT:
- Model: ${modelArtifact.metrics.architecture.algorithm}, hidden layers ${JSON.stringify(modelArtifact.metrics.architecture.hiddenLayerSizes)}, early_stopping=True
- Test Evaluation Metrics (real 80:20 split on ${summary.count} synthetic records): MAE=${modelArtifact.metrics.mae.toFixed(2)}%, RMSE=${modelArtifact.metrics.rmse.toFixed(2)}%, R²=${modelArtifact.metrics.r2.toFixed(4)}
- Synthetic Dataset Averages: Avg Health=${summary.avgHealth}%, Avg Cycles=${summary.avgCycles}, Avg Temp=${summary.avgTemp}°C
- Stored Prediction History Count: ${savedHistory.length}
- Latest Prediction: ${
          activeLatest
            ? `${activeLatest.predicted_health.toFixed(2)}% (${activeLatest.condition}) via ${activeLatest.source} | Cycles=${activeLatest.inputs.charge_cycles}, Temp=${activeLatest.inputs.avg_temperature}°C, Age=${activeLatest.inputs.age_months}mo, FastCharge=${activeLatest.inputs.fast_charge_share}%`
            : 'None recorded yet in current session'
        }`;

        const recentTurns = historyMessages
          .slice(-6)
          .map((m) => `${m.role === 'user' ? 'User' : 'SATTVA AI'}: ${m.content}`)
          .join('\n');

        const prompt = recentTurns
          ? `Conversation so far:\n${recentTurns}\n\nUser: ${message}`
          : message;

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction,
          },
        });

        const replyText = response.text?.trim();
        if (replyText) {
          return res.json({ reply: replyText, mode: 'gemini' as const });
        }
      } catch (err) {
        console.warn('Gemini API unavailable, falling back to rule-based assistant:', err);
      }
    }

    const fallbackReply = buildRuleBasedBatteryReply(message, {
      latestPrediction: activeLatest,
      metrics: modelArtifact.metrics,
      datasetStats: summary,
      historyCount: savedHistory.length,
    });
    return res.json({ reply: fallbackReply, mode: 'rule-based' as const });
  });

  app.get('/api/download/streamlit-project', async (_req, res) => {
    const sattvaDir = path.join(ROOT_DIR, 'SATTVA');
    if (!fs.existsSync(sattvaDir)) {
      return res.status(404).json({ error: 'SATTVA Python project folder not found.' });
    }
    try {
      const zip = new JSZip();
      const rootFolder = zip.folder('SATTVA');
      if (rootFolder) {
        addDirToZip(zip, sattvaDir, rootFolder);
      }
      const buffer = await zip.generateAsync({ type: 'nodebuffer' });
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="SATTVA_Streamlit_Project.zip"');
      res.send(buffer);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to package ZIP' });
    }
  });

  // Vite middleware in dev, static dist in prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(ROOT_DIR, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(ROOT_DIR, 'dist', 'index.html'));
    });
  }

const PORT = Number(process.env.PORT || 3000);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`SATTVA Server running on port http://localhost:${PORT}`);
});

}

startServer();
