import type { Finish, WallKind } from "@kvadratura/model";
import { create } from "zustand";

export type RoomTab = "room" | "floor" | "walls" | "ceiling";

export type Tool = "select" | "wall" | "door" | "window";

export type ViewMode = "plan" | "3d";

export type Selection = {
  kind: "wall" | "room" | "opening";
  id: string;
} | null;

export type Viewport = { x: number; y: number; scale: number };

export const DEFAULT_VIEWPORT: Viewport = { x: 0, y: 0, scale: 0.1 };

export const MIN_SCALE = 0.01;
export const MAX_SCALE = 2;

type EditorUiState = {
  tool: Tool;
  view: ViewMode;
  selection: Selection;
  showDimensions: boolean;
  newWallKind: WallKind;
  doorTypeId: string;
  windowTypeId: string;
  finishClipboard: Finish | null;
  roomTab: RoomTab;
  showCeiling: boolean;
  viewport: Viewport;
  fitRequest: number;
  shortcutsOpen: boolean;
  pendingDeleteId: string | null;
  setTool: (tool: Tool) => void;
  setView: (view: ViewMode) => void;
  select: (selection: Selection) => void;
  toggleDimensions: () => void;
  setNewWallKind: (kind: WallKind) => void;
  setOpeningType: (kind: "door" | "window", typeId: string) => void;
  copyFinish: (finish: Finish) => void;
  setRoomTab: (tab: RoomTab) => void;
  toggleCeiling: () => void;
  setViewport: (viewport: Viewport) => void;
  zoomBy: (factor: number) => void;
  requestFit: () => void;
  setShortcutsOpen: (open: boolean) => void;
  setPendingDelete: (wallId: string | null) => void;
};

const clampScale = (scale: number) =>
  Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));

export const useEditorUi = create<EditorUiState>((set) => ({
  tool: "select",
  view: "plan",
  selection: null,
  showDimensions: true,
  newWallKind: "partition",
  doorTypeId: "door.swing",
  windowTypeId: "window.double",
  finishClipboard: null,
  roomTab: "room",
  showCeiling: false,
  viewport: DEFAULT_VIEWPORT,
  fitRequest: 0,
  shortcutsOpen: false,
  pendingDeleteId: null,
  setTool: (tool) => set({ tool, selection: null }),
  setView: (view) => set({ view }),
  select: (selection) => set({ selection }),
  toggleDimensions: () =>
    set((state) => ({ showDimensions: !state.showDimensions })),
  setNewWallKind: (newWallKind) => set({ newWallKind }),
  copyFinish: (finishClipboard) => set({ finishClipboard }),
  setRoomTab: (roomTab) => set({ roomTab }),
  toggleCeiling: () => set((state) => ({ showCeiling: !state.showCeiling })),
  setOpeningType: (kind, typeId) =>
    set(kind === "door" ? { doorTypeId: typeId } : { windowTypeId: typeId }),
  setViewport: (viewport) =>
    set({ viewport: { ...viewport, scale: clampScale(viewport.scale) } }),
  zoomBy: (factor) =>
    set(({ viewport }) => {
      const scale = clampScale(viewport.scale * factor);
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      const ratio = scale / viewport.scale;
      return {
        viewport: {
          scale,
          x: centerX - (centerX - viewport.x) * ratio,
          y: centerY - (centerY - viewport.y) * ratio,
        },
      };
    }),
  requestFit: () => set((state) => ({ fitRequest: state.fitRequest + 1 })),
  setShortcutsOpen: (shortcutsOpen) => set({ shortcutsOpen }),
  setPendingDelete: (pendingDeleteId) => set({ pendingDeleteId }),
}));
