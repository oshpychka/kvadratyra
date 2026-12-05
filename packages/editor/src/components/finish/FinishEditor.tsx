import {
  findMaterial,
  groupMembers,
  materialsFor,
  type Material,
  type Surface,
} from "@kvadratura/catalog";
import { t, type MessageKey } from "@kvadratura/i18n";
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
import { MaterialGrid, type MaterialChoice } from "./MaterialGrid";

const choiceId = (material: Material) =>
  material.group ? `group:${material.group}` : material.id;

const surfaceChoices = (surface: Surface): MaterialChoice[] => {
  const seen = new Set<string>();
  return materialsFor(surface).flatMap((material) => {
    const id = choiceId(material);
    if (seen.has(id)) return [];
    seen.add(id);
    const label = material.group
      ? t(`materialGroup.${material.group}`)
      : t(`material.${material.id}` as MessageKey);
    return [{ id, material, label, color: material.baseColor }];
  });
};

const kindChoices = (material: Material, color: string | null) =>
  groupMembers(material.group).map((member) => ({
    id: member.id,
    material: member,
    label: t(`wallpaperKind.${member.id}` as MessageKey),
    color: color ?? member.baseColor,
  }));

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
        label={t("finish.material")}
        choices={surfaceChoices(surface)}
        value={mixed || !material ? null : choiceId(material)}
        onPick={(choice) =>
          onChange(
            material && choice.id === choiceId(material) && !mixed
              ? current
              : createFinish(choice.material.id, { color: current.color }),
          )
        }
      />
      {material?.group && !mixed && (
        <div className="flex flex-col gap-2">
          <span className="text-xs text-ink-muted">
            {t("finish.wallpaperKind")}
          </span>
          <MaterialGrid
            label={t("finish.wallpaperKind")}
            choices={kindChoices(material, current.color)}
            value={current.materialId}
            onPick={(choice) =>
              choice.id !== current.materialId &&
              onChange(createFinish(choice.id, { color: current.color }))
            }
          />
        </div>
      )}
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
