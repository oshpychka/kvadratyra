import type { Vec } from "@kvadratura/geometry";
import {
  activePlan,
  addItem,
  addLight,
  createId,
  type ItemDraft,
  type LightDraft,
  type Project,
} from "@kvadratura/model";
import { findLightType } from "@kvadratura/catalog";
import { useCallback, useEffect, useState } from "react";
import { useCatalogPrefs } from "../store/catalog-prefs-store";
import { useEditorUi, type Placing } from "../store/editor-ui-store";
import { useProjectStore } from "../store/project-store";
import { appendPoint, stripDraft, stripPoint } from "./led-strip";
import { draftItem, draftLight } from "./new-entities";

export type Ghost =
  | { kind: "item"; draft: ItemDraft }
  | { kind: "light"; draft: LightDraft }
  | null;

const NO_POINTS: Vec[] = [];

export const usePlacement = (project: Project) => {
  const plan = activePlan(project);
  const placing = useEditorUi((state) => state.placing);
  const setPlacing = useEditorUi((state) => state.setPlacing);
  const select = useEditorUi((state) => state.select);
  const run = useProjectStore((state) => state.run);
  const markUsed = useCatalogPrefs((state) => state.markUsed);
  const [ghost, setGhost] = useState<Ghost>(null);
  const [strip, setStrip] = useState<{ for: Placing; points: Vec[] }>({
    for: null,
    points: [],
  });
  const stripPoints = strip.for === placing ? strip.points : NO_POINTS;
  const isStrip = (target: Placing) =>
    target?.kind === "light" &&
    findLightType(target.catalogId)?.kind === "ledStrip";

  const draftFor = useCallback(
    (target: NonNullable<Placing>, point: Vec): Ghost => {
      if (target.kind === "item") {
        const draft = draftItem(plan, target.catalogId, point);
        return draft ? { kind: "item", draft } : null;
      }
      const draft = draftLight(plan, project.settings, target.catalogId, point);
      if (!draft) return null;
      if (!isStrip(target)) return { kind: "light", draft };
      const points = [...stripPoints, stripPoint(stripPoints.at(-1), point)];
      const line = stripDraft(draft, points);
      return line ? { kind: "light", draft: line } : null;
    },
    [plan, project.settings, stripPoints],
  );

  const add = useCallback(
    (target: NonNullable<Placing>, next: NonNullable<Ghost>) => {
      const id = createId();
      const added =
        next.kind === "item"
          ? run(addItem({ ...next.draft, id }))
          : run(addLight({ ...next.draft, id }));
      if (!added) return false;
      markUsed(target.catalogId);
      setPlacing(null);
      setGhost(null);
      select({ kind: next.kind, id });
      return true;
    },
    [run, markUsed, setPlacing, select],
  );

  const finishStrip = useCallback(() => {
    if (!placing || stripPoints.length < 2) return false;
    const base = draftLight(
      plan,
      project.settings,
      placing.catalogId,
      stripPoints[0]!,
    );
    const line = base && stripDraft(base, stripPoints);
    if (!line) return false;
    setStrip({ for: null, points: [] });
    return add(placing, { kind: "light", draft: line });
  }, [placing, stripPoints, plan, project.settings, add]);

  useEffect(() => {
    if (!isStrip(placing)) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      finishStrip();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [placing, finishStrip]);

  const place = useCallback(
    (target: NonNullable<Placing>, point: Vec) => {
      if (isStrip(target)) {
        if (placing !== target) setPlacing(target);
        setStrip({
          for: target,
          points: appendPoint(placing === target ? stripPoints : [], point),
        });
        return true;
      }
      const next = draftFor(target, point);
      return next ? add(target, next) : false;
    },
    [draftFor, add, placing, stripPoints, setPlacing],
  );

  return {
    active: Boolean(placing),
    ghost: placing ? ghost : null,
    move: (point: Vec) => {
      if (placing) setGhost(draftFor(placing, point));
    },
    click: (point: Vec) => (placing ? place(placing, point) : false),
    drop: place,
    finish: finishStrip,
    leave: () => setGhost(null),
  };
};
