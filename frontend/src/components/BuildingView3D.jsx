import { Canvas } from "@react-three/fiber";
import { Grid, OrbitControls } from "@react-three/drei";

function House({ design }) {
  const unitFactor = design.unit === "ft" ? 0.3048 : 1;
  const width = design.floor_plan.width * unitFactor;
  const length = design.floor_plan.length * unitFactor;
  const floorHeight = Number(design.building.height_per_floor) * unitFactor;
  const floors = Number(design.building.floors);
  const thickness = Math.max(width, length) * 0.012;
  const pieces = [];

  function addWallPiece(key, wall, start, span, y, height, color) {
    if (span <= 0 || height <= 0) return;
    const horizontal = wall === "south" || wall === "north";
    const position = horizontal
      ? [start + span / 2, y + height / 2, wall === "south" ? 0 : length]
      : [wall === "west" ? 0 : width, y + height / 2, start + span / 2];
    const size = horizontal
      ? [span, height, thickness]
      : [thickness, height, span];
    pieces.push(
      <mesh key={key} position={position} castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} roughness={0.78} />
      </mesh>,
    );
  }

  function addFacade(wall, floor) {
    const horizontal = wall === "south" || wall === "north";
    const facadeLength = horizontal ? width : length;
    const wallOpenings = design.floor_plan.openings
      .filter((opening) => opening.wall === wall && (opening.kind !== "door" || floor === 0))
      .map((opening) => ({
        ...opening,
        start: opening.offset * unitFactor,
        span: opening.width * unitFactor,
      }))
      .sort((a, b) => a.start - b.start);
    let cursor = 0;
    const y = floor * floorHeight;
    const wallColor = wall === "south" ? "#eeeae1" : "#e5e0d5";

    wallOpenings.forEach((opening, index) => {
      const start = Math.max(cursor, Math.min(opening.start, facadeLength));
      const end = Math.min(facadeLength, Math.max(start, opening.start + opening.span));
      addWallPiece(`${wall}-${floor}-wall-${index}`, wall, cursor, start - cursor, y, floorHeight, wallColor);

      const center = start + (end - start) / 2;
      const horizontalPosition = horizontal
        ? [center, 0, wall === "south" ? -thickness * 0.56 : length + thickness * 0.56]
        : [wall === "west" ? -thickness * 0.56 : width + thickness * 0.56, 0, center];
      if (opening.kind === "door") {
        const doorHeight = floorHeight * 0.84;
        pieces.push(
          <mesh key={`${wall}-${floor}-door-${index}`} position={[horizontalPosition[0], y + doorHeight / 2, horizontalPosition[2]]} castShadow>
            <boxGeometry args={horizontal ? [end - start, doorHeight, thickness * 0.32] : [thickness * 0.32, doorHeight, end - start]} />
            <meshStandardMaterial color="#846b50" roughness={0.62} />
          </mesh>,
        );
        addWallPiece(`${wall}-${floor}-door-lintel-${index}`, wall, start, end - start, y + doorHeight, floorHeight - doorHeight, wallColor);
      } else {
        const sillHeight = floorHeight * 0.3;
        const windowHeight = floorHeight * 0.42;
        addWallPiece(`${wall}-${floor}-window-sill-${index}`, wall, start, end - start, y, sillHeight, wallColor);
        addWallPiece(`${wall}-${floor}-window-head-${index}`, wall, start, end - start, y + sillHeight + windowHeight, floorHeight - sillHeight - windowHeight, wallColor);
        pieces.push(
          <mesh key={`${wall}-${floor}-window-${index}`} position={[horizontalPosition[0], y + sillHeight + windowHeight / 2, horizontalPosition[2]]}>
            <boxGeometry args={horizontal ? [end - start, windowHeight * 0.94, thickness * 0.3] : [thickness * 0.3, windowHeight * 0.94, end - start]} />
            <meshStandardMaterial color="#87b5bd" roughness={0.28} metalness={0.08} />
          </mesh>,
        );
      }
      cursor = end;
    });

    addWallPiece(`${wall}-${floor}-wall-end`, wall, cursor, facadeLength - cursor, y, floorHeight, wallColor);
  }

  for (let floor = 0; floor < floors; floor++) {
    const y = floor * floorHeight;
    pieces.push(
      <mesh key={`floor-${floor}`} position={[width / 2, y + 0.08, length / 2]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.16, length]} />
        <meshStandardMaterial color="#b9b4a8" />
      </mesh>,
    );

    ["south", "north", "west", "east"].forEach((wall) => addFacade(wall, floor));

    for (const room of design.floor_plan.rooms) {
      const x = (room.x + room.width) * unitFactor;
      if (x > width * 0.99) continue;
      pieces.push(
        <mesh
          key={`partition-${room.id}-${floor}`}
          position={[x, y + floorHeight / 2, (room.y + room.length / 2) * unitFactor]}
          castShadow
        >
          <boxGeometry args={[thickness * 0.55, floorHeight * 0.72, room.length * unitFactor]} />
          <meshStandardMaterial color="#cfc9bd" transparent opacity={0.82} />
        </mesh>,
      );
    }

    if (floor === floors - 1) {
      pieces.push(
        <mesh key="roof" position={[width / 2, y + floorHeight, length / 2]} receiveShadow>
          <boxGeometry args={[width + thickness * 1.6, 0.12, length + thickness * 1.6]} />
          <meshStandardMaterial color="#69776b" roughness={0.82} />
        </mesh>,
      );
    }
  }

  return <group position={[-width / 2, 0, -length / 2]}>{pieces}</group>;
}

export default function BuildingView3D({ design }) {
  const unitFactor = design.unit === "ft" ? 0.3048 : 1;
  const width = design.floor_plan.width * unitFactor;
  const length = design.floor_plan.length * unitFactor;
  const totalHeight = Number(design.building.height_per_floor) * unitFactor * Number(design.building.floors);
  const camera = [
    width * 1.35,
    totalHeight * 1.4 + Math.max(width, length) * 0.55,
    length * 1.55,
  ];

  return (
    <div className="model-canvas">
      <Canvas camera={{ position: camera, fov: 40 }} shadows dpr={[1, 1.7]}>
        <color attach="background" args={["#edf0e9"]} />
        <ambientLight intensity={1.7} />
        <directionalLight position={[8, 15, 10]} intensity={2.2} castShadow shadow-mapSize={[1024, 1024]} />
        <House design={design} />
        <Grid position={[0, -0.02, 0]} args={[60, 60]} cellSize={1} cellThickness={0.5} cellColor="#cbd2c8" sectionSize={5} sectionColor="#abb7a9" fadeDistance={50} infiniteGrid />
        <OrbitControls makeDefault target={[0, totalHeight / 2, 0]} minPolarAngle={0.2} maxPolarAngle={Math.PI / 2.05} />
      </Canvas>
      <div className="model-hint"><span className="orbit-dot" /> Drag to orbit <span>·</span> Scroll to zoom</div>
    </div>
  );
}
