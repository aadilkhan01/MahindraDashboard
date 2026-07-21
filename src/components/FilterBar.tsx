"use client";

import { useTheme } from "@/lib/theme-context";
import type { Domain } from "@/lib/domains";
import { DOMAIN_VEHICLE_MODELS } from "@/lib/domains";

// region/season/driving_mode categorical sets are identical across all 3
// domains (verified against real clientData in each Mongo database) —
// this stays a single shared constant. Vehicle models differ per domain;
// use DOMAIN_VEHICLE_MODELS[domain] instead of a fixed list.
export const REGIONS = [
  "Central India",
  "Mumbai metro",
  "Himalayan / hill",
  "Western desert",
  "South India (coastal)",
  "North India (plains)",
];

interface Props {
  domain: Domain;
  vehicleModel: string | null;
  region: string | null;
  onVehicleModelChange: (v: string | null) => void;
  onRegionChange: (v: string | null) => void;
  onReset: () => void;
  vehiclesInView: number;
}

function Select({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string | null;
  onChange: (v: string | null) => void;
  options: string[];
  placeholder: string;
}) {
  return (
    <select
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value || null)}
      className="font-mono text-xs rounded-md border px-2.5 py-1.5 outline-none"
      style={{ background: "var(--bg3)", borderColor: "var(--border)", color: "var(--text)" }}
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

export default function FilterBar({ domain, vehicleModel, region, onVehicleModelChange, onRegionChange, onReset, vehiclesInView }: Props) {
  const { theme, toggleTheme } = useTheme();
  const vehicleModels = DOMAIN_VEHICLE_MODELS[domain];

  return (
    <div
      className="flex items-center gap-2 px-4 py-2.5 border-b flex-wrap sticky top-0 z-30 backdrop-blur"
      style={{ background: "color-mix(in srgb, var(--bg2) 88%, transparent)", borderColor: "var(--border)" }}
    >
      <Select value={vehicleModel} onChange={onVehicleModelChange} options={vehicleModels} placeholder="All models" />
      <Select value={region} onChange={onRegionChange} options={REGIONS} placeholder="All regions" />

      <button
        type="button"
        onClick={onReset}
        className="font-mono text-xs rounded-md border px-2.5 py-1.5 transition-colors hover:border-[var(--accent)]"
        style={{ background: "var(--bg3)", borderColor: "var(--border)", color: "var(--muted)" }}
      >
        Reset
      </button>

      <span
        className="font-mono text-xs rounded-md border px-2.5 py-1.5"
        style={{ background: "var(--bg3)", borderColor: "var(--border)", color: "var(--muted2)" }}
      >
        <strong style={{ color: "var(--accent)" }}>{vehiclesInView}</strong> vehicles in sample view
      </span>

      <button
        type="button"
        onClick={toggleTheme}
        className="ml-auto w-8 h-8 rounded-full flex items-center justify-center border transition-all hover:border-[var(--accent)] hover:text-[var(--accent)]"
        style={{ background: "var(--bg3)", borderColor: "var(--border)", color: "var(--muted2)" }}
        title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      >
        {theme === "dark" ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="5" />
            <line x1="12" y1="1" x2="12" y2="3" />
            <line x1="12" y1="21" x2="12" y2="23" />
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
            <line x1="1" y1="12" x2="3" y2="12" />
            <line x1="21" y1="12" x2="23" y2="12" />
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        )}
      </button>
    </div>
  );
}
