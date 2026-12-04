"use client";

import { t, tCount } from "@kvadratura/i18n";
import { Button, Dialog, LevelBadge, Toast } from "@kvadratura/ui";
import { useState } from "react";
import { Section } from "./Section";

export function FeedbackSection() {
  const [open, setOpen] = useState(false);
  return (
    <Section title={t("ds.feedback")}>
      <div className="flex flex-wrap gap-2">
        <LevelBadge level="error" text={tCount("plural.errors", 2)} />
        <LevelBadge level="warning" text={tCount("plural.warnings", 3)} />
        <LevelBadge level="hint" text={tCount("plural.hints", 5)} />
      </div>
      <div className="flex flex-col items-start gap-3">
        <Toast tone="success" message={t("ds.toastSaved")} />
        <Toast tone="error" message={t("save.failed")} />
      </div>
      <div>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          {t("ds.openDialog")}
        </Button>
      </div>
      <Dialog
        open={open}
        title={t("ds.dialogTitle")}
        closeLabel={t("ds.close")}
        onClose={() => setOpen(false)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              {t("ds.secondary")}
            </Button>
            <Button variant="danger" onClick={() => setOpen(false)}>
              {t("ds.danger")}
            </Button>
          </>
        }
      >
        {t("ds.dialogBody")}
      </Dialog>
    </Section>
  );
}
