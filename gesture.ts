// ============================================================
// types/gesture.ts — Gesture detection types
// ============================================================

export enum GestureType {
  NONE = 'none',
  PINCH = 'pinch',           // thumb + index close  → start drawing
  OPEN_PALM = 'open_palm',   // all fingers extended  → pause drawing
  THUMB_UP = 'thumb_up',     // thumb up              → clear confirm
  VICTORY = 'victory',       // index + middle up     → undo
  THREE_FINGERS = 'three_fingers', // index+middle+ring → redo
  FIST = 'fist',             // closed fist           → toggle eraser
  POINTING = 'pointing',     // only index extended   → hover cursor
}

export interface GestureResult {
  gesture: GestureType;
  confidence: number;   // 0–1
  hand: 'Left' | 'Right';
  timestamp: number;
}

export interface GestureHistory {
  gesture: GestureType;
  timestamp: number;
}

/** Raw finger extension state */
export interface FingerState {
  thumb: boolean;
  index: boolean;
  middle: boolean;
  ring: boolean;
  pinky: boolean;
}
