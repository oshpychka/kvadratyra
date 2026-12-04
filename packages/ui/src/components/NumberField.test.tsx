import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NumberField } from "./NumberField";

const setup = (onCommit = vi.fn()) => {
  render(
    <NumberField
      label="Висота"
      value={270}
      min={180}
      max={600}
      precision={1}
      unit="см"
      rangeError="Від 180 до 600"
      onCommit={onCommit}
    />,
  );
  return {
    input: screen.getByLabelText("Висота") as HTMLInputElement,
    onCommit,
  };
};

describe("NumberField", () => {
  it("commits a typed value with a comma on Enter", () => {
    const { input, onCommit } = setup();
    fireEvent.change(input, { target: { value: "252,5" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onCommit).toHaveBeenCalledWith(252.5);
  });

  it("explains an out of range value and does not commit", () => {
    const { input, onCommit } = setup();
    fireEvent.change(input, { target: { value: "20" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onCommit).not.toHaveBeenCalled();
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Від 180 до 600")).toBeTruthy();
  });

  it("steps with arrow keys and by ten with Shift", () => {
    const { input, onCommit } = setup();
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(onCommit).toHaveBeenLastCalledWith(271);
    fireEvent.keyDown(input, { key: "ArrowDown", shiftKey: true });
    expect(onCommit).toHaveBeenLastCalledWith(260);
  });

  it("restores the value on Escape", () => {
    const { input, onCommit } = setup();
    input.focus();
    fireEvent.change(input, { target: { value: "300" } });
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input.value).toBe("270");
    expect(onCommit).not.toHaveBeenCalled();
  });
});
