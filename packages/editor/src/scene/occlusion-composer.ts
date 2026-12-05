import type { Camera, Scene, WebGLRenderer } from "three";
import { HalfFloatType, OneFactor, WebGLRenderTarget, ZeroFactor } from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";

const MSAA_SAMPLES = 4;
const OCCLUSION_SCALE = 0.5;

const occlusionPass = (scene: Scene, camera: Camera) => {
  const occlusion = new GTAOPass(scene, camera, 1, 1);
  occlusion.updateGtaoMaterial({
    radius: 0.3,
    distanceExponent: 1,
    thickness: 0.3,
    scale: 1,
    samples: 12,
  });
  occlusion.updatePdMaterial({ radius: 6, rings: 2, samples: 8 });
  occlusion.blendMaterial.blendSrcAlpha = ZeroFactor;
  occlusion.blendMaterial.blendDstAlpha = OneFactor;
  const setFullSize = occlusion.setSize.bind(occlusion);
  occlusion.setSize = (width, height) =>
    setFullSize(
      Math.max(1, Math.ceil(width * OCCLUSION_SCALE)),
      Math.max(1, Math.ceil(height * OCCLUSION_SCALE)),
    );
  return occlusion;
};

export const occlusionComposer = (
  gl: WebGLRenderer,
  scene: Scene,
  camera: Camera,
  withOcclusion: boolean,
) => {
  const target = new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    samples: MSAA_SAMPLES,
  });
  const composer = new EffectComposer(gl, target);
  composer.addPass(new RenderPass(scene, camera));
  if (withOcclusion) composer.addPass(occlusionPass(scene, camera));
  composer.addPass(new OutputPass());
  return composer;
};
