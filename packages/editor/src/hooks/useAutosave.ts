import type { Project } from "@kvadratura/model";
import { useCallback, useEffect, useRef, useState } from "react";
import { saveProject } from "../storage/project-db";
import { useProjectStore } from "../store/project-store";

export const AUTOSAVE_INTERVAL_MS = 10_000;

export type SaveStatus =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved"; at: Date }
  | { kind: "failed" };

const useOnline = () => {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return online;
};

export const useAutosave = (project: Project | null) => {
  const [status, setStatus] = useState<SaveStatus>({ kind: "idle" });
  const online = useOnline();
  const latest = useRef(project);
  const saved = useRef<Project | null>(null);

  useEffect(() => {
    latest.current = project;
  }, [project]);

  const save = useCallback(async () => {
    const current = latest.current;
    if (useProjectStore.getState().tab === "elsewhere") return;
    if (!current || current === saved.current) return;
    setStatus({ kind: "saving" });
    const at = new Date();
    try {
      await saveProject({ ...current, updatedAt: at.toISOString() });
      saved.current = current;
      setStatus({ kind: "saved", at });
    } catch {
      setStatus({ kind: "failed" });
    }
  }, []);

  useEffect(() => {
    const timer = window.setInterval(save, AUTOSAVE_INTERVAL_MS);
    const saveWhenHidden = () => {
      if (document.visibilityState === "hidden") void save();
    };
    document.addEventListener("visibilitychange", saveWhenHidden);
    window.addEventListener("pagehide", save);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", saveWhenHidden);
      window.removeEventListener("pagehide", save);
    };
  }, [save]);

  return { status, online, save };
};
