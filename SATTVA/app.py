"""SATTVA (सत्त्व) — THE ESSENCE OF BATTERY HEALTH | Main Streamlit Application."""

import streamlit as st
from dotenv import load_dotenv

from utils.data_generator import load_or_create_dataset
from utils.model_utils import load_model_artifacts, model_artifacts_exist
from utils.ui_components import apply_sattva_theme, render_sattva_footer

from pages import (
    about,
    analytics,
    battery_knowledge,
    builtin_dataset,
    csv_upload,
    history,
    home,
    manual_prediction,
    model_information,
    recommendations,
    reports,
    sattva_ai,
    settings,
    what_if,
)

load_dotenv()

st.set_page_config(
    page_title="SATTVA (सत्त्व) — The Essence of Battery Health",
    page_icon="🔋",
    layout="wide",
    initial_sidebar_state="expanded",
)

if "theme_mode" not in st.session_state:
    st.session_state["theme_mode"] = "Light"
if "temp_unit" not in st.session_state:
    st.session_state["temp_unit"] = "C"
if "active_page" not in st.session_state:
    st.session_state["active_page"] = "Home"

apply_sattva_theme(st.session_state["theme_mode"])

NAV_GROUPS = {
    "OVERVIEW": ["Home", "Analytics Dashboard"],
    "BATTERY INTELLIGENCE": [
        "Manual Prediction",
        "Built-in Dataset",
        "CSV Upload & Prediction",
        "What-If Analysis",
    ],
    "SATTVA INTELLIGENCE": ["SATTVA AI", "Recommendations", "Prediction History"],
    "KNOWLEDGE CENTRE": ["Battery Knowledge", "Model Information"],
    "REPORTING": ["Generate Reports"],
    "SYSTEM": ["Settings", "About SATTVA"],
}

with st.sidebar:
    st.markdown("## SATTVA · सत्त्व")
    st.caption("THE ESSENCE OF BATTERY HEALTH")
    st.divider()

    for group_name, items in NAV_GROUPS.items():
        st.markdown(f"**{group_name}**")
        for item in items:
            is_curr = st.session_state["active_page"] == item
            if st.button(
                item,
                key=f"nav_{item}",
                use_container_width=True,
                type="primary" if is_curr else "secondary",
            ):
                st.session_state["active_page"] = item
                st.rerun()

    st.divider()
    st.caption("Version 1.0.0 · Case Study 175")


@st.cache_data
def get_dataset():
    return load_or_create_dataset("battery_data.csv")


df = get_dataset()

if not model_artifacts_exist():
    st.error(
        "Trained model artifacts (`models/battery_health_model.pkl` and `models/scaler.pkl`) were not found. "
        "Please run `python3 train_model.py` in your terminal, then refresh this page."
    )
    st.stop()

_, _, metadata = load_model_artifacts()

PAGE_MAP = {
    "Home": home.render,
    "Analytics Dashboard": analytics.render,
    "Manual Prediction": manual_prediction.render,
    "Built-in Dataset": builtin_dataset.render,
    "CSV Upload & Prediction": csv_upload.render,
    "What-If Analysis": what_if.render,
    "SATTVA AI": sattva_ai.render,
    "Recommendations": recommendations.render,
    "Prediction History": history.render,
    "Battery Knowledge": battery_knowledge.render,
    "Model Information": model_information.render,
    "Generate Reports": reports.render,
    "Settings": settings.render,
    "About SATTVA": about.render,
}

active = st.session_state["active_page"]
PAGE_MAP[active](df, metadata)
render_sattva_footer()
