"use client";

import dynamic from "next/dynamic";
import { useBrowserSupport } from "@/hooks/useBrowserSupport";
import { LoadingScreen } from "./LoadingScreen";
import { UnsupportedBrowser } from "./UnsupportedBrowser";

const DemoViewer = dynamic(
  () => import("@kvadratura/editor").then((module) => module.DemoViewer),
  { ssr: false, loading: LoadingScreen },
);

export function DemoLoader() {
  const support = useBrowserSupport();
  if (support === null) return <LoadingScreen />;
  if (support !== "supported") return <UnsupportedBrowser support={support} />;
  return <DemoViewer homeHref="/" />;
}
