import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  it("explains why it is disabled and ignores clicks", () => {
    const onClick = vi.fn();
    render(
      <Button disabledReason="Спочатку виберіть стіну" onClick={onClick}>
        Видалити
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Видалити" });
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(button.getAttribute("aria-disabled")).toBe("true");
    const tooltipId = button.getAttribute("aria-describedby") ?? "";
    expect(document.getElementById(tooltipId)?.textContent).toBe(
      "Спочатку виберіть стіну",
    );
  });

  it("blocks double submit while loading", () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Зберегти
      </Button>,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });
});
