// ============================================================
// lib/canvasUtils.ts — Canvas rendering helpers
// ============================================================
import { Point, Stroke } from '@/types/canvas';

/**
 * Draw a single stroke using Catmull-Rom spline for smooth curves.
 * Applies glow / shadow blur for neon effect.
 */
export function drawStroke(ctx: CanvasRenderingContext2D, stroke: Stroke): void {
  const { points, style, tool } = stroke;
  if (points.length < 2) return;

  ctx.save();
  ctx.globalAlpha = style.opacity;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = style.size;

  if (tool === 'eraser') {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = 'rgba(0,0,0,1)';
    ctx.shadowBlur = 0;
  } else {
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = style.color;
    ctx.shadowColor = style.color;
    ctx.shadowBlur = style.glowIntensity;
  }

  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);

  if (points.length === 2) {
    ctx.lineTo(points[1].x, points[1].y);
  } else {
    // Smooth quadratic curves through mid-points
    for (let i = 1; i < points.length - 1; i++) {
      const midX = (points[i].x + points[i + 1].x) / 2;
      const midY = (points[i].y + points[i + 1].y) / 2;
      ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
    }
    const last = points[points.length - 1];
    ctx.lineTo(last.x, last.y);
  }

  ctx.stroke();
  ctx.restore();
}

/**
 * Redraw all committed strokes on the persistent canvas.
 */
export function redrawAllStrokes(
  ctx: CanvasRenderingContext2D,
  strokes: Stroke[],
  width: number,
  height: number
): void {
  ctx.clearRect(0, 0, width, height);
  for (const stroke of strokes) {
    drawStroke(ctx, stroke);
  }
}

/**
 * Draw MediaPipe hand landmarks on an overlay canvas.
 */
export function drawHandLandmarks(
  ctx: CanvasRenderingContext2D,
  landmarks: { x: number; y: number }[],
  width: number,
  height: number,
  showSkeleton: boolean
): void {
  // MediaPipe hand skeleton connections
  const CONNECTIONS: [number, number][] = [
    [0,1],[1,2],[2,3],[3,4],    // thumb
    [0,5],[5,6],[6,7],[7,8],    // index
    [0,9],[9,10],[10,11],[11,12], // middle
    [0,13],[13,14],[14,15],[15,16], // ring
    [0,17],[17,18],[18,19],[19,20], // pinky
    [5,9],[9,13],[13,17],        // palm base
  ];

  ctx.save();

  if (showSkeleton) {
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.shadowColor = '#00d4ff';
    ctx.shadowBlur = 6;

    for (const [a, b] of CONNECTIONS) {
      ctx.beginPath();
      ctx.moveTo(landmarks[a].x * width, landmarks[a].y * height);
      ctx.lineTo(landmarks[b].x * width, landmarks[b].y * height);
      ctx.stroke();
    }
  }

  // Draw landmark dots
  for (let i = 0; i < landmarks.length; i++) {
    const lm = landmarks[i];
    const px = lm.x * width;
    const py = lm.y * height;

    ctx.beginPath();
    ctx.arc(px, py, i === 8 ? 6 : 3, 0, Math.PI * 2); // index tip bigger
    ctx.fillStyle = i === 8 ? '#00ffcc' : 'rgba(0, 212, 255, 0.9)';
    ctx.shadowColor = i === 8 ? '#00ffcc' : '#00d4ff';
    ctx.shadowBlur = i === 8 ? 12 : 6;
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Convert canvas to PNG data URL and trigger download.
 */
export function saveCanvasPNG(canvas: HTMLCanvasElement, filename = 'air-canvas.png'): void {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
