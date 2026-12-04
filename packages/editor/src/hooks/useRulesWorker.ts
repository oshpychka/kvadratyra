import { diffProjects, FULL_CHANGE, type Project } from "@kvadratura/model";
import type { RulesRequest, RulesResponse } from "@kvadratura/rules";
import { useEffect, useRef } from "react";
import { useProjectStore } from "../store/project-store";

export const useRulesWorker = (project: Project | null) => {
  const worker = useRef<Worker | null>(null);
  const checked = useRef<Project | null>(null);
  const requestId = useRef(0);
  const setFindings = useProjectStore((state) => state.setFindings);

  useEffect(() => {
    const instance = new Worker(
      new URL("../workers/rules.worker.ts", import.meta.url),
      { type: "module" },
    );
    instance.onmessage = (event: MessageEvent<RulesResponse>) => {
      if (event.data.requestId === requestId.current)
        setFindings(event.data.findings);
    };
    worker.current = instance;
    return () => {
      instance.terminate();
      worker.current = null;
      checked.current = null;
    };
  }, [setFindings]);

  useEffect(() => {
    if (!project || !worker.current || project === checked.current) return;
    const previous = checked.current;
    const change =
      previous && previous.id === project.id
        ? diffProjects(previous, project)
        : FULL_CHANGE;
    checked.current = project;
    requestId.current += 1;
    const request: RulesRequest = {
      requestId: requestId.current,
      project,
      change,
    };
    worker.current.postMessage(request);
  }, [project]);
};
