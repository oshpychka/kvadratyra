"use client";

import { t } from "@kvadratura/i18n";
import { Button, IconButton } from "@kvadratura/ui";
import { Plus, RotateCw, Trash2 } from "lucide-react";
import { Section } from "./Section";

export function ButtonSection() {
  return (
    <Section title={t("ds.buttons")}>
      <div className="flex flex-wrap items-center gap-3">
        <Button icon={<Plus aria-hidden="true" className="size-5" />}>
          {t("ds.primary")}
        </Button>
        <Button variant="secondary">{t("ds.secondary")}</Button>
        <Button variant="ghost">{t("ds.ghost")}</Button>
        <Button
          variant="danger"
          icon={<Trash2 aria-hidden="true" className="size-5" />}
        >
          {t("ds.danger")}
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button loading>{t("ds.loading")}</Button>
        <Button disabledReason={t("ds.disabledReason")}>
          {t("ds.danger")}
        </Button>
        <IconButton
          label={t("ds.tooltipText")}
          icon={<RotateCw className="size-5" />}
        />
        <IconButton
          label={t("ds.tooltipText")}
          icon={<RotateCw className="size-5" />}
          selected
        />
        <IconButton
          label={t("ds.tooltipText")}
          icon={<RotateCw className="size-5" />}
          disabled
        />
      </div>
    </Section>
  );
}
