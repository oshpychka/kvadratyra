"use client";

import dynamic from "next/dynamic";
import { useBrowserSupport } from "@/hooks/useBrowserSupport";
import { LoadingScreen } from "./LoadingScreen";
import { UnsupportedBrowser } from "./UnsupportedBrowser";

const Editor = dynamic(
  () => import("@kvadratura/editor").then((module) => module.Editor),
  { ssr: false, loading: LoadingScreen },
);

export function EditorLoader({ showDevTools }: { showDevTools: boolean }) {
  const support = useBrowserSupport();
  if (support === null) return <LoadingScreen />;
  if (support !== "supported") return <UnsupportedBrowser support={support} />;
  return <Editor showDevTools={showDevTools} />;
}
