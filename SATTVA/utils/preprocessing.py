"""Shared feature preprocessing ensuring consistent feature order and fast-charge conversion."""

import numpy as np
import pandas as pd

FEATURE_COLUMNS = [
    "charge_cycles",
    "avg_temperature",
    "age_months",
    "fast_charge_share",
]
TARGET_COLUMN = "battery_health"


def prepare_features(df: pd.DataFrame) -> np.ndarray:
    """
    Extract features in exact training order and convert fast_charge_share
    from percentage [0, 100] to fraction [0.0, 1.0].
    Never includes battery_health as an input feature.
    """
    work = df[FEATURE_COLUMNS].copy()
    work["charge_cycles"] = pd.to_numeric(work["charge_cycles"], errors="raise")
    work["avg_temperature"] = pd.to_numeric(work["avg_temperature"], errors="raise")
    work["age_months"] = pd.to_numeric(work["age_months"], errors="raise")
    work["fast_charge_share"] = pd.to_numeric(work["fast_charge_share"], errors="raise") / 100.0
    return work.to_numpy(dtype=float)


def celsius_to_fahrenheit(temp_c: float) -> float:
    return round((temp_c * 9.0 / 5.0) + 32.0, 1)


def fahrenheit_to_celsius(temp_f: float) -> float:
    return round((temp_f - 32.0) * 5.0 / 9.0, 2)
