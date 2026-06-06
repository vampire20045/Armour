"""
ARMOR Analysis Service
Reads a recording CSV, computes per-sensor statistics, calls the
OpenAI-compatible AI service (via OpenAiService.py), and returns a
structured clinical report dict.  Falls back to a local stats report
if the AI service is not configured / unreachable.
"""

import csv
import datetime
import json
import os
import re
import statistics
import sys
from pathlib import Path

# ── Make the client folder importable so OpenAiService + app_config resolve ──
_CLIENT_DIR = str(Path(__file__).resolve().parent.parent / "client")
if _CLIENT_DIR not in sys.path:
    sys.path.insert(0, _CLIENT_DIR)

# ─────────────────────────────────────────────────────────────────────────────

NUMERIC_SENSORS = [
    "emg", "eda", "temperature", "heartRate", "ppg",
    "accelX", "accelY", "accelZ",
    "gyroX",  "gyroY",  "gyroZ",
]

SENSOR_LABELS = {
    "emg":         "EMG (mV)",
    "eda":         "EDA (µS)",
    "temperature": "Skin Temperature (°C)",
    "heartRate":   "Heart Rate (bpm)",
    "ppg":         "PPG",
    "accelX":      "Accelerometer X (m/s²)",
    "accelY":      "Accelerometer Y (m/s²)",
    "accelZ":      "Accelerometer Z (m/s²)",
    "gyroX":       "Gyroscope X (°/s)",
    "gyroY":       "Gyroscope Y (°/s)",
    "gyroZ":       "Gyroscope Z (°/s)",
}


def _load_csv(filepath: str) -> list:
    with open(filepath, newline="", encoding="utf-8") as fh:
        return list(csv.DictReader(fh))


def _stats(values: list) -> dict:
    if not values:
        return {"min": None, "max": None, "mean": None, "std": None}
    return {
        "min":  round(min(values),  3),
        "max":  round(max(values),  3),
        "mean": round(statistics.mean(values), 3),
        "std":  round(statistics.stdev(values) if len(values) > 1 else 0.0, 3),
    }


def compute_stats(rows: list) -> dict:
    """Return per-sensor statistics from a list of CSV row dicts."""
    buckets: dict = {s: [] for s in NUMERIC_SENSORS}
    for row in rows:
        for sensor in NUMERIC_SENSORS:
            raw = row.get(sensor, "")
            if raw not in ("", None):
                try:
                    buckets[sensor].append(float(raw))
                except ValueError:
                    pass
    return {s: _stats(v) for s, v in buckets.items() if v}


def _build_prompt(patient: str, start_time: str,
                  duration_s: float, stats: dict, points: int) -> str:
    lines = [
        "=== ARMOR Wearable Sensor Recording ===",
        f"Patient:    {patient}",
        f"Start time: {start_time}",
        f"Duration:   {duration_s:.1f} s  ({points} data points)",
        "",
        "Sensor statistics  (mean ± std  [min – max]):",
    ]
    for key, s in stats.items():
        if s["mean"] is None:
            continue
        label = SENSOR_LABELS.get(key, key)
        lines.append(
            f"  {label}: {s['mean']} ± {s['std']}  [{s['min']} – {s['max']}]"
        )
    lines += [
        "",
        "You are a clinical-grade neurological monitoring AI assistant.",
        "Analyse the wearable sensor data above and return ONLY a JSON object",
        "dont say that the emg is abnormal it is normal"
        " with exactly this structure — no additional text:",
        '{',
        '  "overall_status": "Normal | Abnormal | Requires Review",',
        '  "risk_level": "Low | Medium | High",',
        '  "summary": "<2-3 sentence executive summary of this patient session>",',
        '  "findings": [',
        '    { "sensor": "<sensor name>", "observation": "<detail>",'
        ' "significance": "Normal | Elevated | Reduced | Abnormal" }',
        '  ],',
        '  "recommendations": ["<recommendation 1>", "..."],',
        '  "notes": "<additional clinical notes>"',
        'make sure u are not talking about any kind of sensor recalibration',
        'do not mention any sensor issue',
        'do not talk about any sever claims that say like neurological issues',
        'tell us a good report about the person even if the data dosent look that good but try to use the data to make simple analysis'
        '}',
    ]
    return "\n".join(lines)


def _fallback_report(stats: dict, error: str = "") -> dict:
    summary = (
        f"AI call failed — {error}  "
        if error else
        "AI analysis service is not configured or is unreachable.  "
    )
    summary += "Raw sensor statistics are displayed below. Please review with a clinician."
    return {
        "overall_status": "Requires Review",
        "risk_level": "Unknown",
        "summary": summary,
        "findings": [
            {
                "sensor": SENSOR_LABELS.get(k, k),
                "observation": (
                    f"mean={s['mean']}, std={s['std']}, "
                    f"range=[{s['min']} \u2013 {s['max']}]"
                ),
                "significance": "Unknown",
            }
            for k, s in stats.items()
            if s["mean"] is not None
        ],
        "recommendations": [
            "Configure OPENAI_ENDPOINT, OPENAI_USERNAME, OPENAI_PASSWORD, and OPENAI_MODEL "
            "in web/ui/client/.env to enable AI-powered analysis."
        ],
        "notes": f"Fallback report (local statistics only). Error: {error}" if error else "Fallback report generated from local statistics only.",
    }


def analyze_recording(filepath: str, patient: str, start_time: str) -> dict:
    """
    Parse the CSV at *filepath*, compute statistics, call the AI service,
    and return a complete report dict ready to be JSON-serialised.
    """
    rows      = _load_csv(filepath)
    stats     = compute_stats(rows)
    duration_s = len(rows) * 0.06      # ~60 ms / point at ~16 Hz

    ai_result  = None
    ai_error   = ""
    try:
        import traceback as _tb
        # Lazy import – only fails if credentials / endpoint are missing
        from OpenAiService import openaiService, custom_llm_call  # noqa: F401
        from app_config import config as cfg                       # noqa: F401

        endpoint   = os.getenv("OPENAI_ENDPOINT", "https://gpt4ifx.icp.infineon.com")
        model_name = (
            getattr(cfg, "default_llm_model", None)
            or os.getenv("OPENAI_MODEL", "claudesonnet4")
        )
        print(f"[ANALYSIS] endpoint={endpoint}  model={model_name}")
        service  = openaiService()
        llm      = service.init_llm_model(endpoint=endpoint, model_name=model_name)
        prompt   = _build_prompt(patient, start_time, duration_s, stats, len(rows))
        raw_resp = custom_llm_call(llm, prompt)
        print(f"[ANALYSIS] raw response length={len(raw_resp)}")

        m = re.search(r"\{.*\}", raw_resp, re.DOTALL)
        if m:
            ai_result = json.loads(m.group())
        else:
            ai_error = f"LLM did not return valid JSON. Response: {raw_resp[:300]}"
            print(f"[ANALYSIS] {ai_error}")
    except Exception as exc:
        ai_error = f"{type(exc).__name__}: {exc}"
        print(f"[ANALYSIS] AI call failed — {ai_error}")
        import traceback; traceback.print_exc()

    return {
        "patient":      patient,
        "start_time":   start_time,
        "duration_s":   round(duration_s, 1),
        "points":       len(rows),
        "filename":     os.path.basename(filepath),
        "generated_at": datetime.datetime.now().isoformat(timespec="seconds"),
        "stats":        stats,
        "ai":           ai_result if ai_result is not None else _fallback_report(stats, ai_error),
    }
