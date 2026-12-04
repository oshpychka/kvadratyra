import { formatNumber, NBSP } from "./format";

export type PluralForms = {
  one: string;
  few: string;
  many: string;
  other: string;
};

const rules = new Intl.PluralRules("uk-UA");

export const pluralize = (count: number, forms: PluralForms) =>
  forms[rules.select(count) as keyof PluralForms];

export const countOf = (count: number, forms: PluralForms) =>
  `${formatNumber(count)}${NBSP}${pluralize(count, forms)}`;

export const roomsCount = (count: number) =>
  countOf(count, {
    one: "кімната",
    few: "кімнати",
    many: "кімнат",
    other: "кімнати",
  });
