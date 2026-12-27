"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TECH_STACK_ROWS, UI_COPY, type Lang, type TechStackItem } from "@/data/content";
import { PauseIcon, PlayIcon } from "./Icons";
import { Magnetic } from "./Magnetic";

function TechLogo({ id }: { id: string }) {
  const cls = "h-6 w-6 sm:h-7 sm:w-7";
  switch (id) {
    case "typescript":
      return (
        <svg viewBox="0 0 24 24" className={cls} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="4" fill="#3178C6" />
          <path
            d="M6.2 10.6h5.6v1.5h-2v6.1H8.2v-6.1h-2v-1.5Zm6.6 5.9c.5.4 1.2.6 2 .6.9 0 1.4-.3 1.4-.8s-.4-.7-1.4-1l-.6-.2c-1.4-.4-2.2-1.1-2.2-2.2 0-1.4 1.1-2.4 2.9-2.4 1 0 1.9.3 2.5.8l-.8 1.2c-.5-.4-1.1-.6-1.7-.6-.7 0-1.2.3-1.2.7s.3.6 1.2.9l.6.2c1.6.5 2.4 1.2 2.4 2.4 0 1.5-1.2 2.4-3.1 2.4-1.2 0-2.2-.3-2.9-.9l.9-1.1Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "javascript":
      return (
        <svg viewBox="0 0 24 24" className={cls} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="4" fill="#F7DF1E" />
          <path
            d="M11.6 16.5c0 1.7-1 2.5-2.5 2.5-1 0-1.7-.4-2.2-1.1l1.2-.8c.2.4.5.6.9.6.5 0 .8-.2.8-1V11h1.8v5.5Zm1.7.1 1.3-.8c.3.5.7.9 1.4.9.6 0 1-.3 1-.7 0-.5-.4-.7-1.1-1l-.4-.2c-1.1-.5-1.8-1-1.8-2.2 0-1.1.9-2 2.2-2 1 0 1.7.3 2.2 1.2l-1.2.8c-.3-.5-.6-.7-1-.7-.5 0-.8.3-.8.6 0 .5.3.6 1 .9l.4.2c1.3.6 2 1.1 2 2.4 0 1.4-1.1 2.1-2.5 2.1-1.4 0-2.3-.7-2.7-1.5Z"
            fill="#111827"
          />
        </svg>
      );
    case "python":
      return (
        <svg viewBox="0 0 24 24" className={cls} aria-hidden="true">
          <path
            d="M11.9 2.5c-4.5 0-4.2 1.9-4.2 1.9v2h4.3v.6H6s-3-.3-3 4.3c0 4.6 2.6 4.4 2.6 4.4h1.6v-2.1s-.1-2.6 2.5-2.6h4.2s2.4 0 2.4-2.3V4.9s.4-2.4-4.4-2.4ZM9.6 4.3a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6Z"
            fill="#3776AB"
          />
          <path
            d="M12.1 21.5c4.5 0 4.2-1.9 4.2-1.9v-2H12v-.6h6s3 .3 3-4.3c0-4.6-2.6-4.4-2.6-4.4h-1.6v2.1s.1 2.6-2.5 2.6h-4.2s-2.4 0-2.4 2.3v3.8s-.4 2.4 4.4 2.4Zm2.3-1.8a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6Z"
            fill="#FFD43B"
          />
        </svg>
      );
    case "react":
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="2.1" fill="#38BDF8" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.7" stroke="#38BDF8" strokeWidth="1.4" />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.7"
            transform="rotate(60 12 12)"
            stroke="#38BDF8"
            strokeWidth="1.4"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.7"
            transform="rotate(120 12 12)"
            stroke="#38BDF8"
            strokeWidth="1.4"
          />
        </svg>
      );
    case "nextjs":
      return (
        <svg viewBox="0 0 24 24" className={cls} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="currentColor" />
          <path
            d="M8.8 16.5V7.7h1.4l5.8 8.3-1.1.8-4.7-6.8v6.5H8.8Zm6.1-8.8h1.3v6.2h-1.3V7.7Z"
            fill="var(--paper)"
          />
        </svg>
      );
    case "nodejs":
      return (
        <svg viewBox="0 0 24 24" className={cls} aria-hidden="true">
          <path
            d="M12 2.4 20.3 7.2v9.6L12 21.6 3.7 16.8V7.2L12 2.4Z"
            fill="none"
            stroke="#5FA04E"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M12 6.8l4.5 2.6v5.2L12 17.2l-4.5-2.6V9.4L12 6.8Z"
            fill="#5FA04E"
            opacity="0.88"
          />
        </svg>
      );
    case "tailwind":
      return (
        <svg viewBox="0 0 24 24" className={cls} aria-hidden="true">
          <path
            d="M12 5.5c-2.6 0-4.2 1.3-4.9 3.9 1-1.3 2.1-1.8 3.4-1.5.7.2 1.3.7 1.9 1.3 1 1 2.1 2.1 4.5 2.1 2.6 0 4.2-1.3 4.9-3.9-1 1.3-2.1 1.8-3.4 1.5-.7-.2-1.3-.7-1.9-1.3-1-1-2.1-2.1-4.5-2.1ZM7.1 12.6c-2.6 0-4.2 1.3-4.9 3.9 1-1.3 2.1-1.8 3.4-1.5.7.2 1.3.7 1.9 1.3 1 1 2.1 2.1 4.5 2.1 2.6 0 4.2-1.3 4.9-3.9-1 1.3-2.1 1.8-3.4 1.5-.7-.2-1.3-.7-1.9-1.3-1-1-2.1-2.1-4.5-2.1Z"
            fill="#06B6D4"
          />
        </svg>
      );
    case "postgresql":
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <path
            d="M12 4.5c-4.2 0-7.5 2.7-7.5 6.4 0 2.6 1.5 4.7 3.7 5.7-.3 1.5-.1 2.9 1 2.9 1.1 0 1.4-1 1.5-2h2.6c.1 1 .4 2 1.5 2 1.1 0 1.3-1.4 1-2.9 2.2-1 3.7-3.1 3.7-5.7 0-3.7-3.3-6.4-7.5-6.4Z"
            stroke="#336791"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <circle cx="9.6" cy="10.2" r="1" fill="#336791" />
          <circle cx="14.4" cy="10.2" r="1" fill="#336791" />
          <path d="M12 11.4v3.4" stroke="#336791" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "webgl":
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="4.2" fill="var(--ink)" />
          <ellipse cx="12" cy="12" rx="10" ry="3.3" transform="rotate(-18 12 12)" stroke="#F59E0B" strokeWidth="1.5" />
          <ellipse cx="12" cy="12" rx="7.2" ry="2.2" transform="rotate(-18 12 12)" stroke="#FDE68A" strokeWidth="1.2" opacity="0.85" />
        </svg>
      );
    case "owasp":
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <path
            d="M12 2.8l7.5 3.1v5.7c0 4.6-3.1 8-7.5 9.6-4.4-1.6-7.5-5-7.5-9.6V5.9L12 2.8Z"
            fill="currentColor"
            opacity="0.12"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M8.8 11.8l2.2 2.2 4.3-4.3"
            stroke="#38BDF8"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "docker":
      return (
        <svg viewBox="0 0 24 24" className={cls} aria-hidden="true">
          <g fill="#2496ED">
            <rect x="4" y="10.2" width="2.8" height="2.4" rx="0.3" />
            <rect x="7.4" y="10.2" width="2.8" height="2.4" rx="0.3" />
            <rect x="10.8" y="10.2" width="2.8" height="2.4" rx="0.3" />
            <rect x="7.4" y="7.2" width="2.8" height="2.4" rx="0.3" />
            <rect x="10.8" y="7.2" width="2.8" height="2.4" rx="0.3" />
            <rect x="14.2" y="10.2" width="2.8" height="2.4" rx="0.3" />
            <path d="M2.6 13.4h15.2c1.1 0 2.1-.6 2.7-1.6.5.2 1.2.2 1.6-.1-.2 2.8-2.1 6.1-7.4 6.1-5.8 0-11.2-1.4-12.1-4.4Z" />
          </g>
        </svg>
      );
    case "arch":
      return (
        <svg viewBox="0 0 24 24" className={cls} aria-hidden="true">
          <path
            d="M12 2.8c-1.4 3.4-2.5 5.6-4.2 8.7 1 .6 2 1.3 2.9 1.7-1-.6-1.9-1.1-3-1.6C5.9 14.9 4.5 17.5 3 21c3.2-1.9 5.9-3.1 8.4-3.6-.1-.5-.2-1-.2-1.6 0-1.6.8-2.8 1.8-2.8s1.8 1.2 1.8 2.8c0 .6-.1 1.1-.2 1.6 2.5.5 5.2 1.7 8.4 3.6-1.1-2.5-2.1-4.5-3.4-6.9-1 .4-1.9.9-2.8 1.4.9-.5 1.9-1 2.7-1.5C16.9 9.5 14.6 5.9 12 2.8Z"
            fill="#1793D1"
          />
        </svg>
      );
    case "kali":
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <path
            d="M4.5 15.8c3.6-.8 6.8-3.8 9.2-7.8 1.5-2.5 3.6-3.7 5.8-3.2-2.2 1.2-3.5 3.4-4 6 2-1.1 3.7-1 5-.2-2.5.6-4.4 2.2-5.4 4.2 1.3.4 2.4 1.2 3.1 2.3-2.6-.5-5-.2-7.2 1.1-1.9 1.1-4.2 1-6.5-.2 1.8-.3 3.2-1 4.4-2.1-1.5.1-3-.1-4.4-.1Z"
            stroke="#557C94"
            strokeWidth="1.55"
            strokeLinejoin="round"
            fill="#557C94"
            fillOpacity="0.22"
          />
        </svg>
      );
    case "prisma":
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <path
            d="M12.2 3 4.8 16.5l4.9 4.5 9.5-3.6L12.2 3Zm0 3.3 4.8 9.8-6.4 2.4 1.6-12.2Z"
            fill="currentColor"
          />
        </svg>
      );
    case "supabase":
      return (
        <svg viewBox="0 0 24 24" className={cls} aria-hidden="true">
          <path d="M13.3 2.5 4.2 13.7h7.3l-.8 7.8 9.1-11.2h-7.3l.8-7.8Z" fill="#3ECF8E" />
        </svg>
      );
    case "sqlite":
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <ellipse cx="12" cy="6.5" rx="7" ry="2.8" stroke="#003B57" strokeWidth="1.6" fill="#0F80CC" fillOpacity="0.24" />
          <path d="M5 6.5v11c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-11" stroke="#0F80CC" strokeWidth="1.6" />
          <path d="M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8" stroke="#0F80CC" strokeWidth="1.5" />
        </svg>
      );
    case "threejs":
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <path d="M4.5 5.2 19.5 9.6 8.3 20.2 4.5 5.2Z" stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round" />
          <path d="M12 7.4 6.4 12.7l7.5 2.2L12 7.4Z" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className={cls} aria-hidden="true">
          <path
            d="M21 11.2 12.8 3a1.2 1.2 0 0 0-1.6 0L9.4 4.8l2.2 2.2a1.4 1.4 0 0 1 1.7 1.7l2.1 2.1a1.4 1.4 0 1 1-.8.8l-2-2v5a1.4 1.4 0 1 1-1.1 0V9.5a1.4 1.4 0 0 1-.8-1.8L8.5 5.6 3 11.2a1.2 1.2 0 0 0 0 1.6L11.2 21a1.2 1.2 0 0 0 1.6 0l8.2-8.2a1.2 1.2 0 0 0 0-1.6Z"
            fill="#F05032"
          />
        </svg>
      );
  }
}

interface OrbitRowProps {
  items: TechStackItem[];
  speed: number;
  initialOffset: number;
  globalPaused: boolean;
}

function OrbitRow({ items, speed, initialOffset, globalPaused }: OrbitRowProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const seqRef = useRef<HTMLDivElement>(null);
  const tooltipTimerRef = useRef<number | null>(null);
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const stateRef = useRef({
    offset: initialOffset,
    seqWidth: 0,
    velocity: speed,
    inertia: 0,
    hovered: false,
    dragging: false,
    lastX: 0,
    lastTime: 0,
    dragVel: 0,
    paused: globalPaused,
    inView: true,
    rafId: 0,
  });

  useEffect(() => {
    stateRef.current.paused = globalPaused;
  }, [globalPaused]);

  const clearTooltipTimer = useCallback(() => {
    if (tooltipTimerRef.current !== null) {
      window.clearTimeout(tooltipTimerRef.current);
      tooltipTimerRef.current = null;
    }
  }, []);

  const showTooltipFor5s = useCallback(
    (key: string) => {
      clearTooltipTimer();
      setActiveKey(key);
      tooltipTimerRef.current = window.setTimeout(() => {
        setActiveKey(null);
        tooltipTimerRef.current = null;
      }, 5000);
    },
    [clearTooltipTimer]
  );

  const hideTooltip = useCallback(
    (key: string) => {
      clearTooltipTimer();
      setActiveKey((prev) => (prev === key ? null : prev));
    },
    [clearTooltipTimer]
  );

  useEffect(() => {
    return () => clearTooltipTimer();
  }, [clearTooltipTimer]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const seq = seqRef.current;
    if (!viewport || !track || !seq) return;

    const s = stateRef.current;

    const measure = () => {
      s.seqWidth = Math.max(1, seq.offsetWidth);
      if (s.offset >= s.seqWidth || s.offset < 0) {
        s.offset = ((s.offset % s.seqWidth) + s.seqWidth) % s.seqWidth;
      }
      track.style.transform = `translate3d(${-s.offset.toFixed(2)}px, 0, 0)`;
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(seq);

    const viewObserver = new IntersectionObserver(
      (entries) => {
        s.inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    viewObserver.observe(viewport);

    let prev = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;

      if (s.inView && !document.hidden) {
        if (s.dragging) {
          track.style.transform = `translate3d(${-s.offset.toFixed(2)}px, 0, 0)`;
        } else {
          const targetSpeed = s.paused || s.hovered ? 0 : speed;
          s.velocity += (targetSpeed - s.velocity) * Math.min(1, dt * 5.5);

          s.inertia *= Math.pow(0.08, dt);
          if (Math.abs(s.inertia) < 0.8) s.inertia = 0;

          const totalDelta = (s.velocity + s.inertia) * dt;
          if (Math.abs(totalDelta) > 0.001) {
            s.offset = ((s.offset + totalDelta) % s.seqWidth + s.seqWidth) % s.seqWidth;
            track.style.transform = `translate3d(${-s.offset.toFixed(2)}px, 0, 0)`;
          }
        }
      }

      s.rafId = requestAnimationFrame(loop);
    };

    s.rafId = requestAnimationFrame(loop);

    return () => {
      if (s.rafId) cancelAnimationFrame(s.rafId);
      ro.disconnect();
      viewObserver.disconnect();
    };
  }, [speed]);

  const onRowPointerEnter = () => {
    stateRef.current.hovered = true;
  };

  const onRowPointerLeave = () => {
    stateRef.current.hovered = false;
    clearTooltipTimer();
    setActiveKey(null);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    s.dragging = true;
    s.lastX = e.clientX;
    s.lastTime = performance.now();
    s.dragVel = 0;
    s.inertia = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    if (!s.dragging || s.seqWidth <= 0) return;
    const now = performance.now();
    const dx = e.clientX - s.lastX;
    const dt = Math.max(0.004, (now - s.lastTime) / 1000);
    s.lastX = e.clientX;
    s.lastTime = now;
    s.offset = ((s.offset - dx) % s.seqWidth + s.seqWidth) % s.seqWidth;
    s.dragVel = Math.max(-750, Math.min(750, -dx / dt));
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    if (!s.dragging) return;
    s.dragging = false;
    s.inertia = s.dragVel * 0.55;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const renderGroup = (copyIndex: number) => (
    <div
      key={copyIndex}
      ref={copyIndex === 0 ? seqRef : undefined}
      aria-hidden={copyIndex > 0 ? true : undefined}
      className="flex shrink-0 items-center gap-4 pr-4 sm:gap-6 sm:pr-6"
    >
      {items.map((item) => {
        const key = `${copyIndex}-${item.id}`;
        const isTooltipVisible = activeKey === key;
        return (
          <div
            key={key}
            role={copyIndex === 0 ? "img" : undefined}
            aria-label={copyIndex === 0 ? item.name : undefined}
            tabIndex={copyIndex === 0 ? 0 : -1}
            onPointerEnter={() => showTooltipFor5s(key)}
            onPointerLeave={() => hideTooltip(key)}
            onFocus={() => showTooltipFor5s(key)}
            onBlur={() => hideTooltip(key)}
            className="orbit-medallion flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[var(--rule)] bg-[var(--paper-elevated)] text-[var(--ink)] select-none focus-visible:outline-offset-4 sm:h-16 sm:w-16"
          >
            <span className="orbit-medallion-ring" aria-hidden="true" />
            <TechLogo id={item.id} />
            {isTooltipVisible && (
              <span className="orbit-tooltip" role="tooltip">
                {item.name}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      ref={viewportRef}
      onPointerEnter={onRowPointerEnter}
      onPointerLeave={onRowPointerLeave}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={`orbit-row orbit-mask cursor-grab overflow-hidden pt-11 pb-3 touch-pan-y active:cursor-grabbing ${
        globalPaused ? "" : "orbit-running"
      }`}
    >
      <div
        ref={trackRef}
        className="flex w-max items-center will-change-transform"
      >
        {renderGroup(0)}
        {renderGroup(1)}
        {renderGroup(2)}
      </div>
    </div>
  );
}

export function TechStackOrbit({ lang }: { lang: Lang }) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceQuery.matches) setPaused(true);
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setPaused(true);
    };
    reduceQuery.addEventListener("change", onChange);
    return () => reduceQuery.removeEventListener("change", onChange);
  }, []);

  return (
    <section
      id="stack"
      className="border-t border-[var(--rule)] py-16 sm:py-20"
      aria-label={UI_COPY.techStackTitle[lang]}
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {UI_COPY.techStackTitle[lang]}
          </h2>

          <Magnetic strength={4}>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="ui-btn inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--rule)] bg-[var(--paper-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] hover:border-[var(--rule-strong)] hover:bg-[var(--surface)]"
            >
              {paused ? (
                <PlayIcon className="h-3.5 w-3.5" />
              ) : (
                <PauseIcon className="h-3.5 w-3.5" />
              )}
              <span className="btn-label">
                {paused ? UI_COPY.playOrbit[lang] : UI_COPY.pauseOrbit[lang]}
              </span>
            </button>
          </Magnetic>
        </div>

        <div className="space-y-1">
          <OrbitRow
            items={TECH_STACK_ROWS[0]}
            speed={38}
            initialOffset={0}
            globalPaused={paused}
          />
          <OrbitRow
            items={TECH_STACK_ROWS[1]}
            speed={28}
            initialOffset={42}
            globalPaused={paused}
          />
        </div>
      </div>
    </section>
  );
}
