from utils.data_generator import generate_synthetic_battery_dataset
from utils.model_utils import load_model_artifacts, train_and_save_model


def test_dataset_generation_and_training(tmp_path):
    df = generate_synthetic_battery_dataset(800, seed=42)
    assert len(df) == 800
    assert int(df.isna().sum().sum()) == 0
    assert set(df.columns) == {
        "charge_cycles",
        "avg_temperature",
        "age_months",
        "fast_charge_share",
        "battery_health",
    }

    csv_file = tmp_path / "battery_data.csv"
    df.to_csv(csv_file, index=False)
    metadata = train_and_save_model(csv_file, random_state=42)
    assert metadata["early_stopping"] is True
    assert metadata["metrics"]["mae"] > 0

    model, scaler, _ = load_model_artifacts()
    assert model is not None and scaler is not None
