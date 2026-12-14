# SATTVA (सत्त्व) — THE ESSENCE OF BATTERY HEALTH

> **Case Study 175** · Machine Learning Fundamentals · Module IX – Neural Networks & Model Deployment Basics · Course Outcome: CO5  
> **Developer:** Akhila Anish Das

## Overview
SATTVA is a smartphone battery intelligence platform built with **Python, Streamlit, Pandas, NumPy, Scikit-Learn (`MLPRegressor`), Plotly, Matplotlib, ReportLab, and SQLite**. It estimates smartphone battery health from usage patterns, simulates 0–1,000 cycle What-If curves, validates and predicts uploaded CSV batches, logs history in SQLite, and generates branded A4 PDF reports.

## Key Features
- **Three Unified Input Methods:** Built-in 800-record synthetic dataset, CSV Upload & Batch Prediction Studio, and Manual Prediction form.
- **Scikit-Learn Neural Network:** `MLPRegressor(hidden_layer_sizes=(64, 32), activation="relu", solver="adam", early_stopping=True)` with `StandardScaler` fit strictly on the 80% training split.
- **What-If Charge Cycles (0–1,000):** Native `st.line_chart` + multi-scenario Plotly comparison generated directly by the trained model.
- **ReportLab A4 PDF Reports:** Individual, Batch, and Dataset Analysis reports.
- **SQLite History & SATTVA AI:** Persistent history with optional Gemini API integration and genuine rule-based fallback.

## Running on macOS (VS Code Terminal)
```bash
cd SATTVA
python3 -m venv venv
source venv/bin/activate
python3 -m pip install --upgrade pip
python3 -m pip install -r requirements.txt
python3 train_model.py
streamlit run app.py
```

## Running Automated Tests
```bash
pytest tests/
```
