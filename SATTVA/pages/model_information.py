"""Model Information & Academic Evaluation Lab Page."""

import numpy as np
import pandas as pd
import plotly.express as px
import streamlit as st
from utils.model_utils import train_and_save_model


def render(_df, metadata):
    st.title("Model Information & Evaluation Lab")
    metrics = metadata.get("metrics", {})

    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Test MAE", f"{metrics.get('mae', 0.0):.4f}%")
    c2.metric("Test MSE", f"{metrics.get('mse', 0.0):.4f}")
    c3.metric("Test RMSE", f"{metrics.get('rmse', 0.0):.4f}%")
    c4.metric("Test R² Score", f"{metrics.get('r2', 0.0):.4f}")

    st.write(
        f"**Architecture:** `MLPRegressor(hidden_layer_sizes={tuple(metadata.get('hidden_layer_sizes', []))}, "
        f"activation='{metadata.get('activation')}', solver='{metadata.get('solver')}', "
        f"early_stopping={metadata.get('early_stopping')})` · Epochs trained: **{metadata.get('n_iter_')}**"
    )

    actual = np.array(metadata.get("test_actual", []))
    pred = np.array(metadata.get("test_predicted", []))
    if len(actual) > 0:
        col_a, col_b = st.columns(2)
        with col_a:
            fig_ap = px.scatter(
                x=actual,
                y=pred,
                labels={"x": "Actual Health (%)", "y": "Predicted Health (%)"},
                title="Actual vs Predicted Battery Health (20% Test Split)",
                color_discrete_sequence=["#176B52"],
            )
            st.plotly_chart(fig_ap, use_container_width=True)
        with col_b:
            residuals = actual - pred
            fig_res = px.histogram(
                residuals,
                nbins=15,
                title="Residual Error Distribution (Actual - Predicted)",
                color_discrete_sequence=["#B99A57"],
            )
            st.plotly_chart(fig_res, use_container_width=True)

    loss_curve = metadata.get("loss_curve", [])
    if loss_curve:
        st.subheader("Training Loss Curve")
        st.line_chart(pd.DataFrame({"Training Loss": loss_curve}))

    st.divider()
    if st.button("Controlled Retrain on Built-in Dataset"):
        with st.spinner("Retraining MLPRegressor..."):
            train_and_save_model("battery_data.csv", random_state=42)
            st.success("Retraining complete! Reloading updated model metrics...")
            st.rerun()
