import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef, type ComponentRef } from "react";
import { PerspectiveCamera, Vector3, type Camera } from "three";
import { useEditorUi } from "../store/editor-ui-store";
import { MM } from "./units";

const ORBIT_FOV = 40;
const FOCUS_HEIGHT = 0.6;
const FOCUS_DISTANCE = [3, 6] as const;

type Triple = readonly [number, number, number];
type Controls = ComponentRef<typeof OrbitControls>;

const placeHome = (camera: Camera, home: Triple) => {
  camera.position.set(...home);
  if (!(camera instanceof PerspectiveCamera)) return;
  camera.fov = ORBIT_FOV;
  camera.updateProjectionMatrix();
};

const aimAt = (controls: Controls, point: { x: number; y: number }) => {
  const target = new Vector3(point.x * MM, FOCUS_HEIGHT, point.y * MM);
  const offset = controls.object.position.clone().sub(controls.target);
  offset.setLength(
    Math.min(FOCUS_DISTANCE[1], Math.max(FOCUS_DISTANCE[0], offset.length())),
  );
  controls.target.copy(target);
  controls.object.position.copy(target).add(offset);
  controls.update();
};

export function OrbitView({ home, target }: { home: Triple; target: Triple }) {
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  const controls = useRef<Controls>(null);
  const focus = useEditorUi((state) => state.focus);
  const focused = useRef(useEditorUi.getState().focus?.request ?? 0);

  useLayoutEffect(() => placeHome(camera, home), [camera, home]);

  useEffect(() => {
    if (!focus || !controls.current || focused.current === focus.request)
      return;
    focused.current = focus.request;
    aimAt(controls.current, focus.at);
    invalidate();
  }, [focus, invalidate]);

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      target={[...target]}
      maxPolarAngle={Math.PI / 2.1}
      enableDamping={false}
    />
  );
}
