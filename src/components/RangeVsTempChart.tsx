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

// Averaged across vehicle models rather than 4+ separate lines: verified
// the per-model curves are nearly identical here (the trained model has
// no strong vehicle-model x temperature interaction), so several
// overlapping lines added visual noise without conveying anything a
// single curve doesn't — a gradient-filled area reads better and is
// equally honest about the data.
export default function RangeVsTempChart({ domain, curves }: Props) {
  const { theme } = useTheme();
  const metricLabel = DOMAIN_METRIC_LABEL[domain];
  if (!curves) return null;

  const byTemp = new Map<number, { sum: number; n: number }>();
  for (const row of curves.range_vs_temp) {
    const entry = byTemp.get(row.outside_temp_c) ?? { sum: 0, n: 0 };
    entry.sum += row.loss_pct;
    entry.n += 1;
    byTemp.set(row.outside_temp_c, entry);
  }
  const data = Array.from(byTemp.entries())
    .map(([outside_temp_c, { sum, n }]) => ({ outside_temp_c, loss_pct: Number((sum / n).toFixed(2)) }))
    .sort((a, b) => a.outside_temp_c - b.outside_temp_c);

  const stroke = theme === "dark" ? "#d95926" : "#eb6834";
  const fillId = "rangeVsTempGradient";

  return (
    <div className="rounded-md border p-4" style={{ background: "var(--bg2)", borderColor: "var(--border)" }}>
      <div className="font-mono text-[10px] uppercase tracking-widest mb-3" style={{ color: "var(--muted2)" }}>
        {metricLabel} vs Outside Temperature <span style={{ color: "var(--muted2)", fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(avg across models — curves are nearly identical per model)</span>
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
          <XAxis dataKey="outside_temp_c" tick={{ fontSize: 11, fill: "var(--muted2)" }} unit="°C" />
          <YAxis tick={{ fontSize: 11, fill: "var(--muted2)" }} unit="%" />
          <Tooltip contentStyle={{ background: "var(--bg2)", border: "1px solid var(--border)", fontSize: 12 }} />
          <Area type="monotone" dataKey="loss_pct" name={`${metricLabel} %`} stroke={stroke} strokeWidth={3} fill={`url(#${fillId})`} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
