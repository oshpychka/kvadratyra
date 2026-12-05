import { ruleMessage, t, type MessageKey } from "@kvadratura/i18n";
import { rules, type Finding } from "@kvadratura/rules";
import { cx } from "@kvadratura/ui";

const dots = {
  error: "bg-error",
  warning: "bg-warning",
  hint: "bg-hint",
} as const;

const sourceLabel = (ruleId: string) => {
  const kind = rules.find((rule) => rule.id === ruleId)?.source.kind;
  return kind && kind !== "brief"
    ? t(`checks.source.${kind}` as MessageKey)
    : null;
};

const action =
  "rounded-sm px-1.5 py-0.5 text-xs font-medium transition-colors duration-(--duration-fast) focus-visible:outline-2 focus-visible:outline-accent";

type FindingRowProps = {
  finding: Finding;
  onShow: () => void;
  onHide?: () => void;
  onRestore?: () => void;
};

export function FindingRow({
  finding,
  onShow,
  onHide,
  onRestore,
}: FindingRowProps) {
  const source = sourceLabel(finding.ruleId);
  return (
    <li className="flex gap-2.5 rounded-md px-2 py-2 hover:bg-surface">
      <span
        aria-hidden="true"
        className={cx(
          "mt-1.5 size-2 shrink-0 rounded-full",
          dots[finding.level],
          onRestore && "opacity-40",
        )}
      />
      <div className="flex min-w-0 flex-col gap-1">
        <p
          className={cx(
            "text-control",
            onRestore ? "text-ink-muted" : "text-ink",
          )}
        >
          {ruleMessage(finding.ruleId, finding.params)}
        </p>
        <div className="-ml-1.5 flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={onShow}
            className={cx(action, "text-accent hover:bg-accent-soft")}
          >
            {t("checks.show")}
          </button>
          {onHide && (
            <button
              type="button"
              onClick={onHide}
              className={cx(
                action,
                "text-ink-muted hover:bg-surface-strong hover:text-ink",
              )}
            >
              {t("checks.dismiss")}
            </button>
          )}
          {onRestore && (
            <button
              type="button"
              onClick={onRestore}
              className={cx(
                action,
                "text-ink-muted hover:bg-surface-strong hover:text-ink",
              )}
            >
              {t("checks.restore")}
            </button>
          )}
          {source && (
            <span className="ml-auto pl-2 text-[11px] text-ink-muted">
              {source}
            </span>
          )}
        </div>
      </div>
    </li>
  );
}
