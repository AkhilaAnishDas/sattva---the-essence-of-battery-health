"""Built-in Synthetic Dataset Explorer Page."""

import streamlit as st
from utils.database import save_prediction
from utils.prediction_engine import predict_single


def render(df, _metadata):
    st.title("Built-in Synthetic Dataset Explorer")
    st.warning("Synthetic Dataset Disclosure: All 800 records in battery_data.csv are synthetically generated for Case Study 175 ML research.")

    c1, c2, c3, c4 = st.columns(4)
    max_cycles = c1.slider("Max Charge Cycles", 50, 1500, 1500, step=50)
    max_temp = c2.slider("Max Temperature (°C)", 20.0, 50.0, 50.0, step=1.0)
    max_age = c3.slider("Max Age (Months)", 6.0, 48.0, 48.0, step=2.0)
    max_fast = c4.slider("Max Fast-Charge Share (%)", 10, 100, 100, step=5)

    filtered = df[
        (df["charge_cycles"] <= max_cycles)
        & (df["avg_temperature"] <= max_temp)
        & (df["age_months"] <= max_age)
        & (df["fast_charge_share"] <= max_fast)
    ]

    st.write(f"Showing **{len(filtered)}** of **{len(df)}** records.")
    st.dataframe(filtered, use_container_width=True, height=320)

    st.download_button(
        "Download Filtered Dataset CSV",
        data=filtered.to_csv(index=False).encode("utf-8"),
        file_name="battery_data_filtered.csv",
        mime="text/csv",
    )

    if not filtered.empty:
        idx = st.number_input("Select Row Index for Live Model Prediction", min_value=0, max_value=len(filtered) - 1, value=0)
        if st.button("Predict Selected Record"):
            row = filtered.iloc[int(idx)]
            res = predict_single(
                row["charge_cycles"],
                row["avg_temperature"],
                row["age_months"],
                row["fast_charge_share"],
                source="Built-in Dataset",
            )
            save_prediction(res)
            st.session_state["latest_prediction"] = res
            st.success(f"Predicted: {res['predicted_health']:.2f}% ({res['condition']}) · Synthetic Ground Truth: {row['battery_health']:.2f}%")
