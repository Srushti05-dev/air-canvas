// ============================================================
// lib/gestureRules.ts — Classify hand landmarks into gestures
// ============================================================
import { NormalizedLandmark, LandmarkIndex } from '@/types/hand';
import { FingerState, GestureType } from '@/types/gesture';

/**
 * Determine if a finger is extended.
 * Compares the tip y-coordinate against its PIP joint.
 * For thumb: compare x distance from MCP to TIP relative to wrist.
 */
export function getFingerState(landmarks: NormalizedLandmark[]): FingerState {
  const L = LandmarkIndex;
  // Finger extended = tip higher (smaller y) than PIP joint
  const index  = landmarks[L.INDEX_TIP].y  < landmarks[L.INDEX_PIP].y;
  const middle = landmarks[L.MIDDLE_TIP].y < landmarks[L.MIDDLE_PIP].y;
  const ring   = landmarks[L.RING_TIP].y   < landmarks[L.RING_PIP].y;
  const pinky  = landmarks[L.PINKY_TIP].y  < landmarks[L.PINKY_PIP].y;

  // Thumb: compare x distance (handedness-agnostic simple heuristic)
  const thumbTip = landmarks[L.THUMB_TIP];
  const thumbMcp = landmarks[L.THUMB_MCP];
  const indexMcp = landmarks[L.INDEX_MCP];
  const thumbExtended =
    Math.abs(thumbTip.x - indexMcp.x) > Math.abs(thumbMcp.x - indexMcp.x) * 0.7;

  return { thumb: thumbExtended, index, middle, ring, pinky };
}

/**
 * Distance between two landmarks (normalized space).
 */
export function landmarkDistance(a: NormalizedLandmark, b: NormalizedLandmark): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Classify the gesture from hand landmarks.
 */
export function classifyGesture(landmarks: NormalizedLandmark[]): GestureType {
  if (!landmarks || landmarks.length < 21) return GestureType.NONE;

  const L = LandmarkIndex;
  const fingers = getFingerState(landmarks);
  const { thumb, index, middle, ring, pinky } = fingers;

  // Pinch: thumb + index close, others folded
  const pinchDist = landmarkDistance(landmarks[L.THUMB_TIP], landmarks[L.INDEX_TIP]);
  if (pinchDist < 0.05 && !middle && !ring && !pinky) return GestureType.PINCH;

  // Fist: all fingers folded
  if (!index && !middle && !ring && !pinky && !thumb) return GestureType.FIST;

  // Open palm: all extended
  if (thumb && index && middle && ring && pinky) return GestureType.OPEN_PALM;

  // Thumb up: only thumb extended
  if (thumb && !index && !middle && !ring && !pinky) return GestureType.THUMB_UP;

  // Victory ✌: index + middle, others folded
  if (index && middle && !ring && !pinky) return GestureType.VICTORY;

  // Three fingers: index + middle + ring
  if (index && middle && ring && !pinky) return GestureType.THREE_FINGERS;

  // Pointing: only index extended
  if (index && !middle && !ring && !pinky) return GestureType.POINTING;

  return GestureType.NONE;
}

/** Return the index finger tip in normalized [0,1] coordinates */
export function getIndexTip(landmarks: NormalizedLandmark[]): { x: number; y: number } | null {
  if (!landmarks || landmarks.length < 9) return null;
  return { x: landmarks[LandmarkIndex.INDEX_TIP].x, y: landmarks[LandmarkIndex.INDEX_TIP].y };
}
