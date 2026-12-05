import { Box3, Group, Vector3, type Mesh, type Object3D } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = new Map<string, Promise<Object3D>>();

const prepare = (scene: Object3D) => {
  scene.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
  });
  return scene;
};

export const loadAsset = (file: string) => {
  const cached = cache.get(file);
  if (cached) return cached;
  const promise = loader
    .loadAsync(`/models/${file}.glb`)
    .then((gltf) => prepare(gltf.scene));
  cache.set(file, promise);
  return promise;
};

export const fitAsset = (
  source: Object3D,
  size: { width: number; depth: number; height: number },
) => {
  const model = source.clone();
  const bounds = new Box3().setFromObject(model);
  const extent = bounds.getSize(new Vector3());
  const center = bounds.getCenter(new Vector3());
  const scale = new Vector3(
    size.width / 1000 / extent.x,
    size.height / 1000 / extent.y,
    size.depth / 1000 / extent.z,
  );
  model.position.set(
    -center.x * scale.x,
    -bounds.min.y * scale.y,
    -center.z * scale.z,
  );
  model.scale.copy(scale);
  const group = new Group();
  group.add(model);
  return group;
};
