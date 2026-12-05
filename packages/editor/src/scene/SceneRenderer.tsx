import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { onTextureLoad } from "./finish-textures";
import { occlusionComposer } from "./occlusion-composer";

type SceneRendererProps = {
  revision: unknown;
};

export function SceneRenderer({ revision }: SceneRendererProps) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);
  const invalidate = useThree((state) => state.invalidate);

  const composer = useMemo(
    () => occlusionComposer(gl, scene, camera),
    [gl, scene, camera],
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

  useFrame(() => composer.render(), 1);

  return null;
}
