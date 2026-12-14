"""Home Page — SATTVA Landing Experience."""

import streamlit as st
from utils.database import fetch_history


def render(df, metadata):
    metrics = metadata.get("metrics", {})
    hist = fetch_history()
    latest = hist.iloc[0].to_dict() if not hist.empty else None

    st.markdown(
        """
        <div class="sattva-hero">
            <h1 style="margin:0;color:#FFFFFF;">SATTVA · सत्त्व</h1>
            <p style="letter-spacing:0.18em;color:#D5B66F;font-size:0.85rem;margin-top:0.25rem;">
                THE ESSENCE OF BATTERY HEALTH
            </p>
            <p style="color:#E1EEE5;max-width:720px;margin-top:0.75rem;">
                AI-powered smartphone battery intelligence built around a trained Scikit-Learn MLPRegressor neural network.
                Estimate remaining capacity, inspect 800 synthetic diagnostic records, upload CSV batches,
                simulate 0–1,000 cycle What-If curves, and generate A4 PDF reports.
            </p>
        </div>
        """,
        unsafe_allow_html=True,
    )

    c1, c2, c3 = st.columns(3)
    if c1.button("Start Prediction", type="primary", use_container_width=True):
        st.session_state["active_page"] = "Manual Prediction"
        st.rerun()
    if c2.button("Explore Analytics", use_container_width=True):
        st.session_state["active_page"] = "Analytics Dashboard"
        st.rerun()
    if c3.button("Open SATTVA AI", use_container_width=True):
        st.session_state["active_page"] = "SATTVA AI"
        st.rerun()

    st.subheader("Platform Overview")
    m1, m2, m3, m4, m5 = st.columns(5)
    m1.metric("Diagnostic Records", f"{len(df)}")
    m2.metric("Model Type", "MLPRegressor")
    m3.metric("Avg Dataset Health", f"{df['battery_health'].mean():.1f}%")
    m4.metric("Model Test MAE", f"{metrics.get('mae', 0.0):.2f}%")
    m5.metric("Latest Prediction", f"{latest['predicted_health']:.1f}%" if latest else "No run yet")

    st.subheader("How SATTVA Works")
    st.markdown(
        """
        1. **Provide Diagnostic Inputs** via Manual Input, the Built-in Synthetic Dataset, or CSV Upload.
        2. **Preprocess & Scale** — convert fast-charge share (%) to fraction [0, 1] and apply the fitted `StandardScaler`.
        3. **Run MLPRegressor** — generate battery health estimates using early-stopping neural weights.
        4. **Explore Insights** — review condition bands, personalised care guidance, and 0–1,000 cycle What-If curves.
        5. **Generate A4 PDF Reports** — export branded ReportLab certificates and structured CSVs.
        """
    )
