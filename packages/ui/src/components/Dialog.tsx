"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { IconButton } from "./IconButton";

type DialogProps = {
  open: boolean;
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
  actions?: ReactNode;
  wide?: boolean;
};

export function Dialog({
  open,
  title,
  closeLabel,
  onClose,
  children,
  actions,
  wide = false,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && onClose()}
      className={cx(
        "m-auto rounded-lg bg-canvas p-0 text-ink shadow-pop backdrop:bg-ink/40",
        wide
          ? "w-[min(56rem,calc(100vw-2rem))]"
          : "w-[min(32rem,calc(100vw-2rem))]",
      )}
    >
      <div className="flex flex-col gap-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="pt-2 text-xl font-semibold">
            {title}
          </h2>
          <IconButton
            label={closeLabel}
            icon={<X className="size-5" />}
            onClick={onClose}
          />
        </div>
        <div className="text-base text-ink-muted">{children}</div>
        {actions && (
          <div className="flex flex-wrap justify-end gap-3 pt-2">{actions}</div>
        )}
      </div>
    </dialog>
  );
}
