import { t } from "@kvadratura/i18n";
import { Button, Dialog, Island } from "@kvadratura/ui";
import { Eye } from "lucide-react";
import { useState } from "react";
import type { TabState } from "../store/project-store";

type TabNoticeProps = { state: TabState; onTakeOver: () => void };

export function TabNotice({ state, onTakeOver }: TabNoticeProps) {
  const [dismissed, setDismissed] = useState(false);
  if (state !== "elsewhere") return null;

  const takeOver = () => {
    setDismissed(false);
    onTakeOver();
  };

  return (
    <>
      <Dialog
        open={!dismissed}
        title={t("tabs.title")}
        closeLabel={t("editor.close")}
        onClose={() => setDismissed(true)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setDismissed(true)}>
              {t("tabs.view")}
            </Button>
            <Button onClick={takeOver}>{t("tabs.takeOver")}</Button>
          </>
        }
      >
        <p className="text-base text-ink-muted">{t("tabs.text")}</p>
      </Dialog>
      {dismissed && (
        <div className="absolute top-17 left-1/2 z-10 -translate-x-1/2">
          <Island
            role="status"
            className="flex h-11 animate-rise-in items-center gap-3 pr-1.5 pl-3.5"
          >
            <Eye aria-hidden="true" className="size-4 text-ink-muted" />
            <span className="text-control text-ink">{t("tabs.banner")}</span>
            <button
              type="button"
              onClick={takeOver}
              className="h-8 rounded-sm px-2.5 text-control font-medium text-accent transition-colors duration-(--duration-fast) hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent"
            >
              {t("tabs.takeOver")}
            </button>
          </Island>
        </div>
      )}
    </>
  );
}
