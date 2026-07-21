"use client";

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import type { ScoredSampleRow } from "@/types/range";
import { regionColor } from "@/lib/colors";
import { useTheme } from "@/lib/theme-context";

interface Props {
  rows: ScoredSampleRow[];
}

export default function RegionDonutChart({ rows }: Props) {
  const { theme } = useTheme();

  const counts = new Map<string, number>();
  for (const r of rows) counts.set(r.region, (counts.get(r.region) ?? 0) + 1);
  const data = Array.from(counts.entries()).map(([region, count]) => ({ region, count }));

  if (data.length === 0) {
    return (
      <div className="rounded-md border p-4 text-sm" style={{ background: "var(--bg2)", borderColor: "var(--border)", color: "var(--muted2)" }}>
        No sampled vehicles match the current filters.
      </div>
    );
  }

  return (
    <div className="rounded-md border p-4" style={{ background: "var(--bg2)", borderColor: "var(--border)" }}>
      <div className="font-mono text-[10px] uppercase tracking-widest mb-3" style={{ color: "var(--muted2)" }}>
        Sampled Fleet by Region
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie data={data} dataKey="count" nameKey="region" innerRadius={60} outerRadius={95} paddingAngle={2}>
            {data.map((d) => (
              <Cell key={d.region} fill={regionColor(d.region, theme)} stroke="var(--bg2)" strokeWidth={2} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ background: "var(--bg2)", border: "1px solid var(--border)", fontSize: 12 }} />
          <Legend wrapperStyle={{ fontSize: 11 }} layout="vertical" verticalAlign="middle" align="right" />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
