// ============================================================
// lib/smoothing.ts — Point smoothing algorithms
// ============================================================
import { Point } from '@/types/canvas';

/**
 * Exponential Moving Average smoothing.
 * alpha = 1.0 → raw input (no smoothing)
 * alpha = 0.1 → heavy smoothing
 */
export function emaSmooth(current: Point, previous: Point | null, alpha: number): Point {
  if (!previous) return current;
  return {
    x: alpha * current.x + (1 - alpha) * previous.x,
    y: alpha * current.y + (1 - alpha) * previous.y,
  };
}

/**
 * One-Euro filter state for a single axis.
 */
interface OneEuroState {
  prevValue: number;
  prevDeriv: number;
  prevTime: number;
}

function lowPassFilter(x: number, xPrev: number, alpha: number) {
  return alpha * x + (1 - alpha) * xPrev;
}

function computeAlpha(cutoff: number, dt: number) {
  const te = dt;
  const tau = 1 / (2 * Math.PI * cutoff);
  return 1 / (1 + tau / te);
}

export class OneEuroFilter {
  private stateX: OneEuroState = { prevValue: 0, prevDeriv: 0, prevTime: 0 };
  private stateY: OneEuroState = { prevValue: 0, prevDeriv: 0, prevTime: 0 };
  private initialized = false;

  constructor(
    private minCutoff = 1.0,
    private beta = 0.007,
    private dCutoff = 1.0
  ) {}

  private filterAxis(
    value: number,
    state: OneEuroState,
    timestamp: number
  ): { filtered: number; newState: OneEuroState } {
    const dt = timestamp - state.prevTime || 0.016;
    const dAlpha = computeAlpha(this.dCutoff, dt);
    const deriv = (value - state.prevValue) / dt;
    const smoothDeriv = lowPassFilter(deriv, state.prevDeriv, dAlpha);
    const cutoff = this.minCutoff + this.beta * Math.abs(smoothDeriv);
    const alpha = computeAlpha(cutoff, dt);
    const filtered = lowPassFilter(value, state.prevValue, alpha);
    return {
      filtered,
      newState: { prevValue: filtered, prevDeriv: smoothDeriv, prevTime: timestamp },
    };
  }

  filter(point: Point, timestamp = performance.now() / 1000): Point {
    if (!this.initialized) {
      this.stateX = { prevValue: point.x, prevDeriv: 0, prevTime: timestamp };
      this.stateY = { prevValue: point.y, prevDeriv: 0, prevTime: timestamp };
      this.initialized = true;
      return point;
    }
    const rx = this.filterAxis(point.x, this.stateX, timestamp);
    const ry = this.filterAxis(point.y, this.stateY, timestamp);
    this.stateX = rx.newState;
    this.stateY = ry.newState;
    return { x: rx.filtered, y: ry.filtered };
  }

  reset() {
    this.initialized = false;
  }
}

/**
 * Catmull-Rom spline: given 4 control points, return interpolated points.
 * Used for smooth stroke rendering.
 */
export function catmullRomPoints(
  p0: Point, p1: Point, p2: Point, p3: Point, numPoints = 10
): Point[] {
  const result: Point[] = [];
  for (let i = 0; i <= numPoints; i++) {
    const t = i / numPoints;
    const t2 = t * t;
    const t3 = t2 * t;
    const x =
      0.5 * ((2 * p1.x) +
        (-p0.x + p2.x) * t +
        (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
        (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
    const y =
      0.5 * ((2 * p1.y) +
        (-p0.y + p2.y) * t +
        (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
        (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
    result.push({ x, y });
  }
  return result;
}
