import { t } from "@kvadratura/i18n";
import type { Project } from "@kvadratura/model";
import { Gauge, HardDrive } from "lucide-react";
import type { SaveStatus } from "../hooks/useAutosave";
import { useStorageWarning } from "../hooks/useStorageWarning";
import { lowerLevel } from "../scene/quality";
import { exportProject } from "../storage/project-file";
import { useEditorUi } from "../store/editor-ui-store";
import { NoticeAction, NoticeBar } from "./NoticeBar";

type EditorNoticesProps = { project: Project; status: SaveStatus };

export function EditorNotices({ project, status }: EditorNoticesProps) {
  const storage = useStorageWarning(status);
  const heavyHint = useEditorUi((state) => state.heavyHint);
  const quality = useEditorUi((state) => state.quality);
  const setQuality = useEditorUi((state) => state.setQuality);
  const setHeavyHint = useEditorUi((state) => state.setHeavyHint);

  const lowerQuality = () => {
    if (quality !== "auto") setQuality(lowerLevel(quality));
    setHeavyHint("hidden");
  };

  return (
    <div className="absolute top-17 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2">
      {storage.warning && (
        <NoticeBar
          icon={<HardDrive aria-hidden="true" className="size-4 text-error" />}
          title={t(
            storage.warning === "saveFailed"
              ? "storage.failedTitle"
              : "storage.title",
          )}
          text={t(
            storage.warning === "saveFailed"
              ? "storage.failedText"
              : "storage.text",
          )}
        >
          <NoticeAction onClick={() => exportProject(project)}>
            {t("file.export")}
          </NoticeAction>
          <NoticeAction quiet onClick={storage.dismiss}>
            {t("storage.dismiss")}
          </NoticeAction>
        </NoticeBar>
      )}
      {heavyHint === "shown" && (
        <NoticeBar
          icon={<Gauge aria-hidden="true" className="size-4 text-accent" />}
          text={t("heavy.text")}
        >
          <NoticeAction onClick={lowerQuality}>{t("heavy.lower")}</NoticeAction>
          <NoticeAction quiet onClick={() => setHeavyHint("dismissed")}>
            {t("heavy.dismiss")}
          </NoticeAction>
        </NoticeBar>
      )}
    </div>
  );
}
