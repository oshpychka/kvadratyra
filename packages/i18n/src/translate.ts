import { countOf, type PluralForms } from "./plural";
import { uk, type Dictionary } from "./uk";

type Params = Record<string, string | number>;

type KeysOf<T> = {
  [K in keyof Dictionary]: Dictionary[K] extends T ? K : never;
}[keyof Dictionary];

export type MessageKey = KeysOf<string>;

export type PluralKey = KeysOf<PluralForms>;

export type ListKey = KeysOf<readonly string[]>;

export const t = (key: MessageKey, params: Params = {}) =>
  uk[key].replace(/\{(\w+)\}/g, (match, name: string) =>
    String(params[name] ?? match),
  );

export const tList = (key: ListKey): readonly string[] => uk[key];

export const tCount = (key: PluralKey, count: number) =>
  countOf(count, uk[key]);

export const ruleMessage = (ruleId: string, params: Params) => {
  const entry = (uk as Record<string, unknown>)[`rules.${ruleId}`];
  if (typeof entry !== "function")
    throw new Error(`No message for rule ${ruleId}`);
  return (entry as (values: Params) => string)(params);
};
