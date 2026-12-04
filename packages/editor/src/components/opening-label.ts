import { t, type MessageKey } from "@kvadratura/i18n";

export const openingLabel = (catalogId: string) =>
  t(`opening.${catalogId}` as MessageKey);
