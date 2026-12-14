"""Unified prediction engine shared across Manual Input, Built-in Dataset, CSV Upload, and What-If."""

from datetime import datetime, timezone
from typing import Any, Dict, List
import uuid

import numpy as np
import pandas as pd

from utils.data_generator import classify_battery_health
from utils.model_utils import load_model_artifacts
from utils.preprocessing import prepare_features


def validate_single_input(
    charge_cycles: float,
    avg_temperature: float,
    age_months: float,
    fast_charge_share: float,
) -> List[str]:
    errors: List[str] = []
    if not (0 <= charge_cycles <= 1500):
        errors.append("Charge cycles must be between 0 and 1,500.")
    if not (15 <= avg_temperature <= 50):
        errors.append("Average temperature must be between 15°C and 50°C.")
    if not (0 <= age_months <= 48):
        errors.append("Smartphone age must be between 0 and 48 months.")
    if not (0 <= fast_charge_share <= 100):
        errors.append("Fast-charge share must be between 0% and 100%.")
    return errors


def predict_single(
    charge_cycles: float,
    avg_temperature: float,
    age_months: float,
    fast_charge_share: float,
    source: str = "Manual Input",
) -> Dict[str, Any]:
    errors = validate_single_input(charge_cycles, avg_temperature, age_months, fast_charge_share)
    if errors:
        raise ValueError(" ".join(errors))

    model, scaler, metadata = load_model_artifacts()
    df_row = pd.DataFrame(
        [
            {
                "charge_cycles": float(charge_cycles),
                "avg_temperature": float(avg_temperature),
                "age_months": float(age_months),
                "fast_charge_share": float(fast_charge_share),
            }
        ]
    )
    X_scaled = scaler.transform(prepare_features(df_row))
    raw_pred = float(model.predict(X_scaled)[0])
    predicted_health = round(float(np.clip(raw_pred, 0.0, 100.0)), 2)
    condition = classify_battery_health(predicted_health)

    return {
        "prediction_id": f"PRED-{uuid.uuid4().hex[:8].upper()}",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "source": source,
        "charge_cycles": float(charge_cycles),
        "avg_temperature": float(avg_temperature),
        "age_months": float(age_months),
        "fast_charge_share": float(fast_charge_share),
        "predicted_health": predicted_health,
        "condition": condition,
        "model_name": metadata.get("model_type", "MLPRegressor"),
        "test_mae": metadata.get("metrics", {}).get("mae", 0.0),
    }


def predict_batch(df_valid: pd.DataFrame) -> pd.DataFrame:
    """Run batch predictions using the exact same scaler and trained MLPRegressor."""
    model, scaler, _ = load_model_artifacts()
    X_scaled = scaler.transform(prepare_features(df_valid))
    preds = np.round(np.clip(model.predict(X_scaled), 0.0, 100.0), 2)

    out = df_valid.copy()
    out["predicted_health"] = preds
    out["condition"] = [classify_battery_health(float(v)) for v in preds]
    return out


def predict_what_if_curve(
    age_months: float,
    avg_temperature: float,
    fast_charge_share: float,
    step: int = 10,
) -> pd.DataFrame:
    """Predict battery health across charge cycles 0 to 1,000 using the trained MLPRegressor."""
    model, scaler, _ = load_model_artifacts()
    cycles = list(range(0, 1001, step))
    df_grid = pd.DataFrame(
        {
            "charge_cycles": cycles,
            "avg_temperature": [float(avg_temperature)] * len(cycles),
            "age_months": [float(age_months)] * len(cycles),
            "fast_charge_share": [float(fast_charge_share)] * len(cycles),
        }
    )
    X_scaled = scaler.transform(prepare_features(df_grid))
    preds = np.round(np.clip(model.predict(X_scaled), 0.0, 100.0), 2)
    df_grid["predicted_health"] = preds
    return df_grid
