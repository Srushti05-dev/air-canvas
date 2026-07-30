'use client';
// ============================================================
// components/CanvasLayer.tsx — Drawing canvas stack
// ============================================================
import { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';

interface Props {
  width: number;
  height: number;
  drawingCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  previewCanvasRef: React.RefObject<HTMLCanvasElement | null>;
}

export function CanvasLayer({ width, height, drawingCanvasRef, previewCanvasRef }: Props) {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 12 }}>
      {/* Persistent strokes canvas */}
      <canvas
        ref={drawingCanvasRef}
        width={width}
        height={height}
        className="absolute inset-0 w-full h-full"
      />
      {/* Current in-progress stroke preview canvas */}
      <canvas
        ref={previewCanvasRef}
        width={width}
        height={height}
        className="absolute inset-0 w-full h-full"
      />
    </div>
  );
}
