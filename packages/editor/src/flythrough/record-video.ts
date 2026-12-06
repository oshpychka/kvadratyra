import { PerspectiveCamera, Vector2 } from "three";
import { frameTarget } from "../scene/frame-target";
import { setHelpersVisible } from "../scene/snapshot";
import type { FlythroughPlayer } from "./flythrough-player";

const WIDTH = 1920;
const HEIGHT = 1080;
const FPS = 30;
const BACKDROP = "#efece7";

export const canRecordVideo = async () => {
  if (typeof VideoEncoder === "undefined") return false;
  const { canEncodeVideo, QUALITY_HIGH } = await import("mediabunny");
  return canEncodeVideo("avc", {
    width: WIDTH,
    height: HEIGHT,
    quality: QUALITY_HIGH,
  }).catch(() => false);
};

type RecordOptions = {
  player: FlythroughPlayer;
  onProgress: (share: number) => void;
  cancelled: () => boolean;
};

const nextTask = () => new Promise((resolve) => setTimeout(resolve, 0));

export const recordVideo = async ({
  player,
  onProgress,
  cancelled,
}: RecordOptions): Promise<Blob | null> => {
  const target = frameTarget();
  if (!target || !(target.camera instanceof PerspectiveCamera)) return null;
  const { gl, composer, scene, camera } = target;
  const { BufferTarget, CanvasSource, Mp4OutputFormat, Output, QUALITY_HIGH } =
    await import("mediabunny");
  if (cancelled()) return null;

  const frame = document.createElement("canvas");
  frame.width = WIDTH;
  frame.height = HEIGHT;
  const context = frame.getContext("2d", { alpha: false });
  if (!context) return null;

  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: "in-memory" }),
    target: new BufferTarget(),
  });
  const source = new CanvasSource(frame, {
    codec: "avc",
    quality: QUALITY_HIGH,
  });
  output.addVideoTrack(source, { frameRate: FPS });

  const size = gl.getSize(new Vector2());
  const ratio = gl.getPixelRatio();
  const aspect = camera.aspect;
  const restore = () => {
    gl.setPixelRatio(ratio);
    gl.setSize(size.x, size.y, false);
    composer.setPixelRatio(ratio);
    composer.setSize(size.x, size.y);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    setHelpersVisible(scene, true);
  };

  setHelpersVisible(scene, false);
  gl.setPixelRatio(1);
  gl.setSize(WIDTH, HEIGHT, false);
  composer.setPixelRatio(1);
  composer.setSize(WIDTH, HEIGHT);
  camera.aspect = WIDTH / HEIGHT;
  camera.updateProjectionMatrix();

  try {
    await output.start();
    const frames = Math.ceil(player.duration * FPS);
    for (let index = 0; index <= frames; index += 1) {
      if (cancelled()) {
        await output.cancel();
        return null;
      }
      const pose = player.poseAt(index / FPS);
      camera.position.copy(pose.position);
      camera.lookAt(pose.target);
      composer.render();
      context.fillStyle = BACKDROP;
      context.fillRect(0, 0, WIDTH, HEIGHT);
      context.drawImage(gl.domElement, 0, 0, WIDTH, HEIGHT);
      if (pose.fade > 0) {
        context.globalAlpha = pose.fade;
        context.fillRect(0, 0, WIDTH, HEIGHT);
        context.globalAlpha = 1;
      }
      await source.add(index / FPS, 1 / FPS);
      onProgress(index / frames);
      if (index % 4 === 0) await nextTask();
    }
    await output.finalize();
    const buffer = output.target.buffer;
    return buffer ? new Blob([buffer], { type: "video/mp4" }) : null;
  } catch {
    await output.cancel().catch(() => undefined);
    return null;
  } finally {
    restore();
  }
};
