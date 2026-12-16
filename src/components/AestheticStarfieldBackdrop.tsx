import { useEffect, useRef } from 'react';
import { useApp } from '@/src/context/AppContext';

interface StarParticle {
  x: number;
  y: number;
  z: number;
  radius: number;
  speedY: number;
  speedX: number;
  phase: number;
  twinkleSpeed: number;
  hueIndex: number;
  sparkle: boolean;
}

export function AestheticStarfieldBackdrop() {
  const { darkMode, highContrast } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (highContrast) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const COUNT = 88;
    const particles: StarParticle[] = Array.from({ length: COUNT }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: 0.4 + Math.random() * 0.9,
      radius: 0.75 + Math.random() * 1.45,
      speedY: -(0.06 + Math.random() * 0.16),
      speedX: (Math.random() - 0.5) * 0.08,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.9 + Math.random() * 1.8,
      hueIndex: i % 4,
      sparkle: i % 7 === 0,
    }));

    const darkColors = [
      '147, 197, 253', // soft sky blue
      '196, 181, 253', // soft lavender
      '103, 232, 249', // muted cyan
      '226, 232, 240', // crisp star white
    ];

    const lightColors = [
      '59, 130, 246', // blue-500
      '124, 58, 237', // violet-600
      '14, 165, 233', // sky-500
      '100, 116, 139', // slate-500
    ];

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      const palette = darkMode ? darkColors : lightColors;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!prefersReduced) {
          p.y += p.speedY * p.z * (dt * 60);
          p.x += p.speedX * p.z * (dt * 60);

          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
        }

        const wave = 0.5 + 0.5 * Math.sin(elapsed * p.twinkleSpeed + p.phase);
        const alpha = darkMode
          ? 0.08 + wave * 0.42
          : 0.07 + wave * 0.24;

        const rgb = palette[p.hueIndex];

        // Soft outer halo
        if (p.radius > 1.2) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 2.6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${alpha * 0.22})`;
          ctx.fill();
        }

        // Core twinkling star dot
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * (0.8 + wave * 0.35), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
        ctx.fill();

        // Subtle 4-point cross-sparkle at peak twinkle for featured stars
        if (p.sparkle && wave > 0.65) {
          const arm = p.radius * (2.2 + wave * 2.1);
          const glintAlpha = alpha * ((wave - 0.65) / 0.35) * 0.85;
          ctx.strokeStyle = `rgba(${rgb}, ${glintAlpha})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(p.x - arm, p.y);
          ctx.lineTo(p.x + arm, p.y);
          ctx.moveTo(p.x, p.y - arm);
          ctx.lineTo(p.x, p.y + arm);
          ctx.stroke();
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(lastTime);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [darkMode, highContrast]);

  if (highContrast) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle Aesthetic Ambient Gradient Glows */}
      <div className="absolute -top-36 -left-24 h-96 w-96 rounded-full bg-blue-500/8 dark:bg-blue-600/12 blur-3xl" />
      <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-violet-500/8 dark:bg-violet-600/12 blur-3xl" />
      <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-sky-400/6 dark:bg-cyan-500/8 blur-3xl" />
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
