import type { Camera, Scene, WebGLRenderer } from "three";
import type { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";

export type FrameTarget = {
  gl: WebGLRenderer;
  composer: EffectComposer;
  scene: Scene;
  camera: Camera;
};

let current: FrameTarget | null = null;

export const registerFrameTarget = (target: FrameTarget) => {
  current = target;
  return () => {
    if (current === target) current = null;
  };
};

export const frameTarget = () => current;
