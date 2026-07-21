export interface FeatureImportanceRow {
  feature: string;
  importance: number;
}

// loss_pct is normalized at the API layer (lib/normalize.ts) from EV's
// range_loss_pct / petrol+diesel's mileage_loss_pct so every chart
// component works across all 3 domains unmodified.
export interface Curves {
  range_vs_temp: { vehicle_model: string; outside_temp_c: number; loss_pct: number }[];
  range_vs_speed: { vehicle_model: string; avg_speed_kmh: number; loss_pct: number }[];
  model_comparison: { vehicle_model: string; loss_pct: number }[];
}

export interface ScoredSampleRow {
  vehicle_id: string;
  vehicle_model: string;
  region: string;
  vehicle_age_years: number;
  reading_timestamp?: string;
  actual_loss_pct: number;
  predicted_loss_pct: number;
  dominant_driver?: string;
  recommendation?: string;
}

export interface RecommendationCard {
  rank: number;
  dominant_driver: string;
  importance: number;
  recommendation: string;
}

export interface PredictInputs {
  vehicle_model: string;
  region?: string;
  season?: string;
  driving_mode?: string;
  outside_temp_c: number;
  humidity_pct: number;
  avg_speed_kmh: number;
  vehicle_age_years: number;
}

export interface PredictResult {
  model_used: string;
  inputs: Partial<PredictInputs>;
  predicted_loss_pct: number;
  predicted_estimated_value: number;
  ideal_value: number;
  low_confidence: boolean;
  training_support_n: number;
}
