import { activePlan, type Project } from "@kvadratura/model";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { Vector3 } from "three";
import { useEditorUi } from "../store/editor-ui-store";
import { SelectionMarker } from "./SelectionMarker";
import { MM } from "./units";

const BAR_LIFT = 200;

export function SceneSelection({ project }: { project: Project }) {
  const selection = useEditorUi((state) => state.selection);
  const setAnchor = useEditorUi((state) => state.setSceneAnchor);
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const plan = activePlan(project);
  const item =
    selection?.kind === "item" ? plan.items[selection.id] : undefined;
  const light =
    selection?.kind === "light" ? plan.lights[selection.id] : undefined;
  const top = item
    ? { ...item.position, z: item.position.z + item.size.height }
    : light?.position;
  const x = top?.x;
  const y = top?.y;
  const z = top?.z;
  const anchor = useMemo(
    () =>
      x === undefined || y === undefined || z === undefined
        ? null
        : new Vector3(x * MM, (z + BAR_LIFT) * MM, y * MM),
    [x, y, z],
  );

  useEffect(() => {
    if (!anchor) setAnchor(null);
  }, [anchor, setAnchor]);
  useEffect(() => () => setAnchor(null), [setAnchor]);

  useFrame(() => {
    if (!anchor) return;
    const screen = anchor.clone().project(camera);
    const next =
      screen.z < 1
        ? {
            x: Math.round(((screen.x + 1) / 2) * size.width),
            y: Math.round(((1 - screen.y) / 2) * size.height),
          }
        : null;
    const current = useEditorUi.getState().sceneAnchor;
    if (current?.x !== next?.x || current?.y !== next?.y) setAnchor(next);
  });

  return <SelectionMarker item={item} light={light} />;
}
