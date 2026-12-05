import { useEffect, useState } from "react";
import { cachedLuminanceUrl, luminanceUrl } from "../finishes/swatch-urls";

type Detail = { id: string; contrast: number } | null;

export const useLuminanceUrl = (detail: Detail) => {
  const id = detail?.id ?? null;
  const contrast = detail?.contrast ?? 0;
  const [loaded, setLoaded] = useState<{ key: string; url: string } | null>(
    null,
  );
  const key = id ? `${id}:${contrast}` : null;

  useEffect(() => {
    if (!id || cachedLuminanceUrl(id, contrast)) return;
    let active = true;
    void luminanceUrl(id, contrast).then((url) => {
      if (active) setLoaded({ key: `${id}:${contrast}`, url });
    });
    return () => {
      active = false;
    };
  }, [id, contrast]);

  if (!id || !key) return null;
  return (
    cachedLuminanceUrl(id, contrast) ??
    (loaded?.key === key ? loaded.url : null)
  );
};
