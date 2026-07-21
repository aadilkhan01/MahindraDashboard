"use client";

import { useMemo, useState } from "react";
import type { ScoredSampleRow } from "@/types/range";
import type { Domain } from "@/lib/domains";
import { DOMAIN_METRIC_LABEL } from "@/lib/domains";

type SortKey = "actual_loss_pct" | "predicted_loss_pct";
type SortDir = "asc" | "desc";

interface Props {
  domain: Domain;
  rows: ScoredSampleRow[];
}

function SortableHeader({
  label, active, dir, onClick, align = "left",
}: { label: string; active: boolean; dir: SortDir; onClick: () => void; align?: "left" | "right" }) {
  return (
    <th
      onClick={onClick}
      className={`font-mono font-normal uppercase tracking-wider px-4 py-2 cursor-pointer select-none hover:opacity-80 ${align === "right" ? "text-right" : "text-left"}`}
    >
      <span className="inline-flex items-center gap-1" style={{ flexDirection: align === "right" ? "row-reverse" : "row" }}>
        {label}
        <span style={{ color: active ? "var(--accent)" : "var(--border2)" }}>{dir === "asc" ? "▲" : "▼"}</span>
      </span>
    </th>
  );
}

export default function VehicleSampleTable({ domain, rows }: Props) {
  const metricLabel = DOMAIN_METRIC_LABEL[domain];
  const [sortKey, setSortKey] = useState<SortKey>("predicted_loss_pct");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const sorted = useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      const cmp = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
      return sortDir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [rows, sortKey, sortDir]);

  const shown = sorted.slice(0, 25);

  return (
    <div className="rounded-md border overflow-hidden" style={{ background: "var(--bg2)", borderColor: "var(--border)" }}>
      <div className="px-4 py-2.5 border-b font-mono text-[10px] uppercase tracking-widest" style={{ borderColor: "var(--border)", color: "var(--muted2)" }}>
        Scored Vehicle Sample ({rows.length} in filter, showing {shown.length})
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr style={{ color: "var(--muted2)" }}>
              <th className="text-left font-mono font-normal uppercase tracking-wider px-4 py-2">Vehicle</th>
              <th className="text-left font-mono font-normal uppercase tracking-wider px-4 py-2">Model</th>
              <th className="text-left font-mono font-normal uppercase tracking-wider px-4 py-2">Region</th>
              <SortableHeader label={`Actual ${metricLabel} %`} active={sortKey === "actual_loss_pct"} dir={sortDir} onClick={() => toggleSort("actual_loss_pct")} align="right" />
              <SortableHeader label={`Predicted ${metricLabel} %`} active={sortKey === "predicted_loss_pct"} dir={sortDir} onClick={() => toggleSort("predicted_loss_pct")} align="right" />
              <th className="text-left font-mono font-normal uppercase tracking-wider px-4 py-2">Dominant Driver</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.vehicle_id} className="border-t" style={{ borderColor: "var(--border)" }}>
                <td className="px-4 py-2 font-mono" style={{ color: "var(--text)" }}>{r.vehicle_id}</td>
                <td className="px-4 py-2" style={{ color: "var(--muted)" }}>{r.vehicle_model}</td>
                <td className="px-4 py-2" style={{ color: "var(--muted)" }}>{r.region}</td>
                <td className="px-4 py-2 text-right font-mono" style={{ color: "var(--text)" }}>{r.actual_loss_pct.toFixed(1)}</td>
                <td className="px-4 py-2 text-right font-mono" style={{ color: "var(--accent)" }}>{r.predicted_loss_pct.toFixed(1)}</td>
                <td className="px-4 py-2" style={{ color: "var(--muted)" }}>{r.dominant_driver ?? "—"}</td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center" style={{ color: "var(--muted2)" }}>
                  No sampled vehicles match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
