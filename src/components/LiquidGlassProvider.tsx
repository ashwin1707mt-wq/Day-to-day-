import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useApp } from '@/src/context/AppContext';
import {
  clampCornerRadius,
  detectDeviceGlassProfile,
  getAccentRgba,
  isSoftwareWebGLRenderer,
  LiquidAccentPreset,
  LiquidSurfaceTier,
  stepSpring,
} from '@/src/lib/liquidGlassMath';
import {
  CompiledShaderProgram,
  createShaderProgram,
  disposeShaderProgram,
  SURFACE_FRAGMENT_SHADER,
  SURFACE_VERTEX_SHADER,
} from '@/src/lib/liquidGlassShader';

export interface LiquidSurfaceOptions {
  tier?: LiquidSurfaceTier;
  radius?: number;
  accent?: LiquidAccentPreset;
  disabled?: boolean;
}

interface RegisteredSurface {
  el: HTMLElement;
  tier: LiquidSurfaceTier;
  radius: number;
  accent: LiquidAccentPreset;
  hoverTarget: number;
  hoverVal: number;
  hoverVel: number;
  pressTarget: number;
  pressVal: number;
  pressVel: number;
  cleanupListeners: () => void;
}

interface LiquidGlassContextValue {
  webglReady: boolean;
  prefersReducedMotion: boolean;
  registerSurface: (
    el: HTMLElement,
    options: Required<Omit<LiquidSurfaceOptions, 'disabled'>>
  ) => () => void;
  updateSurfaceOptions: (
    el: HTMLElement,
    options: Required<Omit<LiquidSurfaceOptions, 'disabled'>>
  ) => void;
  notifyDirty: () => void;
}

const LiquidGlassContext = createContext<LiquidGlassContextValue>({
  webglReady: false,
  prefersReducedMotion: false,
  registerSurface: () => () => {},
  updateSurfaceOptions: () => {},
  notifyDirty: () => {},
});

const FLOATS_PER_VERTEX = 14; // 2 screen + 2 local + 2 half + 4 meta + 4 accent
const VERTICES_PER_QUAD = 6;
const MAX_BATCH_SURFACES = 48;

export function LiquidGlassProvider({ children }: { children: React.ReactNode }) {
  const { darkMode, highContrast } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const profileRef = useRef(detectDeviceGlassProfile());
  const surfacesRef = useRef<Map<HTMLElement, RegisteredSurface>>(new Map());
  const pointerRef = useRef({ x: -9999, y: -9999, down: false });
  const darkModeRef = useRef(darkMode);
  darkModeRef.current = darkMode;

  const [webglReady, setWebglReady] = useState(false);
  const webglReadyRef = useRef(false);
  const scheduleRenderRef = useRef<(durationMs?: number) => void>(() => {});

  const notifyDirty = useCallback(() => {
    scheduleRenderRef.current(380);
  }, []);

  // Sync HTML data attribute so CSS fallback rules switch cleanly
  useEffect(() => {
    const active = webglReady && !highContrast;
    document.documentElement.dataset.liquidWebgl = active ? 'on' : 'off';
    return () => {
      delete document.documentElement.dataset.liquidWebgl;
    };
  }, [webglReady, highContrast]);

  // Redraw when darkMode changes
  useEffect(() => {
    scheduleRenderRef.current(220);
  }, [darkMode, highContrast]);

  // Surface registration & per-element touch/hover listeners
  const registerSurface = useCallback(
    (
      el: HTMLElement,
      options: Required<Omit<LiquidSurfaceOptions, 'disabled'>>
    ) => {
      const existing = surfacesRef.current.get(el);
      if (existing) {
        existing.tier = options.tier;
        existing.radius = options.radius;
        existing.accent = options.accent;
        scheduleRenderRef.current(260);
        return () => {
          existing.cleanupListeners();
          surfacesRef.current.delete(el);
          scheduleRenderRef.current(120);
        };
      }

      const entry: RegisteredSurface = {
        el,
        tier: options.tier,
        radius: options.radius,
        accent: options.accent,
        hoverTarget: 0,
        hoverVal: 0,
        hoverVel: 0,
        pressTarget: 0,
        pressVal: 0,
        pressVel: 0,
        cleanupListeners: () => {},
      };

      const updateCssFallbackVars = (clientX: number, clientY: number) => {
        if (webglReadyRef.current) return;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const px = ((clientX - rect.left) / rect.width) * 100;
        const py = ((clientY - rect.top) / rect.height) * 100;
        el.style.setProperty('--lg-px', `${Math.max(0, Math.min(100, px)).toFixed(1)}%`);
        el.style.setProperty('--lg-py', `${Math.max(0, Math.min(100, py)).toFixed(1)}%`);
      };

      const onPointerEnter = (e: PointerEvent) => {
        entry.hoverTarget = 1;
        updateCssFallbackVars(e.clientX, e.clientY);
        scheduleRenderRef.current(420);
      };

      const onPointerMove = (e: PointerEvent) => {
        entry.hoverTarget = 1;
        updateCssFallbackVars(e.clientX, e.clientY);
      };

      const onPointerLeave = () => {
        entry.hoverTarget = 0;
        entry.pressTarget = 0;
        scheduleRenderRef.current(420);
      };

      const onPointerDown = (e: PointerEvent) => {
        entry.pressTarget = 1;
        entry.hoverTarget = 1;
        pointerRef.current = { x: e.clientX, y: e.clientY, down: true };
        updateCssFallbackVars(e.clientX, e.clientY);
        scheduleRenderRef.current(520);
      };

      const onPointerUp = () => {
        entry.pressTarget = 0;
        scheduleRenderRef.current(450);
      };

      el.addEventListener('pointerenter', onPointerEnter, { passive: true });
      el.addEventListener('pointermove', onPointerMove, { passive: true });
      el.addEventListener('pointerleave', onPointerLeave, { passive: true });
      el.addEventListener('pointerdown', onPointerDown, { passive: true });
      el.addEventListener('pointerup', onPointerUp, { passive: true });
      el.addEventListener('pointercancel', onPointerUp, { passive: true });

      entry.cleanupListeners = () => {
        el.removeEventListener('pointerenter', onPointerEnter);
        el.removeEventListener('pointermove', onPointerMove);
        el.removeEventListener('pointerleave', onPointerLeave);
        el.removeEventListener('pointerdown', onPointerDown);
        el.removeEventListener('pointerup', onPointerUp);
        el.removeEventListener('pointercancel', onPointerUp);
      };

      surfacesRef.current.set(el, entry);
      scheduleRenderRef.current(220);

      return () => {
        entry.cleanupListeners();
        surfacesRef.current.delete(el);
        scheduleRenderRef.current(120);
      };
    },
    []
  );

  const updateSurfaceOptions = useCallback(
    (
      el: HTMLElement,
      options: Required<Omit<LiquidSurfaceOptions, 'disabled'>>
    ) => {
      const entry = surfacesRef.current.get(el);
      if (!entry) return;
      entry.tier = options.tier;
      entry.radius = options.radius;
      entry.accent = options.accent;
      scheduleRenderRef.current(180);
    },
    []
  );

  useEffect(() => {
    if (highContrast) {
      webglReadyRef.current = false;
      setWebglReady(false);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const profile = detectDeviceGlassProfile();
    profileRef.current = profile;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      powerPreference: profile.isLowEnd ? 'low-power' : 'default',
    });

    if (!gl) {
      webglReadyRef.current = false;
      setWebglReady(false);
      return;
    }

    // Avoid bogging down ultra-low-end CPUs running software WebGL rasterizers
    try {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        const renderer = gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) as string | null;
        if (profile.isLowEnd && isSoftwareWebGLRenderer(renderer)) {
          webglReadyRef.current = false;
          setWebglReady(false);
          return;
        }
      }
    } catch {
      // Ignore restricted renderer info
    }

    let compiled: CompiledShaderProgram | null = createShaderProgram(
      gl,
      SURFACE_VERTEX_SHADER,
      SURFACE_FRAGMENT_SHADER
    );

    if (!compiled) {
      webglReadyRef.current = false;
      setWebglReady(false);
      return;
    }

    let glBuffer: WebGLBuffer | null = gl.createBuffer();
    if (!glBuffer) {
      disposeShaderProgram(gl, compiled);
      compiled = null;
      webglReadyRef.current = false;
      setWebglReady(false);
      return;
    }

    const vertexData = new Float32Array(
      MAX_BATCH_SURFACES * VERTICES_PER_QUAD * FLOATS_PER_VERTEX
    );

    let viewportW = window.innerWidth;
    let viewportH = window.innerHeight;

    const resize = () => {
      const nextProfile = detectDeviceGlassProfile();
      profileRef.current = nextProfile;
      viewportW = window.innerWidth;
      viewportH = window.innerHeight;
      const dpr = nextProfile.maxDpr;
      canvas.width = Math.max(1, Math.floor(viewportW * dpr));
      canvas.height = Math.max(1, Math.floor(viewportH * dpr));
      canvas.style.width = `${viewportW}px`;
      canvas.style.height = `${viewportH}px`;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    let locs = {
      a_screenPos: gl.getAttribLocation(compiled.program, 'a_screenPos'),
      a_localPos: gl.getAttribLocation(compiled.program, 'a_localPos'),
      a_halfSize: gl.getAttribLocation(compiled.program, 'a_halfSize'),
      a_meta: gl.getAttribLocation(compiled.program, 'a_meta'),
      a_accent: gl.getAttribLocation(compiled.program, 'a_accent'),
      u_resolution: gl.getUniformLocation(compiled.program, 'u_resolution'),
      u_pointer: gl.getUniformLocation(compiled.program, 'u_pointer'),
      u_pointerDown: gl.getUniformLocation(compiled.program, 'u_pointerDown'),
      u_darkMode: gl.getUniformLocation(compiled.program, 'u_darkMode'),
      u_time: gl.getUniformLocation(compiled.program, 'u_time'),
    };

    webglReadyRef.current = true;
    setWebglReady(true);

    let rafId = 0;
    let activeUntil = performance.now() + 500;
    let lastFrameTime = performance.now();
    let elapsed = 0;
    let disposed = false;

    const writeVertex = (
      offset: number,
      sx: number,
      sy: number,
      lx: number,
      ly: number,
      hw: number,
      hh: number,
      radius: number,
      tierNum: number,
      press: number,
      hover: number,
      r: number,
      g: number,
      b: number,
      a: number
    ) => {
      vertexData[offset] = sx;
      vertexData[offset + 1] = sy;
      vertexData[offset + 2] = lx;
      vertexData[offset + 3] = ly;
      vertexData[offset + 4] = hw;
      vertexData[offset + 5] = hh;
      vertexData[offset + 6] = radius;
      vertexData[offset + 7] = tierNum;
      vertexData[offset + 8] = press;
      vertexData[offset + 9] = hover;
      vertexData[offset + 10] = r;
      vertexData[offset + 11] = g;
      vertexData[offset + 12] = b;
      vertexData[offset + 13] = a;
    };

    const renderFrame = (now: number) => {
      if (disposed || !compiled || !glBuffer) return;

      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;
      if (!profileRef.current.prefersReducedMotion) {
        elapsed += dt;
      }

      const isDark = darkModeRef.current;
      const ptr = pointerRef.current;
      const maxSurfaces = Math.min(
        MAX_BATCH_SURFACES,
        profileRef.current.maxSurfacesPerFrame
      );

      // Collect visible surfaces & step springs
      const visible: RegisteredSurface[] = [];
      let anyMoving = false;

      surfacesRef.current.forEach((entry) => {
        if (!entry.el.isConnected) return;

        // Step touch & hover springs
        if (profileRef.current.prefersReducedMotion) {
          entry.hoverVal = entry.hoverTarget;
          entry.hoverVel = 0;
          entry.pressVal = entry.pressTarget;
          entry.pressVel = 0;
        } else {
          const hStep = stepSpring(
            entry.hoverVal,
            entry.hoverTarget,
            entry.hoverVel,
            240,
            24,
            dt
          );
          entry.hoverVal = hStep.value;
          entry.hoverVel = hStep.velocity;

          const pStep = stepSpring(
            entry.pressVal,
            entry.pressTarget,
            entry.pressVel,
            340,
            24,
            dt
          );
          entry.pressVal = pStep.value;
          entry.pressVel = pStep.velocity;

          if (!hStep.settled || !pStep.settled) {
            anyMoving = true;
          }
        }

        const rect = entry.el.getBoundingClientRect();
        if (
          rect.width < 6 ||
          rect.height < 6 ||
          rect.bottom < -28 ||
          rect.top > viewportH + 28 ||
          rect.right < -28 ||
          rect.left > viewportW + 28
        ) {
          return;
        }

        visible.push(entry);
      });

      // Render cards/panels first, then buttons on top
      visible.sort((a, b) => {
        const tierOrder = (t: LiquidSurfaceTier) =>
          t === 'panel' ? 0 : t === 'card' ? 1 : 2;
        return tierOrder(a.tier) - tierOrder(b.tier);
      });

      const batchCount = Math.min(visible.length, maxSurfaces);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      if (batchCount > 0) {
        let cursor = 0;

        for (let i = 0; i < batchCount; i++) {
          const item = visible[i];
          const rect = item.el.getBoundingClientRect();
          const hw = rect.width * 0.5;
          const hh = rect.height * 0.5;
          const cx = rect.left + hw;
          const cy = rect.top + hh;

          const margin = item.tier === 'button' ? 18 : 24;
          const x0 = rect.left - margin;
          const y0 = rect.top - margin;
          const x1 = rect.right + margin;
          const y1 = rect.bottom + margin;

          const lx0 = x0 - cx;
          const ly0 = y0 - cy;
          const lx1 = x1 - cx;
          const ly1 = y1 - cy;

          const radius = clampCornerRadius(item.radius, rect.width, rect.height);
          const tierNum = item.tier === 'button' ? 1 : item.tier === 'panel' ? 2 : 0;
          const [ar, ag, ab, aa] = getAccentRgba(item.accent, isDark);

          // Triangle 1: TL, TR, BL
          writeVertex(cursor, x0, y0, lx0, ly0, hw, hh, radius, tierNum, item.pressVal, item.hoverVal, ar, ag, ab, aa);
          cursor += FLOATS_PER_VERTEX;
          writeVertex(cursor, x1, y0, lx1, ly0, hw, hh, radius, tierNum, item.pressVal, item.hoverVal, ar, ag, ab, aa);
          cursor += FLOATS_PER_VERTEX;
          writeVertex(cursor, x0, y1, lx0, ly1, hw, hh, radius, tierNum, item.pressVal, item.hoverVal, ar, ag, ab, aa);
          cursor += FLOATS_PER_VERTEX;

          // Triangle 2: TR, BR, BL
          writeVertex(cursor, x1, y0, lx1, ly0, hw, hh, radius, tierNum, item.pressVal, item.hoverVal, ar, ag, ab, aa);
          cursor += FLOATS_PER_VERTEX;
          writeVertex(cursor, x1, y1, lx1, ly1, hw, hh, radius, tierNum, item.pressVal, item.hoverVal, ar, ag, ab, aa);
          cursor += FLOATS_PER_VERTEX;
          writeVertex(cursor, x0, y1, lx0, ly1, hw, hh, radius, tierNum, item.pressVal, item.hoverVal, ar, ag, ab, aa);
          cursor += FLOATS_PER_VERTEX;
        }

        gl.useProgram(compiled.program);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        gl.uniform2f(locs.u_resolution, viewportW, viewportH);
        gl.uniform2f(locs.u_pointer, ptr.x, ptr.y);
        gl.uniform1f(locs.u_pointerDown, ptr.down ? 1.0 : 0.0);
        gl.uniform1f(locs.u_darkMode, isDark ? 1.0 : 0.0);
        gl.uniform1f(locs.u_time, elapsed);

        gl.bindBuffer(gl.ARRAY_BUFFER, glBuffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          vertexData.subarray(0, cursor),
          gl.DYNAMIC_DRAW
        );

        const stride = FLOATS_PER_VERTEX * 4;
        if (locs.a_screenPos >= 0) {
          gl.enableVertexAttribArray(locs.a_screenPos);
          gl.vertexAttribPointer(locs.a_screenPos, 2, gl.FLOAT, false, stride, 0);
        }
        if (locs.a_localPos >= 0) {
          gl.enableVertexAttribArray(locs.a_localPos);
          gl.vertexAttribPointer(locs.a_localPos, 2, gl.FLOAT, false, stride, 2 * 4);
        }
        if (locs.a_halfSize >= 0) {
          gl.enableVertexAttribArray(locs.a_halfSize);
          gl.vertexAttribPointer(locs.a_halfSize, 2, gl.FLOAT, false, stride, 4 * 4);
        }
        if (locs.a_meta >= 0) {
          gl.enableVertexAttribArray(locs.a_meta);
          gl.vertexAttribPointer(locs.a_meta, 4, gl.FLOAT, false, stride, 6 * 4);
        }
        if (locs.a_accent >= 0) {
          gl.enableVertexAttribArray(locs.a_accent);
          gl.vertexAttribPointer(locs.a_accent, 4, gl.FLOAT, false, stride, 10 * 4);
        }

        gl.drawArrays(gl.TRIANGLES, 0, batchCount * VERTICES_PER_QUAD);
      }

      if (anyMoving) {
        activeUntil = Math.max(activeUntil, now + 220);
      }

      if (!profileRef.current.prefersReducedMotion && now < activeUntil) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = 0;
      }
    };

    const scheduleRender = (durationMs = 360) => {
      if (disposed) return;
      const now = performance.now();
      activeUntil = Math.max(activeUntil, now + durationMs);
      if (rafId === 0) {
        lastFrameTime = now;
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };
    scheduleRenderRef.current = scheduleRender;

    const onGlobalPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      scheduleRender(280);
    };

    const onGlobalPointerDown = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, down: true };
      scheduleRender(420);
    };

    const onGlobalPointerUp = () => {
      pointerRef.current.down = false;
      scheduleRender(360);
    };

    const onGlobalPointerCancel = () => {
      pointerRef.current = { x: -9999, y: -9999, down: false };
      scheduleRender(200);
    };

    const onScrollOrResize = () => {
      if (
        canvas.width !== Math.floor(window.innerWidth * profileRef.current.maxDpr) ||
        canvas.height !== Math.floor(window.innerHeight * profileRef.current.maxDpr)
      ) {
        resize();
      }
      scheduleRender(260);
    };

    const onResize = () => {
      resize();
      scheduleRender(300);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      webglReadyRef.current = false;
      setWebglReady(false);
    };

    const onContextRestored = () => {
      compiled = createShaderProgram(gl, SURFACE_VERTEX_SHADER, SURFACE_FRAGMENT_SHADER);
      glBuffer = gl.createBuffer();
      if (compiled && glBuffer) {
        locs = {
          a_screenPos: gl.getAttribLocation(compiled.program, 'a_screenPos'),
          a_localPos: gl.getAttribLocation(compiled.program, 'a_localPos'),
          a_halfSize: gl.getAttribLocation(compiled.program, 'a_halfSize'),
          a_meta: gl.getAttribLocation(compiled.program, 'a_meta'),
          a_accent: gl.getAttribLocation(compiled.program, 'a_accent'),
          u_resolution: gl.getUniformLocation(compiled.program, 'u_resolution'),
          u_pointer: gl.getUniformLocation(compiled.program, 'u_pointer'),
          u_pointerDown: gl.getUniformLocation(compiled.program, 'u_pointerDown'),
          u_darkMode: gl.getUniformLocation(compiled.program, 'u_darkMode'),
          u_time: gl.getUniformLocation(compiled.program, 'u_time'),
        };
        resize();
        webglReadyRef.current = true;
        setWebglReady(true);
        scheduleRender(400);
      }
    };

    // Lightweight MutationObserver on main container to catch newly mounted routes/tools cleanly
    const mo = new MutationObserver(() => scheduleRender(260));
    mo.observe(document.body, { childList: true, subtree: true });

    window.addEventListener('pointermove', onGlobalPointerMove, { passive: true });
    window.addEventListener('pointerdown', onGlobalPointerDown, { passive: true });
    window.addEventListener('pointerup', onGlobalPointerUp, { passive: true });
    window.addEventListener('pointercancel', onGlobalPointerCancel, { passive: true });
    window.addEventListener('scroll', onScrollOrResize, { passive: true, capture: true });
    window.addEventListener('resize', onResize, { passive: true });
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    scheduleRender(500);

    return () => {
      disposed = true;
      scheduleRenderRef.current = () => {};
      if (rafId) window.cancelAnimationFrame(rafId);
      mo.disconnect();
      window.removeEventListener('pointermove', onGlobalPointerMove);
      window.removeEventListener('pointerdown', onGlobalPointerDown);
      window.removeEventListener('pointerup', onGlobalPointerUp);
      window.removeEventListener('pointercancel', onGlobalPointerCancel);
      window.removeEventListener('scroll', onScrollOrResize, { capture: true });
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      if (glBuffer) {
        gl.deleteBuffer(glBuffer);
        glBuffer = null;
      }
      disposeShaderProgram(gl, compiled);
      compiled = null;
      webglReadyRef.current = false;
    };
  }, [highContrast]);

  const value = useMemo<LiquidGlassContextValue>(
    () => ({
      webglReady: webglReady && !highContrast,
      prefersReducedMotion: profileRef.current.prefersReducedMotion,
      registerSurface,
      updateSurfaceOptions,
      notifyDirty,
    }),
    [webglReady, highContrast, registerSurface, updateSurfaceOptions, notifyDirty]
  );

  return (
    <LiquidGlassContext.Provider value={value}>
      {!highContrast && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[2] block h-full w-full"
        />
      )}
      {children}
    </LiquidGlassContext.Provider>
  );
}

export function useLiquidGlass() {
  return useContext(LiquidGlassContext);
}

/**
 * Bind any DOM element ref to the SDF Liquid Glass WebGL compositor
 * and CSS fallback pointer-tracking system.
 */
export function useLiquidSurface<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
  options: LiquidSurfaceOptions = {}
) {
  const { registerSurface, updateSurfaceOptions } = useLiquidGlass();
  const {
    tier = 'card',
    radius = 14,
    accent = 'neutral',
    disabled = false,
  } = options;

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled) return;
    return registerSurface(el, { tier, radius, accent });
  }, [ref, disabled, registerSurface]);

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled) return;
    updateSurfaceOptions(el, { tier, radius, accent });
  }, [ref, tier, radius, accent, disabled, updateSurfaceOptions]);
}
