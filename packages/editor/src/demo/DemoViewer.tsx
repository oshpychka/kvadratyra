import { t } from "@kvadratura/i18n";
import { Island, SegmentedControl } from "@kvadratura/ui";
import { ArrowLeft, Box, SquareDashed } from "lucide-react";
import { useState } from "react";
import { ApartmentScene, type CameraAngle } from "../scene/ApartmentScene";
import { createDemoProject } from "./demo-project";

const PORTRAIT_FIT = 0.9;

export function DemoViewer({ homeHref }: { homeHref: string }) {
  const [project] = useState(() =>
    createDemoProject({
      projectName: t("demo.name"),
      variantName: t("project.defaultVariant"),
    }),
  );
  const [angle, setAngle] = useState<CameraAngle>("angled");
  const [distance] = useState(() =>
    Math.max(1, PORTRAIT_FIT / (window.innerWidth / window.innerHeight)),
  );

  return (
    <main id="main" className="relative h-dvh overflow-hidden bg-surface">
      <ApartmentScene
        project={project}
        label={t("demo.sceneLabel")}
        stats={null}
        readOnly
        angle={angle}
        distance={distance}
      />
      <div className="absolute inset-x-3 top-3 flex justify-center">
        <Island className="flex h-11 max-w-full items-center gap-2 pr-3.5 pl-1.5">
          <a
            href={homeHref}
            aria-label={t("demo.back")}
            className="flex size-8 shrink-0 items-center justify-center rounded-sm text-ink-muted transition-colors duration-(--duration-fast) hover:bg-surface hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
          </a>
          <h1 className="truncate text-control font-semibold">
            {t("demo.title")}
          </h1>
        </Island>
      </div>
      <div className="absolute inset-x-3 bottom-3 flex flex-col items-center gap-2 pb-[env(safe-area-inset-bottom)]">
        <p className="rounded-sm bg-canvas/85 px-2.5 py-1 text-sm text-ink-muted backdrop-blur-sm">
          {t("demo.hint")}
        </p>
        <Island className="p-1">
          <SegmentedControl
            label={t("demo.angle")}
            value={angle}
            onChange={setAngle}
            options={[
              {
                value: "angled",
                label: t("demo.angled"),
                icon: <Box aria-hidden="true" className="size-4" />,
              },
              {
                value: "top",
                label: t("demo.top"),
                icon: <SquareDashed aria-hidden="true" className="size-4" />,
              },
            ]}
          />
        </Island>
      </div>
    </main>
  );
}
