"use client";

import { Thermometer, CalendarClock, Wind, Gauge, Zap, Droplets, BatteryMedium, Activity, type LucideIcon } from "lucide-react";
import type { RecommendationCard } from "@/types/range";
import { categorical8At } from "@/lib/colors";
import { useTheme } from "@/lib/theme-context";

interface Props {
  cards: RecommendationCard[] | null;
}

const LABELS: Record<string, string> = {
  outside_temp_c: "Outside Temperature",
  temp_humidity_index: "Temperature x Humidity",
  vehicle_age_years: "Vehicle Age",
  battery_soh_pct: "Battery State of Health",
  cabin_ac_on: "Cabin AC Usage",
  humidity_pct: "Humidity",
  avg_speed_kmh: "Average Speed",
  fast_charge_freq_per_month: "Fast-Charge Frequency",
};

function humanize(feature: string): string {
  if (LABELS[feature]) return LABELS[feature];
  if (feature.startsWith("driving_mode_")) return `${feature.replace("driving_mode_", "")} Driving Mode`;
  if (feature.startsWith("vehicle_model_")) return feature.replace("vehicle_model_", "");
  if (feature.startsWith("region_")) return feature.replace("region_", "");
  if (feature.startsWith("season_")) return feature.replace("season_", "");
  return feature.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function iconFor(feature: string): LucideIcon {
  if (feature.startsWith("outside_temp") || feature.startsWith("temp_humidity")) return Thermometer;
  if (feature.startsWith("vehicle_age")) return CalendarClock;
  if (feature.startsWith("battery_soh")) return BatteryMedium;
  if (feature.startsWith("cabin_ac")) return Wind;
  if (feature.startsWith("humidity")) return Droplets;
  if (feature.startsWith("driving_mode") || feature.startsWith("avg_speed")) return Gauge;
  if (feature.startsWith("fast_charge")) return Zap;
  return Activity;
}

export default function RecommendationPanel({ cards }: Props) {
  const { theme } = useTheme();

  if (!cards || cards.length === 0) {
    return (
      <div className="rounded-md border p-4 text-sm" style={{ background: "var(--bg2)", borderColor: "var(--border)", color: "var(--muted2)" }}>
        No recommendations available yet — run pipeline_2/score.py.
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {cards.map((card, i) => {
        const accent = categorical8At(i, theme);
        const Icon = iconFor(card.dominant_driver);
        const pct = Math.min(100, card.importance * 100 * 3.2);
        return (
          <div
            key={card.rank}
            className="relative rounded-xl border overflow-hidden p-5 transition-transform hover:-translate-y-1"
            style={{
              background: `linear-gradient(135deg, ${accent}14, var(--bg2) 55%)`,
              borderColor: "var(--border)",
              boxShadow: `0 1px 0 0 ${accent}30 inset`,
            }}
          >
            <div
              className="absolute -right-4 -top-6 font-mono font-bold select-none pointer-events-none"
              style={{ fontSize: 96, color: accent, opacity: 0.08, lineHeight: 1 }}
            >
              {card.rank}
            </div>

            <div className="relative flex items-start gap-3 mb-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                style={{ background: `${accent}22`, color: accent }}
              >
                <Icon size={20} strokeWidth={2.25} />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-[10px] uppercase tracking-widest" style={{ color: accent }}>
                  Driver #{card.rank}
                </div>
                <div className="text-base font-semibold leading-tight" style={{ color: "var(--text)" }}>
                  {humanize(card.dominant_driver)}
                </div>
              </div>
            </div>

            <div className="relative mb-3">
              <div className="flex items-center justify-between text-[10px] font-mono mb-1" style={{ color: "var(--muted2)" }}>
                <span>Model importance</span>
                <span style={{ color: accent }}>{(card.importance * 100).toFixed(1)}%</span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: accent }} />
              </div>
            </div>

            <div className="relative text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
              {card.recommendation}
            </div>
          </div>
        );
      })}
    </div>
  );
}
