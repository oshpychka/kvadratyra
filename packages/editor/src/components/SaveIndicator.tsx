import { formatTime, t } from "@kvadratura/i18n";
import { cx, Tooltip } from "@kvadratura/ui";
import { Cloud, CloudAlert, CloudOff, CloudUpload } from "lucide-react";
import type { SaveStatus } from "../hooks/useAutosave";

const describe = (status: SaveStatus, online: boolean) => {
  if (status.kind === "failed")
    return { Icon: CloudAlert, text: t("save.failed") };
  if (status.kind === "saving")
    return { Icon: CloudUpload, text: t("save.saving") };
  if (!online) return { Icon: CloudOff, text: t("save.offline") };
  if (status.kind === "saved")
    return {
      Icon: Cloud,
      text: t("save.saved", { time: formatTime(status.at) }),
    };
  return { Icon: Cloud, text: t("save.idle") };
};

export function SaveIndicator({
  status,
  online,
}: {
  status: SaveStatus;
  online: boolean;
}) {
  const { Icon, text } = describe(status, online);
  return (
    <Tooltip content={text} side="bottom">
      <span
        tabIndex={0}
        role="status"
        aria-label={text}
        data-testid="save-indicator"
        data-state={status.kind}
        className="inline-flex size-8 items-center justify-center rounded-sm text-ink-subtle"
      >
        <Icon
          aria-hidden="true"
          className={cx("size-4", status.kind === "failed" && "text-error")}
        />
      </span>
    </Tooltip>
  );
}
