"use client";

import { useEffect, useRef } from "react";

interface WakeNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  radius: number;
  age: number;
  maxAge: number;
  speedNorm: number;
}

interface WaterRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  age: number;
  maxAge: number;
  lineWidth: number;
}

interface SplashDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  size: number;
  age: number;
  maxAge: number;
}

interface ImpactBloom {
  x: number;
  y: number;
  age: number;
  maxAge: number;
}

/**
 * Water-swipe & click-splash monochrome backdrop for the lower sections (#work → #contact).
 * - Completely invisible when the pointer is still (0% idle CPU).
 * - Moving the cursor leaves a directional luminous white/silver wake trail.
 * - Clicking bursts concentric ripples and 360° scattered droplets.
 * Pure achromatic silver-white/charcoal palette (zero blue tint).
 */
export function LiquidFollowBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const schemeQuery = window.matchMedia("(prefers-color-scheme: dark)");

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let inView = false;
    let isDark = false;
    let lastClientX = -9999;
    let lastClientY = -9999;
    let lastHasPointer = false;

    const nodes: WakeNode[] = [];
    const ripples: WaterRipple[] = [];
    const drops: SplashDrop[] = [];
    const blooms: ImpactBloom[] = [];

    const readTheme = () => {
      const meta = document.querySelector('meta[name="color-scheme"]');
      const mode = meta?.getAttribute("content");
      isDark = mode !== "light";
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnNode = (
      x: number,
      y: number,
      dx: number,
      dy: number,
      dist: number
    ) => {
      const angle = Math.atan2(dy, dx);
      const speedNorm = Math.min(1, dist / 28);
      nodes.push({
        x,
        y,
        vx: (dx / Math.max(1, dist)) * (26 + speedNorm * 58),
        vy: (dy / Math.max(1, dist)) * (26 + speedNorm * 58),
        angle,
        radius: 38 + speedNorm * 42,
        age: 0,
        maxAge: 0.72 + speedNorm * 0.24,
        speedNorm,
      });
      if (nodes.length > 72) nodes.shift();
    };

    const triggerWaterSplash = (x: number, y: number) => {
      blooms.push({ x, y, age: 0, maxAge: 0.36 });
      if (blooms.length > 6) blooms.shift();

      ripples.push(
        { x, y, radius: 12, maxRadius: 175, age: 0, maxAge: 0.86, lineWidth: 2.1 },
        { x, y, radius: 6, maxRadius: 118, age: 0, maxAge: 0.68, lineWidth: 1.5 }
      );
      if (ripples.length > 16) ripples.splice(0, ripples.length - 16);

      const count = 16;
      for (let i = 0; i < count; i++) {
        const baseAngle = (Math.PI * 2 * i) / count;
        const angle = baseAngle + (Math.random() - 0.5) * 0.32;
        const speed = 155 + Math.random() * 195;
        drops.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          angle,
          size: 8 + Math.random() * 14,
          age: 0,
          maxAge: 0.62 + Math.random() * 0.28,
        });
      }
      if (drops.length > 96) drops.splice(0, drops.length - 96);
    };

    const drawFrame = (dt: number): boolean => {
      ctx.clearRect(0, 0, width, height);
      if (
        (nodes.length === 0 &&
          ripples.length === 0 &&
          drops.length === 0 &&
          blooms.length === 0) ||
        reduceQuery.matches
      ) {
        return false;
      }

      ctx.save();
      ctx.globalCompositeOperation = isDark ? "screen" : "source-over";

      // 1. Swipe wake ribbons
      for (let i = nodes.length - 1; i >= 0; i--) {
        const n = nodes[i];
        n.age += dt;
        if (n.age >= n.maxAge) {
          nodes.splice(i, 1);
          continue;
        }

        const t = n.age / n.maxAge;
        const fade = Math.pow(1 - t, 2.05);
        const drag = Math.pow(0.08, dt);
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        n.vx *= drag;
        n.vy *= drag;
        n.radius += (42 + n.speedNorm * 24) * dt;

        const stretchX = 1.2 + n.speedNorm * 0.65 + t * 0.22;
        const stretchY = 0.72 - n.speedNorm * 0.1;

        ctx.save();
        ctx.translate(n.x, n.y);
        ctx.rotate(n.angle);
        ctx.scale(stretchX, stretchY);

        const outerAlpha = (isDark ? 0.15 : 0.08) * fade;
        const outer = ctx.createRadialGradient(0, 0, 0, 0, 0, n.radius);
        if (isDark) {
          outer.addColorStop(0, `rgba(255, 255, 255, ${outerAlpha.toFixed(4)})`);
          outer.addColorStop(0.45, `rgba(212, 212, 212, ${(outerAlpha * 0.52).toFixed(4)})`);
          outer.addColorStop(0.75, `rgba(140, 140, 140, ${(outerAlpha * 0.22).toFixed(4)})`);
          outer.addColorStop(1, "rgba(0, 0, 0, 0)");
        } else {
          outer.addColorStop(0, `rgba(0, 0, 0, ${outerAlpha.toFixed(4)})`);
          outer.addColorStop(0.5, `rgba(115, 115, 115, ${(outerAlpha * 0.42).toFixed(4)})`);
          outer.addColorStop(1, "rgba(0, 0, 0, 0)");
        }
        ctx.fillStyle = outer;
        ctx.beginPath();
        ctx.arc(0, 0, n.radius, 0, Math.PI * 2);
        ctx.fill();

        const crestR = n.radius * 0.46;
        const crestAlpha = (isDark ? 0.2 : 0.1) * fade * (1 - t * 0.4);
        const crest = ctx.createRadialGradient(crestR * 0.18, 0, 0, 0, 0, crestR);
        crest.addColorStop(
          0,
          isDark
            ? `rgba(255, 255, 255, ${crestAlpha.toFixed(4)})`
            : `rgba(82, 82, 82, ${(crestAlpha * 1.1).toFixed(4)})`
        );
        crest.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = crest;
        ctx.beginPath();
        ctx.arc(0, 0, crestR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 2. Click impact blooms
      for (let i = blooms.length - 1; i >= 0; i--) {
        const b = blooms[i];
        b.age += dt;
        if (b.age >= b.maxAge) {
          blooms.splice(i, 1);
          continue;
        }
        const t = b.age / b.maxAge;
        const ease = 1 - Math.pow(1 - t, 3);
        const r = 24 + ease * 82;
        const alpha = (isDark ? 0.34 : 0.22) * Math.pow(1 - t, 2);
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, r);
        grad.addColorStop(
          0,
          isDark
            ? `rgba(255, 255, 255, ${alpha.toFixed(4)})`
            : `rgba(0, 0, 0, ${(alpha * 0.72).toFixed(4)})`
        );
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Concentric expanding water ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.age += dt;
        if (rp.age >= rp.maxAge) {
          ripples.splice(i, 1);
          continue;
        }
        const t = rp.age / rp.maxAge;
        const ease = 1 - Math.pow(1 - t, 3);
        rp.radius = rp.maxRadius * ease;
        const alpha = (isDark ? 0.42 : 0.32) * Math.pow(1 - t, 1.7);

        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.lineWidth = rp.lineWidth * (1 - t * 0.55);
        ctx.strokeStyle = isDark
          ? `rgba(255, 255, 255, ${(alpha * 0.9).toFixed(4)})`
          : `rgba(0, 0, 0, ${(alpha * 0.7).toFixed(4)})`;
        ctx.stroke();
      }

      // 4. 360° scattered elongated water droplets
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.age += dt;
        if (d.age >= d.maxAge) {
          drops.splice(i, 1);
          continue;
        }
        const t = d.age / d.maxAge;
        const drag = Math.pow(0.05, dt);
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vx *= drag;
        d.vy *= drag;

        const fade = Math.pow(1 - t, 1.75);
        const speed = Math.hypot(d.vx, d.vy);
        const stretch = 1.15 + Math.min(1.6, speed / 120);

        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.angle);
        ctx.scale(stretch, 0.52);

        const r = d.size * (1 + t * 0.45);
        const alpha = (isDark ? 0.36 : 0.25) * fade;
        const dropGrad = ctx.createRadialGradient(r * 0.15, 0, 0, 0, 0, r);
        dropGrad.addColorStop(
          0,
          isDark
            ? `rgba(255, 255, 255, ${alpha.toFixed(4)})`
            : `rgba(0, 0, 0, ${(alpha * 0.85).toFixed(4)})`
        );
        dropGrad.addColorStop(
          0.55,
          isDark
            ? `rgba(200, 200, 200, ${(alpha * 0.5).toFixed(4)})`
            : `rgba(115, 115, 115, ${(alpha * 0.45).toFixed(4)})`
        );
        dropGrad.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctx.fillStyle = dropGrad;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
      return (
        nodes.length > 0 ||
        ripples.length > 0 ||
        drops.length > 0 ||
        blooms.length > 0
      );
    };

    let prev = performance.now();
    const tick = (now: number) => {
      rafId = 0;
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      if (!inView || document.hidden || reduceQuery.matches) return;
      const active = drawFrame(dt);
      if (active) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    const kick = () => {
      if (!rafId && inView && !document.hidden && !reduceQuery.matches) {
        prev = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reduceQuery.matches || !inView) return;
      if (!lastHasPointer) {
        lastClientX = e.clientX;
        lastClientY = e.clientY;
        lastHasPointer = true;
        return;
      }

      const rawDx = e.clientX - lastClientX;
      const rawDy = e.clientY - lastClientY;
      const dist = Math.hypot(rawDx, rawDy);
      if (dist < 1.8) return;

      const rect = canvas.getBoundingClientRect();
      const steps = Math.min(8, Math.max(1, Math.floor(dist / 14)));
      for (let s = 1; s <= steps; s++) {
        const frac = s / steps;
        const cx = lastClientX + rawDx * frac - rect.left;
        const cy = lastClientY + rawDy * frac - rect.top;
        if (cx >= -120 && cx <= rect.width + 120 && cy >= -120 && cy <= rect.height + 120) {
          spawnNode(cx, cy, rawDx, rawDy, dist);
        }
      }

      lastClientX = e.clientX;
      lastClientY = e.clientY;
      kick();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reduceQuery.matches || !inView) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        triggerWaterSplash(x, y);
        kick();
      }
    };

    const onPointerLeave = () => {
      lastHasPointer = false;
    };

    const onVisibility = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onThemeChange = () => {
      readTheme();
      if (reduceQuery.matches) {
        nodes.length = 0;
        ripples.length = 0;
        drops.length = 0;
        blooms.length = 0;
        ctx.clearRect(0, 0, width, height);
      }
    };

    const meta = document.querySelector('meta[name="color-scheme"]');
    const metaObserver = new MutationObserver(onThemeChange);
    if (meta) {
      metaObserver.observe(meta, { attributes: true, attributeFilter: ["content"] });
    }

    const viewObserver = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        if (!inView && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
          nodes.length = 0;
          ripples.length = 0;
          drops.length = 0;
          blooms.length = 0;
          ctx.clearRect(0, 0, width, height);
        }
      },
      { threshold: 0.01 }
    );
    viewObserver.observe(canvas);

    readTheme();
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    schemeQuery.addEventListener("change", onThemeChange);
    reduceQuery.addEventListener("change", onThemeChange);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      metaObserver.disconnect();
      viewObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      schemeQuery.removeEventListener("change", onThemeChange);
      reduceQuery.removeEventListener("change", onThemeChange);
    };
  }, []);

  return (
    <div
      className="pointer-events-none sticky top-0 z-0 -mb-[100vh] h-screen w-full overflow-hidden"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
