import { t } from "@kvadratura/i18n";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { createDemoProject } from "../demo/demo-project";
import { ShowcaseScene } from "./ShowcaseScene";
import { SHOWCASE_LENGTH, stageAt, stages, type StageId } from "./timeline";

type LandingShowcaseProps = { active: boolean; onReady: () => void };

const controlStyle =
  "flex size-9 items-center justify-center rounded-full bg-canvas/90 text-ink shadow-island backdrop-blur-sm transition-colors duration-(--duration-fast) hover:bg-canvas focus-visible:outline-2 focus-visible:outline-accent";

export function LandingShowcase({ active, onReady }: LandingShowcaseProps) {
  const [project] = useState(() =>
    createDemoProject({
      projectName: t("demo.name"),
      variantName: t("project.defaultVariant"),
    }),
  );
  const clockRef = useRef(0);
  const barRef = useRef<HTMLSpanElement>(null);
  const [paused, setPaused] = useState(false);
  const [stage, setStage] = useState<StageId>("plan");

  const onTick = useCallback((time: number) => {
    const next = stageAt(time).id;
    setStage((current) => (current === next ? current : next));
    if (barRef.current)
      barRef.current.style.scale = `${time / SHOWCASE_LENGTH} 1`;
  }, []);

  const replay = () => {
    clockRef.current = 0;
    setPaused(false);
  };

  const number = stages.findIndex((item) => item.id === stage) + 1;

  return (
    <div className="relative size-full">
      <ShowcaseScene
        project={project}
        label={t("showcase.label")}
        clockRef={clockRef}
        playing={active && !paused}
        onTick={onTick}
        onReady={onReady}
      />
      <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
        <div
          aria-live="polite"
          className="flex min-w-0 flex-col gap-2 rounded-md bg-canvas/90 px-3.5 py-2.5 shadow-island backdrop-blur-sm"
        >
          <p className="flex items-baseline gap-2 text-sm">
            <span className="text-ink-subtle tabular-nums">
              {number}/{stages.length}
            </span>
            <span className="font-medium text-ink">
              {t(`showcase.${stage}`)}
            </span>
          </p>
          <span className="block h-0.5 w-40 overflow-hidden rounded-full bg-line">
            <span
              ref={barRef}
              style={{ scale: "0 1" }}
              className="block h-full origin-left bg-accent"
            />
          </span>
        </div>
        <div className="pointer-events-auto flex gap-2">
          <button
            type="button"
            onClick={replay}
            aria-label={t("showcase.replay")}
            className={controlStyle}
          >
            <RotateCcw aria-hidden="true" className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-label={t(paused ? "showcase.play" : "showcase.pause")}
            className={controlStyle}
          >
            {paused ? (
              <Play aria-hidden="true" className="size-4" />
            ) : (
              <Pause aria-hidden="true" className="size-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
