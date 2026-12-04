"use client";

import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";
import { buttonStyles, type ButtonVariant } from "../lib/button-styles";
import { cx } from "../lib/cx";
import { Spinner } from "./Spinner";
import { Tooltip } from "./Tooltip";

type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> & {
  variant?: ButtonVariant;
  icon?: ReactNode;
  loading?: boolean;
  disabledReason?: string;
};

export function Button({
  variant = "primary",
  icon,
  loading = false,
  disabledReason,
  className,
  children,
  onClick,
  type = "button",
  ...props
}: ButtonProps) {
  const inactive = loading || Boolean(disabledReason);
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (inactive) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };
  const button = (
    <button
      type={type}
      aria-disabled={inactive || undefined}
      aria-busy={loading || undefined}
      onClick={handleClick}
      className={cx(
        buttonStyles(variant),
        inactive && "cursor-not-allowed opacity-50 active:scale-100",
        className,
      )}
      {...props}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  );
  return disabledReason ? (
    <Tooltip content={disabledReason}>{button}</Tooltip>
  ) : (
    button
  );
}
