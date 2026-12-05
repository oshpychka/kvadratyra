import type { Item, Light, Project } from "@kvadratura/model";
import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import {
  DROP_ATTRIBUTE,
  isOver,
  registerDropTarget,
} from "../components/catalog/catalog-drag";
import { usePlacement } from "../plan2d/usePlacement";
import { useEditorUi } from "../store/editor-ui-store";
import { ItemMesh } from "./ItemMesh";
import { LightMesh } from "./LightMesh";
import { castFrom, firstHit, planPointOf, selectableOf } from "./scene-pick";
import { SelectionMarker } from "./SelectionMarker";

const CLICK_PX = 4;
const GHOST_ID = "ghost";

export function ScenePicking({ project }: { project: Project }) {
  const gl = useThree((state) => state.gl);
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  const raycaster = useThree((state) => state.raycaster);
  const invalidate = useThree((state) => state.invalidate);
  const select = useEditorUi((state) => state.select);
  const placement = usePlacement(project);
  const down = useRef<{ x: number; y: number } | null>(null);
  const frame = useRef(0);
  const latest = useRef(placement);

  useEffect(() => {
    latest.current = placement;
  });

  useEffect(() => {
    const element = gl.domElement;
    element.setAttribute(DROP_ATTRIBUTE, "");
    const pointAt = (clientX: number, clientY: number) => {
      castFrom(raycaster, camera, element, clientX, clientY);
      const hit = firstHit(raycaster, scene);
      return { hit, point: planPointOf(raycaster, hit) };
    };

    const onMove = (event: PointerEvent) => {
      if (!latest.current.active) return;
      cancelAnimationFrame(frame.current);
      const { clientX, clientY } = event;
      frame.current = requestAnimationFrame(() => {
        const { point } = pointAt(clientX, clientY);
        if (point) latest.current.move(point);
        invalidate();
      });
    };
    const onDown = (event: PointerEvent) => {
      if (event.button === 0)
        down.current = { x: event.clientX, y: event.clientY };
    };
    const onUp = (event: PointerEvent) => {
      const start = down.current;
      down.current = null;
      if (!start || event.button !== 0) return;
      if (
        Math.hypot(event.clientX - start.x, event.clientY - start.y) > CLICK_PX
      )
        return;
      const { hit, point } = pointAt(event.clientX, event.clientY);
      if (latest.current.active) {
        if (point) latest.current.click(point);
        return;
      }
      const target = hit && selectableOf(hit.object);
      select(target ?? null);
    };
    const onLeave = () => {
      latest.current.leave();
      invalidate();
    };
    const onDoubleClick = () => latest.current.finish();

    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerdown", onDown);
    element.addEventListener("pointerup", onUp);
    element.addEventListener("pointerleave", onLeave);
    element.addEventListener("dblclick", onDoubleClick);
    const unregister = registerDropTarget((target, clientX, clientY) => {
      if (!isOver(element, clientX, clientY)) return false;
      const { point } = pointAt(clientX, clientY);
      return point ? latest.current.drop(target, point) : false;
    });
    return () => {
      cancelAnimationFrame(frame.current);
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerdown", onDown);
      element.removeEventListener("pointerup", onUp);
      element.removeEventListener("pointerleave", onLeave);
      element.removeEventListener("dblclick", onDoubleClick);
      unregister();
    };
  }, [gl, camera, scene, raycaster, invalidate, select]);

  const ghost = placement.ghost;
  return (
    <>
      {ghost && (
        <group userData={{ noPick: true, helper: true }}>
          {ghost.kind === "item" ? (
            <>
              <ItemMesh item={{ ...ghost.draft, id: GHOST_ID } as Item} />
              <SelectionMarker
                item={{ ...ghost.draft, id: GHOST_ID } as Item}
              />
            </>
          ) : (
            <LightMesh
              light={{ ...ghost.draft, id: GHOST_ID } as Light}
              lit={false}
            />
          )}
        </group>
      )}
    </>
  );
}
