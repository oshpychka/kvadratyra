import { t } from "@kvadratura/i18n";
import { Button, Island, Toast } from "@kvadratura/ui";
import { Square } from "lucide-react";
import { useEffect } from "react";
import { useFlythrough } from "./flythrough-store";

const NOTICE_MS = 3000;

function Progress({ share }: { share: number }) {
  return (
    <span
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(share * 100)}
      className="block h-1 w-full overflow-hidden rounded-full bg-line"
    >
      <span
        className="block h-full origin-left bg-accent"
        style={{ scale: `${share} 1` }}
      />
    </span>
  );
}

export function FlythroughOverlay() {
  const status = useFlythrough((state) => state.status);
  const progress = useFlythrough((state) => state.progress);
  const fade = useFlythrough((state) => state.fade);
  const notice = useFlythrough((state) => state.notice);
  const finish = useFlythrough((state) => state.finish);
  const clearNotice = useFlythrough((state) => state.clearNotice);

  useEffect(() => {
    if (status === "idle") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      finish();
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [status, finish]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(clearNotice, NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, [notice, clearNotice]);

  if (status === "playing")
    return (
      <>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-paper"
          style={{ opacity: fade }}
        />
        <div className="absolute inset-x-0 bottom-3 flex justify-center">
          <Island className="flex w-80 items-center gap-3 py-2 pr-2 pl-4">
            <div className="flex flex-1 flex-col gap-2">
              <span className="text-control font-medium">
                {t("flythrough.playing")}
              </span>
              <Progress share={progress} />
            </div>
            <Button
              variant="secondary"
              icon={<Square aria-hidden="true" className="size-3.5" />}
              onClick={() => finish()}
              className="h-9 text-control"
            >
              {t("flythrough.stop")}
            </Button>
          </Island>
        </div>
      </>
    );

  if (status === "recording")
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-paper/85 backdrop-blur-sm">
        <Island role="status" className="flex w-96 flex-col gap-3 p-6">
          <div className="flex items-baseline justify-between">
            <span className="text-base font-semibold">
              {t("flythrough.recording")}
            </span>
            <span className="text-control text-ink-muted tabular-nums">
              {Math.round(progress * 100)}%
            </span>
          </div>
          <Progress share={progress} />
          <p className="text-sm text-ink-muted">
            {t("flythrough.recordingHint")}
          </p>
          <Button
            variant="secondary"
            onClick={() => finish()}
            className="h-9 self-end text-control"
          >
            {t("flythrough.cancel")}
          </Button>
        </Island>
      </div>
    );

  if (!notice) return null;
  return (
    <div className="absolute inset-x-4 bottom-4 flex justify-center">
      <Toast
        tone={notice === "saved" ? "success" : "error"}
        message={t(
          notice === "saved" ? "flythrough.saved" : "flythrough.failed",
        )}
      />
    </div>
  );
}
