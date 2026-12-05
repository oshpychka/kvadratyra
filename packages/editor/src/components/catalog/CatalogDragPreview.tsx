import { cx } from "@kvadratura/ui";
import { useEditorUi } from "../../store/editor-ui-store";
import { isOverDropTarget } from "./catalog-drag";
import { furnitureEntries, lightEntries } from "./catalog-entries";
import { CatalogPreview } from "./CatalogPreview";

const entries = [...furnitureEntries, ...lightEntries];

export function CatalogDragPreview() {
  const drag = useEditorUi((state) => state.catalogDrag);
  if (!drag) return null;
  const entry = entries.find(
    (candidate) => candidate.catalogId === drag.catalogId,
  );
  if (!entry) return null;
  const overView = isOverDropTarget(drag.x, drag.y);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-50"
      style={{ transform: `translate(${drag.x}px, ${drag.y}px)` }}
    >
      <div
        className={cx(
          "origin-top-left transition-[transform,opacity] duration-(--duration-fast) ease-(--ease-out)",
          overView
            ? "translate-x-4 translate-y-4"
            : "-translate-x-1/2 -translate-y-1/2 -rotate-2",
        )}
      >
        {overView ? (
          <span className="flex items-center rounded-full bg-ink px-2.5 py-1 text-xs font-medium whitespace-nowrap text-canvas shadow-island">
            {entry.name}
          </span>
        ) : (
          <div className="flex w-32 animate-rise-in flex-col gap-1 rounded-md bg-canvas p-1.5 shadow-island ring-1 ring-line">
            <span className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-sm bg-paper">
              <CatalogPreview entry={entry} />
            </span>
            <span className="truncate px-0.5 text-[11px] font-medium text-ink">
              {entry.name}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
