'use client';
// ============================================================
// hooks/useGestures.ts — Gesture detection with debounce
// ============================================================
import { useEffect, useRef, useCallback } from 'react';
import { HandResult } from '@/types/hand';
import { GestureType } from '@/types/gesture';
import { classifyGesture } from '@/lib/gestureRules';
import { useUiStore } from '@/store/uiStore';
import { useCanvasStore } from '@/store/canvasStore';

const GESTURE_DEBOUNCE_MS = 400; // Prevent rapid gesture switching

export function useGestures(hands: HandResult[]) {
  const lastGestureRef = useRef<GestureType>(GestureType.NONE);
  const lastGestureTimeRef = useRef<number>(0);
  const { setCurrentGesture, setClearConfirmOpen } = useUiStore();
  const { undo, redo, setTool, clearCanvas } = useCanvasStore();

  const handleGesture = useCallback(
    (gesture: GestureType) => {
      const now = Date.now();
      if (
        gesture === lastGestureRef.current ||
        now - lastGestureTimeRef.current < GESTURE_DEBOUNCE_MS
      ) {
        return;
      }

      lastGestureRef.current = gesture;
      lastGestureTimeRef.current = now;
      setCurrentGesture(gesture);

      switch (gesture) {
        case GestureType.VICTORY:
          undo();
          break;
        case GestureType.THREE_FINGERS:
          redo();
          break;
        case GestureType.FIST:
          setTool('eraser');
          break;
        case GestureType.POINTING:
        case GestureType.PINCH:
          setTool('brush');
          break;
        case GestureType.THUMB_UP:
          setClearConfirmOpen(true);
          break;
        default:
          break;
      }
    },
    [setCurrentGesture, undo, redo, setTool, setClearConfirmOpen]
  );

  useEffect(() => {
    if (!hands || hands.length === 0) {
      if (lastGestureRef.current !== GestureType.NONE) {
        lastGestureRef.current = GestureType.NONE;
        setCurrentGesture(GestureType.NONE);
      }
      return;
    }

    // Use primary (first) hand for gesture commands
    const primaryHand = hands[0];
    const gesture = classifyGesture(primaryHand.landmarks);
    handleGesture(gesture);
  }, [hands, handleGesture, setCurrentGesture]);
}
