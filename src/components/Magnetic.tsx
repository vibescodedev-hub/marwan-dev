"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface MagneticProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

export function Magnetic({
  children,
  strength = 5,
  className = "",
}: MagneticProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({
    tx: 0,
    ty: 0,
    cx: 0,
    cy: 0,
    rafId: 0,
    enabled: false,
  });

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointerQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    );

    const updateEnabled = () => {
      stateRef.current.enabled =
        !reduceQuery.matches && finePointerQuery.matches;
      if (!stateRef.current.enabled) {
        stateRef.current.tx = 0;
        stateRef.current.ty = 0;
        stateRef.current.cx = 0;
        stateRef.current.cy = 0;
        inner.style.transform = "";
      }
    };

    updateEnabled();
    reduceQuery.addEventListener("change", updateEnabled);
    finePointerQuery.addEventListener("change", updateEnabled);

    const animate = () => {
      const s = stateRef.current;
      s.cx += (s.tx - s.cx) * 0.18;
      s.cy += (s.ty - s.cy) * 0.18;

      if (Math.abs(s.tx - s.cx) < 0.04 && Math.abs(s.ty - s.cy) < 0.04) {
        s.cx = s.tx;
        s.cy = s.ty;
        inner.style.transform =
          s.cx === 0 && s.cy === 0
            ? ""
            : `translate3d(${s.cx.toFixed(2)}px, ${s.cy.toFixed(2)}px, 0)`;
        s.rafId = 0;
        return;
      }

      inner.style.transform = `translate3d(${s.cx.toFixed(2)}px, ${s.cy.toFixed(2)}px, 0)`;
      s.rafId = requestAnimationFrame(animate);
    };

    const schedule = () => {
      if (!stateRef.current.rafId) {
        stateRef.current.rafId = requestAnimationFrame(animate);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!stateRef.current.enabled) return;
      const rect = outer.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      stateRef.current.tx = Math.max(-1, Math.min(1, nx)) * strength;
      stateRef.current.ty = Math.max(-1, Math.min(1, ny)) * strength;
      schedule();
    };

    const onPointerLeave = () => {
      stateRef.current.tx = 0;
      stateRef.current.ty = 0;
      schedule();
    };

    outer.addEventListener("pointermove", onPointerMove, { passive: true });
    outer.addEventListener("pointerleave", onPointerLeave, { passive: true });

    return () => {
      if (stateRef.current.rafId) cancelAnimationFrame(stateRef.current.rafId);
      reduceQuery.removeEventListener("change", updateEnabled);
      finePointerQuery.removeEventListener("change", updateEnabled);
      outer.removeEventListener("pointermove", onPointerMove);
      outer.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [strength]);

  return (
    <div ref={outerRef} className={`inline-block ${className}`}>
      <div ref={innerRef} className="inline-flex">
        {children}
      </div>
    </div>
  );
}
