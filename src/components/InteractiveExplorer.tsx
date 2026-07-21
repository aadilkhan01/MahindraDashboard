"use client";

import { useEffect, useState } from "react";
import type { PredictResult } from "@/types/range";
import { REGIONS } from "./FilterBar";
import { formatUnit, formatPct } from "@/lib/format";
import type { Domain } from "@/lib/domains";
import { DOMAIN_METRIC_LABEL, DOMAIN_VALUE_LABEL, DOMAIN_VALUE_UNIT, DOMAIN_VEHICLE_MODELS } from "@/lib/domains";

const SEASONS = ["Spring/Autumn", "Monsoon", "Summer", "Winter"];
const DRIVING_MODES = ["Eco", "Normal", "Sport"];

interface Props {
  domain: Domain;
  initialVehicleModel: string | null;
  initialRegion: string | null;
}

function Slider({
  label, unit, value, min, max, step, onChange,
}: { label: string; unit: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1" style={{ color: "var(--muted)" }}>
        <span>{label}</span>
        <span className="font-mono" style={{ color: "var(--accent)" }}>{value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full" />
    </div>
  );
}

function Select({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div>
      <div className="text-xs mb-1" style={{ color: "var(--muted)" }}>{label}</div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full font-mono text-xs rounded-md border px-2.5 py-1.5 outline-none"
        style={{ background: "var(--bg2)", borderColor: "var(--border)", color: "var(--text)" }}
      >
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

export default function InteractiveExplorer({ domain, initialVehicleModel, initialRegion }: Props) {
  const vehicleModels = DOMAIN_VEHICLE_MODELS[domain];
  const metricLabel = DOMAIN_METRIC_LABEL[domain];
  const valueLabel = DOMAIN_VALUE_LABEL[domain];
  const valueUnit = DOMAIN_VALUE_UNIT[domain];

  const [vehicleModel, setVehicleModel] = useState(initialVehicleModel ?? vehicleModels[0]);
  const [region, setRegion] = useState(initialRegion ?? REGIONS[0]);
  const [season, setSeason] = useState(SEASONS[0]);
  const [drivingMode, setDrivingMode] = useState(DRIVING_MODES[1]);
  const [temp, setTemp] = useState(30);
  const [humidity, setHumidity] = useState(55);
  const [speed, setSpeed] = useState(40);
  const [age, setAge] = useState(3);

  const [result, setResult] = useState<PredictResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!vehicleModels.includes(vehicleModel)) setVehicleModel(vehicleModels[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domain]);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/predict?domain=${domain}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vehicle_model: vehicleModel,
            region,
            season,
            driving_mode: drivingMode,
            outside_temp_c: temp,
            humidity_pct: humidity,
            avg_speed_kmh: speed,
            vehicle_age_years: age,
          }),
          signal: controller.signal,
        });
        const json = await res.json();
        if (json.source === "error") throw new Error(json.error);
        setResult(json.data);
      } catch (e) {
        if ((e as Error).name !== "AbortError") setError(String(e));
      } finally {
        setLoading(false);
      }
    }, 350);
    return () => { clearTimeout(timeout); controller.abort(); };
  }, [domain, vehicleModel, region, season, drivingMode, temp, humidity, speed, age]);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="rounded-md border p-4 space-y-4" style={{ background: "var(--bg2)", borderColor: "var(--border)" }}>
        <div className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--muted2)" }}>
          Trip Conditions
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Vehicle model" value={vehicleModel} options={vehicleModels} onChange={setVehicleModel} />
          <Select label="Region" value={region} options={REGIONS} onChange={setRegion} />
          <Select label="Season" value={season} options={SEASONS} onChange={setSeason} />
          <Select label="Driving mode" value={drivingMode} options={DRIVING_MODES} onChange={setDrivingMode} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Slider label="Outside temperature" unit="°C" value={temp} min={-10} max={45} step={1} onChange={setTemp} />
          <Slider label="Humidity" unit="%" value={humidity} min={20} max={95} step={1} onChange={setHumidity} />
          <Slider label="Average speed" unit=" km/h" value={speed} min={10} max={100} step={1} onChange={setSpeed} />
          <Slider label="Vehicle age" unit=" yrs" value={age} min={0} max={10} step={1} onChange={setAge} />
        </div>
      </div>

      <div className="rounded-md border p-4 flex flex-col gap-3" style={{ background: "var(--bg2)", borderColor: "var(--border)" }}>
        <div className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--muted2)" }}>
          Live Prediction
        </div>
        {error && <div className="text-xs" style={{ color: "var(--critical)" }}>{error}</div>}
        {result && (
          <>
            <div>
              <div className="font-mono text-3xl font-semibold" style={{ color: "var(--accent)" }}>
                {formatPct(result.predicted_loss_pct)}
              </div>
              <div className="text-xs" style={{ color: "var(--muted2)" }}>predicted {metricLabel.toLowerCase()}</div>
            </div>
            <div>
              <div className="font-mono text-xl font-semibold" style={{ color: "var(--text)" }}>
                {formatUnit(result.predicted_estimated_value, valueUnit)}
              </div>
              <div className="text-xs" style={{ color: "var(--muted2)" }}>
                of {formatUnit(result.ideal_value, valueUnit)} ideal {valueLabel.toLowerCase()}
              </div>
            </div>
            <div className="text-[11px] font-mono" style={{ color: "var(--muted2)" }}>
              {loading ? "updating…" : "up to date"}
            </div>
            {result.low_confidence && (
              <div
                className="rounded-md border px-2.5 py-2 text-[11px] leading-relaxed"
                style={{ background: "color-mix(in srgb, var(--warning) 12%, var(--bg2))", borderColor: "var(--warning)", color: "var(--text)" }}
              >
                <strong style={{ color: "var(--warning)" }}>Low confidence: </strong>
                only {result.training_support_n} training rows support this
                model/temperature combination — treat as extrapolation.
              </div>
            )}
          </>
        )}
        {!result && !error && <div className="text-xs" style={{ color: "var(--muted2)" }}>Scoring…</div>}
      </div>
    </div>
  );
}
