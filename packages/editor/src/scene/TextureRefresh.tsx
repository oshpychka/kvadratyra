import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { onTextureLoad } from "./finish-textures";

export function TextureRefresh() {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => onTextureLoad(() => invalidate()), [invalidate]);
  return null;
}
