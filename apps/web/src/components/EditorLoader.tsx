"use client";

import { t } from "@kvadratura/i18n";
import { Spinner } from "@kvadratura/ui";
import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { detectBrowserSupport } from "@/lib/browser-support";
import { UnsupportedBrowser } from "./UnsupportedBrowser";

function EditorSkeleton() {
  return (
    <div
      role="status"
      className="flex h-dvh items-center justify-center gap-3 bg-surface text-ink-muted"
    >
      <Spinner />
      {t("editor.loading")}
    </div>
  );
}

const Editor = dynamic(
  () => import("@kvadratura/editor").then((module) => module.Editor),
  {
    ssr: false,
    loading: EditorSkeleton,
  },
);

const subscribe = () => () => undefined;

export function EditorLoader({ showDevTools }: { showDevTools: boolean }) {
  const support = useSyncExternalStore(
    subscribe,
    detectBrowserSupport,
    () => null,
  );
  if (support === null) return <EditorSkeleton />;
  if (support !== "supported") return <UnsupportedBrowser support={support} />;
  return <Editor showDevTools={showDevTools} />;
}
