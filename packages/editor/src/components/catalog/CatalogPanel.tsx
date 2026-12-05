import {
  findLightType,
  furnitureCategories,
  type FurnitureCategory,
} from "@kvadratura/catalog";
import { t, type MessageKey } from "@kvadratura/i18n";
import {
  IconButton,
  Island,
  SearchField,
  SegmentedControl,
  cx,
} from "@kvadratura/ui";
import { X } from "lucide-react";
import { useState } from "react";
import { useCatalogPrefs } from "../../store/catalog-prefs-store";
import { useEditorUi } from "../../store/editor-ui-store";
import { CatalogCard } from "./CatalogCard";
import {
  furnitureEntries,
  lightEntries,
  matchesQuery,
  type CatalogKind,
} from "./catalog-entries";
import { CatalogPreview } from "./CatalogPreview";

type Filter = "all" | "recent" | "favorites" | FurnitureCategory;

const filters: Filter[] = [
  "all",
  "recent",
  "favorites",
  ...furnitureCategories,
];

const filterLabel = (filter: Filter) =>
  filter === "all" || filter === "recent" || filter === "favorites"
    ? t(`catalog.${filter}`)
    : t(`furnitureCategory.${filter}` as MessageKey);

export function CatalogPanel() {
  const close = useEditorUi((state) => state.setCatalogOpen);
  const placing = useEditorUi((state) => state.placing);
  const setPlacing = useEditorUi((state) => state.setPlacing);
  const { favorites, recent, toggleFavorite } = useCatalogPrefs();
  const [kind, setKind] = useState<CatalogKind>("item");
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const source = kind === "item" ? furnitureEntries : lightEntries;
  const entries = source
    .filter((entry) => matchesQuery(entry, query))
    .filter((entry) => {
      if (filter === "all") return true;
      if (filter === "recent") return recent.includes(entry.catalogId);
      if (filter === "favorites") return favorites.includes(entry.catalogId);
      return entry.category === filter;
    })
    .sort((a, b) =>
      filter === "recent"
        ? recent.indexOf(a.catalogId) - recent.indexOf(b.catalogId)
        : 0,
    );
  const visibleFilters =
    kind === "item"
      ? filters
      : filters.filter(
          (item) => !furnitureCategories.includes(item as FurnitureCategory),
        );

  return (
    <Island
      role="dialog"
      aria-label={t("catalog.title")}
      className="flex max-h-full w-80 flex-col"
    >
      <div className="flex items-center justify-between px-4 pt-3 pb-2">
        <h2 className="text-sm font-semibold text-ink">{t("catalog.title")}</h2>
        <IconButton
          label={t("catalog.close")}
          className="size-7 text-ink-muted"
          icon={<X className="size-4" strokeWidth={1.75} />}
          onClick={() => close(false)}
        />
      </div>
      <div className="flex flex-col gap-2 px-4 pb-2">
        <SearchField
          label={t("catalog.search")}
          placeholder={t("catalog.searchPlaceholder")}
          clearLabel={t("catalog.clearSearch")}
          value={query}
          onChange={setQuery}
        />
        <SegmentedControl
          label={t("catalog.title")}
          size="sm"
          stretch
          value={kind}
          options={[
            { value: "item", label: t("catalog.tabFurniture") },
            { value: "light", label: t("catalog.tabLights") },
          ]}
          onChange={(next) => {
            setKind(next);
            setFilter("all");
          }}
        />
        <div
          role="radiogroup"
          aria-label={t("catalog.categories")}
          className="-mx-1 flex flex-wrap gap-1"
        >
          {visibleFilters.map((item) => (
            <button
              key={item}
              type="button"
              role="radio"
              aria-checked={filter === item}
              onClick={() => setFilter(item)}
              className={cx(
                "h-6 rounded-full px-2.5 text-xs font-medium transition-colors duration-(--duration-fast)",
                "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                filter === item
                  ? "bg-ink text-canvas"
                  : "bg-surface text-ink-muted hover:text-ink",
              )}
            >
              {filterLabel(item)}
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto border-t border-line px-2.5 py-2">
        {entries.length === 0 ? (
          <p className="px-2 py-6 text-center text-control text-ink-muted">
            {t("catalog.empty")}
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-1">
            {entries.map((entry) => (
              <CatalogCard
                key={entry.catalogId}
                entry={entry}
                preview={<CatalogPreview entry={entry} />}
                favorite={favorites.includes(entry.catalogId)}
                active={placing?.catalogId === entry.catalogId}
                onPick={() =>
                  setPlacing(
                    placing?.catalogId === entry.catalogId
                      ? null
                      : { kind: entry.kind, catalogId: entry.catalogId },
                  )
                }
                onToggleFavorite={() => toggleFavorite(entry.catalogId)}
              />
            ))}
          </ul>
        )}
      </div>
      <p className="border-t border-line px-4 py-2.5 text-xs text-ink-muted">
        {placing
          ? t(
              findLightType(placing.catalogId)?.kind === "ledStrip"
                ? "catalog.placingStrip"
                : "catalog.placing",
            )
          : t("catalog.hint")}
      </p>
    </Island>
  );
}
