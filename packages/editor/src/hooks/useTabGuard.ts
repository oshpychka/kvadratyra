import { useCallback, useEffect, useRef, useState } from "react";
import { loadProject } from "../storage/project-db";
import { useProjectStore, type TabState } from "../store/project-store";

const CHANNEL = "kvadratura-tabs";
const ANSWER_MS = 300;

type Message =
  | { type: "hello"; projectId: string; from: string }
  | { type: "busy"; projectId: string; to: string }
  | { type: "takeover"; projectId: string; from: string }
  | { type: "released"; projectId: string; to: string };

export const useTabGuard = (
  projectId: string | null,
  flush: () => Promise<void>,
) => {
  const state = useProjectStore((store) => store.tab);
  const [tabId] = useState(() => crypto.randomUUID());
  const channel = useRef<BroadcastChannel | null>(null);
  const waiting = useRef<number | undefined>(undefined);
  const latestFlush = useRef(flush);

  useEffect(() => {
    latestFlush.current = flush;
  }, [flush]);

  const change = useCallback(
    (next: TabState) => useProjectStore.getState().setTab(next),
    [],
  );
  const current = () => useProjectStore.getState().tab;

  const reloadAndActivate = useCallback(
    async (id: string) => {
      const stored = await loadProject(id).catch(() => null);
      if (stored) useProjectStore.getState().load(stored);
      change("active");
    },
    [change],
  );

  useEffect(() => {
    if (!projectId || typeof BroadcastChannel === "undefined") {
      if (projectId) change("active");
      return;
    }
    const bus = new BroadcastChannel(CHANNEL);
    channel.current = bus;
    const post = (message: Message) => bus.postMessage(message);
    bus.onmessage = async ({ data }: MessageEvent<Message>) => {
      if (data.projectId !== projectId) return;
      if (data.type === "hello" && current() === "active")
        post({ type: "busy", projectId, to: data.from });
      else if (data.type === "busy" && data.to === tabId) {
        window.clearTimeout(waiting.current);
        change("elsewhere");
      } else if (data.type === "takeover" && current() === "active") {
        await latestFlush.current();
        change("elsewhere");
        post({ type: "released", projectId, to: data.from });
      } else if (data.type === "released" && data.to === tabId) {
        window.clearTimeout(waiting.current);
        void reloadAndActivate(projectId);
      }
    };
    change("checking");
    post({ type: "hello", projectId, from: tabId });
    waiting.current = window.setTimeout(() => change("active"), ANSWER_MS);
    return () => {
      window.clearTimeout(waiting.current);
      bus.close();
      channel.current = null;
    };
  }, [projectId, tabId, change, reloadAndActivate]);

  const takeOver = useCallback(() => {
    if (!projectId) return;
    channel.current?.postMessage({
      type: "takeover",
      projectId,
      from: tabId,
    } satisfies Message);
    waiting.current = window.setTimeout(
      () => void reloadAndActivate(projectId),
      ANSWER_MS * 2,
    );
  }, [projectId, tabId, reloadAndActivate]);

  return { state, takeOver };
};
