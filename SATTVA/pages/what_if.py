"""What-If Charge Cycles Analysis Page (0-1,000 Cycles) with mandatory native st.line_chart & Plotly."""

import pandas as pd
import streamlit as st
from utils.prediction_engine import predict_what_if_curve
from utils.visualizations import plot_what_if_plotly


def render(_df, _metadata):
    st.title("What-If Charge Cycles Analysis (0–1,000 Cycles)")
    st.write(
        "Explore how battery health may change as charging cycles increase while keeping other usage conditions constant. "
        "All values are generated directly by the trained MLPRegressor."
    )

    c1, c2, c3, c4 = st.columns(4)
    age_months = c1.slider("Smartphone Age (Months)", 0.0, 48.0, 18.0, step=1.0)
    avg_temp = c2.slider("Average Temperature (°C)", 15.0, 50.0, 30.0, step=0.5)
    fast_share = c3.slider("Fast-Charge Share (%)", 0, 100, 40, step=5)
    highlight_cycle = c4.slider("Highlight Cycle Marker", 0, 1000, 500, step=10)

    custom_curve = predict_what_if_curve(age_months, avg_temp, fast_share, step=10)

    # Mandatory native Streamlit line chart
    st.subheader("Native Streamlit Line Chart (Charge Cycles 0–1,000)")
    native_df = custom_curve.set_index("charge_cycles")[["predicted_health"]]
    st.line_chart(native_df)

    # Multi-scenario interactive Plotly chart
    scen_a = predict_what_if_curve(age_months, 28.0, 25.0, step=10)
    scen_b = predict_what_if_curve(age_months, 42.0, 25.0, step=10)
    scen_c = predict_what_if_curve(age_months, 28.0, 90.0, step=10)

    fig = plot_what_if_plotly(
        {
            "Custom Settings": custom_curve,
            "Scenario A: Normal (28°C, 25% fast)": scen_a,
            "Scenario B: Higher Temp (42°C, 25% fast)": scen_b,
            "Scenario C: Higher Fast-Charge (28°C, 90% fast)": scen_c,
        },
        highlight_cycle=highlight_cycle,
    )
    st.plotly_chart(fig, use_container_width=True)

    st.subheader("Milestone Estimates")
    milestones = [100, 250, 500, 750, 1000]
    m_df = custom_curve[custom_curve["charge_cycles"].isin(milestones)].copy()
    st.table(m_df)
    st.caption("Note: These curves represent model-based scenario estimates, not guaranteed future outcomes.")
