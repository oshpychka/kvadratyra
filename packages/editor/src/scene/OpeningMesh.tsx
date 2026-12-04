import { findOpeningType } from "@kvadratura/catalog";
import type { OpeningFrame } from "@kvadratura/model";
import type { Material } from "three";
import {
  entranceMaterial,
  frameMaterial,
  glassMaterial,
  leafMaterial,
  metalMaterial,
} from "./scene-materials";
import { MM } from "./units";

const PROFILE = 60;
const CASING = 30;

type BlockProps = {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  material: Material;
};

function Block({ x, y, z, w, h, d, material }: BlockProps) {
  return (
    <mesh
      position={[x * MM, y * MM, z * MM]}
      material={material}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[w * MM, h * MM, d * MM]} />
    </mesh>
  );
}

function DoorParts({ frame }: { frame: OpeningFrame }) {
  const { opening, wall } = frame;
  const type = findOpeningType(opening.catalogId);
  const { width, height } = opening;
  const depth = wall.thickness + 20;
  const side = opening.swing === "inside" ? 1 : -1;
  const leaves = type?.sashes ?? 1;
  const leafWidth = (width - CASING * 2) / leaves;
  const leafHeight = height - CASING;
  const material = type && !type.interior ? entranceMaterial : leafMaterial;
  const leafZ = type?.motion === "slide" ? side * (wall.thickness / 2 + 25) : 0;
  return (
    <group>
      <Block
        x={CASING / 2}
        y={height / 2}
        z={0}
        w={CASING}
        h={height}
        d={depth}
        material={frameMaterial}
      />
      <Block
        x={width - CASING / 2}
        y={height / 2}
        z={0}
        w={CASING}
        h={height}
        d={depth}
        material={frameMaterial}
      />
      <Block
        x={width / 2}
        y={height - CASING / 2}
        z={0}
        w={width}
        h={CASING}
        d={depth}
        material={frameMaterial}
      />
      {Array.from({ length: leaves }, (_, index) => {
        const x = CASING + leafWidth * (index + 0.5);
        const handleX =
          leaves === 2
            ? x + (index === 0 ? 1 : -1) * (leafWidth / 2 - 70)
            : opening.hinge === "left"
              ? width - CASING - 70
              : CASING + 70;
        return (
          <group key={index}>
            <Block
              x={x}
              y={leafHeight / 2}
              z={leafZ}
              w={leafWidth - 4}
              h={leafHeight - 4}
              d={40}
              material={material}
            />
            <Block
              x={handleX}
              y={1000}
              z={leafZ}
              w={120}
              h={18}
              d={110}
              material={metalMaterial}
            />
          </group>
        );
      })}
    </group>
  );
}

function WindowParts({ frame }: { frame: OpeningFrame }) {
  const { opening, wall } = frame;
  const type = findOpeningType(opening.catalogId);
  const { width, height } = opening;
  const side = opening.swing === "inside" ? 1 : -1;
  const sashes = type?.sashes ?? 1;
  const pane = (width - PROFILE * (sashes + 1)) / sashes;
  const sillDepth = wall.thickness / 2 + 60;
  return (
    <group>
      <Block
        x={PROFILE / 2}
        y={height / 2}
        z={0}
        w={PROFILE}
        h={height}
        d={70}
        material={frameMaterial}
      />
      <Block
        x={width - PROFILE / 2}
        y={height / 2}
        z={0}
        w={PROFILE}
        h={height}
        d={70}
        material={frameMaterial}
      />
      <Block
        x={width / 2}
        y={PROFILE / 2}
        z={0}
        w={width}
        h={PROFILE}
        d={70}
        material={frameMaterial}
      />
      <Block
        x={width / 2}
        y={height - PROFILE / 2}
        z={0}
        w={width}
        h={PROFILE}
        d={70}
        material={frameMaterial}
      />
      {Array.from({ length: sashes - 1 }, (_, index) => (
        <Block
          key={index}
          x={PROFILE + (pane + PROFILE) * (index + 1) - PROFILE / 2}
          y={height / 2}
          z={0}
          w={PROFILE}
          h={height}
          d={70}
          material={frameMaterial}
        />
      ))}
      {Array.from({ length: sashes }, (_, index) => (
        <mesh
          key={index}
          position={[
            (PROFILE + pane / 2 + (pane + PROFILE) * index) * MM,
            (height / 2) * MM,
            0,
          ]}
          material={glassMaterial}
        >
          <planeGeometry args={[pane * MM, (height - PROFILE * 2) * MM]} />
        </mesh>
      ))}
      {opening.sillHeight > 0 && (
        <>
          <Block
            x={width / 2}
            y={-10}
            z={(side * sillDepth) / 2}
            w={width + 100}
            h={20}
            d={sillDepth}
            material={frameMaterial}
          />
          <Block
            x={width / 2}
            y={-20}
            z={(-side * (wall.thickness / 2 + 30)) / 2}
            w={width + 40}
            h={4}
            d={wall.thickness / 2 + 30}
            material={metalMaterial}
          />
        </>
      )}
    </group>
  );
}

export function OpeningMesh({ frame }: { frame: OpeningFrame }) {
  const type = findOpeningType(frame.opening.catalogId);
  if (!type) return null;
  return (
    <group
      position={[
        frame.start.x * MM,
        frame.opening.sillHeight * MM,
        frame.start.y * MM,
      ]}
      rotation-y={-Math.atan2(frame.direction.y, frame.direction.x)}
    >
      {type.kind === "door" ? (
        <DoorParts frame={frame} />
      ) : (
        <WindowParts frame={frame} />
      )}
    </group>
  );
}
