'use client';
// ============================================================
// hooks/useFPS.ts — FPS counter via requestAnimationFrame
// ============================================================
import { useEffect, useRef, useCallback } from 'react';
import { useUiStore } from '@/store/uiStore';

export function useFPS() {
  const setFps = useUiStore(s => s.setFps);
  const frameCount = useRef(0);
  const lastTime = useRef(performance.now());
  const rafId = useRef<number>(0);

  const tick = useCallback(() => {
    frameCount.current++;
    const now = performance.now();
    const delta = now - lastTime.current;
    if (delta >= 1000) {
      setFps(Math.round((frameCount.current * 1000) / delta));
      frameCount.current = 0;
      lastTime.current = now;
    }
    rafId.current = requestAnimationFrame(tick);
  }, [setFps]);

  useEffect(() => {
    rafId.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId.current);
  }, [tick]);
}
