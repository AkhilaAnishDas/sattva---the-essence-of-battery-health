"""Shared Streamlit UI styling, branding, theme switcher, and official SATTVA footer."""

from pathlib import Path
import streamlit as st


def apply_sattva_theme(theme_mode: str = "Light") -> None:
    css_path = Path("assets/style.css")
    if css_path.exists():
        st.markdown(f"<style>{css_path.read_text(encoding='utf-8')}</style>", unsafe_allow_html=True)

    if theme_mode == "Dark":
        st.markdown(
            """
            <style>
            .stApp { background-color: #0B211C; color: #E1EEE5; }
            section[data-testid="stSidebar"] { background-color: #102D27; color: #E1EEE5; }
            </style>
            """,
            unsafe_allow_html=True,
        )
    else:
        st.markdown(
            """
            <style>
            .stApp { background-color: #F5F2E9; color: #252D2A; }
            section[data-testid="stSidebar"] { background-color: #102D27; color: #E1EEE5; }
            </style>
            """,
            unsafe_allow_html=True,
        )


def render_sattva_footer() -> None:
    st.markdown(
        """
        <div class="sattva-footer">
            <div><strong>Powered by Machine Learning · Built with Python &amp; Streamlit</strong></div>
            <div>© 2026 SATTVA. All Rights Reserved.</div>
            <div>Made with care in India 🇮🇳 By Akhila ⚡️</div>
        </div>
        """,
        unsafe_allow_html=True,
    )
