"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { Curves } from "@/types/range";
import { useTheme } from "@/lib/theme-context";
import type { Domain } from "@/lib/domains";
import { DOMAIN_METRIC_LABEL } from "@/lib/domains";

interface Props {
  domain: Domain;
  curves: Curves | null;
}

// Averaged across vehicle models — see RangeVsTempChart's note; the
// per-model speed curves are likewise nearly identical here.
export default function RangeVsSpeedChart({ domain, curves }: Props) {
  const { theme } = useTheme();
  const metricLabel = DOMAIN_METRIC_LABEL[domain];
  if (!curves) return null;

  const bySpeed = new Map<number, { sum: number; n: number }>();
  for (const row of curves.range_vs_speed) {
    const entry = bySpeed.get(row.avg_speed_kmh) ?? { sum: 0, n: 0 };
    entry.sum += row.loss_pct;
    entry.n += 1;
    bySpeed.set(row.avg_speed_kmh, entry);
  }
  const data = Array.from(bySpeed.entries())
    .map(([avg_speed_kmh, { sum, n }]) => ({ avg_speed_kmh, loss_pct: Number((sum / n).toFixed(2)) }))
    .sort((a, b) => a.avg_speed_kmh - b.avg_speed_kmh);

  const stroke = theme === "dark" ? "#9085e9" : "#4a3aa7";
  const fillId = "rangeVsSpeedGradient";

  return (
    <div className="rounded-md border p-4" style={{ background: "var(--bg2)", borderColor: "var(--border)" }}>
      <div className="font-mono text-[10px] uppercase tracking-widest mb-3" style={{ color: "var(--muted2)" }}>
        {metricLabel} vs Average Speed <span style={{ color: "var(--muted2)", fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(avg across models)</span>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={data} margin={{ left: 0, right: 8, top: 4, bottom: 0 }}>
          <defs>
            <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={stroke} stopOpacity={0.55} />
              <stop offset="95%" stopColor={stroke} stopOpacity={0.04} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="avg_speed_kmh" tick={{ fontSize: 11, fill: "var(--muted2)" }} unit=" km/h" />
          <YAxis tick={{ fontSize: 11, fill: "var(--muted2)" }} unit="%" />
          <Tooltip contentStyle={{ background: "var(--bg2)", border: "1px solid var(--border)", fontSize: 12 }} />
          <Area type="monotone" dataKey="loss_pct" name={`${metricLabel} %`} stroke={stroke} strokeWidth={3} fill={`url(#${fillId})`} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
