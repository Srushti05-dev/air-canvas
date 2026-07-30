'use client';
// ============================================================
// components/HandTracker.tsx — Landmark overlay canvas
// ============================================================
import { useEffect, useRef } from 'react';
import { HandResult } from '@/types/hand';
import { drawHandLandmarks } from '@/lib/canvasUtils';
import { useSettingsStore } from '@/store/settingsStore';

interface Props {
  hands: HandResult[];
  width: number;
  height: number;
  isMirrored: boolean;
}

export function HandTracker({ hands, width, height, isMirrored }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { settings } = useSettingsStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const hand of hands) {
      // Mirror landmarks if needed (MediaPipe returns un-mirrored coords when video is mirrored)
      const landmarks = hand.landmarks.map((lm) => ({
        x: isMirrored ? 1 - lm.x : lm.x,
        y: lm.y,
      }));

      if (settings.showLandmarks || settings.showSkeleton) {
        drawHandLandmarks(
          ctx,
          landmarks,
          canvas.width,
          canvas.height,
          settings.showSkeleton
        );
      }
    }
  }, [hands, isMirrored, settings.showLandmarks, settings.showSkeleton]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 15 }}
    />
  );
}
