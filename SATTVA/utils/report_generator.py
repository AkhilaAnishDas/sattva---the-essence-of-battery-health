"""ReportLab A4 PDF Report Generation Centre for Individual, Batch, and Dataset reports."""

from datetime import datetime
from io import BytesIO
from typing import Any, Dict, List
import uuid

import pandas as pd
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Image, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from utils.visualizations import render_what_if_png

FOREST = colors.HexColor("#102D27")
EMERALD = colors.HexColor("#176B52")
GOLD = colors.HexColor("#D5B66F")
IVORY = colors.HexColor("#FAF9F4")
BORDER = colors.HexColor("#DCE9DF")


def _build_styles():
    base = getSampleStyleSheet()
    return {
        "title": ParagraphStyle("SattvaTitle", parent=base["Heading1"], textColor=FOREST, fontSize=18, spaceAfter=4),
        "h2": ParagraphStyle("SattvaH2", parent=base["Heading2"], textColor=EMERALD, fontSize=12, spaceBefore=10, spaceAfter=4),
        "body": ParagraphStyle("SattvaBody", parent=base["Normal"], fontSize=9.5, leading=13.5),
        "muted": ParagraphStyle("SattvaMuted", parent=base["Normal"], fontSize=8.5, textColor=colors.HexColor("#75827B")),
    }


def _on_page(canvas, doc):
    canvas.saveState()
    w, _ = A4
    canvas.setStrokeColor(GOLD)
    canvas.line(18 * mm, 16 * mm, w - 18 * mm, 16 * mm)
    canvas.setFont("Helvetica", 7.5)
    canvas.setFillColor(colors.HexColor("#75827B"))
    canvas.drawString(18 * mm, 11 * mm, "Powered by Machine Learning · Built with Python & Streamlit | © 2026 SATTVA. All Rights Reserved.")
    canvas.drawRightString(w - 18 * mm, 11 * mm, f"Made with care in India By Akhila · Page {doc.page}")
    canvas.restoreState()


def generate_individual_pdf(
    prediction: Dict[str, Any],
    recommendations: List[Dict[str, str]],
    what_if_df: pd.DataFrame,
    metadata: Dict[str, Any],
) -> bytes:
    buf = BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=18 * mm, bottomMargin=22 * mm)
    st = _build_styles()
    report_id = f"SAT-IND-{uuid.uuid4().hex[:8].upper()}"

    story = [
        Paragraph("SATTVA (सत्त्व) — THE ESSENCE OF BATTERY HEALTH", st["muted"]),
        Paragraph("Individual Smartphone Battery Health Report", st["title"]),
        Paragraph(f"Report ID: {report_id} · Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", st["muted"]),
        Spacer(1, 8),
        Paragraph(f"<b>Predicted Health:</b> {prediction['predicted_health']:.2f}% ({prediction['condition']})", st["h2"]),
    ]

    inputs_table = Table(
        [
            ["Parameter", "Value", "Parameter", "Value"],
            ["Charge Cycles", f"{prediction['charge_cycles']:.0f}", "Smartphone Age", f"{prediction['age_months']:.1f} months"],
            ["Avg Temperature", f"{prediction['avg_temperature']:.1f} °C", "Fast-Charge Share", f"{prediction['fast_charge_share']:.1f}%"],
        ],
        colWidths=[42 * mm, 42 * mm, 42 * mm, 42 * mm],
    )
    inputs_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), FOREST),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("BACKGROUND", (0, 1), (-1, -1), IVORY),
                ("GRID", (0, 0), (-1, -1), 0.5, BORDER),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("PADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    story.extend([inputs_table, Spacer(1, 10), Paragraph("What-If Analysis (0–1,000 Charge Cycles)", st["h2"])])

    chart_img = render_what_if_png(what_if_df)
    story.extend([Image(chart_img, width=165 * mm, height=72 * mm), Spacer(1, 8)])

    story.append(Paragraph("Personalised Battery Care Recommendations", st["h2"]))
    for rec in recommendations:
        story.append(Paragraph(f"<b>[{rec['priority']}] {rec['title']}:</b> {rec['reason']} <i>Action:</i> {rec['action']}", st["body"]))
        story.append(Spacer(1, 3))

    metrics = metadata.get("metrics", {})
    story.append(Paragraph("Model Information & Disclaimer", st["h2"]))
    story.append(
        Paragraph(
            f"Model: MLPRegressor {metadata.get('hidden_layer_sizes')} · Test MAE: {metrics.get('mae', 0.0):.4f}% · R²: {metrics.get('r2', 0.0):.4f}. "
            "Estimates are derived from a synthetic diagnostic dataset and do not represent direct physical cell measurements.",
            st["body"],
        )
    )

    doc.build(story, onFirstPage=_on_page, onLaterPages=_on_page)
    return buf.getvalue()


def generate_batch_pdf(
    filename: str,
    valid_df: pd.DataFrame,
    invalid_df: pd.DataFrame,
    metadata: Dict[str, Any],
) -> bytes:
    buf = BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, leftMargin=16 * mm, rightMargin=16 * mm, topMargin=18 * mm, bottomMargin=22 * mm)
    st = _build_styles()
    report_id = f"SAT-BAT-{uuid.uuid4().hex[:8].upper()}"

    story = [
        Paragraph("SATTVA (सत्त्व) — THE ESSENCE OF BATTERY HEALTH", st["muted"]),
        Paragraph("Batch Battery Health Diagnostic Report", st["title"]),
        Paragraph(f"Report ID: {report_id} · File: {filename} · Valid: {len(valid_df)} · Invalid: {len(invalid_df)}", st["muted"]),
        Spacer(1, 8),
        Paragraph(
            f"Average Predicted Health: <b>{valid_df['predicted_health'].mean():.2f}%</b> · "
            f"Min: <b>{valid_df['predicted_health'].min():.2f}%</b> · "
            f"Max: <b>{valid_df['predicted_health'].max():.2f}%</b>",
            st["body"],
        ),
        Spacer(1, 8),
        Paragraph("Individual Valid Record Predictions", st["h2"]),
    ]

    table_data = [["Row", "Cycles", "Temp (°C)", "Age (mo)", "Fast (%)", "Predicted %", "Condition"]]
    for _, row in valid_df.iterrows():
        table_data.append(
            [
                str(int(row.get("row_number", 0))),
                f"{row['charge_cycles']:.0f}",
                f"{row['avg_temperature']:.1f}",
                f"{row['age_months']:.1f}",
                f"{row['fast_charge_share']:.1f}",
                f"{row['predicted_health']:.2f}%",
                str(row["condition"]),
            ]
        )

    tbl = Table(table_data, repeatRows=1)
    tbl.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), FOREST),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("GRID", (0, 0), (-1, -1), 0.4, BORDER),
                ("FONTSIZE", (0, 0), (-1, -1), 8),
                ("PADDING", (0, 0), (-1, -1), 4),
            ]
        )
    )
    story.append(tbl)
    doc.build(story, onFirstPage=_on_page, onLaterPages=_on_page)
    return buf.getvalue()


def generate_dataset_pdf(df: pd.DataFrame, metadata: Dict[str, Any]) -> bytes:
    buf = BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=18 * mm, bottomMargin=22 * mm)
    st = _build_styles()
    report_id = f"SAT-DAT-{uuid.uuid4().hex[:8].upper()}"

    metrics = metadata.get("metrics", {})
    story = [
        Paragraph("SATTVA (सत्त्व) — THE ESSENCE OF BATTERY HEALTH", st["muted"]),
        Paragraph("Synthetic Dataset & Model Evaluation Report", st["title"]),
        Paragraph(f"Report ID: {report_id} · Records: {len(df)} (0 missing values)", st["muted"]),
        Spacer(1, 8),
        Paragraph("Descriptive Summary Statistics", st["h2"]),
    ]

    desc = df.describe().round(2).reset_index()
    tbl_data = [list(desc.columns)] + desc.values.tolist()
    tbl = Table(tbl_data)
    tbl.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), FOREST),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("GRID", (0, 0), (-1, -1), 0.4, BORDER),
                ("FONTSIZE", (0, 0), (-1, -1), 8),
                ("PADDING", (0, 0), (-1, -1), 4),
            ]
        )
    )
    story.extend(
        [
            tbl,
            Spacer(1, 10),
            Paragraph("MLPRegressor Test Metrics (80:20 Split)", st["h2"]),
            Paragraph(
                f"MAE: {metrics.get('mae', 0.0):.4f}% · MSE: {metrics.get('mse', 0.0):.4f} · "
                f"RMSE: {metrics.get('rmse', 0.0):.4f}% · R²: {metrics.get('r2', 0.0):.4f}",
                st["body"],
            ),
        ]
    )
    doc.build(story, onFirstPage=_on_page, onLaterPages=_on_page)
    return buf.getvalue()
