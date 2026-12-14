"""Synthetic smartphone battery diagnostic dataset generator (reproducible seed=42)."""

from pathlib import Path
import numpy as np
import pandas as pd

REQUIRED_COLUMNS = [
    "charge_cycles",
    "avg_temperature",
    "age_months",
    "fast_charge_share",
    "battery_health",
]


def classify_battery_health(health: float) -> str:
    if health >= 90.0:
        return "Excellent"
    if health >= 80.0:
        return "Good"
    if health >= 70.0:
        return "Fair"
    return "Poor"


def generate_synthetic_battery_dataset(n_records: int = 800, seed: int = 42) -> pd.DataFrame:
    """Generate ~800 realistic synthetic smartphone battery diagnostic records."""
    rng = np.random.default_rng(seed)

    age_months = np.round(np.clip(rng.uniform(0.5, 48.0, size=n_records), 0.5, 48.0), 1)
    avg_cycles_per_month = rng.uniform(14.0, 33.0, size=n_records)
    raw_cycles = age_months * avg_cycles_per_month + rng.normal(0.0, 55.0, size=n_records)
    charge_cycles = np.round(np.clip(raw_cycles, 5, 1500)).astype(int)

    heat_spikes = np.where(rng.random(n_records) > 0.88, 6.5, 0.0)
    raw_temp = 28.5 + rng.normal(0.0, 6.2, size=n_records) + heat_spikes
    avg_temperature = np.round(np.clip(raw_temp, 15.0, 50.0), 1)

    fast_charge_share = np.round(np.clip(rng.uniform(0.0, 100.0, size=n_records), 0.0, 100.0), 1)
    fast_frac = fast_charge_share / 100.0

    cycle_wear = 0.0155 * charge_cycles + 0.19 * np.sqrt(charge_cycles)
    thermal_excess = np.maximum(0.0, avg_temperature - 27.0)
    thermal_wear = 0.032 * np.power(thermal_excess, 1.48) * (0.4 + age_months / 36.0)
    cold_stress = np.maximum(0.0, 20.0 - avg_temperature) * 0.14
    calendar_wear = 0.14 * age_months + 0.0018 * np.power(age_months, 1.45)
    fast_charge_wear = (
        (2.4 * fast_frac + 3.2 * np.power(fast_frac, 1.6))
        * (0.35 + charge_cycles / 950.0)
        * (1.0 + np.maximum(0.0, avg_temperature - 30.0) * 0.035)
    )
    noise = rng.normal(0.0, 1.35, size=n_records)

    raw_health = (
        100.0
        - cycle_wear
        - thermal_wear
        - cold_stress
        - calendar_wear
        - fast_charge_wear
        + noise
    )
    battery_health = np.round(np.clip(raw_health, 50.0, 100.0), 2)

    df = pd.DataFrame(
        {
            "charge_cycles": charge_cycles,
            "avg_temperature": avg_temperature,
            "age_months": age_months,
            "fast_charge_share": fast_charge_share,
            "battery_health": battery_health,
        }
    )
    return df


def save_dataset(df: pd.DataFrame, output_path: str | Path = "battery_data.csv") -> Path:
    path = Path(output_path)
    df.to_csv(path, index=False)
    return path


def load_or_create_dataset(csv_path: str | Path = "battery_data.csv") -> pd.DataFrame:
    path = Path(csv_path)
    if path.exists():
        df = pd.read_csv(path)
        if set(REQUIRED_COLUMNS).issubset(df.columns) and len(df) >= 100:
            return df[REQUIRED_COLUMNS].copy()
    df = generate_synthetic_battery_dataset(800, seed=42)
    save_dataset(df, path)
    return df
