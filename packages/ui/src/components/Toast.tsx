import { CircleAlert, CircleCheck } from "lucide-react";
import { cx } from "../lib/cx";

type ToastProps = {
  tone: "success" | "error";
  message: string;
};

export function Toast({ tone, message }: ToastProps) {
  const Icon = tone === "success" ? CircleCheck : CircleAlert;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cx(
        "flex items-center gap-3 rounded-md bg-ink px-4 py-3 text-base text-canvas shadow-pop",
        "mb-[env(safe-area-inset-bottom)]",
      )}
    >
      <Icon
        aria-hidden="true"
        className={cx(
          "size-5 shrink-0",
          tone === "success" ? "text-success-soft" : "text-error-soft",
        )}
      />
      {message}
    </div>
  );
}
