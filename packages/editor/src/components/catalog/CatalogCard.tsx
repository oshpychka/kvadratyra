import { t } from "@kvadratura/i18n";
import { cx } from "@kvadratura/ui";
import { Star } from "lucide-react";
import type { ReactNode } from "react";
import type { CatalogEntry } from "./catalog-entries";
import { useCatalogDrag } from "./useCatalogDrag";

type CatalogCardProps = {
  entry: CatalogEntry;
  preview: ReactNode;
  favorite: boolean;
  active: boolean;
  onPick: () => void;
  onToggleFavorite: () => void;
};

export function CatalogCard({
  entry,
  preview,
  favorite,
  active,
  onPick,
  onToggleFavorite,
}: CatalogCardProps) {
  const drag = useCatalogDrag(entry);
  return (
    <li className="group relative">
      <button
        type="button"
        aria-pressed={active}
        onPointerDown={drag.onPointerDown}
        onClick={() => {
          if (!drag.wasDragged()) onPick();
        }}
        className={cx(
          "flex w-full cursor-grab touch-none flex-col gap-1.5 rounded-md p-1.5 text-left transition-colors duration-(--duration-fast) select-none active:cursor-grabbing",
          "hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          active && "bg-accent-soft hover:bg-accent-soft",
        )}
      >
        <span className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-sm bg-paper">
          {preview}
        </span>
        <span className="flex flex-col gap-0.5 px-0.5">
          <span className="line-clamp-2 text-xs leading-4 font-medium text-ink">
            {entry.name}
          </span>
          <span className="text-[11px] leading-4 text-ink-muted tabular-nums">
            {entry.details}
          </span>
        </span>
      </button>
      <button
        type="button"
        aria-pressed={favorite}
        aria-label={
          favorite ? t("catalog.favoriteRemove") : t("catalog.favoriteAdd")
        }
        onClick={onToggleFavorite}
        className={cx(
          "absolute top-2.5 right-2.5 flex size-6 items-center justify-center rounded-sm bg-canvas/80 transition-opacity duration-(--duration-fast)",
          "focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-accent",
          favorite
            ? "text-accent opacity-100"
            : "text-ink-muted opacity-0 group-hover:opacity-100 hover:text-ink",
        )}
      >
        <Star
          aria-hidden="true"
          className="size-3.5"
          strokeWidth={2}
          fill={favorite ? "currentColor" : "none"}
        />
      </button>
    </li>
  );
}
