"""SQLite persistent prediction history manager."""

from pathlib import Path
import sqlite3
from typing import Any, Dict, List

import pandas as pd

DB_PATH = Path("database") / "sattva.db"


def get_connection(db_path: Path = DB_PATH) -> sqlite3.Connection:
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS predictions (
            prediction_id TEXT PRIMARY KEY,
            timestamp TEXT NOT NULL,
            source TEXT NOT NULL,
            charge_cycles REAL NOT NULL,
            avg_temperature REAL NOT NULL,
            age_months REAL NOT NULL,
            fast_charge_share REAL NOT NULL,
            predicted_health REAL NOT NULL,
            condition TEXT NOT NULL
        )
        """
    )
    conn.commit()
    return conn


def save_prediction(record: Dict[str, Any], db_path: Path = DB_PATH) -> None:
    with get_connection(db_path) as conn:
        conn.execute(
            """
            INSERT OR REPLACE INTO predictions (
                prediction_id, timestamp, source, charge_cycles,
                avg_temperature, age_months, fast_charge_share,
                predicted_health, condition
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                record["prediction_id"],
                record["timestamp"],
                record["source"],
                record["charge_cycles"],
                record["avg_temperature"],
                record["age_months"],
                record["fast_charge_share"],
                record["predicted_health"],
                record["condition"],
            ),
        )
        conn.commit()


def fetch_history(db_path: Path = DB_PATH) -> pd.DataFrame:
    with get_connection(db_path) as conn:
        df = pd.read_sql_query(
            "SELECT * FROM predictions ORDER BY timestamp DESC", conn
        )
    return df


def delete_prediction(prediction_id: str, db_path: Path = DB_PATH) -> None:
    with get_connection(db_path) as conn:
        conn.execute("DELETE FROM predictions WHERE prediction_id = ?", (prediction_id,))
        conn.commit()


def clear_history(db_path: Path = DB_PATH) -> None:
    with get_connection(db_path) as conn:
        conn.execute("DELETE FROM predictions")
        conn.commit()
