"""SATTVA AI conversational assistant with Gemini API support and transparent rule-based fallback."""

import os
from typing import Any, Dict, Optional, Tuple


def _get_gemini_api_key() -> Optional[str]:
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if key and key != "MY_GEMINI_API_KEY":
        return key
    try:
        import streamlit as st
        secret_key = str(st.secrets.get("GEMINI_API_KEY", "")).strip()
        if secret_key:
            return secret_key
    except Exception:
        pass
    return None


def is_gemini_available() -> bool:
    return _get_gemini_api_key() is not None


def _rule_based_reply(question: str, context: Dict[str, Any]) -> str:
    q = question.lower()
    latest = context.get("latest_prediction")
    metrics = context.get("metrics", {})

    if any(k in q for k in ("latest", "my prediction", "report", "result")):
        if not latest:
            return (
                "No prediction has been run yet in this session. Use **Manual Prediction** or "
                "select a record in **Built-in Dataset** to generate an estimate first."
            )
        return (
            f"Your latest prediction (`{latest['prediction_id']}`) estimated "
            f"**{latest['predicted_health']:.2f}%** (**{latest['condition']}**) from "
            f"{latest['charge_cycles']:.0f} cycles, {latest['avg_temperature']:.1f}°C, "
            f"{latest['age_months']:.1f} months age, and {latest['fast_charge_share']:.0f}% fast-charge share. "
            f"Model test MAE is {metrics.get('mae', 0.0):.2f} percentage points."
        )
    if "cycle" in q:
        return (
            "A **charging cycle** equals using 100% of a battery's capacity, even across multiple partial "
            "discharges (e.g., 50% + 50%). Higher cycle counts gradually thicken the SEI layer inside Li-ion cells."
        )
    if any(k in q for k in ("heat", "temp", "hot", "warm")):
        return (
            "Sustained temperatures above 35°C accelerate electrolyte oxidation and permanent capacity fade. "
            "Keeping the device within 20–32°C slows future degradation."
        )
    if "fast charg" in q:
        return (
            "Frequent fast charging raises peak current and cell temperature. Reserving fast charging for urgent "
            "top-ups and using adaptive overnight charging reduces cumulative thermal stress."
        )
    if any(k in q for k in ("care", "tip", "protect", "improve")):
        return (
            "Keep the phone cool while charging, enable OS 80%–85% charge limits, avoid 0% deep discharges, "
            "and use certified chargers. Note: good habits slow future wear and cannot reverse chemical degradation."
        )
    if any(k in q for k in ("model", "mlp", "mae", "accuracy")):
        return (
            f"SATTVA uses a Scikit-Learn `MLPRegressor` `(64, 32)` with `early_stopping=True` and `StandardScaler`. "
            f"On the 20% test split, Test MAE = {metrics.get('mae', 0.0):.2f}%, R² = {metrics.get('r2', 0.0):.4f}."
        )
    return (
        "I am **SATTVA AI** running in Built-in Rule-Based Assistant mode. Ask me about battery health, "
        "charging cycles, thermal impact, fast charging, care recommendations, or your latest prediction."
    )


def ask_sattva_ai(question: str, context: Dict[str, Any]) -> Tuple[str, str]:
    """Return (reply_text, mode) where mode is 'gemini' or 'rule-based'."""
    api_key = _get_gemini_api_key()
    if api_key:
        try:
            from google import genai

            client = genai.Client(api_key=api_key)
            latest = context.get("latest_prediction")
            metrics = context.get("metrics", {})
            system_prompt = (
                "You are SATTVA AI ('Your Intelligent Battery Companion'). Be clear, accurate, and concise. "
                "Never claim software habits reverse existing chemical wear or that ML predictions are direct hardware measurements.\n"
                f"Model MAE: {metrics.get('mae', 'N/A')}%, R2: {metrics.get('r2', 'N/A')}.\n"
                f"Latest prediction: {latest if latest else 'None yet'}."
            )
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=f"{system_prompt}\n\nUser question: {question}",
            )
            if response and getattr(response, "text", None):
                return response.text.strip(), "gemini"
        except Exception:
            pass

    return _rule_based_reply(question, context), "rule-based"
