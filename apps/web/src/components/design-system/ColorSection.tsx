import { t } from "@kvadratura/i18n";
import { Section } from "./Section";

const swatches = [
  ["canvas", "bg-canvas"],
  ["surface", "bg-surface"],
  ["surface-strong", "bg-surface-strong"],
  ["line", "bg-line"],
  ["line-strong", "bg-line-strong"],
  ["ink", "bg-ink"],
  ["ink-muted", "bg-ink-muted"],
  ["accent", "bg-accent"],
  ["accent-hover", "bg-accent-hover"],
  ["accent-soft", "bg-accent-soft"],
  ["error", "bg-error"],
  ["warning", "bg-warning"],
  ["hint", "bg-hint"],
  ["success", "bg-success"],
] as const;

export function ColorSection() {
  return (
    <Section title={t("ds.colors")}>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
        {swatches.map(([name, className]) => (
          <li key={name} className="flex flex-col gap-2">
            <span
              className={`h-16 rounded-md border border-line ${className}`}
            />
            <code className="text-sm text-ink-muted">{name}</code>
          </li>
        ))}
      </ul>
    </Section>
  );
}
