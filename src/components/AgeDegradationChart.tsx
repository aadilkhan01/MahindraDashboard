"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import type { ScoredSampleRow } from "@/types/range";
import { vehicleModelColors } from "@/lib/colors";
import { useTheme } from "@/lib/theme-context";
import type { Domain } from "@/lib/domains";
import { DOMAIN_METRIC_LABEL, DOMAIN_VEHICLE_MODELS } from "@/lib/domains";

const AGE_BRACKETS: [string, number, number][] = [
  ["0-2y", 0, 2],
  ["2-4y", 2, 4],
  ["4-6y", 4, 6],
  ["6-8y", 6, 8],
  ["8y+", 8, 100],
];

interface Props {
  domain: Domain;
  rows: ScoredSampleRow[];
}

export default function AgeDegradationChart({ domain, rows }: Props) {
  const { theme } = useTheme();
  const vehicleModels = DOMAIN_VEHICLE_MODELS[domain];
  const colors = vehicleModelColors(domain, theme);
  const metricLabel = DOMAIN_METRIC_LABEL[domain];

  const data = AGE_BRACKETS.map(([label, lo, hi]) => {
    const entry: Record<string, string | number> = { bracket: label };
    for (const model of vehicleModels) {
      const matching = rows.filter(
        (r) => r.vehicle_model === model && r.vehicle_age_years >= lo && r.vehicle_age_years < hi
      );
      if (matching.length > 0) {
        entry[model] = Number(
          (matching.reduce((sum, r) => sum + r.predicted_loss_pct, 0) / matching.length).toFixed(2)
        );
      }
    }
    return entry;
  });

  return (
    <div className="rounded-md border p-4" style={{ background: "var(--bg2)", borderColor: "var(--border)" }}>
      <div className="flex items-center justify-between mb-3">
        <div className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--muted2)" }}>
          {metricLabel} by Vehicle Age &middot; per Model
        </div>
        <div className="text-[11px]" style={{ color: "var(--muted2)" }}>{rows.length} sampled vehicles</div>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ left: 0, right: 8, top: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="bracket" tick={{ fontSize: 11, fill: "var(--muted2)" }} />
          <YAxis tick={{ fontSize: 11, fill: "var(--muted2)" }} unit="%" />
          <Tooltip contentStyle={{ background: "var(--bg2)", border: "1px solid var(--border)", fontSize: 12 }} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          {vehicleModels.map((m, i) => (
            <Line
              key={m}
              type="monotone"
              dataKey={m}
              name={m}
              stroke={colors[i]}
              strokeWidth={3}
              dot={{ r: 4, fill: colors[i], strokeWidth: 0 }}
              activeDot={{ r: 6 }}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
