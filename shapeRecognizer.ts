// ============================================================
// lib/shapeRecognizer.ts — AI shape recognition stub
// Uses a simplified $1 Unistroke recognizer approach
// ============================================================
import { Point } from '@/types/canvas';

export type RecognizedShape = 'circle' | 'rectangle' | 'line' | 'triangle' | 'unknown';

/** Resample stroke to N evenly-spaced points */
function resamplePoints(points: Point[], n = 64): Point[] {
  if (points.length < 2) return points;
  const result: Point[] = [points[0]];
  let totalLength = 0;
  for (let i = 1; i < points.length; i++) {
    totalLength += Math.hypot(points[i].x - points[i-1].x, points[i].y - points[i-1].y);
  }
  const interval = totalLength / (n - 1);
  let accumulated = 0;
  for (let i = 1; i < points.length; i++) {
    const d = Math.hypot(points[i].x - points[i-1].x, points[i].y - points[i-1].y);
    if (accumulated + d >= interval) {
      const t = (interval - accumulated) / d;
      result.push({
        x: points[i-1].x + t * (points[i].x - points[i-1].x),
        y: points[i-1].y + t * (points[i].y - points[i-1].y),
      });
      accumulated = 0;
    } else {
      accumulated += d;
    }
  }
  return result;
}

/** Bounding box of points */
function boundingBox(points: Point[]): { w: number; h: number } {
  const xs = points.map(p => p.x);
  const ys = points.map(p => p.y);
  return {
    w: Math.max(...xs) - Math.min(...xs),
    h: Math.max(...ys) - Math.min(...ys),
  };
}

/**
 * Recognize a shape from a stroke's points.
 * Returns the shape type and confidence score.
 */
export function recognizeShape(
  points: Point[]
): { shape: RecognizedShape; confidence: number } {
  if (points.length < 10) return { shape: 'unknown', confidence: 0 };

  const resampled = resamplePoints(points, 64);
  const { w, h } = boundingBox(resampled);

  // Line: aspect ratio very high, low variance from straight line
  if (w < 20 || h < 20) {
    return { shape: 'line', confidence: 0.85 };
  }

  // Circle: bounding box is roughly square, and endpoint close to start
  const startEnd = Math.hypot(
    resampled[0].x - resampled[resampled.length - 1].x,
    resampled[0].y - resampled[resampled.length - 1].y
  );
  const aspectRatio = Math.min(w, h) / Math.max(w, h);
  if (aspectRatio > 0.8 && startEnd < Math.max(w, h) * 0.3) {
    return { shape: 'circle', confidence: 0.8 };
  }

  // Rectangle: roughly square aspect, endpoints close, points cluster near edges
  if (aspectRatio > 0.5 && startEnd < Math.max(w, h) * 0.3) {
    return { shape: 'rectangle', confidence: 0.7 };
  }

  return { shape: 'unknown', confidence: 0 };
}

/**
 * Snap a stroke to a perfect shape.
 */
export function snapToShape(points: Point[], shape: RecognizedShape): Point[] {
  if (shape === 'line') {
    return [points[0], points[points.length - 1]];
  }
  if (shape === 'circle') {
    const xs = points.map(p => p.x);
    const ys = points.map(p => p.y);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const r = Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2;
    return Array.from({ length: 64 }, (_, i) => {
      const angle = (i / 64) * Math.PI * 2;
      return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
    });
  }
  return points;
}
