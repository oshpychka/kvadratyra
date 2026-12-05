import { findFurnitureType } from "@kvadratura/catalog";
import {
  Box3,
  DirectionalLight,
  NeutralToneMapping,
  OrthographicCamera,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Sphere,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { disposeGeometries } from "./build-furniture";
import { itemObject, type ItemLook } from "./item-object";

export type PreviewView = "card" | "top";

const CARD_PX = 192;
const TOP_PX = 256;

let stage: { renderer: WebGLRenderer; scene: Scene } | null = null;
const cache = new Map<string, Promise<string | null>>();
let queue: Promise<unknown> = Promise.resolve();

const getStage = () => {
  if (stage) return stage;
  const renderer = new WebGLRenderer({
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.9;
  const sun = new DirectionalLight("#ffffff", 1.6);
  sun.position.set(2, 4, 3);
  scene.add(sun);
  pmrem.dispose();
  stage = { renderer, scene };
  return stage;
};

const cardCamera = (object: Object3D) => {
  const sphere = new Box3()
    .setFromObject(object)
    .getBoundingSphere(new Sphere());
  const camera = new PerspectiveCamera(30, 4 / 3, 0.01, 100);
  const distance = sphere.radius / Math.sin((camera.fov * Math.PI) / 360);
  const direction = new Vector3(0.55, 0.45, 1).normalize();
  camera.position
    .copy(sphere.center)
    .addScaledVector(direction, distance * 1.05);
  camera.lookAt(sphere.center);
  return { camera, width: CARD_PX, height: (CARD_PX * 3) / 4 };
};

const topCamera = (look: ItemLook) => {
  const { width, depth } = look.size;
  const halfW = width / 2000;
  const halfD = depth / 2000;
  const camera = new OrthographicCamera(-halfW, halfW, halfD, -halfD, 0.01, 20);
  camera.position.set(0, 10, 0);
  camera.up.set(0, 0, -1);
  camera.lookAt(0, 0, 0);
  const ratio = width / depth;
  return {
    camera,
    width: Math.round(ratio >= 1 ? TOP_PX : TOP_PX * ratio),
    height: Math.round(ratio >= 1 ? TOP_PX / ratio : TOP_PX),
  };
};

const render = async (look: ItemLook, view: PreviewView) => {
  const object = await itemObject(look);
  if (!object) return null;
  const { renderer, scene } = getStage();
  const { camera, width, height } =
    view === "card" ? cardCamera(object) : topCamera(look);
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.setSize(Math.max(8, width), Math.max(8, height), false);
  scene.add(object);
  renderer.render(scene, camera);
  scene.remove(object);
  const url = renderer.domElement.toDataURL("image/png");
  if (findFurnitureType(look.catalogId)?.model.kind === "code")
    disposeGeometries(object);
  return url;
};

export const previewUrl = (look: ItemLook, view: PreviewView) => {
  const key = `${view}|${look.catalogId}|${look.size.width}x${look.size.depth}x${look.size.height}|${JSON.stringify(look.parts)}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const next = queue.then(() => render(look, view)).catch(() => null);
  queue = next;
  cache.set(key, next);
  return next;
};
