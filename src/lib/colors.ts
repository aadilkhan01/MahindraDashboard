// Palette reused from the sibling mahindra-dashboard project's already
// dataviz-skill-validated palette (fixed hue anchors, OKLCH lightness band,
// chroma floor, CVD separation, contrast vs. surface). Do not hand-pick
// additional colors; extend a ramp below and re-validate instead.

import type { Domain } from "./domains";
import { DOMAIN_VEHICLE_MODELS } from "./domains";

export type ThemeMode = "light" | "dark";

// 4-slot categorical — used for EV (BE 6/BE 9/XUV400/XUV.e8) and petrol
// (Scorpio-N/Thar/XUV300/XUV700), both exactly 4 models.
export const SERIES_LIGHT = ["#2a78d6", "#1baf7a", "#4a3aa7", "#eb6834"];
export const SERIES_DARK = ["#3987e5", "#199e70", "#9085e9", "#d95926"];

// 5-slot categorical — diesel has a 5th model (Bolero). First 5 steps of
// the validated 8-hue categorical theme below, re-validated as its own
// 5-slot set via scripts/validate_palette.js against this dashboard's
// actual surfaces: all checks pass.
export const SERIES5_LIGHT = ["#2a78d6", "#1baf7a", "#eda100", "#008300", "#4a3aa7"];
export const SERIES5_DARK = ["#3987e5", "#199e70", "#c98500", "#008300", "#9085e9"];

// Sequential single-hue (blue), for the feature-importance magnitude bars.
export const SEQ_BLUE_LIGHT = ["#cde2fb", "#9ec5f4", "#6da7ec", "#3987e5", "#256abf", "#184f95"];
export const SEQ_BLUE_DARK = ["#9ec5f4", "#6da7ec", "#3987e5", "#2a78d6", "#1c5cab", "#104281"];

export function seriesColors(theme: ThemeMode): string[] {
  return theme === "dark" ? SERIES_DARK : SERIES_LIGHT;
}

export function seqBlue(theme: ThemeMode): string[] {
  return theme === "dark" ? SEQ_BLUE_DARK : SEQ_BLUE_LIGHT;
}

export function seqBlueAt(idx: number, count: number, theme: ThemeMode): string {
  const ramp = seqBlue(theme);
  if (count <= 1) return ramp[ramp.length - 1];
  const pos = Math.round((idx / (count - 1)) * (ramp.length - 1));
  return ramp[Math.max(0, Math.min(ramp.length - 1, pos))];
}

export function vehicleModelColors(domain: Domain, theme: ThemeMode): string[] {
  const models = DOMAIN_VEHICLE_MODELS[domain];
  if (models.length > 4) return theme === "dark" ? SERIES5_DARK : SERIES5_LIGHT;
  return seriesColors(theme);
}

export function vehicleModelColor(model: string, domain: Domain, theme: ThemeMode): string {
  const models = DOMAIN_VEHICLE_MODELS[domain];
  const idx = models.indexOf(model);
  const colors = vehicleModelColors(domain, theme);
  return colors[idx >= 0 ? idx : 0];
}

// 6-slot categorical for the 6 regions — first 6 steps of the dataviz
// skill's validated 8-hue categorical theme (blue/aqua/yellow/green/
// violet/red), re-validated as its own 6-slot set against this dashboard's
// actual bg3 surfaces (light #f1f5f9, dark #151920) via
// scripts/validate_palette.js: all checks pass; the two light-mode slots
// that fall under 3:1 contrast (aqua, yellow) rely on the legend + tooltip
// labels already shown alongside every chart that uses this ramp (the
// skill's "relief rule" for sub-3:1 categorical slots).
const REGIONS_ORDER = [
  "Central India",
  "Mumbai metro",
  "Himalayan / hill",
  "Western desert",
  "South India (coastal)",
  "North India (plains)",
];
export const REGION_LIGHT = ["#2a78d6", "#1baf7a", "#eda100", "#008300", "#4a3aa7", "#e34948"];
export const REGION_DARK = ["#3987e5", "#199e70", "#c98500", "#008300", "#9085e9", "#e66767"];

export function regionColors(theme: ThemeMode): string[] {
  return theme === "dark" ? REGION_DARK : REGION_LIGHT;
}

export function regionColor(region: string, theme: ThemeMode): string {
  const idx = REGIONS_ORDER.indexOf(region);
  const colors = regionColors(theme);
  return colors[idx >= 0 ? idx : 0];
}

// Full 8-hue categorical theme (dataviz skill's reference palette, re-run
// through scripts/validate_palette.js against this dashboard's actual bg3
// surfaces — all checks pass). Used where a chart benefits from vivid,
// clearly distinct per-item color more than a single-hue magnitude ramp
// (e.g. a ranked bar chart read as "which item," not "how much") — a
// deliberate departure from the sequential-for-magnitude default, made
// after explicit user feedback that the all-blue version read as flat.
export const CATEGORICAL8_LIGHT = ["#2a78d6", "#1baf7a", "#eda100", "#008300", "#4a3aa7", "#e34948", "#e87ba4", "#eb6834"];
export const CATEGORICAL8_DARK = ["#3987e5", "#199e70", "#c98500", "#008300", "#9085e9", "#e66767", "#d55181", "#d95926"];

export function categorical8(theme: ThemeMode): string[] {
  return theme === "dark" ? CATEGORICAL8_DARK : CATEGORICAL8_LIGHT;
}

export function categorical8At(idx: number, theme: ThemeMode): string {
  const ramp = categorical8(theme);
  return ramp[idx % ramp.length];
}

// Red sequential/ordinal ramp — the brand accent color, for magnitude/rank
// charts (e.g. the top-10 feature-importance bars) rather than a mix of
// unrelated hues. Re-validated as its own set via
// scripts/validate_palette.js --ordinal against this dashboard's actual
// surfaces (light #f1f5f9, dark #151920): lightness monotone, adjacent
// steps clear the gap floor, light end clears 2:1 contrast — all pass.
export const SEQ_RED_LIGHT = ["#f87171", "#ef4444", "#dc2626", "#b91c1c", "#7f1d1d"];
export const SEQ_RED_DARK = ["#fecaca", "#fca5a5", "#f87171", "#ef4444", "#dc2626"];

export function seqRed(theme: ThemeMode): string[] {
  return theme === "dark" ? SEQ_RED_DARK : SEQ_RED_LIGHT;
}

export function seqRedAt(idx: number, count: number, theme: ThemeMode): string {
  const ramp = seqRed(theme);
  if (count <= 1) return ramp[ramp.length - 1];
  const pos = Math.round((idx / (count - 1)) * (ramp.length - 1));
  return ramp[Math.max(0, Math.min(ramp.length - 1, pos))];
}
