"""About SATTVA Page."""

import streamlit as st


def render(df, metadata):
    st.title("About SATTVA (सत्त्व)")
    st.caption("THE ESSENCE OF BATTERY HEALTH")
    st.markdown(
        f"""
        - **Case Study:** 175
        - **Subject:** Machine Learning Fundamentals
        - **Module:** Module IX – Neural Networks & Model Deployment Basics
        - **Course Outcome:** CO5
        - **Developer:** Akhila Anish Das
        - **Dataset:** {len(df)} synthetic smartphone battery diagnostic records (`battery_data.csv`)
        - **Model:** Scikit-Learn `MLPRegressor` with `StandardScaler` & `early_stopping=True` (Test MAE: {metadata['metrics']['mae']:.2f}%)
        """
    )
