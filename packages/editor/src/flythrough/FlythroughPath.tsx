import { activePlan, type Project } from "@kvadratura/model";
import { Line } from "@react-three/drei";
import { MM } from "../scene/units";
import { useFlythrough } from "./flythrough-store";
import { useFlythroughPlayer } from "./useFlythroughPlayer";

const ACCENT = "#ad4f2d";
const MARKER_SIZE = 0.08;

export function FlythroughPath({ project }: { project: Project }) {
  const open = useFlythrough((state) => state.open);
  const mode = useFlythrough((state) => state.mode);
  const status = useFlythrough((state) => state.status);
  const player = useFlythroughPlayer(project);
  const stops = mode === "manual" ? activePlan(project).cameraPath.points : [];

  if (!open || status !== "idle" || !player) return null;

  return (
    <group userData={{ noPick: true, helper: true }}>
      {player.paths.map((points, index) => (
        <Line
          key={index}
          points={points}
          color={ACCENT}
          lineWidth={2.5}
          dashed
          dashSize={0.18}
          gapSize={0.1}
          depthTest={false}
          renderOrder={10}
        />
      ))}
      {stops.map((stop, index) => (
        <mesh
          key={index}
          renderOrder={11}
          position={[
            stop.position.x * MM,
            stop.position.z * MM,
            stop.position.y * MM,
          ]}
        >
          <sphereGeometry args={[MARKER_SIZE, 16, 12]} />
          <meshBasicMaterial
            color={ACCENT}
            depthTest={false}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}
