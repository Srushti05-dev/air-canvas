'use client';
// ============================================================
// components/FPSMonitor.tsx — FPS counter overlay
// ============================================================
import { useUiStore } from '@/store/uiStore';

export function FPSMonitor() {
  const fps = useUiStore(s => s.fps);
  const handDetected = useUiStore(s => s.handDetected);

  const fpsColor =
    fps >= 50 ? '#00ff88' : fps >= 30 ? '#ffcc00' : '#ff4444';

  return (
    <div className="font-mono text-[10px] flex flex-col gap-0.5">
      <div className="flex items-center gap-1">
        <span className="text-cyan-600">FPS</span>
        <span style={{ color: fpsColor }} className="font-bold">{fps}</span>
      </div>
      <div className="flex items-center gap-1">
        <span
          className="w-1.5 h-1.5 rounded-full inline-block"
          style={{ backgroundColor: handDetected ? '#00ff88' : '#ff4444', boxShadow: `0 0 4px ${handDetected ? '#00ff88' : '#ff4444'}` }}
        />
        <span className="text-cyan-600">{handDetected ? 'HAND ✓' : 'NO HAND'}</span>
      </div>
    </div>
  );
}
