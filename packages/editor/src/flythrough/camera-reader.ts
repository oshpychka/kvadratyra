import type { CameraPoint } from "@kvadratura/model";

let reader: (() => CameraPoint) | null = null;

export const registerCameraReader = (read: () => CameraPoint) => {
  reader = read;
  return () => {
    if (reader === read) reader = null;
  };
};

export const readCamera = () => reader?.() ?? null;
