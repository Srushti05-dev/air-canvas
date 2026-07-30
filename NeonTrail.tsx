'use client';
// ============================================================
// components/NeonTrail.tsx — Finger tip neon trail effect
// ============================================================
import { useEffect, useRef } from 'react';
import { HandResult, LandmarkIndex } from '@/types/hand';

interface TrailPoint { x: number; y: number; }

interface Props {
  hands: HandResult[];
  width: number;
  height: number;
  isMirrored: boolean;
  color: string;
}

const TRAIL_LENGTH = 25;

export function NeonTrail({ hands, width, height, isMirrored, color }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const trailRef = useRef<TrailPoint[]>([]);
  const handsRef = useRef<HandResult[]>(hands);
  const rafRef = useRef<number>(0);

  // Keep handsRef current without restarting RAF
  useEffect(() => {
    handsRef.current = hands;
  }, [hands]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const currentHands = handsRef.current;
      if (currentHands && currentHands.length > 0) {
        const tip = currentHands[0].landmarks[LandmarkIndex.INDEX_TIP];
        const px = (isMirrored ? 1 - tip.x : tip.x) * width;
        const py = tip.y * height;
        trailRef.current.push({ x: px, y: py });
        if (trailRef.current.length > TRAIL_LENGTH) trailRef.current.shift();
      } else {
        if (trailRef.current.length > 0) trailRef.current.shift();
      }

      // Draw trail dots (fade older ones)
      const trail = trailRef.current;
      for (let i = 1; i < trail.length; i++) {
        const t = i / trail.length;
        const alpha = t * 0.8;
        const size = t * 6;
        const alphaHex = Math.round(alpha * 255).toString(16).padStart(2, '0');

        ctx.beginPath();
        ctx.arc(trail[i].x, trail[i].y, size, 0, Math.PI * 2);
        ctx.fillStyle = color + alphaHex;
        ctx.shadowColor = color;
        ctx.shadowBlur = 12 * t;
        ctx.fill();
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, [width, height, isMirrored, color]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 20 }}
    />
  );
}
