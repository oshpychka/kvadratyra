"use client";

import { t } from "@kvadratura/i18n";
import { Checkbox, SegmentedControl, Select, TextField } from "@kvadratura/ui";
import { Box, Footprints, Map } from "lucide-react";
import { useState } from "react";
import { Section } from "./Section";

type Mode = "plan" | "3d" | "walk";

export function FieldSection() {
  const [mode, setMode] = useState<Mode>("plan");
  const wallTypes = [
    { value: "partition", label: t("ds.wallTypePartition") },
    { value: "loadBearing", label: t("ds.wallTypeLoadBearing") },
    { value: "exterior", label: t("ds.wallTypeExterior") },
  ];

  return (
    <Section title={t("ds.fields")}>
      <div className="grid gap-6 md:grid-cols-2">
        <TextField
          label={t("ds.wallLength")}
          placeholder={t("ds.wallLengthHint")}
          unit={t("editor.unitCm")}
          inputMode="decimal"
        />
        <TextField
          label={t("ds.wallLength")}
          defaultValue="3"
          error={t("ds.wallLengthError")}
          unit={t("editor.unitCm")}
          inputMode="decimal"
        />
        <TextField
          label={t("editor.ceilingHeight")}
          defaultValue="270"
          hint={t("editor.ceilingHeightHint")}
          unit={t("editor.unitCm")}
          disabled
        />
        <Select
          label={t("ds.wallType")}
          options={wallTypes}
          defaultValue="partition"
        />
      </div>
      <div className="flex max-w-md flex-col">
        <Checkbox label={t("ds.loadBearingCheckbox")} defaultChecked />
        <Checkbox label={t("ds.wallTypeExterior")} />
        <Checkbox label={t("ds.wallTypePartition")} disabled />
      </div>
      <h3 className="text-base font-semibold">{t("ds.controls")}</h3>
      <SegmentedControl
        label={t("ds.controls")}
        value={mode}
        onChange={setMode}
        options={[
          {
            value: "plan",
            label: t("ds.modePlan"),
            icon: <Map aria-hidden="true" className="size-4" />,
          },
          {
            value: "3d",
            label: t("ds.mode3d"),
            icon: <Box aria-hidden="true" className="size-4" />,
          },
          {
            value: "walk",
            label: t("ds.modeWalk"),
            icon: <Footprints aria-hidden="true" className="size-4" />,
          },
        ]}
      />
    </Section>
  );
}
