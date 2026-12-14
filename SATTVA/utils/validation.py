"""CSV validation, column auto-detection, and error reporting utilities."""

from typing import Dict, List, Tuple
import pandas as pd

REQUIRED_INPUT_COLS = [
    "charge_cycles",
    "avg_temperature",
    "age_months",
    "fast_charge_share",
]
OPTIONAL_TARGET_COL = "battery_health"


def auto_detect_columns(columns: List[str]) -> Dict[str, str]:
    aliases = {
        "charge_cycles": ["charge_cycles", "cycles", "cycle_count", "charging_cycles"],
        "avg_temperature": ["avg_temperature", "temperature", "temp", "avg_temp", "temp_c"],
        "age_months": ["age_months", "age", "phone_age", "device_age", "months"],
        "fast_charge_share": ["fast_charge_share", "fast_charge", "fast_charging_share"],
        "battery_health": ["battery_health", "health", "soh", "actual_health"],
    }
    mapping: Dict[str, str] = {}
    norm = {c: c.strip().lower().replace(" ", "_") for c in columns}
    for target, candidates in aliases.items():
        for orig, clean in norm.items():
            if clean == target or any(cand in clean for cand in candidates):
                mapping[target] = orig
                break
    return mapping


def validate_uploaded_dataframe(
    raw_df: pd.DataFrame,
    mapping: Dict[str, str],
) -> Tuple[pd.DataFrame, pd.DataFrame, Dict[str, int]]:
    """
    Validate uploaded records strictly without silently coercing invalid entries.
    Returns (valid_df, invalid_df, stats_dict).
    """
    missing_cols = [c for c in REQUIRED_INPUT_COLS if not mapping.get(c)]
    if missing_cols:
        raise ValueError(f"Missing required column mappings: {', '.join(missing_cols)}")

    valid_rows: List[Dict] = []
    invalid_rows: List[Dict] = []
    duplicate_count = int(raw_df.duplicated().sum())
    missing_value_rows = 0
    out_of_range_rows = 0

    for idx, row in raw_df.iterrows():
        reasons: List[str] = []
        extracted = {}
        row_missing = False

        for target in REQUIRED_INPUT_COLS:
            src_col = mapping[target]
            val = row.get(src_col)
            if pd.isna(val) or str(val).strip() == "":
                row_missing = True
                reasons.append(f"Missing {target}")
            else:
                try:
                    num = float(val)
                    extracted[target] = num
                except (ValueError, TypeError):
                    reasons.append(f"Non-numeric {target}: '{val}'")

        if row_missing:
            missing_value_rows += 1

        if len(extracted) == 4:
            oor = False
            if not (0 <= extracted["charge_cycles"] <= 1500):
                oor = True
                reasons.append("charge_cycles out of [0, 1500]")
            if not (15 <= extracted["avg_temperature"] <= 50):
                oor = True
                reasons.append("avg_temperature out of [15, 50]")
            if not (0 <= extracted["age_months"] <= 48):
                oor = True
                reasons.append("age_months out of [0, 48]")
            if not (0 <= extracted["fast_charge_share"] <= 100):
                oor = True
                reasons.append("fast_charge_share out of [0, 100]")
            if oor:
                out_of_range_rows += 1

        orig_dict = row.to_dict()
        if reasons:
            err_entry = dict(orig_dict)
            err_entry["row_number"] = int(idx) + 1
            err_entry["validation_errors"] = "; ".join(reasons)
            invalid_rows.append(err_entry)
        else:
            clean_entry = dict(orig_dict)
            clean_entry["row_number"] = int(idx) + 1
            clean_entry.update(extracted)
            if mapping.get(OPTIONAL_TARGET_COL):
                t_val = row.get(mapping[OPTIONAL_TARGET_COL])
                if not pd.isna(t_val):
                    try:
                        clean_entry["actual_battery_health"] = float(t_val)
                    except (ValueError, TypeError):
                        pass
            valid_rows.append(clean_entry)

    valid_df = pd.DataFrame(valid_rows)
    invalid_df = pd.DataFrame(invalid_rows)
    stats = {
        "total_rows": len(raw_df),
        "valid_rows": len(valid_df),
        "invalid_rows": len(invalid_df),
        "duplicate_rows": duplicate_count,
        "missing_value_rows": missing_value_rows,
        "out_of_range_rows": out_of_range_rows,
    }
    return valid_df, invalid_df, stats
