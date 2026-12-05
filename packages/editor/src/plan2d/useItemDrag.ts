import { findFurnitureType } from "@kvadratura/catalog";
import { distance, sub, add, type Vec } from "@kvadratura/geometry";
import {
  activePlan,
  updateItem,
  updateLight,
  type Project,
} from "@kvadratura/model";
import { useCallback, useRef, useState } from "react";
import { useEditorUi } from "../store/editor-ui-store";
import { useProjectStore } from "../store/project-store";
import { hitItem, placeItem } from "./item-placement";
import { lightPlacement } from "./new-entities";

type Drag = {
  kind: "item" | "light";
  id: string;
  offset: Vec;
  grab: Vec;
  moved: boolean;
};

const DRAG_START_PX = 3;
const LIGHT_PX = 10;

export const hitLight = (project: Project, point: Vec, reach: number) =>
  Object.values(activePlan(project).lights).find(
    (light) => distance(light.position, point) <= reach,
  )?.id ?? null;

export const useItemDrag = (project: Project) => {
  const plan = activePlan(project);
  const select = useEditorUi((state) => state.select);
  const setMoving = useEditorUi((state) => state.setMoving);
  const run = useProjectStore((state) => state.run);
  const begin = useProjectStore((state) => state.beginTransaction);
  const commit = useProjectStore((state) => state.commitTransaction);
  const cancel = useProjectStore((state) => state.cancelTransaction);
  const drag = useRef<Drag | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const down = useCallback(
    (point: Vec, scale: number) => {
      const lightId = hitLight(project, point, LIGHT_PX / scale);
      const itemId = lightId ? null : hitItem(plan, point);
      const id = lightId ?? itemId;
      if (!id) return false;
      const kind = lightId ? "light" : "item";
      select({ kind, id });
      const position = lightId
        ? plan.lights[id]!.position
        : plan.items[id]!.position;
      if (kind === "item" && plan.items[id]!.locked) return true;
      drag.current = {
        kind,
        id,
        offset: sub(position, point),
        grab: point,
        moved: false,
      };
      return true;
    },
    [plan, project, select],
  );

  const move = useCallback(
    (point: Vec, scale: number) => {
      const current = drag.current;
      if (!current) {
        setHovered(hitItem(plan, point));
        return false;
      }
      if (
        !current.moved &&
        distance(current.grab, point) * scale < DRAG_START_PX
      )
        return true;
      if (!current.moved) {
        begin();
        setMoving(true);
      }
      current.moved = true;
      const cursor = add(point, current.offset);
      if (current.kind === "light") {
        const light = plan.lights[current.id];
        const placement =
          light &&
          lightPlacement(plan, project.settings, light.catalogId, cursor, null);
        if (placement) run(updateLight(current.id, placement));
        return true;
      }
      const item = plan.items[current.id];
      const type = item && findFurnitureType(item.catalogId);
      if (!item || !type) return true;
      const placement = placeItem({
        plan,
        type,
        size: item.size,
        elevation: item.host.kind === "wall" ? item.position.z : type.elevation,
        rotation: item.rotation,
        cursor,
        selfId: item.id,
      });
      if (placement) run(updateItem(item.id, placement));
      return true;
    },
    [plan, project.settings, begin, run, setMoving],
  );

  const up = useCallback(() => {
    const current = drag.current;
    drag.current = null;
    if (!current) return false;
    if (current.moved) commit();
    setMoving(false);
    return true;
  }, [commit, setMoving]);

  const abort = useCallback(() => {
    if (drag.current?.moved) cancel();
    drag.current = null;
    setMoving(false);
  }, [cancel, setMoving]);

  return {
    down,
    move,
    up,
    abort,
    hovered,
    dragging: () => drag.current !== null,
  };
};
