"""Prediction History SQLite Viewer Page."""

import streamlit as st
from utils.database import clear_history, delete_prediction, fetch_history


def render(_df, _metadata):
    st.title("Prediction History (SQLite)")
    hist = fetch_history()

    if hist.empty:
        st.info("No prediction history saved yet. Run a prediction in Manual Prediction or Built-in Dataset.")
        return

    search = st.text_input("Search by Prediction ID, Source, or Condition")
    if search.strip():
        q = search.strip().lower()
        hist = hist[
            hist["prediction_id"].str.lower().str.contains(q)
            | hist["source"].str.lower().str.contains(q)
            | hist["condition"].str.lower().str.contains(q)
        ]

    st.dataframe(hist, use_container_width=True)

    c1, c2 = st.columns(2)
    c1.download_button(
        "Export History CSV",
        data=hist.to_csv(index=False).encode("utf-8"),
        file_name="SATTVA_Prediction_History.csv",
        mime="text/csv",
    )

    if not hist.empty:
        del_id = st.selectbox("Select Prediction ID to Delete", hist["prediction_id"].tolist())
        if st.button("Delete Selected Entry"):
            delete_prediction(del_id)
            st.rerun()

    if c2.button("Clear All History"):
        clear_history()
        st.rerun()
