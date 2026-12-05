import { parseProjectFile, ProjectFileError } from "@kvadratura/model";
import { useState, type ChangeEvent } from "react";
import { useReplaceProject } from "./useReplaceProject";

export type ImportResult =
  | { kind: "imported" }
  | { kind: "failed"; reason: ProjectFileError["reason"] }
  | null;

const NOTICE_MS = 3500;

export const useProjectImport = () => {
  const replace = useReplaceProject();
  const [result, setResult] = useState<ImportResult>(null);

  const show = (next: ImportResult) => {
    setResult(next);
    window.setTimeout(() => setResult(null), NOTICE_MS);
  };

  const onFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      await replace(parseProjectFile(await file.text()));
      show({ kind: "imported" });
    } catch (error) {
      show({
        kind: "failed",
        reason: error instanceof ProjectFileError ? error.reason : "invalid",
      });
    }
  };

  return { result, onFileChange };
};
