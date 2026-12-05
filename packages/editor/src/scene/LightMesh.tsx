import { findLightType } from "@kvadratura/catalog";
import type { Light } from "@kvadratura/model";
import { useEffect, useMemo, useState } from "react";
import {
  CatmullRomCurve3,
  Color,
  MeshStandardMaterial,
  Object3D,
  TubeGeometry,
  Vector3,
} from "three";
import { fitAsset, loadAsset } from "../furniture/asset-models";
import {
  assetFixtures,
  codeFixture,
  disposeFixture,
  emitters,
  type AssetFixture,
  type Point,
} from "../lighting/fixtures";
import { kelvinToRgb } from "../lighting/kelvin";
import { notifyLoaded } from "./finish-textures";
import { MM } from "./units";

const CANDELA_PER_LUMEN = 1 / (4 * Math.PI);
const SCENE_SCALE = 0.05;
const SPOT_GAIN = 3;
const GLOW = 3;
const STRIP_DROP = 15;

const lightColor = (light: Light) =>
  light.color
    ? new Color(light.color)
    : new Color(...kelvinToRgb(light.colorTemperature));

const useGlow = (light: Light) => {
  const hex = lightColor(light).getHexString();
  const material = useMemo(
    () =>
      new MeshStandardMaterial({
        color: `#${hex}`,
        emissive: `#${hex}`,
        emissiveIntensity: light.on ? GLOW : 0,
        roughness: 0.4,
      }),
    [hex, light.on],
  );
  useEffect(() => () => material.dispose(), [material]);
  return material;
};

const toScene = ([x, y, z]: Point): Point => [x * MM, y * MM, z * MM];

const intensityOf = (light: Light) =>
  light.lumens * CANDELA_PER_LUMEN * SCENE_SCALE;

function Source({ light, at }: { light: Light; at: Point }) {
  const [target] = useState(() => new Object3D());
  const color = lightColor(light);
  const position = toScene(at);
  if (light.kind === "spot" || light.kind === "track")
    return (
      <>
        <primitive
          object={target}
          position={[position[0], position[1] - 1, position[2]]}
        />
        <spotLight
          position={position}
          target={target}
          color={color}
          intensity={intensityOf(light) * SPOT_GAIN}
          angle={light.kind === "spot" ? 0.6 : 0.9}
          penumbra={0.7}
          decay={2}
        />
      </>
    );
  return (
    <pointLight
      position={position}
      color={color}
      intensity={intensityOf(light)}
      decay={2}
    />
  );
}

function AssetFixtureModel({
  file,
  fixture,
  light,
}: {
  file: string;
  fixture: AssetFixture;
  light: Light;
}) {
  const glow = useGlow(light);
  const [model, setModel] = useState<Object3D | null>(null);
  useEffect(() => {
    let live = true;
    void loadAsset(file).then((scene) => {
      if (!live) return;
      setModel(fitAsset(scene, fixture.size));
      notifyLoaded();
    });
    return () => {
      live = false;
    };
  }, [file, fixture]);
  return (
    <>
      {model && <primitive object={model} position-y={fixture.offset * MM} />}
      <mesh position={toScene(emitters[light.kind])} material={glow}>
        <sphereGeometry args={[0.025, 16, 8]} />
      </mesh>
    </>
  );
}

function CodeFixtureModel({ light }: { light: Light }) {
  const glow = useGlow(light);
  const fixture = useMemo(
    () => codeFixture(light.kind, glow),
    [light.kind, glow],
  );
  useEffect(
    () => () => {
      if (fixture) disposeFixture(fixture);
    },
    [fixture],
  );
  return fixture ? <primitive object={fixture} /> : null;
}

function Strip({ light, lit }: { light: Light; lit: boolean }) {
  const glow = useGlow(light);
  const key = JSON.stringify(light.points);
  const strip = useMemo(() => {
    const points = (JSON.parse(key) as Light["points"]).map(
      (point) =>
        new Vector3(point.x * MM, (point.z - STRIP_DROP) * MM, point.y * MM),
    );
    if (points.length < 2) return null;
    const curve = new CatmullRomCurve3(points, false, "catmullrom", 0);
    return {
      geometry: new TubeGeometry(curve, points.length * 8, 0.006, 6, false),
      middle: curve.getPointAt(0.5),
    };
  }, [key]);
  useEffect(() => () => strip?.geometry.dispose(), [strip]);
  if (!strip) return null;
  const [, drop] = toScene(emitters.ledStrip);
  return (
    <>
      <mesh
        geometry={strip.geometry}
        material={glow}
        userData={{ selectable: { kind: "light", id: light.id } }}
      />
      {lit && (
        <pointLight
          position={[strip.middle.x, strip.middle.y + drop, strip.middle.z]}
          color={lightColor(light)}
          intensity={intensityOf(light)}
          decay={2}
        />
      )}
    </>
  );
}

export function LightMesh({ light, lit }: { light: Light; lit: boolean }) {
  const type = findLightType(light.catalogId);
  if (!type) return null;
  if (light.kind === "ledStrip") return <Strip light={light} lit={lit} />;
  const asset = assetFixtures[light.kind];
  return (
    <group
      position={[
        light.position.x * MM,
        light.position.z * MM,
        light.position.y * MM,
      ]}
      rotation-y={(-light.rotation * Math.PI) / 180}
      userData={{ selectable: { kind: "light", id: light.id } }}
    >
      {asset && type.asset ? (
        <AssetFixtureModel file={type.asset} fixture={asset} light={light} />
      ) : (
        <CodeFixtureModel light={light} />
      )}
      {lit && <Source light={light} at={emitters[light.kind]} />}
    </group>
  );
}
