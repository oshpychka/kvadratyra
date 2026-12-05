import {
  Color,
  DoubleSide,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
} from "three";

export const frameMaterial = new MeshStandardMaterial({
  color: new Color("#f4f2ee"),
  roughness: 0.45,
});

export const leafMaterial = new MeshStandardMaterial({
  color: new Color("#e9e3d8"),
  roughness: 0.6,
});

export const entranceMaterial = new MeshStandardMaterial({
  color: new Color("#4a4440"),
  roughness: 0.5,
  metalness: 0.2,
});

export const metalMaterial = new MeshStandardMaterial({
  color: new Color("#b9b6b0"),
  roughness: 0.3,
  metalness: 0.9,
});

export const glassMaterial = new MeshPhysicalMaterial({
  color: new Color("#dfe9ec"),
  roughness: 0.04,
  metalness: 0,
  transparent: true,
  opacity: 0.18,
  envMapIntensity: 1.6,
  side: DoubleSide,
  depthWrite: false,
});

export const wallCapMaterial = new MeshStandardMaterial({
  color: new Color("#4a4541"),
  roughness: 0.95,
});
