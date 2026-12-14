"""Settings Page."""

import streamlit as st
from utils.database import clear_history, fetch_history


def render(df, metadata):
    st.title("Settings")
    theme = st.radio("Theme Mode", ["Light", "Dark"], index=0 if st.session_state["theme_mode"] == "Light" else 1)
    if theme != st.session_state["theme_mode"]:
        st.session_state["theme_mode"] = theme
        st.rerun()

    temp_unit = st.radio("Temperature Display Unit", ["C", "F"], index=0 if st.session_state["temp_unit"] == "C" else 1)
    if temp_unit != st.session_state["temp_unit"]:
        st.session_state["temp_unit"] = temp_unit
        st.rerun()

    st.write(f"Dataset Records: **{len(df)}** · Model Test MAE: **{metadata['metrics']['mae']:.2f}%**")
    hist = fetch_history()
    st.write(f"Saved History Entries: **{len(hist)}**")
    if st.button("Clear Prediction History"):
        clear_history()
        st.success("SQLite prediction history cleared.")
