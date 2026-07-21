"use client";

import { ComposedChart, Scatter, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import type { ScoredSampleRow } from "@/types/range";
import { vehicleModelColor } from "@/lib/colors";
import { useTheme } from "@/lib/theme-context";
import type { Domain } from "@/lib/domains";
import { DOMAIN_METRIC_LABEL, DOMAIN_VEHICLE_MODELS } from "@/lib/domains";

interface Props {
  domain: Domain;
  rows: ScoredSampleRow[];
}

export default function PredictionAccuracyScatter({ domain, rows }: Props) {
  const { theme } = useTheme();
  const vehicleModels = DOMAIN_VEHICLE_MODELS[domain];
  const metricLabel = DOMAIN_METRIC_LABEL[domain];

  if (rows.length === 0) {
    return (
      <div className="rounded-md border p-4 text-sm" style={{ background: "var(--bg2)", borderColor: "var(--border)", color: "var(--muted2)" }}>
        No sampled vehicles match the current filters.
      </div>
    );
  }

  const values = rows.flatMap((r) => [r.actual_loss_pct, r.predicted_loss_pct]);
  const lo = Math.floor(Math.min(...values));
  const hi = Math.ceil(Math.max(...values));
  const diagonal = [{ actual_loss_pct: lo, perfect: lo }, { actual_loss_pct: hi, perfect: hi }];

  return (
    <div className="rounded-md border p-4" style={{ background: "var(--bg2)", borderColor: "var(--border)" }}>
      <div className="flex items-center justify-between mb-3">
        <div className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--muted2)" }}>
          Predicted vs Actual {metricLabel}
        </div>
        <div className="text-[11px]" style={{ color: "var(--muted2)" }}>{rows.length} vehicles &middot; dashed line = perfect prediction</div>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart margin={{ left: 0, right: 8, top: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            type="number"
            dataKey="actual_loss_pct"
            name="Actual"
            domain={[lo, hi]}
            unit="%"
            tick={{ fontSize: 11, fill: "var(--muted2)" }}
          />
          <YAxis
            type="number"
            dataKey="predicted_loss_pct"
            name="Predicted"
            domain={[lo, hi]}
            unit="%"
            tick={{ fontSize: 11, fill: "var(--muted2)" }}
          />
          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            contentStyle={{ background: "var(--bg2)", border: "1px solid var(--border)", fontSize: 12 }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Line
            data={diagonal}
            dataKey="perfect"
            stroke="var(--muted2)"
            strokeDasharray="4 4"
            dot={false}
            legendType="none"
            isAnimationActive={false}
          />
          {vehicleModels.map((m) => (
            <Scatter
              key={m}
              name={m}
              data={rows.filter((r) => r.vehicle_model === m)}
              dataKey="predicted_loss_pct"
              fill={vehicleModelColor(m, domain, theme)}
            />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
