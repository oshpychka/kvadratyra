import type { Vec } from "@kvadratura/geometry";
import type { Baseboard, OpeningFrame } from "@kvadratura/model";
import { useMemo } from "react";
import { baseboardRuns } from "./baseboard-runs";
import { MM } from "./units";

const DEPTH = { mdf: 16, pvc: 22, wood: 18, hidden: 4 } as const;

type BaseboardsProps = {
  floor: Vec[];
  doors: OpeningFrame[];
  baseboard: Baseboard;
};

export function Baseboards({ floor, doors, baseboard }: BaseboardsProps) {
  const runs = useMemo(() => baseboardRuns(floor, doors), [floor, doors]);
  const depth = DEPTH[baseboard.kind];
  const height = baseboard.kind === "hidden" ? 12 : baseboard.height;
  const color = baseboard.kind === "hidden" ? "#2f2c29" : baseboard.color;

  return (
    <group>
      {runs.map((run, index) => {
        const length = Math.hypot(run.to.x - run.from.x, run.to.y - run.from.y);
        const x = (run.from.x + run.to.x) / 2 + (run.inward.x * depth) / 2;
        const z = (run.from.y + run.to.y) / 2 + (run.inward.y * depth) / 2;
        return (
          <mesh
            key={index}
            position={[x * MM, (height / 2) * MM, z * MM]}
            rotation-y={
              -Math.atan2(run.to.y - run.from.y, run.to.x - run.from.x)
            }
            receiveShadow
          >
            <boxGeometry args={[length * MM, height * MM, depth * MM]} />
            <meshStandardMaterial color={color} roughness={0.5} />
          </mesh>
        );
      })}
    </group>
  );
}
