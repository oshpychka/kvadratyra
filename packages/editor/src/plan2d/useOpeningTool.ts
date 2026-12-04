import { findOpeningType } from "@kvadratura/catalog";
import type { Vec } from "@kvadratura/geometry";
import {
  activePlan,
  addOpening,
  createId,
  diffProjects,
  openingFrame,
  type Opening,
  type OpeningFrame,
  type Project,
} from "@kvadratura/model";
import { findBlockingErrors, rules } from "@kvadratura/rules";
import { useCallback, useEffect, useState } from "react";
import { isTyping } from "../hooks/is-typing";
import { useEditorUi } from "../store/editor-ui-store";
import { useProjectStore } from "../store/project-store";
import { placeOnWall } from "./opening-placement";

const REACH_PX = 14;

export const useOpeningTool = (
  project: Project,
  kind: "door" | "window" | null,
) => {
  const plan = activePlan(project);
  const run = useProjectStore((state) => state.run);
  const typeId = useEditorUi((state) =>
    kind === "window" ? state.windowTypeId : state.doorTypeId,
  );
  const setTool = useEditorUi((state) => state.setTool);
  const select = useEditorUi((state) => state.select);
  const [cursor, setCursor] = useState<{ point: Vec; scale: number } | null>(
    null,
  );
  const type = findOpeningType(typeId);

  const draftAt = useCallback(
    (point: Vec, scale: number): Opening | null => {
      if (!type) return null;
      const placement = placeOnWall(plan, point, type.width, REACH_PX / scale);
      if (!placement) return null;
      return {
        id: "draft",
        catalogId: type.id,
        wallId: placement.wallId,
        offset: placement.offset,
        width: type.width,
        height: type.height,
        sillHeight: type.sillHeight,
        hinge: "left",
        swing: placement.swing,
        sillDepth: null,
        sashes: [],
      };
    },
    [plan, type],
  );

  const click = useCallback(
    (point: Vec, scale: number) => {
      const draft = draftAt(point, scale);
      if (!draft) return;
      const id = createId();
      if (!run(addOpening({ ...draft, id }))) return;
      setTool("select");
      select({ kind: "opening", id });
    },
    [draftAt, run, select, setTool],
  );

  useEffect(() => {
    if (!kind) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || isTyping(event.target)) return;
      event.preventDefault();
      setTool("select");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [kind, setTool]);

  const draft = kind && cursor ? draftAt(cursor.point, cursor.scale) : null;
  const ghost: OpeningFrame | null = draft ? openingFrame(plan, draft) : null;
  const next = draft && addOpening(draft).run(project);
  const blocked = Boolean(
    next &&
    findBlockingErrors(rules, next, diffProjects(project, next)).length > 0,
  );

  return {
    ghost,
    blocked,
    move: (point: Vec, scale: number) => setCursor({ point, scale }),
    leave: () => setCursor(null),
    click,
  };
};
