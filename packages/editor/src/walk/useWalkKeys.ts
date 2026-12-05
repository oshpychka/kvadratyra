import { useEffect, useRef } from "react";
import { isTyping } from "../hooks/is-typing";

const HANDLED = new Set([
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "KeyQ",
  "KeyE",
  "KeyC",
  "Space",
  "ShiftLeft",
  "ShiftRight",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
]);

export const useWalkKeys = (onPress: (code: string) => void) => {
  const pressed = useRef(new Set<string>());
  const latest = useRef(onPress);

  useEffect(() => {
    latest.current = onPress;
  });

  useEffect(() => {
    const keys = pressed.current;
    const down = (event: KeyboardEvent) => {
      if (!HANDLED.has(event.code) || event.metaKey || event.ctrlKey) return;
      if (isTyping(event.target)) return;
      event.preventDefault();
      if (!keys.has(event.code) && !event.repeat) latest.current(event.code);
      keys.add(event.code);
    };
    const up = (event: KeyboardEvent) => keys.delete(event.code);
    const clear = () => keys.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, []);

  return pressed;
};
