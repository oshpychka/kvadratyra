import { useEffect, useState } from "react";
import type { ItemLook } from "../furniture/item-object";
import { previewUrl, type PreviewView } from "../furniture/previews";

export const usePreview = (look: ItemLook | null, view: PreviewView) => {
  const [url, setUrl] = useState<string | null>(null);
  const key = look ? JSON.stringify(look) : null;

  useEffect(() => {
    if (!key) return;
    let live = true;
    void previewUrl(JSON.parse(key) as ItemLook, view).then((next) => {
      if (live) setUrl(next);
    });
    return () => {
      live = false;
    };
  }, [key, view]);

  return key ? url : null;
};
