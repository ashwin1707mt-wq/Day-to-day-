export type LiquidSurfaceTier = 'card' | 'button' | 'panel';

export type LiquidAccentPreset =
  | 'neutral'
  | 'primary'
  | 'accent'
  | 'secondary'
  | 'destructive'
  | 'rose'
  | 'emerald';

export interface DeviceGlassProfile {
  isMobileOrTouch: boolean;
  isLowEnd: boolean;
  maxDpr: number;
  maxSurfacesPerFrame: number;
  prefersReducedMotion: boolean;
}

/**
 * Clamp corner radius so rounded corners never overlap or invert
 * on compact buttons or narrow cards.
 */
export function clampCornerRadius(
  radiusPx: number,
  widthPx: number,
  heightPx: number
): number {
  const safeW = Math.max(0, widthPx);
  const safeH = Math.max(0, heightPx);
  const maxAllowed = Math.min(safeW, safeH) * 0.5;
  return Math.max(0, Math.min(radiusPx, maxAllowed));
}

/**
 * Exact 2D Signed Distance Function for an axis-aligned rounded box
 * centered at the origin, mirroring the GLSL fragment shader math.
 * Returns < 0 inside, 0 on boundary, > 0 outside.
 */
export function sdRoundedBox2D(
  px: number,
  py: number,
  halfW: number,
  halfH: number,
  radius: number
): number {
  const r = clampCornerRadius(radius, halfW * 2, halfH * 2);
  const qx = Math.abs(px) - Math.max(0, halfW - r);
  const qy = Math.abs(py) - Math.max(0, halfH - r);
  const outsideDist = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const insideDist = Math.min(Math.max(qx, qy), 0);
  return outsideDist + insideDist - r;
}

/**
 * Polynomial smooth-minimum (IQ's smin) used to blend liquid glass
 * capsules, touch droplets, and floating indicator blobs smoothly.
 */
export function smoothMinPoly(a: number, b: number, k: number): number {
  if (k <= 0.0001) return Math.min(a, b);
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

/**
 * Damped spring integrator for touch-responsive deformation and
 * floating navbar liquid indicator gliding.
 */
export function stepSpring(
  current: number,
  target: number,
  velocity: number,
  stiffness = 260,
  damping = 24,
  dt = 1 / 60
): { value: number; velocity: number; settled: boolean } {
  const clampedDt = Math.min(Math.max(dt, 0.001), 0.05);
  const displacement = current - target;
  const springForce = -stiffness * displacement;
  const dampingForce = -damping * velocity;
  const nextVelocity = velocity + (springForce + dampingForce) * clampedDt;
  const nextValue = current + nextVelocity * clampedDt;

  const settled =
    Math.abs(nextValue - target) < 0.0015 && Math.abs(nextVelocity) < 0.002;

  if (settled) {
    return { value: target, velocity: 0, settled: true };
  }
  return { value: nextValue, velocity: nextVelocity, settled: false };
}

/**
 * Map a UI variant/accent name to normalized RGB + tint intensity
 * for optical refraction in light and dark themes.
 */
export function getAccentRgba(
  preset: LiquidAccentPreset,
  darkMode: boolean
): [number, number, number, number] {
  switch (preset) {
    case 'primary':
      return darkMode ? [0.22, 0.48, 0.98, 0.56] : [0.16, 0.41, 0.94, 0.72];
    case 'accent':
      return darkMode ? [0.54, 0.34, 0.96, 0.56] : [0.49, 0.24, 0.93, 0.72];
    case 'destructive':
      return darkMode ? [0.92, 0.26, 0.28, 0.55] : [0.86, 0.16, 0.18, 0.70];
    case 'secondary':
      return darkMode ? [0.20, 0.26, 0.38, 0.34] : [0.91, 0.94, 0.98, 0.48];
    case 'rose':
      return darkMode ? [0.85, 0.42, 0.65, 0.26] : [0.98, 0.88, 0.93, 0.40];
    case 'emerald':
      return darkMode ? [0.16, 0.72, 0.54, 0.26] : [0.85, 0.98, 0.92, 0.36];
    case 'neutral':
    default:
      return darkMode ? [0.14, 0.19, 0.30, 0.28] : [0.96, 0.98, 1.0, 0.44];
  }
}

/**
 * Inspect hardware capabilities to tune DPR and batch limits for
 * Android smartphones and low-end devices.
 */
export function detectDeviceGlassProfile(): DeviceGlassProfile {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      isMobileOrTouch: false,
      isLowEnd: false,
      maxDpr: 1.5,
      maxSurfacesPerFrame: 28,
      prefersReducedMotion: false,
    };
  }

  const prefersReducedMotion = Boolean(
    window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const isMobileOrTouch = Boolean(
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent || ''
      )
  );

  const cores = navigator.hardwareConcurrency || 4;
  const mem =
    (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4;
  const isLowEnd = cores <= 4 && mem <= 3;

  const rawDpr = window.devicePixelRatio || 1;
  const maxDpr = isLowEnd
    ? Math.min(rawDpr, 1.15)
    : isMobileOrTouch
      ? Math.min(rawDpr, 1.35)
      : Math.min(rawDpr, 1.75);

  const maxSurfacesPerFrame = isLowEnd ? 18 : isMobileOrTouch ? 24 : 36;

  return {
    isMobileOrTouch,
    isLowEnd,
    maxDpr,
    maxSurfacesPerFrame,
    prefersReducedMotion,
  };
}

/**
 * Identify software WebGL rasterizers that would stall low-end CPUs.
 */
export function isSoftwareWebGLRenderer(rendererString: string | null): boolean {
  if (!rendererString) return false;
  return /swiftshader|llvmpipe|softpipe|microsoft basic render/i.test(
    rendererString
  );
}
