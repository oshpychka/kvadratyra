"use client";

import { t } from "@kvadratura/i18n";
import { Spinner } from "@kvadratura/ui";
import dynamic from "next/dynamic";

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

export function EditorLoader({ showDevTools }: { showDevTools: boolean }) {
  return <Editor showDevTools={showDevTools} />;
}
