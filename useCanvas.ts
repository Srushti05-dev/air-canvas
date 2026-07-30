'use client';
// ============================================================
// hooks/useCanvas.ts — Drawing logic with smoothing
// ============================================================
import { useEffect, useRef, useCallback } from 'react';
import { HandResult } from '@/types/hand';
import { Point } from '@/types/canvas';
import { GestureType } from '@/types/gesture';
import { classifyGesture, getIndexTip } from '@/lib/gestureRules';
import { OneEuroFilter } from '@/lib/smoothing';
import { drawStroke, redrawAllStrokes } from '@/lib/canvasUtils';
import { useCanvasStore } from '@/store/canvasStore';
import { useSettingsStore } from '@/store/settingsStore';

export function useCanvas(
  drawingCanvasRef: React.RefObject<HTMLCanvasElement | null>,
  previewCanvasRef: React.RefObject<HTMLCanvasElement | null>,
  hands: HandResult[],
  videoWidth: number,
  videoHeight: number
) {
  const { strokes, currentStroke, isDrawing, brushStyle, tool, beginStroke, continueStroke, endStroke } =
    useCanvasStore();
  const { settings } = useSettingsStore();

  // Smoothing filter per hand
  const filterRef = useRef(new OneEuroFilter(1.0, 0.007, 1.0));

  // Track previous drawing state
  const wasDrawingRef = useRef(false);

  // Convert normalized [0,1] to canvas pixel coords (accounting for mirror)
  const toCanvasPoint = useCallback(
    (nx: number, ny: number): Point => {
      const x = settings.mirrorMode ? (1 - nx) * videoWidth : nx * videoWidth;
      const y = ny * videoHeight;
      return filterRef.current.filter({ x, y });
    },
    [settings.mirrorMode, videoWidth, videoHeight]
  );

  // Redraw committed strokes on the persistent canvas whenever strokes change
  useEffect(() => {
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    redrawAllStrokes(ctx, strokes, canvas.width, canvas.height);
  }, [strokes, drawingCanvasRef]);

  // Render current in-progress stroke on the preview canvas
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (currentStroke) drawStroke(ctx, currentStroke);
  }, [currentStroke, previewCanvasRef]);

  // Process hand positions each frame
  useEffect(() => {
    if (!hands || hands.length === 0) {
      if (wasDrawingRef.current) {
        endStroke();
        wasDrawingRef.current = false;
        filterRef.current.reset();
      }
      return;
    }

    const primaryHand = hands[0];
    const gesture = classifyGesture(primaryHand.landmarks);
    const tipRaw = getIndexTip(primaryHand.landmarks);

    if (!tipRaw) return;

    const tip = toCanvasPoint(tipRaw.x, tipRaw.y);

    const shouldDraw =
      gesture === GestureType.PINCH || gesture === GestureType.POINTING;
    const shouldPause = gesture === GestureType.OPEN_PALM || gesture === GestureType.FIST;

    if (shouldPause) {
      if (wasDrawingRef.current) {
        endStroke();
        wasDrawingRef.current = false;
        filterRef.current.reset();
      }
      return;
    }

    if (shouldDraw) {
      if (!wasDrawingRef.current || !isDrawing) {
        beginStroke(tip);
        wasDrawingRef.current = true;
      } else {
        continueStroke(tip);
      }
    }
  }, [hands, toCanvasPoint, isDrawing, beginStroke, continueStroke, endStroke]);

  return { strokes, currentStroke, isDrawing };
}
