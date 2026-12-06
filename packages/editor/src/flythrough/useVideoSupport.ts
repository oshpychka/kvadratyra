import { useEffect, useState } from "react";
import { canRecordVideo } from "./record-video";

export const useVideoSupport = () => {
  const [supported, setSupported] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    canRecordVideo()
      .catch(() => false)
      .then((result) => {
        if (active) setSupported(result);
      });
    return () => {
      active = false;
    };
  }, []);

  return supported;
};
