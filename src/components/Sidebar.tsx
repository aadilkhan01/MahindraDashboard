"use client";

import { vehicleModelColors } from "@/lib/colors";
import { useTheme } from "@/lib/theme-context";
import type { Domain } from "@/lib/domains";
import { DOMAINS, DOMAIN_LABELS, DOMAIN_METRIC_LABEL, DOMAIN_VEHICLE_MODELS } from "@/lib/domains";
import MahindraLogo from "./MahindraLogo";
import CarBanner from "./CarBanner";

export const SCENES = [
  { id: "overview", label: "The Console" },
  { id: "explorer", label: "Interactive Explorer" },
  { id: "drivers", label: "Drivers" },
  { id: "recommendations", label: "Recommendations" },
] as const;

export type SceneId = (typeof SCENES)[number]["id"];

interface Props {
  domain: Domain;
  onDomainChange: (d: Domain) => void;
  active: SceneId;
  onSelect: (id: SceneId) => void;
}

export default function Sidebar({ domain, onDomainChange, active, onSelect }: Props) {
  const { theme } = useTheme();
  const models = DOMAIN_VEHICLE_MODELS[domain];
  const colors = vehicleModelColors(domain, theme);

  return (
    <aside
      className="w-64 shrink-0 h-dvh overflow-y-auto border-r flex flex-col p-4 gap-4"
      style={{ background: "var(--bg2)", borderColor: "var(--border)" }}
    >
      <div>
        <div className="flex items-center gap-2">
          <MahindraLogo size={26} />
          <div className="font-mono text-sm font-bold tracking-wider" style={{ color: "var(--accent)" }}>
            MAHINDRA<span style={{ color: "var(--muted2)", fontWeight: 300 }}> — </span>FLEET
          </div>
        </div>
        {/* Fixed height (2 lines) regardless of label length ("Range Loss"
            fits on one line, "Mileage Loss" wraps to two) so the domain
            switcher below never shifts vertically when switching domains. */}
        <div
          className="font-mono text-[10px] uppercase tracking-widest mt-1 leading-tight"
          style={{ color: "var(--muted2)", minHeight: "2.4em" }}
        >
          {DOMAIN_METRIC_LABEL[domain]} Intelligence Console
        </div>
      </div>

      <CarBanner />

      <div className="grid grid-cols-3 gap-1 rounded-md border p-1" style={{ borderColor: "var(--border)", background: "var(--bg3)" }}>
        {DOMAINS.map((d) => {
          const isActive = d === domain;
          return (
            <button
              key={d}
              type="button"
              onClick={() => onDomainChange(d)}
              className="font-mono text-[11px] uppercase tracking-wider rounded px-2 py-1.5 transition-colors"
              style={{
                background: isActive ? "var(--accent)" : "transparent",
                color: isActive ? "var(--bg2)" : "var(--muted)",
                fontWeight: isActive ? 700 : 400,
              }}
            >
              {DOMAIN_LABELS[d]}
            </button>
          );
        })}
      </div>

      <nav className="flex flex-col gap-1 mt-2">
        {SCENES.map((scene, i) => {
          const isActive = scene.id === active;
          const label = scene.id === "drivers" ? `${DOMAIN_METRIC_LABEL[domain]} & Drivers` : scene.label;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => onSelect(scene.id)}
              className="text-left rounded-md px-3 py-2 border transition-colors"
              style={{
                background: isActive ? "var(--bg3)" : "transparent",
                borderColor: isActive ? "var(--accent)" : "transparent",
              }}
            >
              <div className="font-mono text-[10px] uppercase tracking-widest" style={{ color: isActive ? "var(--accent)" : "var(--muted2)" }}>
                Gear {i + 1}
              </div>
              <div className="text-sm font-medium" style={{ color: isActive ? "var(--text)" : "var(--muted)" }}>
                {label}
              </div>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto pt-3 border-t text-[11px]" style={{ borderColor: "var(--border)" }}>
        <div className="flex flex-wrap gap-x-3 gap-y-1 mb-2">
          {models.map((m, i) => (
            <span key={m} className="inline-flex items-center gap-1.5" style={{ color: "var(--muted)" }}>
              <span className="w-2 h-2 rounded-full inline-block" style={{ background: colors[i] }} />
              {m}
            </span>
          ))}
        </div>
        <div style={{ color: "var(--muted2)" }}>
          Trained on a synthetic dataset — illustrative, not measured fleet
          results. See Recommendations for caveats.
        </div>
      </div>
    </aside>
  );
}
