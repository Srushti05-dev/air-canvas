'use client';
// ============================================================
// hooks/useHandTracker.ts — MediaPipe hand detection loop
// ============================================================
import { useEffect, useRef, useState, useCallback } from 'react';
import { HandResult, TrackerState } from '@/types/hand';
import { loadHandLandmarker, detectHands } from '@/lib/mediapipe';
import type { HandLandmarker } from '@mediapipe/tasks-vision';

export function useHandTracker(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  confidence = 0.7,
  enabled = true
): TrackerState {
  const [state, setState] = useState<TrackerState>({
    hands: [],
    fps: 0,
    isDetecting: false,
    error: null,
  });

  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const frameCountRef = useRef<number>(0);
  const fpsTimerRef = useRef<number>(0);

  // Load MediaPipe on mount
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const lm = await loadHandLandmarker(confidence);
        if (!cancelled) {
          landmarkerRef.current = lm;
          setState(s => ({ ...s, isDetecting: true, error: null }));
        }
      } catch (err) {
        if (!cancelled) {
          setState(s => ({
            ...s,
            error: err instanceof Error ? err.message : 'Failed to load MediaPipe',
          }));
        }
      }
    })();

    return () => { cancelled = true; };
  }, [confidence]);

  // Main detection loop
  const detect = useCallback(() => {
    const video = videoRef.current;
    const landmarker = landmarkerRef.current;

    if (!landmarker || !video || video.readyState < 2 || !enabled) {
      rafRef.current = requestAnimationFrame(detect);
      return;
    }

    const now = performance.now();
    const result = detectHands(landmarker, video, now);

    // FPS calculation
    frameCountRef.current++;
    if (now - fpsTimerRef.current >= 1000) {
      setState(s => ({ ...s, fps: frameCountRef.current }));
      frameCountRef.current = 0;
      fpsTimerRef.current = now;
    }

    // Map MediaPipe results to our HandResult type
    const hands: HandResult[] = (result.landmarks || []).map((lms, i) => ({
      landmarks: lms.map(lm => ({ x: lm.x, y: lm.y, z: lm.z })),
      worldLandmarks: (result.worldLandmarks?.[i] || []).map(lm => ({ x: lm.x, y: lm.y, z: lm.z })),
      handedness: (result.handedness?.[i]?.[0]?.categoryName as 'Left' | 'Right') || 'Right',
      score: result.handedness?.[i]?.[0]?.score ?? 0,
    }));

    setState(s => ({ ...s, hands }));
    lastTimeRef.current = now;
    rafRef.current = requestAnimationFrame(detect);
  }, [videoRef, enabled]);

  useEffect(() => {
    if (!landmarkerRef.current) return;
    rafRef.current = requestAnimationFrame(detect);
    return () => cancelAnimationFrame(rafRef.current);
  }, [detect]);

  // Start loop after landmarker loads
  useEffect(() => {
    if (!state.isDetecting) return;
    rafRef.current = requestAnimationFrame(detect);
    return () => cancelAnimationFrame(rafRef.current);
  }, [state.isDetecting, detect]);

  return state;
}
