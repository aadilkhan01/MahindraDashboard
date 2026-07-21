export type Domain = "ev" | "petrol" | "diesel";

export const DOMAINS: Domain[] = ["ev", "petrol", "diesel"];

export const DOMAIN_LABELS: Record<Domain, string> = {
  ev: "EV",
  petrol: "Petrol",
  diesel: "Diesel",
};

// Verified against the real clientData in each domain's own Mongo database.
export const DOMAIN_VEHICLE_MODELS: Record<Domain, string[]> = {
  ev: ["BE 6", "BE 9", "XUV400", "XUV.e8"],
  petrol: ["Scorpio-N", "Thar", "XUV300", "XUV700"],
  diesel: ["Bolero", "Scorpio-N", "Thar", "XUV300", "XUV700"],
};

// region/season/driving_mode categorical sets are identical across all 3
// domains (verified) — REGIONS lives in FilterBar.tsx and is shared as-is.

export const DOMAIN_METRIC_LABEL: Record<Domain, string> = {
  ev: "Range Loss",
  petrol: "Mileage Loss",
  diesel: "Mileage Loss",
};

export const DOMAIN_VALUE_LABEL: Record<Domain, string> = {
  ev: "Range",
  petrol: "Mileage",
  diesel: "Mileage",
};

export const DOMAIN_VALUE_UNIT: Record<Domain, string> = {
  ev: "km",
  petrol: "kmpl",
  diesel: "kmpl",
};

export function parseDomain(value: string | null | undefined): Domain {
  if (value === "petrol" || value === "diesel") return value;
  return "ev";
}
