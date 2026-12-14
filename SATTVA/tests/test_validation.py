import pandas as pd
from utils.validation import auto_detect_columns, validate_uploaded_dataframe


def test_csv_validation_preserves_invalid_rows():
    df = pd.DataFrame(
        [
            {"charge_cycles": 200, "avg_temperature": 28, "age_months": 10, "fast_charge_share": 30},
            {"charge_cycles": None, "avg_temperature": 28, "age_months": 10, "fast_charge_share": 30},
            {"charge_cycles": 2000, "avg_temperature": 65, "age_months": 10, "fast_charge_share": 30},
        ]
    )
    mapping = auto_detect_columns(list(df.columns))
    valid_df, invalid_df, stats = validate_uploaded_dataframe(df, mapping)
    assert stats["valid_rows"] == 1
    assert stats["invalid_rows"] == 2
    assert len(valid_df) == 1
    assert len(invalid_df) == 2
