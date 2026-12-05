const NEARLY_FULL = 0.9;

export type StorageEstimate = { usage?: number; quota?: number };

export const isNearlyFull = ({ usage, quota }: StorageEstimate) =>
  Boolean(quota) && (usage ?? 0) / (quota ?? 1) >= NEARLY_FULL;

export const estimateStorage = async (): Promise<StorageEstimate | null> => {
  if (!navigator.storage?.estimate) return null;
  return navigator.storage.estimate().catch(() => null);
};
