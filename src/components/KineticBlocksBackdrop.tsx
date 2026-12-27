"use client";

import { useEffect, useRef } from "react";

interface BlockState {
  cx: number;
  cy: number;
  fade: number;
  elev: number;
  idle: number;
  idleDir: number;
  idleSpeed: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  burst: number;
}

/**
 * Fine-grained architectural kinetic block grid behind the hero/profile.
 * - Random blocks softly pulse white while idle.
 * - Tighter hover radius illuminates only a crisp cluster around the cursor.
 * - Clicking anywhere in the hero scatters nearby blocks radially outward
 *   with damped spring physics so they elastically return to their grid home.
 */
export function KineticBlocksBackdrop() {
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
    let pitch = 26;
    let blockSize = 21;
    let rafId = 0;
    let inView = true;
    let blocks: BlockState[] = [];
    let spawnTimer = 0;
    let activeIdleCount = 0;

    const pointer = { x: -9999, y: -9999, active: false };
    let isDark = false;

    const readTheme = () => {
      const meta = document.querySelector('meta[name="color-scheme"]');
      const mode = meta?.getAttribute("content");
      isDark = mode !== "light";
    };

    const buildGrid = () => {
      pitch = width < 640 ? 24 : 26;
      blockSize = pitch - 5;
      const cols = Math.ceil(width / pitch) + 1;
      const rows = Math.ceil(height / pitch) + 1;
      const startX = (width - (cols - 1) * pitch) / 2;
      const startY = (height - (rows - 1) * pitch) / 2;
      const centerX = width * 0.52;
      const centerY = height * 0.46;
      const maxDist = Math.hypot(width * 0.62, height * 0.72);

      const next: BlockState[] = [];
      for (let r = 0; r < rows; r++) {
        const cy = startY + r * pitch;
        for (let c = 0; c < cols; c++) {
          const cx = startX + c * pitch;
          const dist = Math.hypot(cx - centerX, cy - centerY) / maxDist;
          const fade = Math.max(0, 1 - Math.pow(dist, 1.55));
          if (fade > 0.08) {
            next.push({
              cx,
              cy,
              fade,
              elev: 0,
              idle: 0,
              idleDir: 0,
              idleSpeed: 0.9,
              ox: 0,
              oy: 0,
              vx: 0,
              vy: 0,
              rot: 0,
              vrot: 0,
              burst: 0,
            });
          }
        }
      }
      blocks = next;
      activeIdleCount = 0;
    };

    const roundedRect = (
      x: number,
      y: number,
      w: number,
      h: number,
      r: number
    ) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    const spawnIdlePulse = () => {
      if (blocks.length === 0 || activeIdleCount >= 16) return;
      for (let attempt = 0; attempt < 6; attempt++) {
        const b = blocks[Math.floor(Math.random() * blocks.length)];
        if (b.idleDir === 0 && b.idle < 0.02 && b.fade > 0.22) {
          b.idleDir = 1;
          b.idleSpeed = 0.65 + Math.random() * 0.8;
          activeIdleCount++;
          break;
        }
      }
    };

    const triggerScatterBurst = (x: number, y: number) => {
      const blastRadius = width < 640 ? 155 : 210;
      for (let i = 0; i < blocks.length; i++) {
        const b = blocks[i];
        const dx = b.cx - x;
        const dy = b.cy - y;
        const dist = Math.hypot(dx, dy);
        if (dist >= blastRadius) continue;

        const falloff = 1 - dist / blastRadius;
        const strength = falloff * falloff;
        const nx = dist > 0.5 ? dx / dist : Math.cos(i * 2.4);
        const ny = dist > 0.5 ? dy / dist : Math.sin(i * 2.4);
        const impulse = (250 + Math.random() * 140) * (0.28 + strength * 0.95);

        b.vx += nx * impulse + (Math.random() - 0.5) * 48 * falloff;
        b.vy += ny * impulse + (Math.random() - 0.5) * 48 * falloff;
        b.vrot += (Math.random() - 0.5) * 5.2 * falloff;
        b.burst = Math.min(1, Math.max(b.burst, 0.35 + falloff * 0.65));
      }
    };

    const drawFrame = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      // Tighter crisp hover trigger radius
      const radius = width < 640 ? 78 : 92;
      const springK = 115;
      const damping = 10.5;
      const rotSpringK = 92;
      const rotDamping = 9;

      const baseFill = isDark
        ? "rgba(255, 255, 255, 0.014)"
        : "rgba(0, 0, 0, 0.02)";
      const baseStroke = isDark
        ? "rgba(255, 255, 255, 0.062)"
        : "rgba(0, 0, 0, 0.065)";
      const shadowColor = isDark
        ? "rgba(0, 0, 0, 0.7)"
        : "rgba(0, 0, 0, 0.16)";

      if (!reduceQuery.matches) {
        spawnTimer += dt;
        if (spawnTimer > 0.19) {
          spawnTimer = 0;
          spawnIdlePulse();
        }
      }

      const lifted: { block: BlockState; level: number; isActive: boolean }[] = [];

      for (let i = 0; i < blocks.length; i++) {
        const b = blocks[i];

        // Idle random white pulse
        if (!reduceQuery.matches && b.idleDir !== 0) {
          b.idle += b.idleDir * b.idleSpeed * dt;
          if (b.idle >= 1) {
            b.idle = 1;
            b.idleDir = -1;
          } else if (b.idle <= 0) {
            b.idle = 0;
            b.idleDir = 0;
            activeIdleCount = Math.max(0, activeIdleCount - 1);
          }
        }

        // Tighter hover radial elevation around pointer
        let target = 0;
        if (pointer.active && !reduceQuery.matches) {
          const d = Math.hypot(b.cx - pointer.x, b.cy - pointer.y);
          if (d < radius) {
            const t = 1 - d / radius;
            target = t * t * (3 - 2 * t);
          }
        }

        const delta = target - b.elev;
        if (Math.abs(delta) > 0.004) {
          b.elev += delta * Math.min(1, dt * (delta > 0 ? 15 : 7));
        } else {
          b.elev = target;
        }

        // Spring-back scatter physics
        if (
          !reduceQuery.matches &&
          (Math.abs(b.ox) > 0.08 ||
            Math.abs(b.oy) > 0.08 ||
            Math.abs(b.vx) > 0.4 ||
            Math.abs(b.vy) > 0.4)
        ) {
          const ax = -springK * b.ox - damping * b.vx;
          const ay = -springK * b.oy - damping * b.vy;
          b.vx += ax * dt;
          b.vy += ay * dt;
          b.ox += b.vx * dt;
          b.oy += b.vy * dt;
        } else {
          b.ox = 0;
          b.oy = 0;
          b.vx = 0;
          b.vy = 0;
        }

        if (
          !reduceQuery.matches &&
          (Math.abs(b.rot) > 0.002 || Math.abs(b.vrot) > 0.02)
        ) {
          const arot = -rotSpringK * b.rot - rotDamping * b.vrot;
          b.vrot += arot * dt;
          b.rot += b.vrot * dt;
        } else {
          b.rot = 0;
          b.vrot = 0;
        }

        if (b.burst > 0.004) {
          b.burst = Math.max(0, b.burst - dt * 1.45);
        } else {
          b.burst = 0;
        }

        const idleSmooth = b.idle * b.idle * (3 - 2 * b.idle) * 0.58;
        const level = Math.max(b.elev, b.burst, idleSmooth);
        const displaced = Math.abs(b.ox) > 0.25 || Math.abs(b.oy) > 0.25;

        if (level > 0.03 || displaced) {
          lifted.push({
            block: b,
            level,
            isActive: b.elev >= idleSmooth || b.burst >= idleSmooth || displaced,
          });
          continue;
        }

        const half = blockSize / 2;
        ctx.globalAlpha = b.fade;
        roundedRect(b.cx - half, b.cy - half, blockSize, blockSize, 4);
        ctx.fillStyle = baseFill;
        ctx.fill();
        ctx.lineWidth = 0.75;
        ctx.strokeStyle = baseStroke;
        ctx.stroke();
      }

      lifted.sort((a, b) => a.level - b.level);
      for (let i = 0; i < lifted.length; i++) {
        const { block: b, level: e, isActive } = lifted[i];
        const size = blockSize * (1 + e * (isActive ? 0.08 : 0.03));
        const half = size / 2;
        const liftY = -e * (isActive ? 7.5 : 2.6);
        const px = b.cx + b.ox;
        const py = b.cy + b.oy + liftY;

        // Grounded drop shadow
        ctx.save();
        ctx.translate(b.cx + b.ox + 0.5, b.cy + b.oy + 2 + e * 3);
        if (b.rot !== 0) ctx.rotate(b.rot);
        roundedRect(-half, -half, size, size, 4);
        ctx.fillStyle = shadowColor;
        ctx.globalAlpha =
          Math.max(e, 0.2) *
          (isDark ? 0.48 : 0.32) *
          Math.min(1, b.fade + 0.35);
        ctx.fill();
        ctx.restore();

        // White illuminated elevated/scattered tile
        ctx.save();
        ctx.translate(px, py);
        if (b.rot !== 0) ctx.rotate(b.rot);
        ctx.globalAlpha = Math.min(1, b.fade + e * 0.55);
        roundedRect(-half, -half, size, size, 4.5);

        if (isDark) {
          const fillAlpha = isActive ? 0.22 + e * 0.68 : 0.14 + e * 0.34;
          const borderAlpha = isActive ? 0.36 + e * 0.6 : 0.24 + e * 0.46;
          ctx.fillStyle = `rgba(255, 255, 255, ${fillAlpha.toFixed(3)})`;
          ctx.fill();
          ctx.lineWidth = 0.9;
          ctx.strokeStyle = `rgba(255, 255, 255, ${borderAlpha.toFixed(3)})`;
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${(0.88 + e * 0.12).toFixed(3)})`;
          ctx.fill();
          ctx.lineWidth = isActive ? 1.15 : 0.85;
          ctx.strokeStyle = isActive
            ? `rgba(0, 0, 0, ${(0.15 + e * 0.3).toFixed(3)})`
            : `rgba(0, 0, 0, ${(0.1 + e * 0.18).toFixed(3)})`;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(-half + 4, -half + 1);
          ctx.lineTo(half - 4, -half + 1);
          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.85 * e).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.globalAlpha = 1;
    };

    let prev = performance.now();
    const tick = (now: number) => {
      rafId = 0;
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      if (!inView || document.hidden || reduceQuery.matches) return;
      drawFrame(dt);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && inView && !document.hidden && !reduceQuery.matches) {
        prev = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildGrid();
      if (!reduceQuery.matches) {
        for (let i = 0; i < 9; i++) {
          spawnIdlePulse();
        }
      }
      drawFrame(0.016);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reduceQuery.matches || !inView) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= -40 && x <= rect.width + 40 && y >= -40 && y <= rect.height + 40) {
        pointer.x = x;
        pointer.y = y;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reduceQuery.matches || !inView) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        triggerScatterBurst(x, y);
        startLoop();
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onVisibility = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden && inView) {
        startLoop();
      }
    };

    const onPaletteChange = () => {
      readTheme();
      drawFrame(0.016);
      if (reduceQuery.matches && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        startLoop();
      }
    };

    const meta = document.querySelector('meta[name="color-scheme"]');
    const metaObserver = new MutationObserver(onPaletteChange);
    if (meta) {
      metaObserver.observe(meta, { attributes: true, attributeFilter: ["content"] });
    }

    const viewObserver = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (!inView && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        } else if (inView) {
          startLoop();
        }
      },
      { threshold: 0.04 }
    );
    viewObserver.observe(canvas);

    readTheme();
    resize();
    startLoop();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    schemeQuery.addEventListener("change", onPaletteChange);
    reduceQuery.addEventListener("change", onPaletteChange);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      metaObserver.disconnect();
      viewObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      schemeQuery.removeEventListener("change", onPaletteChange);
      reduceQuery.removeEventListener("change", onPaletteChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
