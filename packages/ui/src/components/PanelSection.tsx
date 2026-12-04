import { useId, type ReactNode } from "react";

type PanelSectionProps = {
  title: string;
  action?: ReactNode;
  children: ReactNode;
};

export function PanelSection({ title, action, children }: PanelSectionProps) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-3 border-t border-line px-4 pt-3 pb-4 first:border-t-0"
    >
      <div className="flex min-h-6 items-center justify-between gap-2">
        <h3 id={id} className="text-control font-semibold text-ink">
          {title}
        </h3>
        {action}
      </div>
      {children}
    </section>
  );
}
