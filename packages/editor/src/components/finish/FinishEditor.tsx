import { findMaterial, type Surface } from "@kvadratura/catalog";
import { t } from "@kvadratura/i18n";
import {
  createFinish,
  glossSchema,
  type Finish,
  type Gloss,
} from "@kvadratura/model";
import { CompactSelect, IconButton } from "@kvadratura/ui";
import { ClipboardPaste, Copy } from "lucide-react";
import { useEditorUi } from "../../store/editor-ui-store";
import { ColorField } from "./ColorField";
import { FinishLayoutFields } from "./FinishLayoutFields";
import { MaterialGrid } from "./MaterialGrid";

type FinishEditorProps = {
  surface: Surface;
  finish: Finish | null;
  fallbackId: string;
  recentColors: string[];
  mixed?: boolean;
  onChange: (finish: Finish) => void;
};

export function FinishEditor({
  surface,
  finish,
  fallbackId,
  recentColors,
  mixed = false,
  onChange,
}: FinishEditorProps) {
  const clipboard = useEditorUi((state) => state.finishClipboard);
  const copy = useEditorUi((state) => state.copyFinish);
  const current = finish ?? createFinish(fallbackId);
  const material = findMaterial(current.materialId);
  const canPaste =
    clipboard !== null &&
    (
      findMaterial(clipboard.materialId)?.surfaces as
        readonly Surface[] | undefined
    )?.includes(surface);
  const update = (patch: Partial<Finish>) => onChange({ ...current, ...patch });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-ink-muted">{t("finish.material")}</span>
        <div className="flex gap-0.5">
          <IconButton
            size="sm"
            label={t("finish.copy")}
            icon={<Copy aria-hidden="true" className="size-3.5" />}
            onClick={() => copy(current)}
          />
          <IconButton
            size="sm"
            label={t("finish.paste")}
            disabled={!canPaste}
            icon={<ClipboardPaste aria-hidden="true" className="size-3.5" />}
            onClick={() => clipboard && onChange(clipboard)}
          />
        </div>
      </div>
      <MaterialGrid
        surface={surface}
        value={mixed ? null : current.materialId}
        onPick={(materialId) =>
          onChange(
            materialId === current.materialId && !mixed
              ? current
              : createFinish(materialId, { color: current.color }),
          )
        }
      />
      {material?.tintable && (
        <ColorField
          value={current.color ?? material.baseColor}
          recent={recentColors}
          onChange={(color) => update({ color })}
        />
      )}
      {material?.glossy && (
        <CompactSelect<Gloss>
          label={t("finish.gloss")}
          value={current.gloss ?? "matte"}
          options={glossSchema.options.map((gloss) => ({
            value: gloss,
            label: t(`gloss.${gloss}`),
          }))}
          onChange={(gloss) => update({ gloss })}
        />
      )}
      {material && (
        <FinishLayoutFields
          material={material}
          finish={current}
          onChange={update}
        />
      )}
    </div>
  );
}
