"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList } from "recharts";
import type { ScoredSampleRow } from "@/types/range";
import { vehicleModelColor } from "@/lib/colors";
import { useTheme } from "@/lib/theme-context";
import type { Domain } from "@/lib/domains";
import { DOMAIN_METRIC_LABEL, DOMAIN_VEHICLE_MODELS } from "@/lib/domains";

interface Props {
  domain: Domain;
  rows: ScoredSampleRow[];
}

// Built from the live scored sample (this cycle's actual batch), not a
// static "typical conditions" grid prediction — the previous version used
// pipeline_2's precomputed curves.model_comparison, a property of the
// trained model that never changes cycle to cycle, which read as "stuck"
// even though the rest of the dashboard was live. Averaging the live
// sample instead means this bar chart moves with each new cycle, same as
// the donut/table/scatter next to it.
export default function ModelComparisonChart({ domain, rows }: Props) {
  const { theme } = useTheme();
  const vehicleModels = DOMAIN_VEHICLE_MODELS[domain];
  const metricLabel = DOMAIN_METRIC_LABEL[domain];

  const data = vehicleModels.map((vm) => {
    const matching = rows.filter((r) => r.vehicle_model === vm);
    const avg = matching.length
      ? matching.reduce((sum, r) => sum + r.predicted_loss_pct, 0) / matching.length
      : null;
    return { vehicle_model: vm, loss_pct: avg != null ? Number(avg.toFixed(2)) : null, n: matching.length };
  });

  return (
    <div className="rounded-md border p-4" style={{ background: "var(--bg2)", borderColor: "var(--border)" }}>
      <div className="flex items-center justify-between mb-3">
        <div className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--muted2)" }}>
          Avg Predicted {metricLabel} by Model
        </div>
        <div className="text-[11px]" style={{ color: "var(--muted2)" }}>{rows.length} vehicles in current sample</div>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ left: 0, right: 8, top: 24, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="vehicle_model" tick={{ fontSize: 11, fill: "var(--muted2)" }} />
          <YAxis tick={{ fontSize: 11, fill: "var(--muted2)" }} unit="%" domain={[0, (max: number) => Math.ceil(max * 1.15)]} />
          <Tooltip
            contentStyle={{ background: "var(--bg2)", border: "1px solid var(--border)", fontSize: 12 }}
            formatter={(value: number, _name, props) => [`${value}% (n=${props.payload.n})`, `Avg ${metricLabel.toLowerCase()}`]}
          />
          <Bar dataKey="loss_pct" name={`${metricLabel} %`} radius={[4, 4, 0, 0]}>
            {data.map((row) => (
              <Cell key={row.vehicle_model} fill={vehicleModelColor(row.vehicle_model, domain, theme)} />
            ))}
            <LabelList dataKey="loss_pct" position="top" formatter={(v: number) => `${v}%`} style={{ fill: "var(--muted)", fontSize: 11 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
