import type { Material } from "@kvadratura/catalog";
import type { CSSProperties } from "react";
import { wallpaperSwatchUrl } from "../../finishes/swatch-urls";
import { useLuminanceUrl } from "../../hooks/useLuminanceUrl";

const VISIBLE_CONTRAST = 0.2;

const lines = (color: string, step: string, angle: number) =>
  `repeating-linear-gradient(${angle}deg, ${color} 0 1px, transparent 1px ${step})`;

const previewStyle = (
  material: Material,
  color: string,
  relief: string | null,
): CSSProperties => {
  if (material.texture)
    return {
      backgroundColor: color,
      backgroundImage: `url(/textures/${material.texture.id}/color.webp)`,
      backgroundSize: "cover",
      backgroundBlendMode: material.tintable ? "multiply" : "normal",
    };
  if (material.design)
    return {
      backgroundImage: `url(${wallpaperSwatchUrl(material.design, color)})`,
      backgroundSize: "56px",
    };
  if (relief)
    return {
      backgroundColor: color,
      backgroundImage: `url(${relief})`,
      backgroundSize: "72px",
      backgroundBlendMode: "multiply",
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
  return { backgroundColor: color };
};

export function MaterialSwatch({
  material,
  color,
}: {
  material: Material;
  color: string;
}) {
  const detail =
    material.detail && material.detail.contrast >= VISIBLE_CONTRAST
      ? material.detail
      : null;
  const relief = useLuminanceUrl(detail);
  return (
    <span
      aria-hidden="true"
      style={previewStyle(material, color, relief)}
      className="block h-11 w-full rounded-sm shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)]"
    />
  );
}
