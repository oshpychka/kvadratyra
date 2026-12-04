import { wallTypes } from "@kvadratura/catalog";
import { cmToMm } from "@kvadratura/i18n";
import { pointAlong, roundVec, type Vec } from "@kvadratura/geometry";
import {
  activePlan,
  addWallSegment,
  firstLevelId,
  type Plan,
  type Project,
  type WallEnd,
  type WallKind,
  type WallProps,
} from "@kvadratura/model";
import { useCallback, useEffect, useState } from "react";
import { useEditorUi } from "../store/editor-ui-store";
import { useProjectStore } from "../store/project-store";
import { isTyping } from "../hooks/is-typing";
import { snapPoint, type SnapResult } from "./snap-point";

type Origin = { point: Vec; nodeId: string | null };

export type WallDraft = {
  origin: Origin | null;
  snap: SnapResult | null;
  typed: string;
  props: WallProps;
};

const SNAP_PX = 10;

const propsFor = (
  plan: Plan,
  project: Project,
  origin: Origin | null,
  kind: WallKind,
): WallProps => {
  const attached =
    origin?.nodeId &&
    Object.values(plan.walls).find(
      (wall) =>
        wall.startNodeId === origin.nodeId || wall.endNodeId === origin.nodeId,
    );
  if (attached) {
    const { kind, loadBearing, structureMaterial, thickness, height } =
      attached;
    return { kind, loadBearing, structureMaterial, thickness, height };
  }
  const type = wallTypes[kind];
  return {
    kind: type.kind,
    loadBearing: type.loadBearing,
    structureMaterial: type.structureMaterial,
    thickness: type.thickness,
    height: project.settings.ceilingHeight,
  };
};

const nodeAt = (plan: Plan, point: Vec) =>
  Object.values(plan.nodes).find(
    (node) => node.x === point.x && node.y === point.y,
  )?.id ?? null;

const parseTyped = (typed: string) => {
  const value = Number(typed.replace(",", "."));
  return typed !== "" && Number.isFinite(value) && value > 0
    ? cmToMm(value)
    : null;
};

export const useWallTool = (project: Project, active: boolean) => {
  const run = useProjectStore((state) => state.run);
  const setTool = useEditorUi((state) => state.setTool);
  const newWallKind = useEditorUi((state) => state.newWallKind);
  const [origin, setOrigin] = useState<Origin | null>(null);
  const [snap, setSnap] = useState<SnapResult | null>(null);
  const [typed, setTyped] = useState("");
  const plan = activePlan(project);

  const finish = useCallback(() => {
    setOrigin(null);
    setTyped("");
  }, []);

  const place = useCallback(
    (raw: Vec, targetNodeId: string | null) => {
      const point = roundVec(raw);
      if (!origin) {
        setOrigin({ point, nodeId: targetNodeId ?? nodeAt(plan, point) });
        return;
      }
      const from: WallEnd = origin.nodeId
        ? { nodeId: origin.nodeId }
        : origin.point;
      const to: WallEnd = targetNodeId ? { nodeId: targetNodeId } : point;
      const levelId = firstLevelId(plan);
      const placed = run(
        addWallSegment(
          levelId,
          from,
          to,
          propsFor(plan, project, origin, newWallKind),
        ),
      );
      if (!placed) return;
      setTyped("");
      const closesOnExisting = targetNodeId !== null;
      if (closesOnExisting) {
        finish();
        return;
      }
      const next = useProjectStore.getState().history?.present;
      setOrigin({
        point,
        nodeId: next ? nodeAt(activePlan(next), point) : null,
      });
    },
    [origin, plan, project, run, finish, newWallKind],
  );

  const snapAt = useCallback(
    (cursor: Vec, scale: number, freeHand: boolean) =>
      snapPoint({
        plan,
        cursor,
        origin: origin?.point ?? null,
        tolerance: SNAP_PX / scale,
        enabled: !freeHand,
      }),
    [plan, origin],
  );

  const move = useCallback(
    (cursor: Vec, scale: number, freeHand: boolean) =>
      setSnap(snapAt(cursor, scale, freeHand)),
    [snapAt],
  );

  const click = useCallback(
    (cursor: Vec, scale: number, freeHand: boolean) => {
      const result = snapAt(cursor, scale, freeHand);
      setSnap(result);
      const nodeId =
        result.target.kind === "node" ? result.target.nodeId : null;
      if (origin && nodeId && nodeId === origin.nodeId) {
        finish();
        return;
      }
      place(result.point, nodeId);
    },
    [snapAt, origin, place, finish],
  );

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTyping(event.target) || event.metaKey || event.ctrlKey) return;
      if (event.key === "Escape") {
        event.preventDefault();
        if (typed) setTyped("");
        else if (origin) finish();
        else setTool("select");
        return;
      }
      if (!origin) return;
      if (/^[0-9]$/.test(event.key) || event.key === "," || event.key === ".") {
        event.preventDefault();
        event.stopImmediatePropagation();
        setTyped((value) => (value + event.key).slice(0, 7));
      } else if (event.key === "Backspace" && typed) {
        event.preventDefault();
        event.stopImmediatePropagation();
        setTyped((value) => value.slice(0, -1));
      } else if (event.key === "Enter") {
        const length = parseTyped(typed);
        if (length === null || !snap) return;
        event.preventDefault();
        place(pointAlong(origin.point, snap.point, length), null);
      }
    };
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () =>
      window.removeEventListener("keydown", onKeyDown, { capture: true });
  }, [active, origin, typed, snap, place, finish, setTool]);

  const draft: WallDraft = {
    origin,
    snap,
    typed,
    props: propsFor(plan, project, origin, newWallKind),
  };

  return { draft, move, click, finish };
};
