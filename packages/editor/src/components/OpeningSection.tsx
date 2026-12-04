import { findOpeningType } from "@kvadratura/catalog";
import { cmToMm, mmToCm, t } from "@kvadratura/i18n";
import {
  flipOpening,
  openingClearances,
  openingFrame,
  updateOpening,
  type Opening,
  type Plan,
} from "@kvadratura/model";
import { cx, NumberField, PanelSection, buttonStyles } from "@kvadratura/ui";
import { FlipHorizontal2, Trash2 } from "lucide-react";
import { useDeleteSelection } from "../hooks/useDeleteSelection";
import { useProjectStore } from "../store/project-store";
import { OpeningTypeSelect } from "./OpeningTypeSelect";
import { StandardWidths } from "./StandardWidths";

type OpeningSectionProps = { plan: Plan; opening: Opening };

export function OpeningSection({ plan, opening }: OpeningSectionProps) {
  const run = useProjectStore((state) => state.run);
  const { request } = useDeleteSelection();
  const type = findOpeningType(opening.catalogId);
  const frame = openingFrame(plan, opening);
  if (!type || !frame) return null;

  const unit = t("editor.unitCm");
  const wallLength = Math.round(frame.wallLength);
  const gaps = openingClearances(frame, plan);
  const travel = wallLength - opening.width;
  const free = travel - gaps.startInset - gaps.endInset;
  const isDoor = type.kind === "door";
  const canFlip = type.motion !== "sash" && type.motion !== "pocket";

  const resize = (width: number) => {
    const centred = Math.round(opening.offset + (opening.width - width) / 2);
    run(
      updateOpening(opening.id, {
        width,
        offset: Math.max(0, Math.min(wallLength - width, centred)),
      }),
    );
  };

  return (
    <PanelSection title={t(isDoor ? "panel.door" : "panel.window")}>
      <OpeningTypeSelect
        kind={type.kind}
        value={type.id}
        onChange={(catalogId) => {
          const next = findOpeningType(catalogId);
          if (!next) return;
          run(
            updateOpening(opening.id, {
              catalogId,
              height: next.height,
              sillHeight: next.sillHeight,
            }),
          );
        }}
      />
      <div className="grid grid-cols-2 gap-2">
        <NumberField
          label={t("panel.openingWidth")}
          unit={unit}
          value={mmToCm(opening.width)}
          min={40}
          max={400}
          precision={1}
          rangeError={t("panel.openingWidthError")}
          onCommit={(cm) => resize(cmToMm(cm))}
        />
        <NumberField
          label={t("panel.openingHeight")}
          unit={unit}
          value={mmToCm(opening.height)}
          min={50}
          max={300}
          precision={1}
          rangeError={t("panel.openingHeightError")}
          onCommit={(cm) =>
            run(updateOpening(opening.id, { height: cmToMm(cm) }))
          }
        />
      </div>
      {type.widths.length > 0 && (
        <StandardWidths
          widths={type.widths}
          value={opening.width}
          onPick={resize}
        />
      )}
      {!isDoor && (
        <NumberField
          label={t("panel.sillHeight")}
          unit={unit}
          value={mmToCm(opening.sillHeight)}
          min={0}
          max={200}
          precision={1}
          rangeError={t("panel.sillError")}
          onCommit={(cm) =>
            run(updateOpening(opening.id, { sillHeight: cmToMm(cm) }))
          }
        />
      )}
      <div className="grid grid-cols-2 gap-2">
        <NumberField
          label={t("panel.fromStart")}
          unit={unit}
          value={mmToCm(gaps.start)}
          min={mmToCm(-gaps.startInset)}
          max={mmToCm(free + gaps.endInset)}
          precision={1}
          rangeError={t("panel.offsetError")}
          onCommit={(cm) =>
            run(
              updateOpening(opening.id, {
                offset: cmToMm(cm) + gaps.startInset,
              }),
            )
          }
        />
        <NumberField
          label={t("panel.fromEnd")}
          unit={unit}
          value={mmToCm(gaps.end)}
          min={mmToCm(-gaps.endInset)}
          max={mmToCm(free + gaps.startInset)}
          precision={1}
          rangeError={t("panel.offsetError")}
          onCommit={(cm) =>
            run(
              updateOpening(opening.id, {
                offset: travel - gaps.endInset - cmToMm(cm),
              }),
            )
          }
        />
      </div>
      <div className="flex flex-col gap-0.5 border-t border-line pt-2">
        {canFlip && (
          <button
            type="button"
            onClick={() => run(flipOpening(opening.id))}
            className={cx(
              buttonStyles("ghost"),
              "h-8 justify-start gap-2 px-2 text-control",
            )}
          >
            <FlipHorizontal2 aria-hidden="true" className="size-4" />
            {t("panel.flip")}
          </button>
        )}
        <button
          type="button"
          onClick={() => request({ kind: "opening", id: opening.id })}
          className={cx(
            buttonStyles("ghost"),
            "h-8 justify-start gap-2 px-2 text-control text-error hover:bg-error-soft active:bg-error-soft",
          )}
        >
          <Trash2 aria-hidden="true" className="size-4" />
          {t("panel.deleteOpening")}
        </button>
      </div>
    </PanelSection>
  );
}
