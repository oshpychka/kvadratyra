import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { onTextureLoad } from "./finish-textures";
import { occlusionComposer } from "./occlusion-composer";
import { registerFrameTarget } from "./frame-target";
import { captureFrame, registerSnapshot } from "./snapshot";

type SceneRendererProps = {
  revision: unknown;
  occlusion: boolean;
};

export function SceneRenderer({ revision, occlusion }: SceneRendererProps) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);
  const invalidate = useThree((state) => state.invalidate);

  const composer = useMemo(
    () => occlusionComposer(gl, scene, camera, occlusion),
    [gl, scene, camera, occlusion],
  );

  useEffect(() => {
    composer.setPixelRatio(dpr);
    composer.setSize(size.width, size.height);
    invalidate();
  }, [composer, dpr, size.width, size.height, invalidate]);

  useEffect(() => {
    invalidate();
  }, [revision, invalidate]);

  useEffect(() => onTextureLoad(invalidate), [invalidate]);

  useEffect(() => () => composer.dispose(), [composer]);

  useEffect(
    () => registerSnapshot(() => captureFrame(gl, composer, scene)),
    [gl, composer, scene],
  );

  useEffect(
    () => registerFrameTarget({ gl, composer, scene, camera }),
    [gl, composer, scene, camera],
  );

  useFrame(() => composer.render(), 1);

  return null;
}
