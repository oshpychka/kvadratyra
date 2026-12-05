import { t } from "@kvadratura/i18n";
import {
  activePlan,
  groupOrigin,
  itemFootprint,
  type Group,
  type Plan,
  type Project,
} from "@kvadratura/model";
import { IconButton, Island } from "@kvadratura/ui";
import { Lock, LockOpen, RotateCw, Trash2 } from "lucide-react";
import { groupLocked, useGroupActions } from "../hooks/useGroupActions";
import { useEditorUi, type Viewport } from "../store/editor-ui-store";
import { existingMembers } from "./marquee";
import { toScreen } from "./plan-view";

const GAP_PX = 14;
const BAR_PX = 40;
const TOP_SAFE_PX = 72;
const ICON = "size-4";
const STROKE = 1.75;

const groupBox = (plan: Plan, group: Group, viewport: Viewport) => {
  const origin = groupOrigin(plan, group);
  const points = [
    ...origin.nodes.map(({ at }) => at),
    ...origin.items.flatMap(({ id }) => itemFootprint(plan.items[id]!)),
    ...origin.lights.map(({ at }) => at),
  ].map((point) => toScreen(viewport, point));
  if (points.length === 0) return null;
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  return {
    x: (Math.min(...xs) + Math.max(...xs)) / 2,
    top: Math.min(...ys),
    bottom: Math.max(...ys),
  };
};

export function PlanGroupBar({ project }: { project: Project }) {
  const stored = useEditorUi((state) => state.group);
  const tool = useEditorUi((state) => state.tool);
  const moving = useEditorUi((state) => state.moving);
  const viewport = useEditorUi((state) => state.viewport);
  const { rotate, requestRemove, setLocked } = useGroupActions();
  if (!stored || tool !== "select" || moving) return null;
  const plan = activePlan(project);
  const group = existingMembers(plan, stored);
  const box = groupBox(plan, group, viewport);
  if (!box) return null;
  const locked = groupLocked(group);
  const above = box.top - GAP_PX - BAR_PX >= TOP_SAFE_PX;
  const top = above ? box.top - GAP_PX - BAR_PX : box.bottom + GAP_PX;

  return (
    <div
      className="absolute z-10 -translate-x-1/2"
      style={{ left: box.x, top }}
    >
      <Island
        role="toolbar"
        aria-label={t("group.actions")}
        className="flex h-10 animate-rise-in items-center gap-0.5 px-1"
        onPointerDown={(event) => event.stopPropagation()}
      >
        <IconButton
          size="sm"
          label={t("group.rotate")}
          shortcut="R"
          tooltipSide="top"
          disabled={locked}
          icon={<RotateCw className={ICON} strokeWidth={STROKE} />}
          onClick={() => rotate(true)}
        />
        {group.itemIds.length > 0 && (
          <IconButton
            size="sm"
            label={locked ? t("group.unlockAll") : t("group.lockAll")}
            tooltipSide="top"
            selected={locked}
            icon={
              locked ? (
                <Lock className={ICON} strokeWidth={STROKE} />
              ) : (
                <LockOpen className={ICON} strokeWidth={STROKE} />
              )
            }
            onClick={() => setLocked(!locked)}
          />
        )}
        <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-line" />
        <IconButton
          size="sm"
          label={t("group.delete")}
          shortcut="Delete"
          tooltipSide="top"
          className="hover:text-error"
          icon={<Trash2 className={ICON} strokeWidth={STROKE} />}
          onClick={requestRemove}
        />
      </Island>
    </div>
  );
}
