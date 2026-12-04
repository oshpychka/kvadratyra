import type { Material } from "@kvadratura/catalog";
import type { CSSProperties } from "react";

const lines = (color: string, step: string, angle: number) =>
  `repeating-linear-gradient(${angle}deg, ${color} 0 1px, transparent 1px ${step})`;

const previewStyle = (material: Material, color: string): CSSProperties => {
  if (material.texture)
    return {
      backgroundColor: color,
      backgroundImage: `url(/textures/${material.texture.id}/color.webp)`,
      backgroundSize: "cover",
      backgroundBlendMode: material.tintable ? "multiply" : "normal",
    };
  if (material.tile)
    return {
      backgroundColor: color,
      backgroundImage: `${lines(material.tile.groutColor, "14px", 0)}, ${lines(material.tile.groutColor, "14px", 90)}`,
    };
  if (material.look === "slats")
    return {
      backgroundColor: color,
      backgroundImage: lines("rgb(0 0 0 / 0.35)", "8px", 0),
    };
  if (material.look === "wallpaper")
    return {
      backgroundColor: color,
      backgroundImage: lines("rgb(0 0 0 / 0.06)", "6px", 90),
    };
  return { backgroundColor: color };
};

export function MaterialSwatch({
  material,
  color,
}: {
  material: Material;
  color: string;
}) {
  return (
    <span
      aria-hidden="true"
      style={previewStyle(material, color)}
      className="block h-11 w-full rounded-sm shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)]"
    />
  );
}
