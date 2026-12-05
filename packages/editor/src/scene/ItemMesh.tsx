import {
  findFurnitureType,
  type CodeShape,
  type FurnitureType,
} from "@kvadratura/catalog";
import type { Item } from "@kvadratura/model";
import { useEffect, useMemo, useState } from "react";
import type { Object3D } from "three";
import { fitAsset, loadAsset } from "../furniture/asset-models";
import {
  buildFurniture,
  disposeGeometries,
} from "../furniture/build-furniture";
import { notifyLoaded } from "./finish-textures";
import { MM } from "./units";

type ModelProps = { type: FurnitureType; item: Item };

function CodeModel({ shape, type, item }: ModelProps & { shape: CodeShape }) {
  const { width, depth, height } = item.size;
  const partsKey = JSON.stringify(item.parts);
  const object = useMemo(
    () =>
      buildFurniture(
        shape,
        type,
        { width, depth, height },
        JSON.parse(partsKey) as Item["parts"],
      ),
    [shape, type, width, depth, height, partsKey],
  );
  useEffect(() => () => disposeGeometries(object), [object]);
  return <primitive object={object} />;
}

function AssetModel({ file, item }: { file: string; item: Item }) {
  const [source, setSource] = useState<Object3D | null>(null);
  const { width, depth, height } = item.size;

  useEffect(() => {
    let live = true;
    void loadAsset(file).then((scene) => {
      if (!live) return;
      setSource(scene);
      notifyLoaded();
    });
    return () => {
      live = false;
    };
  }, [file]);

  const object = useMemo(
    () => source && fitAsset(source, { width, depth, height }),
    [source, width, depth, height],
  );
  return object ? <primitive object={object} /> : null;
}

export function ItemMesh({ item }: { item: Item }) {
  const type = findFurnitureType(item.catalogId);
  if (!type) return null;
  return (
    <group
      position={[
        item.position.x * MM,
        item.position.z * MM,
        item.position.y * MM,
      ]}
      rotation-y={(-item.rotation * Math.PI) / 180}
      scale-x={item.mirrored ? -1 : 1}
      userData={{ selectable: { kind: "item", id: item.id } }}
    >
      {type.model.kind === "code" ? (
        <CodeModel shape={type.model.shape} type={type} item={item} />
      ) : (
        <AssetModel file={type.model.file} item={item} />
      )}
    </group>
  );
}
