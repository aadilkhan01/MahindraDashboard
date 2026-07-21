"use client";

import { useEffect, useMemo, useState } from "react";
import Sidebar, { SCENES, type SceneId } from "./Sidebar";
import FilterBar from "./FilterBar";
import KpiRow from "./KpiRow";
import ModelComparisonChart from "./ModelComparisonChart";
import FeatureImportanceChart from "./FeatureImportanceChart";
import RangeVsTempChart from "./RangeVsTempChart";
import RangeVsSpeedChart from "./RangeVsSpeedChart";
import RecommendationPanel from "./RecommendationPanel";
import InteractiveExplorer from "./InteractiveExplorer";
import VehicleSampleTable from "./VehicleSampleTable";
import RegionDonutChart from "./RegionDonutChart";
import PredictionAccuracyScatter from "./PredictionAccuracyScatter";
import AgeDegradationChart from "./AgeDegradationChart";
import type { Curves, FeatureImportanceRow, RecommendationCard, ScoredSampleRow } from "@/types/range";
import type { Domain } from "@/lib/domains";

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url);
    const json = await res.json();
    if (json.source === "error") return null;
    return json.data as T;
  } catch {
    return null;
  }
}

export default function DashboardClient() {
  const [domain, setDomain] = useState<Domain>("ev");
  const [scene, setScene] = useState<SceneId>(SCENES[0].id);
  const [vehicleModel, setVehicleModel] = useState<string | null>(null);
  const [region, setRegion] = useState<string | null>(null);

  const [featureImportance, setFeatureImportance] = useState<FeatureImportanceRow[] | null>(null);
  const [curves, setCurves] = useState<Curves | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendationCard[] | null>(null);
  const [scoredSample, setScoredSample] = useState<ScoredSampleRow[] | null>(null);

  function handleDomainChange(next: Domain) {
    setDomain(next);
    setScene(SCENES[0].id);
    setVehicleModel(null);
    setRegion(null);
    // Clear stale data immediately so charts don't flash the previous
    // domain's numbers while the new domain's fetches are in flight.
    setFeatureImportance(null);
    setCurves(null);
    setRecommendations(null);
    setScoredSample(null);
  }

  useEffect(() => {
    fetchJson<FeatureImportanceRow[]>(`/api/feature-importance?domain=${domain}`).then(setFeatureImportance);
    fetchJson<Curves>(`/api/curves?domain=${domain}`).then(setCurves);
    fetchJson<RecommendationCard[]>(`/api/recommendations?domain=${domain}`).then(setRecommendations);
    fetchJson<ScoredSampleRow[]>(`/api/scored-sample?domain=${domain}`).then(setScoredSample);
  }, [domain]);

  const filteredSample = useMemo(() => {
    if (!scoredSample) return [];
    return scoredSample.filter(
      (r) => (!vehicleModel || r.vehicle_model === vehicleModel) && (!region || r.region === region)
    );
  }, [scoredSample, vehicleModel, region]);

  return (
    <div className="flex h-dvh overflow-hidden" style={{ background: "var(--bg2)" }}>
      <Sidebar domain={domain} onDomainChange={handleDomainChange} active={scene} onSelect={setScene} />
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden" style={{ background: "var(--bg3)" }}>
        <FilterBar
          domain={domain}
          vehicleModel={vehicleModel}
          region={region}
          onVehicleModelChange={setVehicleModel}
          onRegionChange={setRegion}
          onReset={() => { setVehicleModel(null); setRegion(null); }}
          vehiclesInView={filteredSample.length}
        />
        <main className="flex-1 overflow-y-auto p-4 space-y-4">
          {scene === "overview" && (
            <>
              <KpiRow domain={domain} rows={filteredSample} />
              <div className="grid gap-4 lg:grid-cols-2">
                <ModelComparisonChart domain={domain} rows={filteredSample} />
                <RegionDonutChart rows={filteredSample} />
              </div>
              <VehicleSampleTable domain={domain} rows={filteredSample} />
            </>
          )}

          {scene === "explorer" && (
            <InteractiveExplorer domain={domain} initialVehicleModel={vehicleModel} initialRegion={region} />
          )}

          {scene === "drivers" && (
            <>
              <FeatureImportanceChart importance={featureImportance} />
              <div className="grid gap-4 lg:grid-cols-2">
                <PredictionAccuracyScatter domain={domain} rows={filteredSample} />
                <AgeDegradationChart domain={domain} rows={filteredSample} />
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <RangeVsTempChart domain={domain} curves={curves} />
                <RangeVsSpeedChart domain={domain} curves={curves} />
              </div>
            </>
          )}

          {scene === "recommendations" && <RecommendationPanel cards={recommendations} />}
        </main>
      </div>
    </div>
  );
}
