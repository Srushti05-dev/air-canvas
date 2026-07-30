// ============================================================
// types/settings.ts — App settings interface
// ============================================================

export type CameraResolution = '480p' | '720p' | '1080p';
export type AppTheme = 'dark' | 'light';

export interface AppSettings {
  // Hand detection
  detectionConfidence: number;   // 0.5 – 0.99
  trackingConfidence: number;    // 0.5 – 0.99
  maxHands: 1 | 2;

  // Brush
  smoothingAlpha: number;        // 0.1 (heavy smooth) – 1.0 (raw)
  defaultColor: string;
  defaultSize: number;
  strokeOpacity: number;         // 0 – 1
  glowIntensity: number;         // 0 – 30

  // Camera
  cameraResolution: CameraResolution;
  mirrorMode: boolean;
  cameraId: string;

  // Visual
  showLandmarks: boolean;
  showSkeleton: boolean;
  showParticles: boolean;
  showScanLines: boolean;
  showNeonTrail: boolean;
  theme: AppTheme;

  // Bonus
  autoStraightLine: boolean;
  shapeRecognition: boolean;
  voiceCommands: boolean;
  autoSave: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  detectionConfidence: 0.7,
  trackingConfidence: 0.7,
  maxHands: 1,
  smoothingAlpha: 0.4,
  defaultColor: '#00d4ff',
  defaultSize: 4,
  strokeOpacity: 1,
  glowIntensity: 12,
  cameraResolution: '720p',
  mirrorMode: true,
  cameraId: '',
  showLandmarks: true,
  showSkeleton: true,
  showParticles: true,
  showScanLines: true,
  showNeonTrail: true,
  theme: 'dark',
  autoStraightLine: false,
  shapeRecognition: false,
  voiceCommands: false,
  autoSave: true,
};
