const COLORS = {
  living: "#e9f1e9",
  kitchen: "#f6eddf",
  bedroom: "#e8eef5",
  bathroom: "#e4f0f0",
  hall: "#f1f0eb",
};

function Dimension({ x1, y1, x2, y2, label, vertical = false }) {
  const id = `arrow-${vertical ? "v" : "h"}`;
  return (
    <g className="dimension">
      <line x1={x1} y1={y1} x2={x2} y2={y2} markerStart={`url(#${id})`} markerEnd={`url(#${id})`} />
      <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - (vertical ? 0 : 7)} textAnchor="middle" transform={vertical ? `rotate(-90 ${(x1 + x2) / 2} ${(y1 + y2) / 2})` : undefined}>{label}</text>
    </g>
  );
}

export default function FloorPlan2D({ design }) {
  const { floor_plan: plan, site, unit } = design;
  const viewW = 760;
  const viewH = 520;
  const padding = 110;
  const scale = Math.min((viewW - 2 * padding) / site.width, (viewH - 2 * padding) / site.length);
  const siteW = site.width * scale;
  const siteH = site.length * scale;
  const buildingW = plan.width * scale;
  const buildingH = plan.length * scale;
  const left = (viewW - siteW) / 2;
  const top = (viewH - siteH) / 2;
  const bx = left + (siteW - buildingW) / 2;
  const by = top + (siteH - buildingH) / 2;

  return (
    <div className="drawing-wrap">
      <svg className="floor-svg" viewBox={`0 0 ${viewW} ${viewH}`} role="img" aria-label={`Architectural floor plan for ${design.project_name}`}>
        <defs>
          <pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M 12 0 L 0 0 0 12" fill="none" stroke="#edf0eb" strokeWidth="0.7" /></pattern>
          <marker id="arrow-h" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5" orient="auto"><path d="M 7 0 L 0 3.5 L 7 7" fill="none" stroke="#63716a" strokeWidth="1" /></marker>
          <marker id="arrow-v" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5" orient="auto"><path d="M 7 0 L 0 3.5 L 7 7" fill="none" stroke="#63716a" strokeWidth="1" /></marker>
        </defs>
        <rect width={viewW} height={viewH} fill="white" />
        <rect x={left} y={top} width={siteW} height={siteH} fill="url(#grid)" stroke="#819088" strokeDasharray="5 4" strokeWidth="1.4" />
        <text x={left + 8} y={top - 11} className="svg-small">SITE BOUNDARY</text>
        <Dimension x1={left} y1={top - 27} x2={left + siteW} y2={top - 27} label={`${site.width} ${unit}`} />
        <Dimension x1={left - 25} y1={top} x2={left - 25} y2={top + siteH} label={`${site.length} ${unit}`} vertical />
        {plan.rooms.map((room) => {
          const x = bx + room.x * scale;
          const y = by + room.y * scale;
          const width = room.width * scale;
          const height = room.length * scale;
          return <g key={room.id}>
            <rect x={x} y={y} width={width} height={height} fill={COLORS[room.kind] || "#f0f0ec"} stroke="#43534b" strokeWidth="1.5" />
            <text x={x + width / 2} y={y + height / 2 - 2} className="room-label">{room.name}</text>
            <text x={x + width / 2} y={y + height / 2 + 11} className="room-area">{(room.width * room.length).toFixed(0)} {unit}²</text>
          </g>;
        })}
        <rect x={bx} y={by} width={buildingW} height={buildingH} fill="none" stroke="#27362f" strokeWidth="4" />
        {plan.openings.map((opening, index) => {
          const t = opening.offset * scale;
          const size = opening.width * scale;
          const line = opening.kind === "window" ? "#4c8c9a" : "#b47d4c";
          const props = opening.wall === "south" ? { x1: bx + t, y1: by + buildingH, x2: bx + t + size, y2: by + buildingH }
            : opening.wall === "north" ? { x1: bx + t, y1: by, x2: bx + t + size, y2: by }
              : opening.wall === "east" ? { x1: bx + buildingW, y1: by + t, x2: bx + buildingW, y2: by + t + size }
                : { x1: bx, y1: by + t, x2: bx, y2: by + t + size };
          return <line key={`${opening.kind}-${index}`} {...props} stroke={line} strokeWidth={opening.kind === "door" ? 4 : 3} />;
        })}
      </svg>
      <div className="drawing-legend"><span><i className="legend-wall" /> Exterior wall</span><span><i className="legend-window" /> Window</span><span><i className="legend-door" /> Entry</span><span className="scale-note">Scale adjusts to site dimensions</span></div>
    </div>
  );
}
