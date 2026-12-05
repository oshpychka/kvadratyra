import { t } from "@kvadratura/i18n";
import {
  activePlan,
  updateItem,
  updateLight,
  type Project,
} from "@kvadratura/model";
import { IconButton, Island } from "@kvadratura/ui";
import {
  Copy,
  FlipHorizontal2,
  Lightbulb,
  LightbulbOff,
  Lock,
  LockOpen,
  RotateCw,
  Trash2,
} from "lucide-react";
import { useDeleteSelection } from "../../hooks/useDeleteSelection";
import { useDuplicateSelection } from "../../hooks/useDuplicateSelection";
import { useRotateSelection } from "../../hooks/useRotateSelection";
import { useProjectStore } from "../../store/project-store";

const ICON = "size-4";
const STROKE = 1.75;

type SelectionBarProps = {
  project: Project;
  selection: { kind: "item" | "light"; id: string };
};

const isMac = () => /Mac|iPhone|iPad/.test(navigator.userAgent);

function Divider() {
  return <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-line" />;
}

export function SelectionBar({ project, selection }: SelectionBarProps) {
  const run = useProjectStore((state) => state.run);
  const rotate = useRotateSelection();
  const duplicate = useDuplicateSelection();
  const { request } = useDeleteSelection();
  const plan = activePlan(project);
  const item = selection.kind === "item" ? plan.items[selection.id] : null;
  const light = selection.kind === "light" ? plan.lights[selection.id] : null;
  if (!item && !light) return null;
  const locked = item?.locked ?? false;

  return (
    <Island
      role="toolbar"
      aria-label={t(item ? "item.actions" : "light.actions")}
      className="flex h-10 items-center gap-0.5 px-1"
      onPointerDown={(event) => event.stopPropagation()}
    >
      {item && (
        <>
          <IconButton
            size="sm"
            label={t("item.rotate")}
            shortcut="R"
            tooltipSide="top"
            disabled={locked}
            icon={<RotateCw className={ICON} strokeWidth={STROKE} />}
            onClick={() => rotate(item.id, 90)}
          />
          <IconButton
            size="sm"
            label={t("item.mirror")}
            tooltipSide="top"
            disabled={locked}
            icon={<FlipHorizontal2 className={ICON} strokeWidth={STROKE} />}
            onClick={() =>
              run(updateItem(item.id, { mirrored: !item.mirrored }))
            }
          />
        </>
      )}
      {light && (
        <IconButton
          size="sm"
          label={light.on ? t("light.turnOff") : t("light.turnOn")}
          tooltipSide="top"
          selected={light.on}
          icon={
            light.on ? (
              <Lightbulb className={ICON} strokeWidth={STROKE} />
            ) : (
              <LightbulbOff className={ICON} strokeWidth={STROKE} />
            )
          }
          onClick={() => run(updateLight(light.id, { on: !light.on }))}
        />
      )}
      <IconButton
        size="sm"
        label={t("selection.duplicate")}
        shortcut={`${isMac() ? "⌘" : "Ctrl+"}D`}
        tooltipSide="top"
        icon={<Copy className={ICON} strokeWidth={STROKE} />}
        onClick={() => duplicate(selection)}
      />
      {item && (
        <IconButton
          size="sm"
          label={locked ? t("item.unlock") : t("item.lock")}
          tooltipSide="top"
          selected={locked}
          icon={
            locked ? (
              <Lock className={ICON} strokeWidth={STROKE} />
            ) : (
              <LockOpen className={ICON} strokeWidth={STROKE} />
            )
          }
          onClick={() => run(updateItem(item.id, { locked: !locked }))}
        />
      )}
      <Divider />
      <IconButton
        size="sm"
        label={t("selection.delete")}
        shortcut="Delete"
        tooltipSide="top"
        className="hover:text-error"
        icon={<Trash2 className={ICON} strokeWidth={STROKE} />}
        onClick={() => request(selection)}
      />
    </Island>
  );
}
