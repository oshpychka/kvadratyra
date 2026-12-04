import type { Project } from "@kvadratura/model";
import { cx } from "@kvadratura/ui";
import { PlanThumbnail } from "./PlanThumbnail";

type TemplateCardProps = {
  project: Project;
  title: string;
  details: string;
  onPick: () => void;
};

export function TemplateCard({
  project,
  title,
  details,
  onPick,
}: TemplateCardProps) {
  return (
    <button
      type="button"
      onClick={onPick}
      className={cx(
        "group flex flex-col gap-2 rounded-md p-2 text-left transition-colors duration-150",
        "hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
      )}
    >
      <span className="relative block aspect-[4/3] rounded-sm bg-paper transition-shadow duration-150 group-hover:shadow-[inset_0_0_0_1.5px_var(--color-accent)]">
        <span className="absolute inset-2">
          <PlanThumbnail project={project} />
        </span>
      </span>
      <span className="flex flex-col gap-0.5 px-0.5">
        <span className="text-control font-medium text-ink">{title}</span>
        <span className="text-xs text-ink-muted tabular-nums">{details}</span>
      </span>
    </button>
  );
}
