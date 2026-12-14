"""SATTVA AI Chat Assistant Page."""

import streamlit as st
from utils.ai_assistant import ask_sattva_ai, is_gemini_available
from utils.database import fetch_history


def render(_df, metadata):
    st.title("SATTVA AI")
    st.caption("YOUR INTELLIGENT BATTERY COMPANION")

    mode_label = "Live Gemini AI" if is_gemini_available() else "Built-in Rule-Based Assistant"
    st.info(f"Operating Mode: **{mode_label}**")

    if "sattva_chat" not in st.session_state:
        st.session_state["sattva_chat"] = []

    hist = fetch_history()
    latest = st.session_state.get("latest_prediction") or (
        hist.iloc[0].to_dict() if not hist.empty else None
    )

    suggestions = [
        "Explain my latest prediction",
        "What is a charging cycle?",
        "Why is excessive heat harmful?",
        "How can I take better care of my battery?",
    ]
    cols = st.columns(len(suggestions))
    clicked_prompt = None
    for idx, q in enumerate(suggestions):
        if cols[idx].button(q, use_container_width=True):
            clicked_prompt = q

    for msg in st.session_state["sattva_chat"]:
        with st.chat_message(msg["role"]):
            st.markdown(msg["content"])

    user_q = st.chat_input("Ask SATTVA AI about battery health, cycles, heat, or your latest report...")
    query = clicked_prompt or user_q
    if query:
        st.session_state["sattva_chat"].append({"role": "user", "content": query})
        reply, mode = ask_sattva_ai(
            query, {"latest_prediction": latest, "metrics": metadata.get("metrics", {})}
        )
        st.session_state["sattva_chat"].append(
            {"role": "assistant", "content": f"{reply}\n\n*Mode: {mode}*"}
        )
        st.rerun()
