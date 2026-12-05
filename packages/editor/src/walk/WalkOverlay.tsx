import { t, type MessageKey } from "@kvadratura/i18n";
import { Button, Island, Kbd } from "@kvadratura/ui";
import { useEditorUi } from "../store/editor-ui-store";
import { requestPointerLock } from "./pointer-lock";

type Mode = "walk" | "fly";

const keyRows: Record<Mode, [string[], MessageKey][]> = {
  walk: [
    [["W", "A", "S", "D"], "walk.move"],
    [[t("keys.mouse")], "walk.look"],
    [["Tab"], "walk.mouse"],
    [["Shift"], "walk.run"],
    [[t("keys.spaceBar")], "walk.jump"],
    [["C"], "walk.crouch"],
    [[t("keys.rightButton")], "walk.zoom"],
    [["E"], "walk.light"],
  ],
  fly: [
    [["W", "A", "S", "D"], "fly.move"],
    [[t("keys.mouse")], "walk.look"],
    [["Tab"], "walk.mouse"],
    [["Q", "E"], "fly.lift"],
    [[t("keys.wheelOnly")], "fly.speed"],
    [["Shift"], "walk.run"],
  ],
};

function Crosshair() {
  return (
    <>
      <span
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 size-1.5 -translate-1/2 rounded-full bg-canvas shadow-[0_0_0_1.5px_rgb(0_0_0/0.35)]"
      />
      <div className="absolute bottom-17 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full bg-ink/70 py-1.5 pr-3 pl-1.5 text-xs whitespace-nowrap text-canvas">
        <span className="flex items-center gap-2">
          <Kbd keys="Tab" inverted />
          {t("walk.mouseShort")}
        </span>
        <span className="flex items-center gap-2">
          <Kbd keys="Esc" inverted />
          {t("walk.pause")}
        </span>
      </div>
    </>
  );
}

export function WalkOverlay({ mode }: { mode: Mode }) {
  const locked = useEditorUi((state) => state.pointerLocked);
  const setView = useEditorUi((state) => state.setView);

  if (locked) return <Crosshair />;

  return (
    <div className="pointer-events-none absolute inset-0 hidden items-center justify-center md:flex">
      <Island className="pointer-events-auto flex w-80 animate-rise-in flex-col gap-4 p-5">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-semibold">
            {t(mode === "walk" ? "walk.title" : "fly.title")}
          </h2>
          <p className="text-xs text-ink-muted">{t("walk.keys")}</p>
        </div>
        <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-control">
          {keyRows[mode].map(([keys, label]) => (
            <div key={label} className="contents">
              <dt className="text-ink">{t(label)}</dt>
              <dd className="flex justify-end gap-1">
                {keys.map((key) => (
                  <Kbd key={key} keys={key} />
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-col gap-2">
          <Button onClick={requestPointerLock}>
            {t("walk.start")}
            <Kbd keys="Tab" inverted />
          </Button>
          <Button variant="ghost" onClick={() => setView("3d")}>
            {t("walk.exit")}
            <Kbd keys="Esc" />
          </Button>
        </div>
        <p className="text-center text-xs text-ink-muted">
          {t("walk.startHint")}
        </p>
      </Island>
    </div>
  );
}
