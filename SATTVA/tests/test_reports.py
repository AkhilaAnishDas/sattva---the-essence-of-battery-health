from utils.data_generator import generate_synthetic_battery_dataset
from utils.model_utils import load_model_artifacts
from utils.prediction_engine import predict_single, predict_what_if_curve
from utils.recommendation_engine import generate_recommendations
from utils.report_generator import generate_dataset_pdf, generate_individual_pdf


def test_pdf_generation_outputs_valid_pdf_bytes():
    _, _, metadata = load_model_artifacts()
    pred = predict_single(400, 36.0, 24.0, 75.0)
    recs = generate_recommendations(400, 36.0, 24.0, 75.0, pred["predicted_health"])
    curve = predict_what_if_curve(24.0, 36.0, 75.0)

    ind_pdf = generate_individual_pdf(pred, recs, curve, metadata)
    assert ind_pdf[:4] == b"%PDF"

    df = generate_synthetic_battery_dataset(800, seed=42)
    dat_pdf = generate_dataset_pdf(df, metadata)
    assert dat_pdf[:4] == b"%PDF"
