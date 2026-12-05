import { t } from "@kvadratura/i18n";
import type { Project } from "@kvadratura/model";
import { IconButton, Toast } from "@kvadratura/ui";
import { Download, Upload } from "lucide-react";
import { useRef } from "react";
import { useProjectImport } from "../hooks/useProjectImport";
import { exportProject } from "../storage/project-file";

export function ProjectFileActions({ project }: { project: Project }) {
  const input = useRef<HTMLInputElement>(null);
  const { result, onFileChange } = useProjectImport();

  return (
    <>
      <IconButton
        size="sm"
        label={t("file.export")}
        icon={<Download aria-hidden="true" className="size-4" />}
        onClick={() => exportProject(project)}
      />
      <IconButton
        size="sm"
        label={t("file.import")}
        icon={<Upload aria-hidden="true" className="size-4" />}
        onClick={() => input.current?.click()}
      />
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(event) => void onFileChange(event)}
      />
      {result && (
        <div className="fixed inset-x-4 bottom-4 z-(--z-index-toast) flex justify-center">
          <Toast
            tone={result.kind === "imported" ? "success" : "error"}
            message={
              result.kind === "imported"
                ? t("file.imported")
                : t(`file.error.${result.reason}`)
            }
          />
        </div>
      )}
    </>
  );
}
