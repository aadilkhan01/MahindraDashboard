"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList } from "recharts";
import type { FeatureImportanceRow } from "@/types/range";
import { seqRedAt } from "@/lib/colors";
import { useTheme } from "@/lib/theme-context";

interface Props {
  importance: FeatureImportanceRow[] | null;
}

export default function FeatureImportanceChart({ importance }: Props) {
  const { theme } = useTheme();
  if (!importance) return null;

  const top10 = importance.slice(0, 10).slice().reverse();

  return (
    <div className="rounded-md border p-4" style={{ background: "var(--bg2)", borderColor: "var(--border)" }}>
      <div className="font-mono text-[10px] uppercase tracking-widest mb-3" style={{ color: "var(--muted2)" }}>
        Global Feature Importance (top 10)
      </div>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={top10} layout="vertical" margin={{ left: 24, right: 16, top: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" tick={{ fontSize: 11, fill: "var(--muted2)" }} />
          <YAxis type="category" dataKey="feature" width={150} tick={{ fontSize: 10, fill: "var(--muted2)" }} />
          <Tooltip contentStyle={{ background: "var(--bg2)", border: "1px solid var(--border)", fontSize: 12 }} />
          <Bar dataKey="importance" radius={[0, 6, 6, 0]}>
            {top10.map((row, i) => (
              <Cell key={row.feature} fill={seqRedAt(i, top10.length, theme)} />
            ))}
            <LabelList
              dataKey="importance"
              position="right"
              formatter={(v: number) => `${(v * 100).toFixed(1)}%`}
              style={{ fill: "var(--muted)", fontSize: 11, fontFamily: "var(--font-mono)" }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
