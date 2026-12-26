'use client';

import React, { useEffect, useRef } from 'react';

interface Star { x: number; y: number; r: number; a: number; tw: number; depth: number }

/** Three-layer starfield with scroll and pointer parallax. Pauses when the tab is hidden; static for reduced motion. */
export const SpaceBackground: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0, running = true;
    let mx = 0, my = 0, tx = 0, ty = 0;
    const stars: Star[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars.length = 0;
      const count = Math.round(Math.min(220, (w * h) / 9000));
      for (let i = 0; i < count; i++) {
        const depth = [0.2, 0.5, 1][i % 3];
        stars.push({ x: Math.random() * w, y: Math.random() * h, r: 0.4 + depth * 0.9, a: 0.3 + Math.random() * 0.6, tw: Math.random() * Math.PI * 2, depth });
      }
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      const sy = window.scrollY;
      for (const s of stars) {
        const px = ((s.x + mx * 22 * s.depth) % w + w) % w;
        const py = (((s.y - sy * 0.08 * s.depth + my * 14 * s.depth) % h) + h) % h;
        const a = reduce ? s.a : s.a * (0.65 + 0.35 * Math.sin(t / 1100 + s.tw));
        ctx.globalAlpha = a;
        ctx.fillStyle = s.depth > 0.9 ? '#bae6fd' : '#e2e8f0';
        ctx.beginPath(); ctx.arc(px, py, s.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => { if (!running) return; draw(t); raf = requestAnimationFrame(loop); };
    const onMove = (e: PointerEvent) => { tx = e.clientX / w - 0.5; ty = e.clientY / h - 0.5; };
    const onVis = () => { running = !document.hidden; if (running && !reduce) raf = requestAnimationFrame(loop); };

    resize(); draw(0);
    if (!reduce) { raf = requestAnimationFrame(loop); window.addEventListener('pointermove', onMove, { passive: true }); }
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVis);
    return () => { running = false; cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove); window.removeEventListener('resize', resize); document.removeEventListener('visibilitychange', onVis); };
  }, []);

  return <canvas ref={ref} aria-hidden className="fixed inset-0 w-full h-full pointer-events-none -z-0" />;
};
