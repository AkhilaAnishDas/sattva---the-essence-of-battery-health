"""Personalised battery care recommendation engine."""

from typing import Dict, List


def generate_recommendations(
    charge_cycles: float,
    avg_temperature: float,
    age_months: float,
    fast_charge_share: float,
    predicted_health: float,
) -> List[Dict[str, str]]:
    recs: List[Dict[str, str]] = []

    if avg_temperature >= 35.0:
        recs.append(
            {
                "title": "Reduce Sustained Thermal Exposure",
                "priority": "High",
                "category": "Thermal",
                "reason": f"Average temperature ({avg_temperature:.1f}°C) exceeds the comfortable 20–32°C lithium-ion operating range.",
                "action": "Follow manufacturer temperature guidance, remove thick cases while fast charging, and avoid heavy gaming while plugged in.",
            }
        )

    if fast_charge_share >= 60.0:
        recs.append(
            {
                "title": "Moderate Frequent Fast-Charging Habits",
                "priority": "High" if fast_charge_share >= 80.0 else "Medium",
                "category": "Charging",
                "reason": f"Fast charging represents {fast_charge_share:.0f}% of total charges, increasing thermal & current load.",
                "action": "Use certified standard or adaptive overnight charging for routine refills and reserve fast chargers for urgent top-ups.",
            }
        )

    if charge_cycles >= 700.0:
        recs.append(
            {
                "title": "Monitor Cycle Performance & Runtime",
                "priority": "High" if charge_cycles >= 1000.0 else "Medium",
                "category": "Lifecycle",
                "reason": f"Device has accumulated {int(charge_cycles)} charge cycles.",
                "action": "Avoid frequent 0% deep discharges and monitor screen-on endurance between charges.",
            }
        )

    if age_months >= 24.0:
        recs.append(
            {
                "title": "Track Battery Health Periodically",
                "priority": "Medium",
                "category": "Maintenance",
                "reason": f"At {age_months:.0f} months of age, natural calendar aging contributes to capacity reduction.",
                "action": "Check OS battery health diagnostics quarterly and enable battery optimisation settings.",
            }
        )

    if predicted_health < 70.0:
        recs.append(
            {
                "title": "Consider Professional Battery Inspection",
                "priority": "High",
                "category": "Inspection",
                "reason": f"Estimated health of {predicted_health:.1f}% is below the 70% threshold.",
                "action": "Consult an authorised smartphone service centre to discuss battery testing or replacement.",
            }
        )

    recs.append(
        {
            "title": "Maintain Healthy Daily Charge Windows",
            "priority": "Low",
            "category": "Maintenance",
            "reason": "Consistent care helps moderate future capacity fade (note: existing chemical wear cannot be reversed).",
            "action": "Enable built-in 80%–85% charge limits or adaptive charging whenever practical.",
        }
    )

    return recs
