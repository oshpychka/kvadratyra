import { t } from "@kvadratura/i18n";
import { IconButton, Island } from "@kvadratura/ui";
import { Keyboard, MousePointer2 } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { useEditorUi, type Tool } from "../store/editor-ui-store";
import { DoorIcon, WallIcon, WindowIcon } from "./PlanIcons";

const tools: {
  tool: Tool;
  label: string;
  shortcut: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}[] = [
  {
    tool: "select",
    label: t("editor.toolSelect"),
    shortcut: "V",
    Icon: MousePointer2,
  },
  { tool: "wall", label: t("editor.toolWall"), shortcut: "W", Icon: WallIcon },
  { tool: "door", label: t("editor.toolDoor"), shortcut: "D", Icon: DoorIcon },
  {
    tool: "window",
    label: t("editor.toolWindow"),
    shortcut: "O",
    Icon: WindowIcon,
  },
];

export function ToolRail() {
  const current = useEditorUi((state) => state.tool);
  const setTool = useEditorUi((state) => state.setTool);
  const setView = useEditorUi((state) => state.setView);
  const openShortcuts = useEditorUi((state) => state.setShortcutsOpen);

  return (
    <Island
      role="toolbar"
      aria-label={t("editor.tools")}
      aria-orientation="vertical"
      className="flex flex-col items-center gap-1 p-1.5"
    >
      {tools.map(({ tool, label, shortcut, Icon }) => (
        <IconButton
          key={tool}
          label={label}
          shortcut={shortcut}
          tooltipSide="right"
          selected={current === tool}
          className="size-10"
          icon={<Icon className="size-[18px]" strokeWidth={1.75} />}
          onClick={() => {
            setTool(tool);
            if (tool !== "select") setView("plan");
          }}
        />
      ))}
      <span aria-hidden="true" className="my-1 h-px w-6 bg-line" />
      <IconButton
        label={t("editor.shortcuts")}
        shortcut="?"
        tooltipSide="right"
        className="size-10 text-ink-muted"
        icon={<Keyboard className="size-[18px]" strokeWidth={1.75} />}
        onClick={() => openShortcuts(true)}
      />
    </Island>
  );
}
