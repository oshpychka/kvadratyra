import type { Plan } from "@kvadratura/model";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from "react";
import { isTyping } from "../hooks/is-typing";
import { MAX_SCALE, MIN_SCALE, useEditorUi } from "../store/editor-ui-store";
import { fitViewport, zoomAt } from "./plan-view";
import type { CanvasSize } from "./useCanvasSize";

const PANEL_FRAME = { left: 120, top: 120, right: 340, bottom: 110 };
const WHEEL_ZOOM = 0.0025;
const MOUSE_WHEEL_STEP = 40;

const isMouseWheel = (event: WheelEvent) =>
  event.deltaMode !== 0 ||
  (event.deltaX === 0 &&
    Number.isInteger(event.deltaY) &&
    Math.abs(event.deltaY) >= MOUSE_WHEEL_STEP);

const FOCUS_SCALE = 0.1;

export const usePanZoom = (
  ref: RefObject<SVGSVGElement | null>,
  plan: Plan,
  size: CanvasSize,
) => {
  const setViewport = useEditorUi((state) => state.setViewport);
  const fitRequest = useEditorUi((state) => state.fitRequest);
  const [spaceHeld, setSpaceHeld] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const pan = useRef<{ x: number; y: number } | null>(null);
  const planRef = useRef(plan);
  const fitted = useRef(-1);
  const focus = useEditorUi((state) => state.focus);
  const focused = useRef(useEditorUi.getState().focus?.request ?? 0);

  useEffect(() => {
    planRef.current = plan;
  }, [plan]);

  useEffect(() => {
    if (size.width === 0 || fitted.current === fitRequest) return;
    fitted.current = fitRequest;
    setViewport(
      fitViewport(planRef.current, size.width, size.height, PANEL_FRAME),
    );
  }, [fitRequest, size.width, size.height, setViewport]);

  useEffect(() => {
    if (!focus || size.width === 0 || focused.current === focus.request) return;
    focused.current = focus.request;
    const scale = Math.max(useEditorUi.getState().viewport.scale, FOCUS_SCALE);
    setViewport({
      scale,
      x: size.width / 2 - focus.at.x * scale,
      y: size.height / 2 - focus.at.y * scale,
    });
  }, [focus, size.width, size.height, setViewport]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const { viewport } = useEditorUi.getState();
      if (event.ctrlKey || event.metaKey || isMouseWheel(event)) {
        const rect = element.getBoundingClientRect();
        const anchor = {
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
        };
        const scale = Math.min(
          MAX_SCALE,
          Math.max(
            MIN_SCALE,
            viewport.scale * Math.exp(-event.deltaY * WHEEL_ZOOM),
          ),
        );
        setViewport(zoomAt(viewport, anchor, scale));
        return;
      }
      setViewport({
        ...viewport,
        x: viewport.x - event.deltaX,
        y: viewport.y - event.deltaY,
      });
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [ref, setViewport]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" || isTyping(event.target)) return;
      event.preventDefault();
      setSpaceHeld(true);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === "Space") setSpaceHeld(false);
    };
    const onBlur = () => setSpaceHeld(false);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  const startPan = useCallback(
    (event: PointerEvent<SVGSVGElement>, force = false) => {
      if (!force && !(event.button === 1 || (event.button === 0 && spaceHeld)))
        return false;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      pan.current = { x: event.clientX, y: event.clientY };
      setIsPanning(true);
      return true;
    },
    [spaceHeld],
  );

  const movePan = useCallback(
    (event: PointerEvent<SVGSVGElement>) => {
      if (!pan.current) return false;
      const { viewport } = useEditorUi.getState();
      setViewport({
        ...viewport,
        x: viewport.x + event.clientX - pan.current.x,
        y: viewport.y + event.clientY - pan.current.y,
      });
      pan.current = { x: event.clientX, y: event.clientY };
      return true;
    },
    [setViewport],
  );

  const endPan = useCallback(() => {
    if (!pan.current) return false;
    pan.current = null;
    setIsPanning(false);
    return true;
  }, []);

  return { startPan, movePan, endPan, isPanning, spaceHeld };
};
