import { distance, sub, type Vec } from "@kvadratura/geometry";
import {
  activePlan,
  groupOrigin,
  moveGroup,
  type Group,
  type GroupOrigin,
  type Plan,
  type Project,
} from "@kvadratura/model";
import { useCallback, useRef, useState } from "react";
import { useEditorUi } from "../store/editor-ui-store";
import { useProjectStore } from "../store/project-store";
import { hitItem } from "./item-placement";
import {
  groupOf,
  hasMember,
  membersInBox,
  toggleMember,
  type Member,
} from "./marquee";
import { hitOpening } from "./opening-placement";
import { hitWall } from "./plan-view";
import { hitLight } from "./useItemDrag";

type Box = { from: Vec; to: Vec; base: Group | null };

type GroupDrag = { origin: GroupOrigin; grab: Vec; moved: boolean };

const DRAG_START_PX = 3;
const LIGHT_PX = 10;
const WALL_PX = 6;
const GRID = 10;

const memberAt = (
  project: Project,
  point: Vec,
  scale: number,
): Member | null => {
  const plan = activePlan(project);
  const lightId = hitLight(project, point, LIGHT_PX / scale);
  if (lightId) return { kind: "light", id: lightId };
  const openingId = hitOpening(plan, point, WALL_PX / scale);
  if (openingId) return { kind: "opening", id: openingId };
  const itemId = hitItem(plan, point);
  if (itemId) return { kind: "item", id: itemId };
  const wallId = hitWall(plan, point, WALL_PX / scale);
  return wallId ? { kind: "wall", id: wallId } : null;
};

const merged = (base: Group, extra: Group): Group => ({
  wallIds: [...new Set([...base.wallIds, ...extra.wallIds])],
  openingIds: [...new Set([...base.openingIds, ...extra.openingIds])],
  itemIds: [...new Set([...base.itemIds, ...extra.itemIds])],
  lightIds: [...new Set([...base.lightIds, ...extra.lightIds])],
});

const hasLocked = (plan: Plan, origin: GroupOrigin) =>
  origin.items.some(({ id }) => plan.items[id]?.locked);

const toGrid = (point: Vec): Vec => ({
  x: Math.round(point.x / GRID) * GRID,
  y: Math.round(point.y / GRID) * GRID,
});

export const useGroupSelect = (project: Project) => {
  const plan = activePlan(project);
  const run = useProjectStore((state) => state.run);
  const begin = useProjectStore((state) => state.beginTransaction);
  const commit = useProjectStore((state) => state.commitTransaction);
  const cancel = useProjectStore((state) => state.cancelTransaction);
  const drag = useRef<GroupDrag | null>(null);
  const [box, setBox] = useState<Box | null>(null);

  const choose = useEditorUi((state) => state.selectMany);

  const toggle = useCallback(
    (point: Vec, scale: number) => {
      const member = memberAt(project, point, scale);
      if (!member) return false;
      const ui = useEditorUi.getState();
      choose(toggleMember(ui.group ?? groupOf(ui.selection), member));
      return true;
    },
    [project, choose],
  );

  const grab = useCallback(
    (point: Vec, scale: number) => {
      const group = useEditorUi.getState().group;
      const member = group && memberAt(project, point, scale);
      if (!group || !member || !hasMember(group, member)) return false;
      const origin = groupOrigin(plan, group);
      if (!hasLocked(plan, origin))
        drag.current = { origin, grab: point, moved: false };
      return true;
    },
    [plan, project],
  );

  const startBox = useCallback((point: Vec, additive: boolean) => {
    const ui = useEditorUi.getState();
    setBox({
      from: point,
      to: point,
      base: additive ? (ui.group ?? groupOf(ui.selection)) : null,
    });
  }, []);

  const move = useCallback(
    (point: Vec, scale: number) => {
      const current = drag.current;
      if (current) {
        if (
          !current.moved &&
          distance(current.grab, point) * scale < DRAG_START_PX
        )
          return true;
        if (!current.moved) {
          begin();
          useEditorUi.getState().setMoving(true);
        }
        current.moved = true;
        run(moveGroup(current.origin, toGrid(sub(point, current.grab))));
        return true;
      }
      if (!box) return false;
      setBox({ ...box, to: point });
      return true;
    },
    [box, begin, run],
  );

  const up = useCallback(
    (scale: number) => {
      const current = drag.current;
      if (current) {
        drag.current = null;
        if (current.moved) commit();
        useEditorUi.getState().setMoving(false);
        return true;
      }
      if (!box) return false;
      setBox(null);
      if (distance(box.from, box.to) * scale < DRAG_START_PX) return true;
      const found = membersInBox(plan, box);
      choose(box.base ? merged(box.base, found) : found);
      return true;
    },
    [box, plan, commit, choose],
  );

  const abort = useCallback(() => {
    if (drag.current?.moved) cancel();
    drag.current = null;
    setBox(null);
    useEditorUi.getState().setMoving(false);
  }, [cancel]);

  return { toggle, grab, startBox, move, up, abort, box };
};
