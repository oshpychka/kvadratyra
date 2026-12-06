import { create } from "zustand";

export type FlythroughMode = "auto" | "manual";
export type FlythroughStatus = "idle" | "playing" | "recording";
export type FlythroughNotice = "saved" | "failed" | null;

type FlythroughState = {
  open: boolean;
  mode: FlythroughMode;
  status: FlythroughStatus;
  progress: number;
  fade: number;
  notice: FlythroughNotice;
  toggleOpen: () => void;
  setMode: (mode: FlythroughMode) => void;
  start: (status: Exclude<FlythroughStatus, "idle">) => void;
  setFrame: (progress: number, fade: number) => void;
  finish: (notice?: FlythroughNotice) => void;
  clearNotice: () => void;
};

export const useFlythrough = create<FlythroughState>((set) => ({
  open: false,
  mode: "auto",
  status: "idle",
  progress: 0,
  fade: 0,
  notice: null,
  toggleOpen: () => set((state) => ({ open: !state.open })),
  setMode: (mode) => set({ mode }),
  start: (status) => set({ status, progress: 0, fade: 0, notice: null }),
  setFrame: (progress, fade) => set({ progress, fade }),
  finish: (notice = null) =>
    set({ status: "idle", progress: 0, fade: 0, notice }),
  clearNotice: () => set({ notice: null }),
}));
