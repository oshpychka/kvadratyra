import { itemFootprint, type Item, type Light } from "@kvadratura/model";
import { useEffect, useMemo } from "react";
import { Path, Shape, ShapeGeometry, Vector2 } from "three";
import { MM } from "./units";

const ACCENT = "#ad4f2d";
const INNER_PAD = 30;
const OUTER_PAD = 80;
const LIFT = 6;
const LIGHT_RING = 120;

type Footprint = Pick<Item, "position" | "size" | "rotation">;

const outline = (item: Footprint, pad: number) =>
  itemFootprint({
    ...item,
    size: {
      ...item.size,
      width: item.size.width + pad * 2,
      depth: item.size.depth + pad * 2,
    },
  }).map(({ x, y }) => new Vector2(x * MM, -y * MM));

const frameGeometry = (item: Footprint) => {
  const shape = new Shape(outline(item, OUTER_PAD));
  shape.holes.push(new Path(outline(item, INNER_PAD)));
  return new ShapeGeometry(shape);
};

function Frame({ item }: { item: Item }) {
  const { x, y } = item.position;
  const { width, depth, height } = item.size;
  const geometry = useMemo(
    () =>
      frameGeometry({
        position: { x, y, z: 0 },
        size: { width, depth, height },
        rotation: item.rotation,
      }),
    [x, y, width, depth, height, item.rotation],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh
      geometry={geometry}
      rotation-x={-Math.PI / 2}
      position-y={(item.position.z + LIFT) * MM}
      renderOrder={2}
    >
      <meshBasicMaterial color={ACCENT} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function Ring({ light }: { light: Light }) {
  return (
    <mesh
      position={[
        light.position.x * MM,
        (light.position.z - LIFT) * MM,
        light.position.y * MM,
      ]}
      rotation-x={Math.PI / 2}
      renderOrder={2}
    >
      <ringGeometry args={[LIGHT_RING * MM, (LIGHT_RING + 25) * MM, 48]} />
      <meshBasicMaterial color={ACCENT} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

type SelectionMarkerProps = { item?: Item; light?: Light };

export function SelectionMarker({ item, light }: SelectionMarkerProps) {
  return (
    <group userData={{ noPick: true, helper: true }}>
      {item && <Frame item={item} />}
      {light && <Ring light={light} />}
    </group>
  );
}
