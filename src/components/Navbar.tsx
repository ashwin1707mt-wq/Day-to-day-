import { useEffect, useRef, useState } from 'react';
import { Globe, Layers, Menu, Moon, Sun, X } from 'lucide-react';
import { AppPage } from '@/src/types';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { cn } from '@/src/lib/utils';
import {
  detectDeviceGlassProfile,
  isSoftwareWebGLRenderer,
  stepSpring,
} from '@/src/lib/liquidGlassMath';
import {
  CompiledShaderProgram,
  createShaderProgram,
  disposeShaderProgram,
  NAVBAR_FRAGMENT_SHADER,
  NAVBAR_VERTEX_SHADER,
} from '@/src/lib/liquidGlassShader';

interface NavbarProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
}

export function Navbar({ currentPage, onNavigate }: NavbarProps) {
  const { lang, toggleLang, darkMode, toggleDarkMode, highContrast } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dockWebgl, setDockWebgl] = useState(false);

  const dockRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const navBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const darkModeRef = useRef(darkMode);
  darkModeRef.current = darkMode;

  const pillTargetRef = useRef({ centerX: -1, halfW: 0 });
  const pointerRef = useRef({ x: -9999, y: -9999 });
  const scheduleDockRenderRef = useRef<(ms?: number) => void>(() => {});

  const navItems: { label: { en: string; ta: string }; page: AppPage; key: string }[] = [
    { key: 'home', label: UI_TEXT.nav.home, page: { view: 'home' } },
    { key: 'all-tools', label: UI_TEXT.nav.allTools, page: { view: 'all-tools' } },
    { key: 'categories', label: UI_TEXT.nav.categories, page: { view: 'categories' } },
    { key: 'about', label: UI_TEXT.nav.about, page: { view: 'about' } },
  ];

  const isActive = (key: string) => {
    if (key === 'home' && currentPage.view === 'home') return true;
    if (key === 'all-tools' && (currentPage.view === 'all-tools' || currentPage.view === 'tool')) return true;
    if (key === 'categories' && currentPage.view === 'categories') return true;
    if (key === 'about' && currentPage.view === 'about') return true;
    return false;
  };

  const activeKey = navItems.find((item) => isActive(item.key))?.key || '';

  const measureActivePill = () => {
    const dock = dockRef.current;
    const activeBtn = activeKey ? navBtnRefs.current[activeKey] : null;
    if (!dock || !activeBtn || activeBtn.offsetWidth === 0) {
      pillTargetRef.current = { centerX: -1, halfW: 0 };
      scheduleDockRenderRef.current(220);
      return;
    }
    const dockRect = dock.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    pillTargetRef.current = {
      centerX: btnRect.left - dockRect.left + btnRect.width * 0.5,
      halfW: btnRect.width * 0.5 + 8,
    };
    scheduleDockRenderRef.current(520);
  };

  useEffect(() => {
    measureActivePill();
  }, [activeKey, lang]);

  useEffect(() => {
    scheduleDockRenderRef.current(260);
  }, [darkMode, highContrast]);

  // Dedicated lightweight WebGL SDF Floating Dock shader + smin morphing indicator
  useEffect(() => {
    if (highContrast) {
      setDockWebgl(false);
      return;
    }
    const canvas = canvasRef.current;
    const dock = dockRef.current;
    if (!canvas || !dock) return;

    const profile = detectDeviceGlassProfile();
    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      powerPreference: profile.isLowEnd ? 'low-power' : 'default',
    });

    if (!gl) {
      setDockWebgl(false);
      return;
    }

    try {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        const renderer = gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) as string | null;
        if (profile.isLowEnd && isSoftwareWebGLRenderer(renderer)) {
          setDockWebgl(false);
          return;
        }
      }
    } catch {
      // Ignore restricted debug extension
    }

    let compiled: CompiledShaderProgram | null = createShaderProgram(
      gl,
      NAVBAR_VERTEX_SHADER,
      NAVBAR_FRAGMENT_SHADER
    );
    if (!compiled) {
      setDockWebgl(false);
      return;
    }

    let quadBuffer: WebGLBuffer | null = gl.createBuffer();
    if (!quadBuffer) {
      disposeShaderProgram(gl, compiled);
      compiled = null;
      setDockWebgl(false);
      return;
    }

    const quadVerts = new Float32Array([
      0, 0,
      1, 0,
      0, 1,
      1, 0,
      1, 1,
      0, 1,
    ]);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, quadVerts, gl.STATIC_DRAW);

    let locs = {
      a_pos: gl.getAttribLocation(compiled.program, 'a_pos'),
      u_size: gl.getUniformLocation(compiled.program, 'u_size'),
      u_pointer: gl.getUniformLocation(compiled.program, 'u_pointer'),
      u_pillCenterX: gl.getUniformLocation(compiled.program, 'u_pillCenterX'),
      u_pillHalfW: gl.getUniformLocation(compiled.program, 'u_pillHalfW'),
      u_darkMode: gl.getUniformLocation(compiled.program, 'u_darkMode'),
      u_time: gl.getUniformLocation(compiled.program, 'u_time'),
    };

    let width = 1;
    let height = 1;

    const resizeDock = () => {
      const rect = dock.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = detectDeviceGlassProfile().maxDpr;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      measureActivePill();
    };
    resizeDock();

    setDockWebgl(true);

    let pillX = pillTargetRef.current.centerX;
    let pillVelX = 0;
    let pillW = pillTargetRef.current.halfW;
    let pillVelW = 0;

    let rafId = 0;
    let activeUntil = performance.now() + 500;
    let lastTime = performance.now();
    let elapsed = 0;
    let disposed = false;

    const drawDock = (now: number) => {
      if (disposed || !compiled || !quadBuffer) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!profile.prefersReducedMotion) {
        elapsed += dt;
      }

      const target = pillTargetRef.current;
      let moving = false;

      if (profile.prefersReducedMotion || target.centerX < 0 || pillX < 0) {
        pillX = target.centerX;
        pillW = target.halfW;
        pillVelX = 0;
        pillVelW = 0;
      } else {
        const sx = stepSpring(pillX, target.centerX, pillVelX, 260, 25, dt);
        pillX = sx.value;
        pillVelX = sx.velocity;
        const sw = stepSpring(pillW, target.halfW, pillVelW, 260, 25, dt);
        pillW = sw.value;
        pillVelW = sw.velocity;
        moving = !sx.settled || !sw.settled;
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(compiled.program);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      gl.uniform2f(locs.u_size, width, height);
      gl.uniform2f(locs.u_pointer, pointerRef.current.x, pointerRef.current.y);
      gl.uniform1f(locs.u_pillCenterX, pillX);
      gl.uniform1f(locs.u_pillHalfW, pillW);
      gl.uniform1f(locs.u_darkMode, darkModeRef.current ? 1.0 : 0.0);
      gl.uniform1f(locs.u_time, elapsed);

      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
      if (locs.a_pos >= 0) {
        gl.enableVertexAttribArray(locs.a_pos);
        gl.vertexAttribPointer(locs.a_pos, 2, gl.FLOAT, false, 0, 0);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (moving) {
        activeUntil = Math.max(activeUntil, now + 180);
      }

      if (!profile.prefersReducedMotion && now < activeUntil) {
        rafId = window.requestAnimationFrame(drawDock);
      } else {
        rafId = 0;
      }
    };

    const scheduleRender = (ms = 340) => {
      if (disposed) return;
      const now = performance.now();
      activeUntil = Math.max(activeUntil, now + ms);
      if (rafId === 0) {
        lastTime = now;
        rafId = window.requestAnimationFrame(drawDock);
      }
    };
    scheduleDockRenderRef.current = scheduleRender;

    const ro = new ResizeObserver(() => {
      resizeDock();
      scheduleRender(260);
    });
    ro.observe(dock);

    const onPointerMove = (e: PointerEvent) => {
      const rect = dock.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      pointerRef.current = { x: lx, y: ly };
      dock.style.setProperty('--lg-px', `${Math.max(0, Math.min(100, (lx / rect.width) * 100)).toFixed(1)}%`);
      dock.style.setProperty('--lg-py', `${Math.max(0, Math.min(100, (ly / rect.height) * 100)).toFixed(1)}%`);
      scheduleRender(300);
    };

    const onPointerLeave = () => {
      pointerRef.current = { x: -9999, y: -9999 };
      scheduleRender(260);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      setDockWebgl(false);
    };

    dock.addEventListener('pointermove', onPointerMove, { passive: true });
    dock.addEventListener('pointerdown', onPointerMove, { passive: true });
    dock.addEventListener('pointerleave', onPointerLeave, { passive: true });
    canvas.addEventListener('webglcontextlost', onContextLost);

    scheduleRender(420);

    return () => {
      disposed = true;
      scheduleDockRenderRef.current = () => {};
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      dock.removeEventListener('pointermove', onPointerMove);
      dock.removeEventListener('pointerdown', onPointerMove);
      dock.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      if (quadBuffer) {
        gl.deleteBuffer(quadBuffer);
        quadBuffer = null;
      }
      disposeShaderProgram(gl, compiled);
      compiled = null;
      setDockWebgl(false);
    };
  }, [highContrast]);

  const handleNav = (page: AppPage) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-2 sm:top-3 z-40 px-3 sm:px-6 pointer-events-none">
      <div
        ref={dockRef}
        className={cn(
          'pointer-events-auto relative mx-auto max-w-7xl rounded-2xl border overflow-hidden transition-colors',
          'liquid-glass-dock',
          dockWebgl
            ? 'border-white/55 dark:border-white/15'
            : 'border-slate-200/90 dark:border-slate-800'
        )}
      >
        {!highContrast && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 block h-full w-full"
          />
        )}

        <div className="relative z-10 flex h-14 sm:h-[60px] items-center justify-between gap-3 sm:gap-8 px-3.5 sm:px-5">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNav({ view: 'home' })}
            className="flex items-center gap-2.5 text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-xl py-1 pr-1"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-sm">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>EverydayHub</span>
          </button>

          {/* Zone 2: Primary Nav Links */}
          <nav className="hidden md:flex items-center gap-2 lg:gap-4" aria-label="Main navigation">
            {navItems.map((item) => {
              const active = isActive(item.key);
              return (
                <button
                  key={item.key}
                  ref={(el) => {
                    navBtnRefs.current[item.key] = el;
                  }}
                  type="button"
                  onClick={() => handleNav(item.page)}
                  className={cn(
                    'relative text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer px-3.5 py-1.5 rounded-xl',
                    active
                      ? 'text-blue-700 dark:text-blue-300 font-semibold'
                      : 'text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                  )}
                >
                  {t(item.label, lang)}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language Switcher, Theme Toggle & Mobile Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              aria-label="Switch language between English and Tamil"
              className="inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/60 px-3 text-xs font-semibold text-slate-800 hover:bg-white/85 active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100 dark:hover:bg-slate-800/80"
            >
              <Globe className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <span>{lang === 'en' ? 'தமிழ்' : 'English'}</span>
            </button>

            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/60 text-slate-700 hover:bg-white/85 active:scale-95 transition-all shrink-0 cursor-pointer dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-800/80"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white/60 text-slate-700 hover:bg-white/85 active:scale-95 transition-all dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-200"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Floating Mobile Drawer */}
      {mobileOpen && (
        <div className="pointer-events-auto md:hidden mx-auto max-w-7xl mt-2 rounded-2xl border border-slate-200/90 bg-white/95 dark:border-slate-700/80 dark:bg-slate-900/95 p-3 shadow-2xl backdrop-blur-md">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNav(item.page)}
                className={cn(
                  'w-full text-left rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors min-h-[44px]',
                  isActive(item.key)
                    ? 'bg-blue-600/12 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300 font-semibold'
                    : 'text-slate-700 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:bg-slate-800/70'
                )}
              >
                {t(item.label, lang)}
              </button>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
