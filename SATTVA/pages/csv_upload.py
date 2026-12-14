"""CSV Upload & Batch Prediction Studio Page."""

import pandas as pd
import streamlit as st
from utils.prediction_engine import predict_batch
from utils.report_generator import generate_batch_pdf
from utils.validation import REQUIRED_INPUT_COLS, auto_detect_columns, validate_uploaded_dataframe


def render(_df, metadata):
    st.title("CSV Upload & Batch Prediction Studio")
    st.caption("Uploading a CSV runs inference using the existing trained MLPRegressor and never retrains the model.")

    uploaded = st.file_uploader("Upload Smartphone Diagnostics CSV", type=["csv"])
    if not uploaded:
        st.info("Upload a CSV with columns: charge_cycles, avg_temperature, age_months, fast_charge_share (optional: battery_health).")
        return

    raw_df = pd.read_csv(uploaded)
    st.write(f"File: **{uploaded.name}** · {uploaded.size / 1024:.1f} KB · {len(raw_df)} rows")
    st.dataframe(raw_df.head(10), use_container_width=True)

    detected = auto_detect_columns(list(raw_df.columns))
    cols = list(raw_df.columns)
    mapping = {}
    st.subheader("Column Mapping")
    for req in REQUIRED_INPUT_COLS + ["battery_health"]:
        default_col = detected.get(req, "")
        options = [""] + cols
        idx = options.index(default_col) if default_col in options else 0
        mapping[req] = st.selectbox(f"Map `{req}`", options, index=idx, key=f"map_{req}")

    if any(not mapping[c] for c in REQUIRED_INPUT_COLS):
        st.warning("Please map all four required input columns before validating.")
        return

    valid_df, invalid_df, stats = validate_uploaded_dataframe(raw_df, mapping)
    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Total Rows", stats["total_rows"])
    c2.metric("Valid Rows", stats["valid_rows"])
    c3.metric("Invalid Rows", stats["invalid_rows"])
    c4.metric("Duplicates", stats["duplicate_rows"])

    if not invalid_df.empty:
        st.error(f"{len(invalid_df)} invalid rows excluded from prediction:")
        st.dataframe(invalid_df, use_container_width=True)
        st.download_button(
            "Download Invalid Records Error CSV",
            data=invalid_df.to_csv(index=False).encode("utf-8"),
            file_name="SATTVA_Invalid_Records.csv",
            mime="text/csv",
        )

    if not valid_df.empty and st.button("Run Batch Prediction", type="primary"):
        results_df = predict_batch(valid_df)
        st.session_state["batch_results"] = (uploaded.name, results_df, invalid_df)

    if "batch_results" in st.session_state:
        fname, results_df, inv_df = st.session_state["batch_results"]
        st.subheader("Batch Results")
        st.metric("Average Predicted Health", f"{results_df['predicted_health'].mean():.2f}%")
        st.dataframe(results_df, use_container_width=True)

        d1, d2 = st.columns(2)
        d1.download_button(
            "Download Predictions CSV",
            data=results_df.to_csv(index=False).encode("utf-8"),
            file_name=f"SATTVA_Batch_{fname}",
            mime="text/csv",
        )
        pdf_bytes = generate_batch_pdf(fname, results_df, inv_df, metadata)
        d2.download_button(
            "Download Batch PDF Report",
            data=pdf_bytes,
            file_name=f"SATTVA_Batch_Report_{fname}.pdf",
            mime="application/pdf",
        )
