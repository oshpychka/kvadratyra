import { ruleMessage } from "@kvadratura/i18n";
import { Toast } from "@kvadratura/ui";
import { useEffect } from "react";
import { useProjectStore } from "../store/project-store";

const VISIBLE_MS = 5000;

export function BlockedNotice() {
  const blocked = useProjectStore((state) => state.blocked);
  const clearBlocked = useProjectStore((state) => state.clearBlocked);
  const first = blocked[0];

  useEffect(() => {
    if (!first) return;
    const timer = window.setTimeout(clearBlocked, VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, [first, clearBlocked]);

  if (!first) return null;
  return (
    <div className="fixed inset-x-4 bottom-4 z-(--z-index-toast) flex justify-center">
      <Toast tone="error" message={ruleMessage(first.ruleId, first.params)} />
    </div>
  );
}
