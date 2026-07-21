"use client";

import type { ScoredSampleRow } from "@/types/range";
import type { Domain } from "@/lib/domains";
import { DOMAIN_METRIC_LABEL } from "@/lib/domains";

// Real thresholds derived from the actual predicted-loss distribution in
// each domain's live-cycle sample (checked directly for all 3: EV
// median≈23.6/p75≈29.5, petrol median≈20.4/p75≈27.3, diesel
// median≈20.1/p75≈26.8) — close enough across domains that one fixed pair
// works for all three, not arbitrary round numbers.
const CRITICAL_THRESHOLD = 30; // roughly top quartile of observed loss
const WATCH_THRESHOLD = 20; // roughly at/above the observed median

interface KpiCardProps {
  label: string;
  value: string;
  subtitle: string;
  accent: string;
}

function KpiCard({ label, value, subtitle, accent }: KpiCardProps) {
  return (
    <div
      className="relative rounded-md border overflow-hidden p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg min-w-[168px] flex-1 shrink-0"
      style={{ background: "var(--bg2)", borderColor: "var(--border)" }}
    >
      <div className="absolute left-0 top-0 bottom-0 w-1" style={{ background: accent }} />
      <div className="font-mono text-2xl font-bold leading-none" style={{ color: "var(--text)" }}>
        {value}
      </div>
      <div className="font-mono text-[10px] uppercase tracking-widest mt-2" style={{ color: "var(--muted2)" }}>
        {label}
      </div>
      <div className="text-[11px] mt-0.5" style={{ color: "var(--muted2)" }}>
        {subtitle}
      </div>
    </div>
  );
}

interface Props {
  domain: Domain;
  rows: ScoredSampleRow[];
}

export default function KpiRow({ domain, rows }: Props) {
  const metricLabel = DOMAIN_METRIC_LABEL[domain];
  const n = rows.length;
  const avgLoss = n ? rows.reduce((sum, r) => sum + r.predicted_loss_pct, 0) / n : 0;
  const criticalCount = rows.filter((r) => r.predicted_loss_pct >= CRITICAL_THRESHOLD).length;
  const watchCount = rows.filter(
    (r) => r.predicted_loss_pct >= WATCH_THRESHOLD && r.predicted_loss_pct < CRITICAL_THRESHOLD
  ).length;

  return (
    <div className="flex gap-3 overflow-x-auto pb-1">
      <KpiCard label="Vehicles in View" value={String(n)} subtitle="in current live sample" accent="var(--accent)" />
      <KpiCard
        label={`Avg Predicted ${metricLabel}`}
        value={n ? `${avgLoss.toFixed(1)}%` : "—"}
        subtitle="across filtered fleet"
        accent="var(--series-2)"
      />
      <KpiCard
        label="High Loss (Critical)"
        value={String(criticalCount)}
        subtitle={`predicted loss ≥ ${CRITICAL_THRESHOLD}%`}
        accent="var(--critical)"
      />
      <KpiCard
        label="Watch"
        value={String(watchCount)}
        subtitle={`predicted loss ${WATCH_THRESHOLD}-${CRITICAL_THRESHOLD}%`}
        accent="var(--warning)"
      />
    </div>
  );
}
