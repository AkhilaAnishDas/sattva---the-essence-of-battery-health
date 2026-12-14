"""CLI script to generate the 800-record synthetic dataset and train the SATTVA MLPRegressor."""

from utils.data_generator import generate_synthetic_battery_dataset, save_dataset
from utils.model_utils import train_and_save_model


def main() -> None:
    print("Generating synthetic smartphone battery dataset (800 records, seed=42)...")
    df = generate_synthetic_battery_dataset(n_records=800, seed=42)
    csv_path = save_dataset(df, "battery_data.csv")
    print(f"Saved dataset to {csv_path} ({len(df)} rows, {df.isna().sum().sum()} missing values).")

    print("Training Scikit-Learn MLPRegressor with StandardScaler & early_stopping=True...")
    metadata = train_and_save_model(csv_path, random_state=42)
    m = metadata["metrics"]
    print(f"Training completed in {metadata['n_iter_']} epochs.")
    print(f"Test MAE: {m['mae']:.4f}% | MSE: {m['mse']:.4f} | RMSE: {m['rmse']:.4f}% | R^2: {m['r2']:.4f}")
    print("Saved model artifacts to models/battery_health_model.pkl and models/scaler.pkl.")


if __name__ == "__main__":
    main()
