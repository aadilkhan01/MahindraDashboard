"""
Vercel Python serverless function backing the dashboard's Interactive
Explorer ("Live Prediction"). Ported from each domain's own pipeline_2/
score.py --point mode (see the adityabirla-ml monorepo), trimmed to just
what single-point prediction needs — no SHAP/explainability, no Mongo
live-cycle scoring, no batch artifact export. Only the *current* best
model's .pkl is bundled per domain (all three are XGBoost today, see
api/_assets/<domain>/best_model.json) to keep the function's deployed size
small; if a domain is retrained onto a different winning model, its new
.pkl needs to be copied into api/_assets/<domain>/ too.
"""

import json
from pathlib import Path

import joblib
import pandas as pd
from flask import Flask, jsonify, request

app = Flask(__name__)

ASSETS_DIR = Path(__file__).resolve().parent / "_assets"

CATEGORICAL_COLS = ["vehicle_model", "region", "season", "driving_mode"]

# loss_pct_key/estimated_value_key/ideal_value_key match each domain's own
# score.py field names exactly (see mahindra_btms/pipeline_2/score.py vs
# mahindra_petrol|diesel/pipeline_2/score.py). The Node route this replaces
# used src/lib/normalize.ts to collapse those onto one common
# {predicted_loss_pct, predicted_estimated_value, ideal_value} shape for
# the frontend — normalized here directly instead, since there's no
# equivalent normalize step once this function is the only backend.
DOMAIN_CONFIG = {
    "ev": {
        "target_suffix": "range_loss_pct",
        "numeric_input_cols": [
            "battery_capacity_kwh", "vehicle_age_years", "battery_soh_pct", "outside_temp_c",
            "humidity_pct", "avg_speed_kmh", "fast_charge_freq_per_month", "cabin_ac_on",
            "soc_start_pct", "soc_end_pct", "energy_consumed_kwh", "trip_distance_km", "ideal_range_km",
        ],
        "ideal_col": "ideal_range_km",
    },
    "petrol": {
        "target_suffix": "mileage_loss_pct",
        "numeric_input_cols": [
            "engine_capacity_cc", "vehicle_age_years", "engine_health_pct", "outside_temp_c",
            "humidity_pct", "avg_speed_kmh", "service_overdue_days", "ac_on",
            "fuel_start_pct", "fuel_end_pct", "fuel_consumed_litres", "trip_distance_km", "ideal_mileage_kmpl",
        ],
        "ideal_col": "ideal_mileage_kmpl",
    },
    "diesel": {
        "target_suffix": "mileage_loss_pct",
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

    cfg = DOMAIN_CONFIG[domain]
    assets_dir = ASSETS_DIR / domain
    best_name = json.loads((assets_dir / "best_model.json").read_text())["best_model"]
    model = joblib.load(assets_dir / f"{best_name}_{cfg['target_suffix']}.pkl")
    scaler = joblib.load(assets_dir / f"scaler_{cfg['target_suffix']}.pkl")
    feature_cols = pd.read_csv(assets_dir / "feature_columns.csv")["feature"].tolist()
    density = json.loads((assets_dir / "training_density.json").read_text())
    df = pd.read_parquet(assets_dir / "engineered.parquet")
    reference = build_reference(df, feature_cols, cfg)

    artifacts = (model, scaler, feature_cols, density, best_name, reference)
    _artifact_cache[domain] = artifacts
    return artifacts


def build_reference(df, feature_cols, cfg):
    return {
        "numeric_medians": {
            c: float(df[c].median()) for c in cfg["numeric_input_cols"] if c in feature_cols
        },
        "categorical_modes": {c: df[f"{c}_raw"].mode().iloc[0] for c in CATEGORICAL_COLS},
    }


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

    return pd.DataFrame([row])[feature_cols], row


def confidence_flag(row_dict, density):
    model_name = row_dict.get("_vehicle_model_chosen")
    temp = row_dict["outside_temp_c"]
    temp_band = int(temp // 10 * 10)
    key = f"{model_name}|{temp_band}"
    support = density.get(key, 0)
    return support < LOW_CONFIDENCE_MIN_SUPPORT, support


def predict_point(domain, overrides):
    cfg = DOMAIN_CONFIG[domain]
    model, scaler, feature_cols, density, best_name, reference = load_artifacts(domain)

    row_df, row_dict = build_feature_row(overrides, reference, feature_cols, cfg)
    chosen_model = overrides.get("vehicle_model", reference["categorical_modes"]["vehicle_model"])
    row_dict["_vehicle_model_chosen"] = chosen_model

    scaled = scaler.transform(row_df)
    pred_loss_pct = max(0.0, float(model.predict(scaled)[0]))

    ideal_value = row_df[cfg["ideal_col"]].iloc[0]
    estimated_value = round(ideal_value * (1 - pred_loss_pct / 100.0), 2)

    low_confidence, support_n = confidence_flag(row_dict, density)

    return {
        "model_used": best_name,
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
