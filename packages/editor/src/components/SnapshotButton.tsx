import { t } from "@kvadratura/i18n";
import { IconButton, Toast } from "@kvadratura/ui";
import { Camera } from "lucide-react";
import { useEffect, useState } from "react";
import { takeSnapshot, useSnapshotReady } from "../scene/snapshot";
import { selectProject, useProjectStore } from "../store/project-store";

const NOTICE_MS = 2500;

const pad = (value: number) => String(value).padStart(2, "0");

const fileName = (project: string, date: Date) =>
  `${project} ${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}-${pad(date.getMinutes())}.png`;

const download = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
};

export function SnapshotButton() {
  const name = useProjectStore((state) => selectProject(state)?.name ?? "");
  const ready = useSnapshotReady();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<"saved" | "failed" | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const take = async () => {
    setBusy(true);
    const blob = await takeSnapshot().catch(() => null);
    setBusy(false);
    if (blob) download(blob, fileName(name, new Date()));
    setNotice(blob ? "saved" : "failed");
  };

  return (
    <>
      <IconButton
        size="sm"
        label={t("snapshot.take")}
        tooltipSide="top"
        icon={<Camera className="size-4" />}
        onClick={take}
        disabled={busy || !ready}
      />
      {notice && (
        <div className="fixed inset-x-4 bottom-4 z-(--z-index-toast) flex justify-center">
          <Toast
            tone={notice === "saved" ? "success" : "error"}
            message={t(
              notice === "saved" ? "snapshot.saved" : "snapshot.failed",
            )}
          />
        </div>
      )}
    </>
  );
}
