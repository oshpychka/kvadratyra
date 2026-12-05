import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { PerspectiveCamera, type Camera } from "three";

const ORBIT_FOV = 40;

type Triple = readonly [number, number, number];

const placeHome = (camera: Camera, home: Triple) => {
  camera.position.set(...home);
  if (!(camera instanceof PerspectiveCamera)) return;
  camera.fov = ORBIT_FOV;
  camera.updateProjectionMatrix();
};

export function OrbitView({ home, target }: { home: Triple; target: Triple }) {
  const camera = useThree((state) => state.camera);

  useLayoutEffect(() => placeHome(camera, home), [camera, home]);

  return (
    <OrbitControls
      makeDefault
      target={[...target]}
      maxPolarAngle={Math.PI / 2.1}
      enableDamping={false}
    />
  );
}
