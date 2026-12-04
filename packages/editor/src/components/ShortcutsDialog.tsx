import { t, type MessageKey } from "@kvadratura/i18n";
import { Dialog, Kbd } from "@kvadratura/ui";
import { useEditorUi } from "../store/editor-ui-store";

const mod = () => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘" : "Ctrl");

const rows = (): [string[], MessageKey][] => [
  [["V"], "shortcuts.select"],
  [["W"], "shortcuts.wall"],
  [["D"], "shortcuts.door"],
  [["O"], "shortcuts.window"],
  [["Shift"], "shortcuts.free"],
  [["Esc"], "shortcuts.escape"],
  [["Delete"], "shortcuts.delete"],
  [[mod(), "Z"], "shortcuts.undo"],
  [[mod(), "Shift", "Z"], "shortcuts.redo"],
  [["1"], "shortcuts.plan"],
  [["2"], "shortcuts.view3d"],
  [["M"], "shortcuts.dimensions"],
  [[t("keys.space")], "shortcuts.pan"],
  [[t("keys.wheel")], "shortcuts.zoom"],
  [["Shift", "1"], "shortcuts.fit"],
  [["?"], "shortcuts.help"],
];

export function ShortcutsDialog() {
  const open = useEditorUi((state) => state.shortcutsOpen);
  const setOpen = useEditorUi((state) => state.setShortcutsOpen);

  return (
    <Dialog
      open={open}
      title={t("editor.shortcuts")}
      closeLabel={t("editor.close")}
      onClose={() => setOpen(false)}
    >
      {open && (
        <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-2.5 text-control">
          {rows().map(([keys, label]) => (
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
      )}
    </Dialog>
  );
}
