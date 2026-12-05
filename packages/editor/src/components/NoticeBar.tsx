import { Island } from "@kvadratura/ui";
import type { ReactNode } from "react";

type NoticeBarProps = {
  icon: ReactNode;
  title?: string;
  text: string;
  children: ReactNode;
};

export function NoticeBar({ icon, title, text, children }: NoticeBarProps) {
  return (
    <Island
      role="status"
      className="flex max-w-[min(36rem,calc(100vw-2rem))] animate-rise-in items-start gap-3 py-2.5 pr-1.5 pl-3.5"
    >
      <span className="mt-0.5 shrink-0">{icon}</span>
      <p className="flex-1 py-0.5 text-control text-ink-muted">
        {title && <span className="font-semibold text-ink">{title}. </span>}
        {text}
      </p>
      <div className="flex shrink-0 items-center gap-0.5">{children}</div>
    </Island>
  );
}

type NoticeActionProps = {
  onClick: () => void;
  children: ReactNode;
  quiet?: boolean;
};

export function NoticeAction({ onClick, children, quiet }: NoticeActionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        quiet
          ? "h-8 rounded-sm px-2.5 text-control text-ink-muted transition-colors duration-(--duration-fast) hover:bg-surface hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
          : "h-8 rounded-sm px-2.5 text-control font-medium text-accent transition-colors duration-(--duration-fast) hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent"
      }
    >
      {children}
    </button>
  );
}
