import { t } from "@kvadratura/i18n";
import { Spinner } from "@kvadratura/ui";

export function LoadingScreen() {
  return (
    <div
      role="status"
      className="flex h-dvh items-center justify-center gap-3 bg-surface text-ink-muted"
    >
      <Spinner />
      {t("editor.loading")}
    </div>
  );
}
