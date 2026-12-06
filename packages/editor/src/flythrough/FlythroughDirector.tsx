import type { Project } from "@kvadratura/model";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { PerspectiveCamera, Vector3, type Camera } from "three";
import { download } from "../storage/download";
import { registerCameraReader } from "./camera-reader";
import { recordVideo } from "./record-video";
import { cameraPointOf } from "./flythrough-player";
import { useFlythrough } from "./flythrough-store";
import { useFlythroughPlayer } from "./useFlythroughPlayer";

const FLYTHROUGH_FOV = 60;
const MAX_STEP = 0.1;

const widen = (camera: Camera) => {
  if (!(camera instanceof PerspectiveCamera)) return;
  camera.fov = FLYTHROUGH_FOV;
  camera.updateProjectionMatrix();
};

export function FlythroughDirector({ project }: { project: Project }) {
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  const status = useFlythrough((state) => state.status);
  const player = useFlythroughPlayer(project);
  const clock = useRef(0);

  useEffect(() => () => useFlythrough.getState().finish(), []);

  useEffect(
    () =>
      registerCameraReader(() =>
        cameraPointOf(camera.position, camera.getWorldDirection(new Vector3())),
      ),
    [camera],
  );

  useEffect(() => {
    if (status === "idle") return;
    widen(camera);
    clock.current = 0;
    invalidate();
  }, [status, camera, invalidate]);

  useEffect(() => {
    if (status !== "recording" || !player) return;
    let stopped = false;
    const { setFrame, finish } = useFlythrough.getState();
    const cancelled = () =>
      stopped || useFlythrough.getState().status !== "recording";
    recordVideo({
      player,
      onProgress: (share) => setFrame(share, 0),
      cancelled,
    })
      .catch(() => null)
      .then((video) => {
        if (cancelled()) return;
        if (video) download(video, `${project.name || "project"}.mp4`);
        finish(video ? "saved" : "failed");
      });
    return () => {
      stopped = true;
    };
  }, [status, player, project.name]);

  useFrame((_, delta) => {
    if (status !== "playing" || !player) return;
    clock.current = Math.min(
      player.duration,
      clock.current + Math.min(delta, MAX_STEP),
    );
    const pose = player.poseAt(clock.current);
    camera.position.copy(pose.position);
    camera.lookAt(pose.target);
    const { setFrame, finish } = useFlythrough.getState();
    if (clock.current >= player.duration) finish();
    else {
      setFrame(clock.current / player.duration, pose.fade);
      invalidate();
    }
  }, -2);

  return null;
}
