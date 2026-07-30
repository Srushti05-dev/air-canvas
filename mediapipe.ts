// ============================================================
// lib/mediapipe.ts — Lazy client-side MediaPipe loader
// ============================================================
'use client';

import type { HandLandmarker, HandLandmarkerResult } from '@mediapipe/tasks-vision';

let handLandmarker: HandLandmarker | null = null;
let loadPromise: Promise<HandLandmarker> | null = null;

export async function loadHandLandmarker(
  confidenceThreshold = 0.7
): Promise<HandLandmarker> {
  // Return cached instance
  if (handLandmarker) return handLandmarker;
  // Return in-progress load
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    // Dynamically import to avoid SSR issues
    const vision = await import('@mediapipe/tasks-vision');
    const { HandLandmarker: HL, FilesetResolver } = vision;

    const filesetResolver = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
    );

    handLandmarker = await HL.createFromOptions(filesetResolver, {
      baseOptions: {
        modelAssetPath:
          'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
        delegate: 'GPU',
      },
      runningMode: 'VIDEO',
      numHands: 2,
      minHandDetectionConfidence: confidenceThreshold,
      minHandPresenceConfidence: confidenceThreshold,
      minTrackingConfidence: confidenceThreshold,
    });

    return handLandmarker!;
  })();

  return loadPromise;
}

export function detectHands(
  landmarker: HandLandmarker,
  videoElement: HTMLVideoElement,
  timestamp: number
): HandLandmarkerResult {
  return landmarker.detectForVideo(videoElement, timestamp);
}

/** Reinitialize the landmarker (e.g. after changing confidence) */
export function resetHandLandmarker(): void {
  handLandmarker?.close();
  handLandmarker = null;
  loadPromise = null;
}

export type { HandLandmarker, HandLandmarkerResult };
