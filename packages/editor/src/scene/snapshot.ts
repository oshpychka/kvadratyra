import { Color, Vector2, type Scene, type WebGLRenderer } from "three";
import type { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { useSyncExternalStore } from "react";

const SNAPSHOT_WIDTH = 3840;
const BACKDROP = new Color("#efece7");

let capture: (() => Promise<Blob | null>) | null = null;
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

export const registerSnapshot = (take: () => Promise<Blob | null>) => {
  capture = take;
  notify();
  return () => {
    if (capture !== take) return;
    capture = null;
    notify();
  };
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useSnapshotReady = () =>
  useSyncExternalStore(
    subscribe,
    () => capture !== null,
    () => false,
  );

export const takeSnapshot = () => capture?.() ?? Promise.resolve(null);

export const setHelpersVisible = (scene: Scene, visible: boolean) =>
  scene.traverse((object) => {
    if (object.userData.helper) object.visible = visible;
  });

export const captureFrame = (
  gl: WebGLRenderer,
  composer: EffectComposer,
  scene: Scene,
) => {
  const size = gl.getSize(new Vector2());
  const ratio = gl.getPixelRatio();
  const width = Math.min(SNAPSHOT_WIDTH, gl.capabilities.maxTextureSize);
  const height = Math.round((width * size.y) / size.x);
  const clearColor = gl.getClearColor(new Color());
  const clearAlpha = gl.getClearAlpha();
  setHelpersVisible(scene, false);
  gl.setClearColor(BACKDROP, 1);
  gl.setPixelRatio(1);
  gl.setSize(width, height, false);
  composer.setPixelRatio(1);
  composer.setSize(width, height);
  composer.render();
  const blob = new Promise<Blob | null>((resolve) =>
    gl.domElement.toBlob(resolve, "image/png"),
  );
  gl.setPixelRatio(ratio);
  gl.setSize(size.x, size.y, false);
  composer.setPixelRatio(ratio);
  composer.setSize(size.x, size.y);
  gl.setClearColor(clearColor, clearAlpha);
  setHelpersVisible(scene, true);
  return blob;
};
