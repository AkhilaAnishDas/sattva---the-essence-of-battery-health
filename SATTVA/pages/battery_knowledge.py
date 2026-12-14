"""Battery Knowledge Centre Page."""

import streamlit as st


def render(_df, _metadata):
    st.title("Battery Knowledge Centre")
    topics = [
        ("Understanding Lithium-Ion Batteries", "Li-ion cells shuttle lithium ions between graphite anode and metal-oxide cathode; chemical side reactions cause gradual capacity fade."),
        ("What Is Battery Capacity?", "State of Health compares current maximum charge capacity (mAh) against factory design capacity."),
        ("What Is a Charging Cycle?", "One cycle equals discharging 100% of total capacity across any number of partial sessions."),
        ("Temperature and Battery Performance", "Sustained heat above 35°C accelerates permanent electrolyte and SEI layer degradation."),
        ("Fast Charging Explained", "Higher charging wattage saves time but creates extra thermal load during constant-current top-ups."),
        ("Battery Health vs Charge Percentage", "Charge % shows current fullness; Battery Health shows long-term chemical aging."),
        ("When to Consider Replacement", "Below 80% runtime shrinks noticeably; below 70% (Poor) a service-centre inspection is recommended."),
    ]
    for title, body in topics:
        with st.expander(title, expanded=False):
            st.write(body)
