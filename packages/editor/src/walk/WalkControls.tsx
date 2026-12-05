import { activePlan, updateLight, type Project } from "@kvadratura/model";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { PerspectiveCamera, Vector3, type Camera } from "three";
import { aimedAt } from "../scene/scene-pick";
import { MM } from "../scene/units";
import { useEditorUi } from "../store/editor-ui-store";
import { useProjectStore } from "../store/project-store";
import { registerPointerLock } from "./pointer-lock";
import { useWalkKeys } from "./useWalkKeys";
import {
  CROUCH_EYE_HEIGHT,
  EYE_HEIGHT,
  forwardOf,
  groundAt,
  HEAD_ROOM,
  headroomAt,
  moveBody,
  rightOf,
  startSpot,
  walkObstacles,
} from "./walk-space";

const WALK_SPEED = 1400;
const RUN_FACTOR = 2;
const CROUCH_FACTOR = 0.5;
const FLY_SPEED = 2500;
const MIN_FLY_HEIGHT = 300;
const GRAVITY = 9800;
const JUMP_SPEED = 3000;
const LOOK_SPEED = 0.0022;
const PITCH_LIMIT = 1.48;
const WALK_FOV = 70;
const ZOOM_FOV = 30;
const REACH = 3;
const MAX_STEP = 0.05;
const SPEED_STEP = 1.15;
const SPEED_RANGE = [0.25, 4] as const;

type WalkMode = "walk" | "fly";

type Pose = {
  point: { x: number; y: number };
  feet: number;
  eye: number;
  yaw: number;
  pitch: number;
};

const placeCamera = (camera: Camera, pose: Pose, fov: number, step: number) => {
  camera.position.set(
    pose.point.x * MM,
    (pose.feet + pose.eye) * MM,
    pose.point.y * MM,
  );
  camera.rotation.set(pose.pitch, pose.yaw, 0, "YXZ");
  if (!(camera instanceof PerspectiveCamera)) return;
  if (Math.abs(camera.fov - fov) <= 0.1) return;
  camera.fov += (fov - camera.fov) * Math.min(1, step * 10);
  camera.updateProjectionMatrix();
};

const axis = (keys: Set<string>, plus: string[], minus: string[]) =>
  (plus.some((code) => keys.has(code)) ? 1 : 0) -
  (minus.some((code) => keys.has(code)) ? 1 : 0);

export function WalkControls({
  project,
  mode,
}: {
  project: Project;
  mode: WalkMode;
}) {
  const gl = useThree((state) => state.gl);
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  const raycaster = useThree((state) => state.raycaster);
  const setFrameloop = useThree((state) => state.setFrameloop);
  const setLocked = useEditorUi((state) => state.setPointerLocked);
  const plan = activePlan(project);
  const obstacles = useMemo(() => walkObstacles(plan), [plan]);
  const world = useRef({ plan, obstacles });
  const body = useRef({
    point: { x: 0, y: 0 },
    feet: 0,
    eye: EYE_HEIGHT,
    rise: 0,
    yaw: 0,
    pitch: 0,
    zoom: false,
    flySpeed: 1,
  });

  useEffect(() => {
    world.current = { plan, obstacles };
  }, [plan, obstacles]);

  useEffect(() => {
    const state = body.current;
    const { plan: current, obstacles: blocks } = world.current;
    if (mode === "walk") {
      const spot = startSpot(current, blocks);
      Object.assign(state, {
        point: spot.point,
        feet: groundAt(blocks, spot.point, 0),
        eye: EYE_HEIGHT,
        rise: 0,
        yaw: spot.yaw,
        pitch: 0,
      });
    } else {
      const direction = camera.getWorldDirection(new Vector3());
      Object.assign(state, {
        point: { x: camera.position.x / MM, y: camera.position.z / MM },
        feet: camera.position.y / MM,
        eye: 0,
        rise: 0,
        yaw: Math.atan2(-direction.x, -direction.z),
        pitch: Math.asin(direction.y),
      });
    }
  }, [mode, camera]);

  useEffect(() => {
    setFrameloop("always");
    return () => setFrameloop("demand");
  }, [setFrameloop]);

  useEffect(() => {
    const element = gl.domElement;
    const lock = () => {
      Promise.resolve()
        .then(() => element.requestPointerLock())
        .catch(() => setLocked(false));
    };
    const unregister = registerPointerLock(lock);
    const locked = () => document.pointerLockElement === element;
    const onLockChange = () => setLocked(locked());
    const onMove = (event: MouseEvent) => {
      if (!locked()) return;
      const state = body.current;
      state.yaw -= event.movementX * LOOK_SPEED;
      state.pitch = Math.max(
        -PITCH_LIMIT,
        Math.min(PITCH_LIMIT, state.pitch - event.movementY * LOOK_SPEED),
      );
    };
    const onDown = (event: MouseEvent) => {
      if (!locked()) lock();
      else if (event.button === 2) body.current.zoom = true;
    };
    const onUp = (event: MouseEvent) => {
      if (event.button === 2) body.current.zoom = false;
    };
    const onWheel = (event: WheelEvent) => {
      if (!locked()) return;
      const state = body.current;
      const factor = event.deltaY < 0 ? SPEED_STEP : 1 / SPEED_STEP;
      state.flySpeed = Math.max(
        SPEED_RANGE[0],
        Math.min(SPEED_RANGE[1], state.flySpeed * factor),
      );
    };
    const onMenu = (event: Event) => event.preventDefault();
    document.addEventListener("pointerlockchange", onLockChange);
    document.addEventListener("mousemove", onMove);
    element.addEventListener("mousedown", onDown);
    document.addEventListener("mouseup", onUp);
    element.addEventListener("wheel", onWheel, { passive: true });
    element.addEventListener("contextmenu", onMenu);
    return () => {
      unregister();
      if (locked()) document.exitPointerLock();
      setLocked(false);
      document.removeEventListener("pointerlockchange", onLockChange);
      document.removeEventListener("mousemove", onMove);
      element.removeEventListener("mousedown", onDown);
      document.removeEventListener("mouseup", onUp);
      element.removeEventListener("wheel", onWheel);
      element.removeEventListener("contextmenu", onMenu);
    };
  }, [gl, setLocked]);

  const interact = () => {
    const target = aimedAt(raycaster, camera, scene, REACH);
    if (target?.kind !== "light") return;
    const light = world.current.plan.lights[target.id];
    if (light)
      useProjectStore.getState().run(updateLight(light.id, { on: !light.on }));
  };

  const keys = useWalkKeys((code) => {
    if (!useEditorUi.getState().pointerLocked || mode !== "walk") return;
    const state = body.current;
    if (code === "Space" && state.rise === 0) state.rise = JUMP_SPEED;
    if (code === "KeyE") interact();
  });

  useFrame((_, delta) => {
    const step = Math.min(delta, MAX_STEP);
    const state = body.current;
    const pressed = useEditorUi.getState().pointerLocked
      ? keys.current
      : new Set<string>();
    const ahead = axis(pressed, ["KeyW", "ArrowUp"], ["KeyS", "ArrowDown"]);
    const aside = axis(pressed, ["KeyD", "ArrowRight"], ["KeyA", "ArrowLeft"]);
    const running = pressed.has("ShiftLeft") || pressed.has("ShiftRight");
    const forward = forwardOf(state.yaw);
    const right = rightOf(state.yaw);
    const length = Math.hypot(ahead, aside) || 1;

    if (mode === "walk") {
      const { obstacles: blocks } = world.current;
      const crouching = pressed.has("KeyC");
      const speed =
        WALK_SPEED *
        (running ? RUN_FACTOR : 1) *
        (crouching ? CROUCH_FACTOR : 1) *
        step;
      const move = {
        x: ((forward.x * ahead + right.x * aside) / length) * speed,
        y: ((forward.y * ahead + right.y * aside) / length) * speed,
      };
      state.point = moveBody(blocks, state.point, move, {
        feet: state.feet,
        height: CROUCH_EYE_HEIGHT + HEAD_ROOM,
      });
      state.rise -= GRAVITY * step;
      const ground = groundAt(blocks, state.point, state.feet);
      state.feet += state.rise * step;
      if (state.feet <= ground) {
        state.feet = ground;
        state.rise = 0;
      }
      const ceiling =
        headroomAt(blocks, state.point, state.feet) - state.feet - HEAD_ROOM;
      const target = Math.min(
        crouching ? CROUCH_EYE_HEIGHT : EYE_HEIGHT,
        ceiling,
      );
      state.eye += (target - state.eye) * Math.min(1, step * 12);
    } else {
      const lift = axis(pressed, ["KeyE", "Space"], ["KeyQ"]);
      const speed = FLY_SPEED * state.flySpeed * (running ? 2 : 1) * step;
      const level = Math.cos(state.pitch);
      state.point = {
        x:
          state.point.x +
          ((forward.x * ahead * level + right.x * aside) / length) * speed,
        y:
          state.point.y +
          ((forward.y * ahead * level + right.y * aside) / length) * speed,
      };
      state.feet = Math.max(
        MIN_FLY_HEIGHT,
        state.feet + ((Math.sin(state.pitch) * ahead) / length + lift) * speed,
      );
    }

    placeCamera(camera, state, state.zoom ? ZOOM_FOV : WALK_FOV, step);
  });

  return null;
}
