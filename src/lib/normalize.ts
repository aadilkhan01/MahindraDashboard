import type { Domain } from "./domains";

// EV's score.py emits range_loss_pct/range_km-named fields (correct,
// domain-native terminology); petrol/diesel emit mileage_loss_pct/
// mileage_kmpl-named fields. These functions normalize both to one common
// shape so every dashboard component works unmodified across all 3
// domains — see mahindra_btms/implement.md's multi-domain section for why
// this lives here rather than renaming the (working) Python-side fields.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizeScoredRow(row: any, domain: Domain) {
  const isEv = domain === "ev";
  return {
    vehicle_id: row.vehicle_id as string,
    vehicle_model: row.vehicle_model as string,
    region: row.region as string,
    vehicle_age_years: row.vehicle_age_years as number,
    reading_timestamp: row.reading_timestamp as string | undefined,
    actual_loss_pct: (isEv ? row.actual_range_loss_pct : row.actual_mileage_loss_pct) as number,
    predicted_loss_pct: (isEv ? row.predicted_range_loss_pct : row.predicted_mileage_loss_pct) as number,
    dominant_driver: row.dominant_driver as string | undefined,
    recommendation: row.recommendation as string | undefined,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizeCurves(curves: any, domain: Domain) {
  const isEv = domain === "ev";
  const lossKey = isEv ? "range_loss_pct" : "mileage_loss_pct";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRow = (r: any) => ({ ...r, loss_pct: r[lossKey] });
  return {
    range_vs_temp: (curves.range_vs_temp || []).map(mapRow),
    range_vs_speed: (curves.range_vs_speed || []).map(mapRow),
    model_comparison: (curves.model_comparison || []).map(mapRow),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizePredictResult(result: any, domain: Domain) {
  const isEv = domain === "ev";
  return {
    model_used: result.model_used as string,
    inputs: result.inputs,
    predicted_loss_pct: (isEv ? result.predicted_range_loss_pct : result.predicted_mileage_loss_pct) as number,
    predicted_estimated_value: (isEv ? result.predicted_estimated_range_km : result.predicted_estimated_mileage_kmpl) as number,
    ideal_value: (isEv ? result.ideal_range_km : result.ideal_mileage_kmpl) as number,
    low_confidence: result.low_confidence as boolean,
    training_support_n: result.training_support_n as number,
  };
}
