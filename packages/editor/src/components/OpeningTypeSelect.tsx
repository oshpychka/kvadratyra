import { openingTypesOf, type OpeningKind } from "@kvadratura/catalog";
import { t } from "@kvadratura/i18n";
import { CompactSelect } from "@kvadratura/ui";
import { openingLabel } from "./opening-label";

type OpeningTypeSelectProps = {
  kind: OpeningKind;
  value: string;
  onChange: (catalogId: string) => void;
};

export function OpeningTypeSelect({
  kind,
  value,
  onChange,
}: OpeningTypeSelectProps) {
  return (
    <CompactSelect
      label={t("panel.openingType")}
      value={value}
      options={openingTypesOf(kind).map((type) => ({
        value: type.id,
        label: openingLabel(type.id),
      }))}
      onChange={onChange}
    />
  );
}
