import { findMaterial } from "@kvadratura/catalog";
import type { Plan } from "@kvadratura/model";
import { useMemo } from "react";

const MM = 0.001;

const colorOf = (materialId: string) =>
  findMaterial(materialId)?.baseColor ?? "#ffffff";
const roughnessOf = (materialId: string) =>
  findMaterial(materialId)?.roughness ?? 0.9;

const wallBoxes = (plan: Plan) =>
  Object.values(plan.walls).flatMap((wall) => {
    const start = plan.nodes[wall.startNodeId];
    const end = plan.nodes[wall.endNodeId];
    if (!start || !end) return [];
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    return [
      {
        id: wall.id,
        length: (Math.hypot(dx, dy) + wall.thickness) * MM,
        height: wall.height * MM,
        thickness: wall.thickness * MM,
        x: ((start.x + end.x) / 2) * MM,
        z: ((start.y + end.y) / 2) * MM,
        angle: -Math.atan2(dy, dx),
        materialId: wall.finishLeft?.materialId ?? "paint",
      },
    ];
  });

export const planBounds = (plan: Plan) => {
  const nodes = Object.values(plan.nodes);
  if (nodes.length === 0) return { minX: 0, maxX: 0, minZ: 0, maxZ: 0 };
  const xs = nodes.map((node) => node.x * MM);
  const zs = nodes.map((node) => node.y * MM);
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minZ: Math.min(...zs),
    maxZ: Math.max(...zs),
  };
};

export function PlanMeshes({ plan }: { plan: Plan }) {
  const walls = useMemo(() => wallBoxes(plan), [plan]);
  const bounds = useMemo(() => planBounds(plan), [plan]);
  const floorMaterial = "laminate";

  return (
    <group>
      <mesh
        rotation-x={-Math.PI / 2}
        position={[
          (bounds.minX + bounds.maxX) / 2,
          0,
          (bounds.minZ + bounds.maxZ) / 2,
        ]}
        receiveShadow
      >
        <planeGeometry
          args={[bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ]}
        />
        <meshStandardMaterial
          color={colorOf(floorMaterial)}
          roughness={roughnessOf(floorMaterial)}
        />
      </mesh>
      {walls.map((wall) => (
        <mesh
          key={wall.id}
          position={[wall.x, wall.height / 2, wall.z]}
          rotation-y={wall.angle}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[wall.length, wall.height, wall.thickness]} />
          <meshStandardMaterial
            color={colorOf(wall.materialId)}
            roughness={roughnessOf(wall.materialId)}
          />
        </mesh>
      ))}
    </group>
  );
}
