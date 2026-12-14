"""Report Generation Centre Page."""

import streamlit as st
from utils.database import fetch_history
from utils.prediction_engine import predict_what_if_curve
from utils.recommendation_engine import generate_recommendations
from utils.report_generator import (
    generate_batch_pdf,
    generate_dataset_pdf,
    generate_individual_pdf,
)


def render(df, metadata):
    st.title("Report Generation Centre")
    st.caption("Download branded A4 PDF reports generated using ReportLab.")

    tab_ind, tab_bat, tab_dat = st.tabs(
        ["Individual Report", "Batch Report", "Dataset Analysis Report"]
    )

    with tab_ind:
        hist = fetch_history()
        latest = st.session_state.get("latest_prediction") or (
            hist.iloc[0].to_dict() if not hist.empty else None
        )
        if not latest:
            st.info("Run at least one prediction first to generate an Individual PDF report.")
        else:
            st.write(f"Ready for prediction `{latest['prediction_id']}` ({latest['predicted_health']:.2f}% · {latest['condition']})")
            recs = generate_recommendations(
                latest["charge_cycles"],
                latest["avg_temperature"],
                latest["age_months"],
                latest["fast_charge_share"],
                latest["predicted_health"],
            )
            what_if_df = predict_what_if_curve(
                latest["age_months"], latest["avg_temperature"], latest["fast_charge_share"]
            )
            pdf_bytes = generate_individual_pdf(latest, recs, what_if_df, metadata)
            st.download_button(
                "Download Individual A4 PDF Report",
                data=pdf_bytes,
                file_name=f"{latest['prediction_id']}_SATTVA_Report.pdf",
                mime="application/pdf",
            )

    with tab_bat:
        if "batch_results" not in st.session_state:
            st.info("Run a CSV batch prediction in CSV Upload & Prediction first.")
        else:
            fname, results_df, inv_df = st.session_state["batch_results"]
            pdf_bytes = generate_batch_pdf(fname, results_df, inv_df, metadata)
            st.download_button(
                "Download Batch A4 PDF Report",
                data=pdf_bytes,
                file_name=f"SATTVA_Batch_Report_{fname}.pdf",
                mime="application/pdf",
            )

    with tab_dat:
        pdf_bytes = generate_dataset_pdf(df, metadata)
        st.download_button(
            "Download Dataset Analysis A4 PDF Report",
            data=pdf_bytes,
            file_name="SATTVA_Dataset_Analysis_Report.pdf",
            mime="application/pdf",
        )
