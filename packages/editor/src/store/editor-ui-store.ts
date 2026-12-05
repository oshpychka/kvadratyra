import type { Finish, Group, WallKind } from "@kvadratura/model";
import { create } from "zustand";
import { loneMember } from "../plan2d/marquee";
import {
  lowerLevel,
  type QualityChoice,
  type QualityLevel,
} from "../scene/quality";

export type RoomTab = "room" | "floor" | "walls" | "ceiling";

export type Tool = "select" | "wall" | "door" | "window";

export type ViewMode = "plan" | "3d" | "fly" | "walk";

export type Selection = {
  kind: "wall" | "room" | "opening" | "item" | "light";
  id: string;
} | null;

export type Placing = { kind: "item" | "light"; catalogId: string } | null;

const QUALITY_KEY = "kvadratura.quality";
const qualityChoices: readonly QualityChoice[] = [
  "auto",
  "high",
  "medium",
  "low",
];

const storedQuality = (): QualityChoice => {
  if (typeof window === "undefined") return "auto";
  const stored = window.localStorage.getItem(QUALITY_KEY);
  return qualityChoices.find((choice) => choice === stored) ?? "auto";
};

export type Focus = { at: { x: number; y: number }; request: number } | null;

export type SceneAnchor = { x: number; y: number } | null;

export type CatalogDrag = {
  kind: "item" | "light";
  catalogId: string;
  x: number;
  y: number;
} | null;

export type Viewport = { x: number; y: number; scale: number };

export const DEFAULT_VIEWPORT: Viewport = { x: 0, y: 0, scale: 0.1 };

export const MIN_SCALE = 0.01;
export const MAX_SCALE = 2;

type EditorUiState = {
  tool: Tool;
  view: ViewMode;
  selection: Selection;
  group: Group | null;
  confirmGroupDelete: boolean;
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
  catalogOpen: boolean;
  placing: Placing;
  timeOfDay: number;
  moving: boolean;
  catalogDrag: CatalogDrag;
  sceneAnchor: SceneAnchor;
  pointerLocked: boolean;
  quality: QualityChoice;
  autoLevel: QualityLevel;
  heavyHint: "hidden" | "shown" | "dismissed";
  checksOpen: boolean;
  focus: Focus;
  setTool: (tool: Tool) => void;
  setView: (view: ViewMode) => void;
  select: (selection: Selection) => void;
  setGroup: (group: Group | null) => void;
  selectMany: (group: Group) => void;
  setConfirmGroupDelete: (open: boolean) => void;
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
  setCatalogOpen: (open: boolean) => void;
  setPlacing: (placing: Placing) => void;
  setTimeOfDay: (hour: number) => void;
  setMoving: (moving: boolean) => void;
  setCatalogDrag: (drag: CatalogDrag) => void;
  setSceneAnchor: (anchor: SceneAnchor) => void;
  setPointerLocked: (locked: boolean) => void;
  setQuality: (quality: QualityChoice) => void;
  lowerAutoLevel: () => void;
  setHeavyHint: (heavyHint: "hidden" | "shown" | "dismissed") => void;
  setChecksOpen: (open: boolean) => void;
  focusOn: (at: { x: number; y: number }) => void;
};

const clampScale = (scale: number) =>
  Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));

export const useEditorUi = create<EditorUiState>((set) => ({
  tool: "select",
  view: "plan",
  selection: null,
  group: null,
  confirmGroupDelete: false,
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
  catalogOpen: false,
  placing: null,
  timeOfDay: 13,
  moving: false,
  catalogDrag: null,
  sceneAnchor: null,
  pointerLocked: false,
  quality: storedQuality(),
  autoLevel: "high",
  heavyHint: "hidden",
  checksOpen: false,
  focus: null,
  setTool: (tool) => set({ tool, selection: null, group: null, placing: null }),
  setView: (view) => set({ view }),
  select: (selection) => set({ selection, group: null }),
  setGroup: (group) => set({ group, selection: null }),
  selectMany: (group) => {
    const lone = loneMember(group);
    if (lone || Object.values(group).every((ids) => ids.length === 0))
      set({ selection: lone, group: null });
    else set({ group, selection: null });
  },
  setConfirmGroupDelete: (confirmGroupDelete) => set({ confirmGroupDelete }),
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
  setCatalogOpen: (catalogOpen) =>
    set(
      catalogOpen
        ? { catalogOpen, tool: "select" }
        : { catalogOpen, placing: null },
    ),
  setPlacing: (placing) => set({ placing, tool: "select" }),
  setTimeOfDay: (timeOfDay) => set({ timeOfDay }),
  setMoving: (moving) => set({ moving }),
  setCatalogDrag: (catalogDrag) => set({ catalogDrag }),
  setSceneAnchor: (sceneAnchor) => set({ sceneAnchor }),
  setPointerLocked: (pointerLocked) => set({ pointerLocked }),
  setQuality: (quality) => {
    window.localStorage.setItem(QUALITY_KEY, quality);
    set({ quality, autoLevel: "high" });
  },
  lowerAutoLevel: () =>
    set((state) => ({ autoLevel: lowerLevel(state.autoLevel) })),
  setHeavyHint: (heavyHint) => set({ heavyHint }),
  setChecksOpen: (checksOpen) => set({ checksOpen }),
  focusOn: (at) =>
    set((state) => ({
      focus: { at, request: (state.focus?.request ?? 0) + 1 },
    })),
}));
