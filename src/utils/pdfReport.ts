import { jsPDF } from 'jspdf';
import type {
  BatchSessionSummary,
  BatteryDatasetRecord,
  ModelEvaluationMetrics,
  PredictionResult,
  RecommendationItem,
} from '../ml/types.ts';

function drawSattvaHeader(doc: jsPDF, title: string, reportId: string, subtitle: string) {
  const pageW = doc.internal.pageSize.getWidth();
  // Deep Forest Green Header Banner
  doc.setFillColor(16, 45, 39); // #102D27
  doc.rect(0, 0, pageW, 38, 'F');

  // Champagne Gold Accent Rule
  doc.setFillColor(213, 182, 111); // #D5B66F
  doc.rect(0, 38, pageW, 1.5, 'F');

  doc.setTextColor(250, 249, 244);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('SATTVA', 16, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(213, 182, 111);
  doc.text('THE ESSENCE OF BATTERY HEALTH', 16, 22);

  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 16, 31);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(184, 214, 195);
  doc.text(`Report ID: ${reportId}`, pageW - 16, 15, { align: 'right' });
  doc.text(new Date().toLocaleString(), pageW - 16, 21, { align: 'right' });
  doc.text(subtitle, pageW - 16, 31, { align: 'right' });
}

function drawFooters(doc: jsPDF) {
  const pageCount = doc.getNumberOfPages();
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(220, 233, 223);
    doc.line(16, pageH - 18, pageW - 16, pageH - 18);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(117, 130, 123);
    doc.text('Powered by Machine Learning · Built with Python & Streamlit | © 2026 SATTVA. All Rights Reserved.', 16, pageH - 12);
    doc.text(`Made with care in India By Akhila · Page ${i} of ${pageCount}`, pageW - 16, pageH - 12, {
      align: 'right',
    });
  }
}

function addSectionTitle(doc: jsPDF, text: string, y: number): number {
  if (y > 260) {
    doc.addPage();
    y = 22;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(23, 107, 82); // #176B52
  doc.text(text, 16, y);
  doc.setDrawColor(213, 182, 111);
  doc.line(16, y + 2, 194, y + 2);
  return y + 9;
}

export function generateIndividualPdfReport(params: {
  prediction: PredictionResult;
  recommendations: RecommendationItem[];
  whatIfPoints: Array<{ charge_cycles: number; predicted_health: number }>;
  metrics: ModelEvaluationMetrics;
  datasetCount: number;
}): { filename: string; reportId: string } {
  const { prediction, recommendations, whatIfPoints, metrics, datasetCount } = params;
  const reportId = `SAT-IND-${Date.now().toString(36).toUpperCase()}`;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  drawSattvaHeader(
    doc,
    'Individual Battery Health Diagnostic Report',
    reportId,
    'Case Study 175 · MLPRegressor Intelligence'
  );

  let y = 50;

  // Prediction Highlight Box
  doc.setFillColor(250, 249, 244);
  doc.setDrawColor(220, 233, 223);
  doc.roundedRect(16, y, 178, 34, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(117, 130, 123);
  doc.text('ESTIMATED BATTERY HEALTH', 22, y + 9);

  doc.setFontSize(26);
  doc.setTextColor(16, 45, 39);
  doc.text(`${prediction.predicted_health.toFixed(2)}%`, 22, y + 22);

  doc.setFontSize(12);
  doc.setTextColor(23, 107, 82);
  doc.text(`Condition: ${prediction.condition}`, 86, y + 17);

  // Visual battery bar inside PDF
  doc.setFillColor(225, 238, 229);
  doc.roundedRect(86, y + 21, 95, 6, 1.5, 1.5, 'F');
  doc.setFillColor(23, 107, 82);
  doc.roundedRect(86, y + 21, (95 * Math.min(100, Math.max(0, prediction.predicted_health))) / 100, 6, 1.5, 1.5, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(117, 130, 123);
  doc.text(`Prediction ID: ${prediction.id} · Source: ${prediction.source}`, 22, y + 30);

  y += 44;

  // Input Details Table
  y = addSectionTitle(doc, '1. Smartphone Diagnostic Input Parameters', y);
  const rows = [
    ['Charge Cycles', `${prediction.inputs.charge_cycles} cycles`, 'Smartphone Age', `${prediction.inputs.age_months.toFixed(1)} months`],
    ['Average Temperature', `${prediction.inputs.avg_temperature.toFixed(1)} °C`, 'Fast-Charge Share', `${prediction.inputs.fast_charge_share.toFixed(1)} %`],
  ];
  doc.setFontSize(9.5);
  rows.forEach((r) => {
    doc.setFillColor(250, 249, 244);
    doc.rect(16, y - 4, 178, 9, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(37, 45, 42);
    doc.text(r[0], 20, y + 2);
    doc.text(r[2], 108, y + 2);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(23, 107, 82);
    doc.text(r[1], 65, y + 2);
    doc.text(r[3], 155, y + 2);
    y += 10;
  });

  y += 4;
  y = addSectionTitle(doc, '2. Diagnostic Interpretation', y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(37, 45, 42);
  const expLines = doc.splitTextToSize(prediction.explanation, 176);
  doc.text(expLines, 16, y);
  y += expLines.length * 5 + 6;

  // What-If Vector Chart (0 - 1,000 Charge Cycles)
  y = addSectionTitle(doc, '3. What-If Analysis: Predicted Health Across 0–1,000 Charge Cycles', y);
  const chartX = 26;
  const chartY = y + 2;
  const chartW = 158;
  const chartH = 42;

  doc.setFillColor(250, 249, 244);
  doc.setDrawColor(220, 233, 223);
  doc.rect(chartX, chartY, chartW, chartH, 'FD');

  doc.setFontSize(7.5);
  doc.setTextColor(117, 130, 123);
  [50, 75, 100].forEach((val) => {
    const py = chartY + chartH - ((val - 45) / 57) * chartH;
    doc.line(chartX, py, chartX + chartW, py);
    doc.text(`${val}%`, chartX - 8, py + 2);
  });
  [0, 250, 500, 750, 1000].forEach((cyc) => {
    const px = chartX + (cyc / 1000) * chartW;
    doc.text(`${cyc}`, px, chartY + chartH + 5, { align: 'center' });
  });

  doc.setDrawColor(23, 107, 82);
  doc.setLineWidth(0.7);
  for (let i = 1; i < whatIfPoints.length; i++) {
    const p1 = whatIfPoints[i - 1];
    const p2 = whatIfPoints[i];
    const x1 = chartX + (p1.charge_cycles / 1000) * chartW;
    const y1 = chartY + chartH - ((Math.max(45, Math.min(102, p1.predicted_health)) - 45) / 57) * chartH;
    const x2 = chartX + (p2.charge_cycles / 1000) * chartW;
    const y2 = chartY + chartH - ((Math.max(45, Math.min(102, p2.predicted_health)) - 45) / 57) * chartH;
    doc.line(x1, y1, x2, y2);
  }
  doc.setLineWidth(0.2);

  y = chartY + chartH + 14;

  // Recommendations
  y = addSectionTitle(doc, '4. Personalised Battery Care Recommendations', y);
  doc.setFontSize(9);
  recommendations.forEach((rec) => {
    if (y > 258) {
      doc.addPage();
      y = 22;
    }
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(16, 45, 39);
    doc.text(`[${rec.priority} Priority] ${rec.title}`, 16, y);
    y += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(37, 45, 42);
    const body = doc.splitTextToSize(`${rec.reason} Action: ${rec.action}`, 176);
    doc.text(body, 16, y);
    y += body.length * 4.2 + 4;
  });

  // Model & Methodology + Disclaimer
  y = addSectionTitle(doc, '5. Model Information, Dataset & Limitations', y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(37, 45, 42);
  const modelNotes = [
    `Model: ${metrics.architecture.algorithm} | Hidden Layers: (${metrics.architecture.hiddenLayerSizes.join(', ')}) | Activation: ${metrics.architecture.activation.toUpperCase()} | Early Stopping: Enabled`,
    `Evaluation (80:20 Test Split, n=${metrics.testCount}): Test MAE = ${metrics.mae.toFixed(2)}% | RMSE = ${metrics.rmse.toFixed(2)}% | R² = ${metrics.r2.toFixed(4)}`,
    `Training Dataset: ${datasetCount} synthetic smartphone diagnostic records (battery_data.csv). StandardScaler fit strictly on training fold.`,
    `Disclaimer: SATTVA provides machine learning estimates based on synthetic diagnostic data. Results are not direct physical cell measurements, and care recommendations cannot reverse existing chemical degradation.`,
  ];
  modelNotes.forEach((line) => {
    if (y > 268) {
      doc.addPage();
      y = 22;
    }
    const wrapped = doc.splitTextToSize(line, 176);
    doc.text(wrapped, 16, y);
    y += wrapped.length * 4.4 + 2.5;
  });

  drawFooters(doc);
  const filename = `${reportId}_SATTVA_Battery_Report.pdf`;
  doc.save(filename);
  return { filename, reportId };
}

export function generateBatchPdfReport(params: {
  batch: BatchSessionSummary;
  metrics: ModelEvaluationMetrics;
}): { filename: string; reportId: string } {
  const { batch, metrics } = params;
  const reportId = `SAT-BAT-${Date.now().toString(36).toUpperCase()}`;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  drawSattvaHeader(
    doc,
    'Batch Smartphone Battery Health Assessment',
    reportId,
    `File: ${batch.filename}`
  );

  let y = 48;
  y = addSectionTitle(doc, '1. Batch Processing Overview', y);

  doc.setFontSize(9.5);
  const summaryRows = [
    ['Uploaded Filename', batch.filename, 'Total Uploaded Rows', `${batch.totalRows}`],
    ['Valid Predicted Rows', `${batch.validCount}`, 'Invalid / Skipped Rows', `${batch.invalidCount}`],
    ['Average Predicted Health', `${batch.avgPredictedHealth.toFixed(2)}%`, 'Health Range (Min–Max)', `${batch.minPredictedHealth.toFixed(1)}% – ${batch.maxPredictedHealth.toFixed(1)}%`],
    ['Condition Breakdown', `Exc: ${batch.conditionCounts.Excellent} | Good: ${batch.conditionCounts.Good} | Fair: ${batch.conditionCounts.Fair} | Poor: ${batch.conditionCounts.Poor}`, 'Model Test MAE', `${metrics.mae.toFixed(2)} pts`],
  ];

  summaryRows.forEach((r) => {
    doc.setFillColor(250, 249, 244);
    doc.rect(16, y - 4, 178, 8.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(37, 45, 42);
    doc.text(r[0], 18, y + 1.5);
    doc.text(r[2], 108, y + 1.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(23, 107, 82);
    doc.text(String(r[1]).slice(0, 34), 60, y + 1.5);
    doc.text(String(r[3]), 152, y + 1.5);
    y += 9.5;
  });

  y += 4;
  y = addSectionTitle(doc, `2. Valid Individual Prediction Results (${batch.results.length} records)`, y);

  const drawTableHeader = (currY: number) => {
    doc.setFillColor(16, 45, 39);
    doc.rect(16, currY - 4, 178, 7.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text('Row', 18, currY + 1);
    doc.text('Cycles', 34, currY + 1);
    doc.text('Temp (°C)', 56, currY + 1);
    doc.text('Age (mo)', 82, currY + 1);
    doc.text('Fast (%)', 106, currY + 1);
    doc.text('Predicted Health', 132, currY + 1);
    doc.text('Condition', 168, currY + 1);
    return currY + 8;
  };

  y = drawTableHeader(y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);

  batch.results.forEach((row, idx) => {
    if (y > 270) {
      doc.addPage();
      y = drawTableHeader(20);
    }
    if (idx % 2 === 0) {
      doc.setFillColor(250, 249, 244);
      doc.rect(16, y - 3.5, 178, 6.2, 'F');
    }
    doc.setTextColor(37, 45, 42);
    doc.text(String(row.row_number), 18, y + 0.8);
    doc.text(String(row.charge_cycles), 34, y + 0.8);
    doc.text(row.avg_temperature.toFixed(1), 56, y + 0.8);
    doc.text(row.age_months.toFixed(1), 82, y + 0.8);
    doc.text(row.fast_charge_share.toFixed(1), 106, y + 0.8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(23, 107, 82);
    doc.text(`${row.predicted_health.toFixed(2)}%`, 132, y + 0.8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(37, 45, 42);
    doc.text(row.condition, 168, y + 0.8);
    y += 6.2;
  });

  if (batch.invalidRecords.length > 0) {
    y += 6;
    y = addSectionTitle(doc, `3. Validation Error Summary (${batch.invalidRecords.length} invalid records)`, y);
    doc.setFontSize(8.2);
    batch.invalidRecords.slice(0, 40).forEach((err) => {
      if (y > 268) {
        doc.addPage();
        y = 22;
      }
      const text = `Row ${err.rowIndex}: ${err.reasons.join('; ')}`;
      const lines = doc.splitTextToSize(text, 176);
      doc.text(lines, 16, y);
      y += lines.length * 4 + 1.5;
    });
  }

  y += 6;
  y = addSectionTitle(doc, 'Model & Disclaimer', y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const disc = doc.splitTextToSize(
    `Predictions generated by trained ${metrics.architecture.algorithm} (Test MAE: ${metrics.mae.toFixed(2)}%, R²: ${metrics.r2.toFixed(4)}). Uploading a CSV does not retrain the model. Estimates are derived from synthetic training data and are not physical measurements.`,
    176
  );
  doc.text(disc, 16, y);

  drawFooters(doc);
  const filename = `${reportId}_SATTVA_Batch_Report.pdf`;
  doc.save(filename);
  return { filename, reportId };
}

export function generateDatasetPdfReport(params: {
  dataset: BatteryDatasetRecord[];
  metrics: ModelEvaluationMetrics;
}): { filename: string; reportId: string } {
  const { dataset, metrics } = params;
  const reportId = `SAT-DAT-${Date.now().toString(36).toUpperCase()}`;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  drawSattvaHeader(
    doc,
    'Synthetic Dataset & Model Evaluation Report',
    reportId,
    `n = ${dataset.length} Diagnostic Records`
  );

  let y = 48;
  y = addSectionTitle(doc, '1. Dataset Overview & Synthetic Disclosure', y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(37, 45, 42);
  const intro = doc.splitTextToSize(
    `SATTVA uses a reproducible synthetic smartphone battery diagnostics dataset (battery_data.csv) generated with NumPy-style Gaussian noise and non-linear electrochemical degradation physics (seed=42, ${dataset.length} records, 0 missing values). Synthetic records are not physical device logs.`,
    176
  );
  doc.text(intro, 16, y);
  y += intro.length * 4.8 + 6;

  y = addSectionTitle(doc, '2. Descriptive Statistics', y);
  const statsFor = (arr: number[]) => {
    const sorted = [...arr].sort((a, b) => a - b);
    const mean = arr.reduce((s, v) => s + v, 0) / arr.length;
    const min = sorted[0];
    const max = sorted[sorted.length - 1];
    const median = sorted[Math.floor(sorted.length / 2)];
    return { mean, min, median, max };
  };

  const statRows = [
    ['charge_cycles', statsFor(dataset.map((d) => d.charge_cycles))],
    ['avg_temperature (°C)', statsFor(dataset.map((d) => d.avg_temperature))],
    ['age_months', statsFor(dataset.map((d) => d.age_months))],
    ['fast_charge_share (%)', statsFor(dataset.map((d) => d.fast_charge_share))],
    ['battery_health (%)', statsFor(dataset.map((d) => d.battery_health))],
  ] as const;

  doc.setFillColor(16, 45, 39);
  doc.rect(16, y - 4, 178, 7.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text('Feature', 18, y + 1);
  doc.text('Mean', 78, y + 1);
  doc.text('Min', 110, y + 1);
  doc.text('Median', 138, y + 1);
  doc.text('Max', 170, y + 1);
  y += 8;

  doc.setFont('helvetica', 'normal');
  statRows.forEach(([name, st], idx) => {
    if (idx % 2 === 0) {
      doc.setFillColor(250, 249, 244);
      doc.rect(16, y - 3.5, 178, 7, 'F');
    }
    doc.setTextColor(37, 45, 42);
    doc.text(name, 18, y + 1);
    doc.text(st.mean.toFixed(2), 78, y + 1);
    doc.text(st.min.toFixed(2), 110, y + 1);
    doc.text(st.median.toFixed(2), 138, y + 1);
    doc.text(st.max.toFixed(2), 170, y + 1);
    y += 7;
  });

  y += 6;
  y = addSectionTitle(doc, '3. MLPRegressor Model Evaluation (80:20 Test Split)', y);
  doc.setFontSize(9.5);
  const evalRows = [
    ['Mean Absolute Error (MAE)', `${metrics.mae.toFixed(4)} % pts`],
    ['Mean Squared Error (MSE)', `${metrics.mse.toFixed(4)}`],
    ['Root Mean Squared Error (RMSE)', `${metrics.rmse.toFixed(4)} % pts`],
    ['R² Coefficient of Determination', `${metrics.r2.toFixed(4)}`],
    ['Hidden Layers & Solver', `(${metrics.architecture.hiddenLayerSizes.join(', ')}) · ${metrics.architecture.solver.toUpperCase()} · ${metrics.architecture.activation.toUpperCase()}`],
    ['Early Stopping & Epochs', `Enabled · Stopped at Epoch ${metrics.epochsTrained} / ${metrics.architecture.maxIter}`],
  ];
  evalRows.forEach(([k, v]) => {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(37, 45, 42);
    doc.text(k, 18, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(23, 107, 82);
    doc.text(v, 95, y);
    y += 6.5;
  });

  drawFooters(doc);
  const filename = `${reportId}_SATTVA_Dataset_Analysis.pdf`;
  doc.save(filename);
  return { filename, reportId };
}
