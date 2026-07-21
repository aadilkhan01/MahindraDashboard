"""
Vercel Python serverless function backing the dashboard's Interactive
Explorer ("Live Prediction"). Ported from each domain's own pipeline_2/
score.py --point mode (see the adityabirla-ml monorepo), trimmed to just
what single-point prediction needs.

Runtime deps are deliberately minimal (onnxruntime + numpy only, no
pandas/scikit-learn/xgboost/pyarrow) — those four alone pulled in ~1.1GB
of Linux wheels, blowing well past Vercel's 500MB function-size cap. Each
domain's XGBRegressor was converted to ONNX offline (onnxmltools,
verified <2e-5 max prediction diff vs the original model — see git
history), and the fitted StandardScaler / training-set medians+modes were
dumped to plain JSON, so nothing here needs to unpickle a scikit-learn or
xgboost object. If a domain is retrained onto a different winning model,
its ONNX export + scaler.json + reference.json all need regenerating from
the new pipeline_2/ artifacts, not just copied in.
"""

import json
from pathlib import Path

import numpy as np
import onnxruntime as ort
from flask import Flask, jsonify, request

app = Flask(__name__)

ASSETS_DIR = Path(__file__).resolve().parent / "_assets"

CATEGORICAL_COLS = ["vehicle_model", "region", "season", "driving_mode"]

DOMAIN_CONFIG = {
    "ev": {
        "numeric_input_cols": [
            "battery_capacity_kwh", "vehicle_age_years", "battery_soh_pct", "outside_temp_c",
            "humidity_pct", "avg_speed_kmh", "fast_charge_freq_per_month", "cabin_ac_on",
            "soc_start_pct", "soc_end_pct", "energy_consumed_kwh", "trip_distance_km", "ideal_range_km",
        ],
        "ideal_col": "ideal_range_km",
    },
    "petrol": {
        "numeric_input_cols": [
            "engine_capacity_cc", "vehicle_age_years", "engine_health_pct", "outside_temp_c",
            "humidity_pct", "avg_speed_kmh", "service_overdue_days", "ac_on",
            "fuel_start_pct", "fuel_end_pct", "fuel_consumed_litres", "trip_distance_km", "ideal_mileage_kmpl",
        ],
        "ideal_col": "ideal_mileage_kmpl",
    },
    "diesel": {
        "numeric_input_cols": [
            "engine_capacity_cc", "vehicle_age_years", "engine_health_pct", "outside_temp_c",
            "humidity_pct", "avg_speed_kmh", "service_overdue_days", "ac_on",
            "fuel_start_pct", "fuel_end_pct", "fuel_consumed_litres", "trip_distance_km", "ideal_mileage_kmpl",
        ],
        "ideal_col": "ideal_mileage_kmpl",
    },
}

LOW_CONFIDENCE_MIN_SUPPORT = 20

_artifact_cache = {}


def load_artifacts(domain):
    if domain in _artifact_cache:
        return _artifact_cache[domain]

    assets_dir = ASSETS_DIR / domain
    session = ort.InferenceSession(str(assets_dir / "model.onnx"))
    input_name = session.get_inputs()[0].name
    scaler = json.loads((assets_dir / "scaler.json").read_text())
    feature_cols = json.loads((assets_dir / "feature_columns.json").read_text())
    density = json.loads((assets_dir / "training_density.json").read_text())
    reference = json.loads((assets_dir / "reference.json").read_text())

    artifacts = (session, input_name, scaler, feature_cols, density, reference)
    _artifact_cache[domain] = artifacts
    return artifacts


def _category_values(feature_cols, cat_col):
    prefix = f"{cat_col}_"
    return [c[len(prefix):] for c in feature_cols if c.startswith(prefix)]


def build_feature_row(overrides, reference, feature_cols, cfg):
    row = {}
    for col in cfg["numeric_input_cols"]:
        if col in feature_cols:
            row[col] = overrides.get(col, reference["numeric_medians"][col])
    if "temp_humidity_index" in feature_cols:
        row["temp_humidity_index"] = row["outside_temp_c"] * row["humidity_pct"] / 100.0

    for cat_col in CATEGORICAL_COLS:
        chosen = overrides.get(cat_col, reference["categorical_modes"][cat_col])
        valid_values = _category_values(feature_cols, cat_col)
        if chosen not in valid_values:
            raise ValueError(f"Unknown {cat_col}={chosen!r}; expected one of {valid_values}")
        for val in valid_values:
            row[f"{cat_col}_{val}"] = 1 if val == chosen else 0

    # float64 here, not float32: scikit-learn's StandardScaler.transform()
    # (what these numbers are meant to match) computes in float64, and a
    # value that lands almost exactly on one of the model's tree-split
    # thresholds can flip to the other branch — and swing the prediction by
    # several points — from a rounding difference as small as 1e-7 if the
    # scaling itself is done in float32. Verified against the original
    # sklearn+xgboost pipeline: float64 scaling here reproduces its output
    # to <1e-4, float32 scaling did not (see git history).
    ordered = np.array([[row[c] for c in feature_cols]], dtype=np.float64)
    return ordered, row


def confidence_flag(row_dict, density):
    model_name = row_dict.get("_vehicle_model_chosen")
    temp = row_dict["outside_temp_c"]
    temp_band = int(temp // 10 * 10)
    key = f"{model_name}|{temp_band}"
    support = density.get(key, 0)
    return support < LOW_CONFIDENCE_MIN_SUPPORT, support


def predict_point(domain, overrides):
    cfg = DOMAIN_CONFIG[domain]
    session, input_name, scaler, feature_cols, density, reference = load_artifacts(domain)

    row_arr, row_dict = build_feature_row(overrides, reference, feature_cols, cfg)
    chosen_model = overrides.get("vehicle_model", reference["categorical_modes"]["vehicle_model"])
    row_dict["_vehicle_model_chosen"] = chosen_model

    mean = np.array(scaler["mean"], dtype=np.float64)
    scale = np.array(scaler["scale"], dtype=np.float64)
    scaled = ((row_arr - mean) / scale).astype(np.float32)

    pred_loss_pct = max(0.0, float(session.run(None, {input_name: scaled})[0].reshape(-1)[0]))

    ideal_value = row_dict[cfg["ideal_col"]]
    estimated_value = round(ideal_value * (1 - pred_loss_pct / 100.0), 2)

    low_confidence, support_n = confidence_flag(row_dict, density)

    return {
        "model_used": "XGBoost",
        "inputs": dict(overrides),
        "predicted_loss_pct": round(pred_loss_pct, 2),
        "predicted_estimated_value": estimated_value,
        "ideal_value": float(ideal_value),
        "low_confidence": bool(low_confidence),
        "training_support_n": support_n,
    }


def parse_domain(value):
    if value in ("petrol", "diesel"):
        return value
    return "ev"


@app.route("/api/predict", methods=["POST"])
def predict():
    domain = parse_domain(request.args.get("domain"))
    overrides = request.get_json(force=True, silent=True) or {}
    try:
        result = predict_point(domain, overrides)
        return jsonify({"source": "live", "data": result})
    except Exception as err:
        return jsonify({"source": "error", "error": str(err)}), 500
