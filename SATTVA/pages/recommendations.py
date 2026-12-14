"""Personalised Battery Care Recommendations Page."""

import streamlit as st
from utils.recommendation_engine import generate_recommendations


def render(_df, _metadata):
    st.title("Personalised Battery Recommendations")
    st.caption("Practical care guidance tailored to diagnostic inputs. Note: care habits cannot reverse existing chemical degradation.")

    latest = st.session_state.get("latest_prediction") or {}
    c1, c2, c3, c4, c5 = st.columns(5)
    cycles = c1.number_input("Charge Cycles", 0, 1500, int(latest.get("charge_cycles", 500)))
    temp = c2.number_input("Temp (°C)", 15.0, 50.0, float(latest.get("avg_temperature", 36.0)))
    age = c3.number_input("Age (Months)", 0.0, 48.0, float(latest.get("age_months", 24.0)))
    fast = c4.number_input("Fast Charge (%)", 0.0, 100.0, float(latest.get("fast_charge_share", 70.0)))
    health = c5.number_input("Predicted Health (%)", 40.0, 100.0, float(latest.get("predicted_health", 78.0)))

    recs = generate_recommendations(cycles, temp, age, fast, health)
    for rec in recs:
        with st.expander(f"[{rec['priority']} Priority] {rec['title']} ({rec['category']})", expanded=True):
            st.write(f"**Reason:** {rec['reason']}")
            st.write(f"**Practical Action:** {rec['action']}")
