import { lazy, Suspense, useState } from "react";
import { Box, Maximize2, Ruler } from "lucide-react";
import FloorPlan2D from "./FloorPlan2D.jsx";

const BuildingView3D = lazy(() => import("./BuildingView3D.jsx"));

export default function DesignPreview({ design }) {
  const [tab, setTab] = useState("2d");
  return (
    <section className="preview-card">
      <header className="preview-header">
        <div><p className="eyebrow">GENERATED DESIGN</p><h2>{design.project_name}</h2></div>
        <span className="status-pill"><i /> Ready</span>
      </header>
      <div className="preview-meta">
        <span><Ruler size={14} /> {design.site.width} × {design.site.length} {design.unit}</span>
        <span><Box size={14} /> {design.building.floors} floors</span>
      </div>
      <div className="preview-tabs" role="tablist">
        <button role="tab" aria-selected={tab === "2d"} className={tab === "2d" ? "active" : ""} onClick={() => setTab("2d")}>2D Floor plan</button>
        <button role="tab" aria-selected={tab === "3d"} className={tab === "3d" ? "active" : ""} onClick={() => setTab("3d")}>3D Elevation</button>
        <button className="icon-button" aria-label="Preview fits to canvas"><Maximize2 size={16} /></button>
      </div>
      {tab === "2d" ? <FloorPlan2D design={design} /> : <Suspense fallback={<div className="model-loading">Preparing 3D view…</div>}><BuildingView3D design={design} /></Suspense>}
    </section>
  );
}
