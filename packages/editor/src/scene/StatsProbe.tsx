import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";

export type FrameStats = {
  fps: number;
  frameMs: number;
  drawCalls: number;
  triangles: number;
  geometries: number;
  textures: number;
};

const SAMPLE_MS = 500;

type StatsProbeProps = {
  continuous: boolean;
  onSample: (stats: FrameStats) => void;
};

export function StatsProbe({ continuous, onSample }: StatsProbeProps) {
  const gl = useThree((state) => state.gl);
  const setFrameloop = useThree((state) => state.setFrameloop);
  const frames = useRef(0);
  const elapsed = useRef(0);

  useEffect(() => {
    setFrameloop(continuous ? "always" : "demand");
  }, [continuous, setFrameloop]);

  useFrame((_, delta) => {
    frames.current += 1;
    elapsed.current += delta * 1000;
    if (elapsed.current < SAMPLE_MS) return;
    const { render, memory } = gl.info;
    onSample({
      fps: Math.round((frames.current * 1000) / elapsed.current),
      frameMs: Math.round((elapsed.current / frames.current) * 10) / 10,
      drawCalls: render.calls,
      triangles: render.triangles,
      geometries: memory.geometries,
      textures: memory.textures,
    });
    frames.current = 0;
    elapsed.current = 0;
  });

  return null;
}
