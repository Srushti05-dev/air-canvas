// ============================================================
// store/uiStore.ts — Zustand UI state (panels, FPS, status)
// ============================================================
import { create } from 'zustand';
import { GestureType } from '@/types/gesture';

interface UiStore {
  isSettingsOpen: boolean;
  isGestureHintOpen: boolean;
  isClearConfirmOpen: boolean;
  isFullscreen: boolean;
  fps: number;
  handDetected: boolean;
  handCount: number;
  currentGesture: GestureType;
  statusMessage: string;

  setSettingsOpen: (v: boolean) => void;
  setGestureHintOpen: (v: boolean) => void;
  setClearConfirmOpen: (v: boolean) => void;
  setFullscreen: (v: boolean) => void;
  setFps: (fps: number) => void;
  setHandDetected: (v: boolean, count?: number) => void;
  setCurrentGesture: (g: GestureType) => void;
  setStatusMessage: (msg: string) => void;
}

export const useUiStore = create<UiStore>((set) => ({
  isSettingsOpen: false,
  isGestureHintOpen: false,
  isClearConfirmOpen: false,
  isFullscreen: false,
  fps: 0,
  handDetected: false,
  handCount: 0,
  currentGesture: GestureType.NONE,
  statusMessage: 'Initializing…',

  setSettingsOpen: (v) => set({ isSettingsOpen: v }),
  setGestureHintOpen: (v) => set({ isGestureHintOpen: v }),
  setClearConfirmOpen: (v) => set({ isClearConfirmOpen: v }),
  setFullscreen: (v) => set({ isFullscreen: v }),
  setFps: (fps) => set({ fps }),
  setHandDetected: (v, count = 0) => set({ handDetected: v, handCount: count }),
  setCurrentGesture: (g) => set({ currentGesture: g }),
  setStatusMessage: (msg) => set({ statusMessage: msg }),
}));
