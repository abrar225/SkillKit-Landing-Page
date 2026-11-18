"use client";
import { useEffect, useRef } from "react";

type Point = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  t: number;
  u: number;
  size: number;
};
export function HeroField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let width = 600,
      height = 600,
      dpr = 1,
      raf = 0,
      visible = true,
      previous = 0;
    let reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -1000, y: -1000 };
    const points: Point[] = Array.from({ length: 2300 }, (_, i) => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      t: (i / 2300) * Math.PI * 2,
      u: i * 2.3999632297,
      size: 0.7 + (i % 7) / 9,
    }));
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      width = r.width;
      height = r.height;
      dpr = Math.min(devicePixelRatio, 1.75);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    intersection.observe(canvas);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => {
      reduced = motion.matches;
    };
    motion.addEventListener("change", change);
    const move = (event: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = event.clientX - r.left;
      pointer.y = event.clientY - r.top;
    };
    const leave = () => {
      pointer.x = -1000;
      pointer.y = -1000;
    };
    canvas.addEventListener("pointermove", move, { passive: true });
    canvas.addEventListener("pointerleave", leave);
    const draw = (time: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible || document.hidden) {
        previous = time;
        return;
      }
      if (reduced && previous && time - previous < 250) return;
      const dt = Math.min(1.8, previous ? (time - previous) / 16.67 : 1);
      previous = time;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const phase = reduced ? 0.65 : time * 0.000065;
      const scale = Math.min(width, height) / 720;
      const items = points
        .map((p) => {
          const radius = 2.2 + Math.cos(3 * p.t) * 0.65;
          const tube = 20 * Math.cos(p.u);
          const x = (radius * 100 + tube) * Math.cos(2 * p.t);
          const y = (radius * 100 + tube) * Math.sin(2 * p.t);
          const z = Math.sin(3 * p.t) * 105 + Math.sin(p.u) * 22;
          const rx = x * Math.cos(phase) - z * Math.sin(phase);
          const rz = x * Math.sin(phase) + z * Math.cos(phase);
          const ry = y * 0.78 - rz * 0.36;
          const depth = rz * 0.9 + y * 0.22;
          const perspective = 850 / (850 + depth);
          return {
            p,
            x: width * 0.5 + rx * scale * perspective,
            y: height * 0.5 + ry * scale * perspective,
            depth,
            perspective,
          };
        })
        .sort((a, b) => b.depth - a.depth);
      for (const item of items) {
        const { p, x, y, depth, perspective } = item;
        if (!p.x) {
          p.x = x;
          p.y = y;
        }
        let dx = p.x - pointer.x,
          dy = p.y - pointer.y,
          distance = Math.hypot(dx, dy);
        const force = !reduced && distance < 120 ? (1 - distance / 120) * 3 : 0;
        p.vx =
          (p.vx + (x - p.x) * 0.045 * dt + (dx / (distance || 1)) * force) *
          0.84;
        p.vy =
          (p.vy + (y - p.y) * 0.045 * dt + (dy / (distance || 1)) * force) *
          0.84;
        if (reduced) {
          p.x = x;
          p.y = y;
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
        const alpha = Math.max(0.15, Math.min(0.95, 0.58 - depth / 560));
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        const size = Math.max(0.45, p.size * scale * perspective * 1.2);
        ctx.fillRect(p.x, p.y, size, size);
      }
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      intersection.disconnect();
      motion.removeEventListener("change", change);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (
    <canvas
      ref={canvasRef}
      className="hero-field"
      aria-label="Interactive particle sculpture. Move the pointer to scatter the particles; they return to their original shape."
      role="img"
    />
  );
}
