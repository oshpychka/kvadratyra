import { t } from "@kvadratura/i18n";
import { Island } from "@kvadratura/ui";
import type { SaveStatus } from "../hooks/useAutosave";
import { BrandMark } from "./BrandMark";
import { SaveIndicator } from "./SaveIndicator";

type ProjectIslandProps = {
  name: string;
  status: SaveStatus;
  online: boolean;
};

export function ProjectIsland({ name, status, online }: ProjectIslandProps) {
  return (
    <Island className="flex h-11 items-center gap-2 pr-1.5 pl-2.5">
      <BrandMark label={t("app.name")} />
      <span aria-hidden="true" className="h-5 w-px bg-line" />
      <h1 className="max-w-56 truncate text-control font-semibold">{name}</h1>
      <SaveIndicator status={status} online={online} />
    </Island>
  );
}
