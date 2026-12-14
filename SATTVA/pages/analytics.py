"""Analytics Dashboard Page."""

import streamlit as st
from utils.visualizations import (
    plot_correlation_heatmap,
    plot_feature_vs_health,
    plot_health_distribution,
)


def render(df, metadata):
    st.title("Analytics Dashboard")
    st.caption("Exploratory diagnostics across the 800-record reproducible synthetic dataset.")

    metrics = metadata.get("metrics", {})
    c1, c2, c3, c4, c5, c6 = st.columns(6)
    c1.metric("Total Records", len(df))
    c2.metric("Avg Battery Health", f"{df['battery_health'].mean():.1f}%")
    c3.metric("Avg Cycles", f"{df['charge_cycles'].mean():.0f}")
    c4.metric("Avg Temp", f"{df['avg_temperature'].mean():.1f} °C")
    c5.metric("Avg Phone Age", f"{df['age_months'].mean():.1f} mo")
    c6.metric("Model Test MAE", f"{metrics.get('mae', 0.0):.2f}%")

    col_a, col_b = st.columns(2)
    with col_a:
        st.plotly_chart(plot_health_distribution(df), use_container_width=True)
    with col_b:
        feature_choice = st.selectbox(
            "Compare feature against battery health",
            ["charge_cycles", "avg_temperature", "age_months", "fast_charge_share"],
        )
        st.plotly_chart(
            plot_feature_vs_health(df, feature_choice, f"{feature_choice} vs Battery Health"),
            use_container_width=True,
        )

    st.plotly_chart(plot_correlation_heatmap(df), use_container_width=True)
