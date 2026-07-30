// ============================================================
// store/canvasStore.ts — Zustand drawing state
// ============================================================
import { create } from 'zustand';
import { BrushStyle, BrushTool, Point, Stroke } from '@/types/canvas';

const MAX_HISTORY = 50;

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

interface CanvasStore {
  strokes: Stroke[];
  redoStack: Stroke[];
  currentStroke: Stroke | null;
  isDrawing: boolean;
  tool: BrushTool;
  brushStyle: BrushStyle;

  // Actions
  setTool: (tool: BrushTool) => void;
  setBrushStyle: (partial: Partial<BrushStyle>) => void;
  beginStroke: (point: Point) => void;
  continueStroke: (point: Point) => void;
  endStroke: () => void;
  undo: () => void;
  redo: () => void;
  clearCanvas: () => void;
}

export const useCanvasStore = create<CanvasStore>((set, get) => ({
  strokes: [],
  redoStack: [],
  currentStroke: null,
  isDrawing: false,
  tool: 'brush',
  brushStyle: {
    color: '#00d4ff',
    size: 4,
    opacity: 1,
    glowIntensity: 12,
  },

  setTool: (tool) => set({ tool }),

  setBrushStyle: (partial) =>
    set((s) => ({ brushStyle: { ...s.brushStyle, ...partial } })),

  beginStroke: (point) => {
    const { tool, brushStyle } = get();
    const newStroke: Stroke = {
      id: makeId(),
      points: [point],
      style: { ...brushStyle },
      tool,
      timestamp: Date.now(),
    };
    set({ currentStroke: newStroke, isDrawing: true, redoStack: [] });
  },

  continueStroke: (point) => {
    const { currentStroke } = get();
    if (!currentStroke) return;
    set({
      currentStroke: {
        ...currentStroke,
        points: [...currentStroke.points, point],
      },
    });
  },

  endStroke: () => {
    const { currentStroke, strokes } = get();
    if (!currentStroke || currentStroke.points.length < 2) {
      set({ currentStroke: null, isDrawing: false });
      return;
    }
    const updated = [...strokes, currentStroke];
    // Cap history
    if (updated.length > MAX_HISTORY) updated.shift();
    set({ strokes: updated, currentStroke: null, isDrawing: false });
  },

  undo: () => {
    const { strokes, redoStack } = get();
    if (strokes.length === 0) return;
    const last = strokes[strokes.length - 1];
    set({ strokes: strokes.slice(0, -1), redoStack: [...redoStack, last] });
  },

  redo: () => {
    const { strokes, redoStack } = get();
    if (redoStack.length === 0) return;
    const last = redoStack[redoStack.length - 1];
    set({ strokes: [...strokes, last], redoStack: redoStack.slice(0, -1) });
  },

  clearCanvas: () => set({ strokes: [], redoStack: [], currentStroke: null, isDrawing: false }),
}));
