// ============================================================
// types/canvas.ts — Core drawing data types
// ============================================================

export interface Point {
  x: number;
  y: number;
  pressure?: number; // 0–1, for future stylus support
}

export type BrushTool = 'brush' | 'eraser';

export interface BrushStyle {
  color: string;       // CSS color string
  size: number;        // pixel diameter
  opacity: number;     // 0–1
  glowIntensity: number; // 0–30 px shadowBlur
}

export interface Stroke {
  id: string;
  points: Point[];
  style: BrushStyle;
  tool: BrushTool;
  timestamp: number;
}

export interface DrawingState {
  strokes: Stroke[];
  redoStack: Stroke[];
  currentStroke: Stroke | null;
  isDrawing: boolean;
}

export interface CanvasConfig {
  width: number;
  height: number;
  dpr: number; // devicePixelRatio
}

export interface SavedDrawing {
  id: string;
  name: string;
  thumbnail: string; // base64 PNG
  strokes: Stroke[];
  createdAt: number;
  updatedAt: number;
}
