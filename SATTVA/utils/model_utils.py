"""Training, evaluation, and Joblib persistence for SATTVA MLPRegressor."""

from datetime import datetime, timezone
import json
from pathlib import Path
from typing import Any, Dict, Tuple

import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPRegressor
from sklearn.preprocessing import StandardScaler

from utils.data_generator import load_or_create_dataset
from utils.preprocessing import FEATURE_COLUMNS, TARGET_COLUMN, prepare_features

MODELS_DIR = Path("models")
MODEL_PATH = MODELS_DIR / "battery_health_model.pkl"
SCALER_PATH = MODELS_DIR / "scaler.pkl"
METADATA_PATH = MODELS_DIR / "model_metadata.json"


def train_and_save_model(
    dataset_path: str | Path = "battery_data.csv",
    random_state: int = 42,
) -> Dict[str, Any]:
    """Train MLPRegressor on 80:20 split with StandardScaler and early_stopping=True."""
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    df = load_or_create_dataset(dataset_path)

    X = prepare_features(df)
    y = df[TARGET_COLUMN].to_numpy(dtype=float)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=random_state
    )

    # Fit StandardScaler strictly on training fold to prevent data leakage
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    model = MLPRegressor(
        hidden_layer_sizes=(64, 32),
        activation="relu",
        solver="adam",
        alpha=0.001,
        learning_rate_init=0.005,
        max_iter=500,
        early_stopping=True,
        validation_fraction=0.1,
        n_iter_no_change=20,
        tol=1e-4,
        random_state=random_state,
    )
    model.fit(X_train_scaled, y_train)

    y_pred = np.clip(model.predict(X_test_scaled), 0.0, 100.0)

    mae = float(mean_absolute_error(y_test, y_pred))
    mse = float(mean_squared_error(y_test, y_pred))
    rmse = float(np.sqrt(mse))
    r2 = float(r2_score(y_test, y_pred))

    joblib.dump(model, MODEL_PATH)
    joblib.dump(scaler, SCALER_PATH)

    metadata: Dict[str, Any] = {
        "model_type": "MLPRegressor",
        "hidden_layer_sizes": list(model.hidden_layer_sizes),
        "activation": model.activation,
        "solver": model.solver,
        "early_stopping": bool(model.early_stopping),
        "validation_fraction": float(model.validation_fraction),
        "random_state": int(random_state),
        "max_iter": int(model.max_iter),
        "n_iter_": int(model.n_iter_),
        "feature_order": FEATURE_COLUMNS,
        "train_samples": int(len(X_train)),
        "test_samples": int(len(X_test)),
        "total_samples": int(len(df)),
        "metrics": {
            "mae": round(mae, 4),
            "mse": round(mse, 4),
            "rmse": round(rmse, 4),
            "r2": round(r2, 4),
        },
        "loss_curve": [round(float(v), 5) for v in getattr(model, "loss_curve_", [])],
        "validation_scores": [
            round(float(v), 5) for v in getattr(model, "validation_scores_", [])
        ],
        "test_actual": [round(float(v), 2) for v in y_test],
        "test_predicted": [round(float(v), 2) for v in y_pred],
        "trained_at": datetime.now(timezone.utc).isoformat(),
    }

    with open(METADATA_PATH, "w", encoding="utf-8") as fh:
        json.dump(metadata, fh, indent=2)

    return metadata


def model_artifacts_exist() -> bool:
    return MODEL_PATH.exists() and SCALER_PATH.exists() and METADATA_PATH.exists()


def load_model_artifacts() -> Tuple[MLPRegressor, StandardScaler, Dict[str, Any]]:
    if not model_artifacts_exist():
        raise FileNotFoundError(
            "Trained model files are missing. Run `python3 train_model.py` first to train and save the MLPRegressor."
        )
    model = joblib.load(MODEL_PATH)
    scaler = joblib.load(SCALER_PATH)
    with open(METADATA_PATH, "r", encoding="utf-8") as fh:
        metadata = json.load(fh)
    return model, scaler, metadata
