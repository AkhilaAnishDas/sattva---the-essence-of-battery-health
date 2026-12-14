import pytest
from utils.prediction_engine import predict_single, predict_what_if_curve


def test_single_and_what_if_predictions():
    res = predict_single(350, 30.0, 14.0, 40.0, source="Manual Input")
    assert 50.0 <= res["predicted_health"] <= 100.0
    assert res["condition"] in {"Excellent", "Good", "Fair", "Poor"}

    curve = predict_what_if_curve(18.0, 30.0, 40.0, step=10)
    assert len(curve) == 101
    assert curve["charge_cycles"].iloc[0] == 0
    assert curve["charge_cycles"].iloc[-1] == 1000


def test_invalid_manual_input_raises():
    with pytest.raises(ValueError):
        predict_single(2500, 30.0, 12.0, 50.0)
