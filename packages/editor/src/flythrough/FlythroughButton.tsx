import { t } from "@kvadratura/i18n";
import { IconButton } from "@kvadratura/ui";
import { Clapperboard } from "lucide-react";
import { useFlythrough } from "./flythrough-store";

export function FlythroughButton() {
  const open = useFlythrough((state) => state.open);
  const toggleOpen = useFlythrough((state) => state.toggleOpen);
  return (
    <IconButton
      size="sm"
      label={t("flythrough.open")}
      tooltipSide="top"
      selected={open}
      icon={<Clapperboard className="size-4" />}
      onClick={toggleOpen}
    />
  );
}
