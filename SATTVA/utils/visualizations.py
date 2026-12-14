"""Interactive Plotly visualizations and Matplotlib chart exports for PDFs."""

from io import BytesIO
from typing import Optional
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go

FOREST = "#102D27"
EMERALD = "#176B52"
GOLD = "#D5B66F"
MINT = "#E1EEE5"


def plot_health_distribution(df: pd.DataFrame) -> go.Figure:
    fig = px.histogram(
        df,
        x="battery_health",
        nbins=20,
        title="Battery Health Distribution (%)",
        color_discrete_sequence=[EMERALD],
    )
    fig.update_layout(xaxis_title="Battery Health (%)", yaxis_title="Records", template="plotly_white")
    return fig


def plot_feature_vs_health(df: pd.DataFrame, x_col: str, title: str) -> go.Figure:
    fig = px.scatter(
        df,
        x=x_col,
        y="battery_health",
        title=title,
        opacity=0.72,
        color_discrete_sequence=[EMERALD],
    )
    fig.update_layout(yaxis_title="Battery Health (%)", template="plotly_white")
    return fig


def plot_correlation_heatmap(df: pd.DataFrame) -> go.Figure:
    corr = df[["charge_cycles", "avg_temperature", "age_months", "fast_charge_share", "battery_health"]].corr()
    fig = px.imshow(
        corr,
        text_auto=".2f",
        color_continuous_scale=[[0.0, "#B99A57"], [0.5, "#FAF9F4"], [1.0, "#176B52"]],
        title="Feature Correlation Matrix",
    )
    return fig


def plot_what_if_plotly(
    curves: dict[str, pd.DataFrame],
    highlight_cycle: Optional[int] = None,
) -> go.Figure:
    fig = go.Figure()
    palette = [FOREST, EMERALD, GOLD, "#B91C1C"]
    for idx, (label, cdf) in enumerate(curves.items()):
        fig.add_trace(
            go.Scatter(
                x=cdf["charge_cycles"],
                y=cdf["predicted_health"],
                mode="lines",
                name=label,
                line=dict(color=palette[idx % len(palette)], width=3),
            )
        )
    if highlight_cycle is not None:
        fig.add_vline(x=highlight_cycle, line_dash="dash", line_color=GOLD)
    fig.update_layout(
        title="What-If Charge Cycles Analysis (0–1,000 Cycles)",
        xaxis_title="Charge Cycles",
        yaxis_title="Predicted Battery Health (%)",
        yaxis_range=[45, 102],
        template="plotly_white",
    )
    return fig


def render_what_if_png(what_if_df: pd.DataFrame) -> BytesIO:
    buf = BytesIO()
    fig, ax = plt.subplots(figsize=(6.4, 2.8), dpi=160)
    ax.plot(what_if_df["charge_cycles"], what_if_df["predicted_health"], color=EMERALD, linewidth=2.2)
    ax.set_title("What-If Predicted Battery Health (0–1,000 Cycles)", fontsize=10, color=FOREST)
    ax.set_xlabel("Charge Cycles", fontsize=8.5)
    ax.set_ylabel("Predicted Health (%)", fontsize=8.5)
    ax.set_ylim(45, 102)
    ax.grid(True, linestyle="--", alpha=0.35)
    fig.tight_layout()
    fig.savefig(buf, format="png")
    plt.close(fig)
    buf.seek(0)
    return buf
