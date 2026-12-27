"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { UI_COPY, type Lang, type ProjectItem } from "@/data/content";
import { ArrowSwap } from "./Icons";

interface ProjectCarouselProps {
  projects: ProjectItem[];
  lang: Lang;
  drawerOpen: boolean;
  onSelect: (project: ProjectItem) => void;
}

const AUTO_INTERVAL_MS = 5000;

function getRelativeOffset(index: number, active: number, total: number): number {
  if (total <= 1) return 0;
  if (total === 2) {
    return index === active ? 0 : active === 0 ? 1 : -1;
  }
  let diff = index - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export function ProjectCarousel({
  projects,
  lang,
  drawerOpen,
  onSelect,
}: ProjectCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [inView, setInView] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [progressKey, setProgressKey] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragStartXRef = useRef(0);
  const dragOffsetRef = useRef(0);
  const didDragRef = useRef(false);
  const wheelLockRef = useRef(0);

  const total = projects.length;
  const safeActive = total > 0 ? activeIndex % total : 0;

  useEffect(() => {
    setActiveIndex(0);
    setProgressKey((k) => k + 1);
  }, [total]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const obs = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.12 }
    );
    obs.observe(stage);
    return () => obs.disconnect();
  }, []);

  const goTo = useCallback(
    (nextIndex: number) => {
      if (total <= 1) return;
      const wrapped = ((nextIndex % total) + total) % total;
      setActiveIndex(wrapped);
      setProgressKey((k) => k + 1);
    },
    [total]
  );

  // Auto-slide turn by turn when idle, visible, and drawer is closed
  useEffect(() => {
    if (total <= 1 || hovered || dragging || drawerOpen || !inView || reducedMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setActiveIndex((prev) => (prev + 1) % total);
      setProgressKey((k) => k + 1);
    }, AUTO_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [total, hovered, dragging, drawerOpen, inView, reducedMotion, progressKey]);

  const setDragCssOffset = (px: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.style.setProperty("--drag-x", `${px.toFixed(1)}px`);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (total <= 1) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragStartXRef.current = e.clientX;
    dragOffsetRef.current = 0;
    didDragRef.current = false;
    setDragging(true);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartXRef.current;
    dragOffsetRef.current = dx;
    if (Math.abs(dx) > 8) {
      if (!didDragRef.current) {
        didDragRef.current = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore capture failures on synthetic events
        }
      }
      setDragCssOffset(dx * 0.85);
    }
  };

  const finishDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = dragOffsetRef.current;
    const wasDrag = didDragRef.current;
    setDragging(false);
    setDragCssOffset(0);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (wasDrag) {
      if (dx <= -52) {
        goTo(safeActive + 1);
      } else if (dx >= 52) {
        goTo(safeActive - 1);
      }
      window.setTimeout(() => {
        didDragRef.current = false;
      }, 0);
    }
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (total <= 1) return;
    const absX = Math.abs(e.deltaX);
    const absY = Math.abs(e.deltaY);
    if (absX < 24 || absX <= absY) return;
    const now = performance.now();
    if (now - wheelLockRef.current < 460) return;
    wheelLockRef.current = now;
    if (e.deltaX > 0) goTo(safeActive + 1);
    else goTo(safeActive - 1);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (total <= 1) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(safeActive + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(safeActive - 1);
    }
  };

  const onCardPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const surface = e.currentTarget.querySelector<HTMLElement>(
      ".editorial-card-surface"
    );
    if (!surface) return;
    const rect = surface.getBoundingClientRect();
    surface.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(1)}px`);
    surface.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(1)}px`);
  };

  const handleCardClick = (
    project: ProjectItem,
    index: number,
    isActive: boolean
  ) => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    if (isActive) {
      onSelect(project);
    } else {
      goTo(index);
    }
  };

  if (total === 0) return null;

  const isAutoPlaying =
    total > 1 && !hovered && !dragging && !drawerOpen && inView && !reducedMotion;

  return (
    <div
      ref={stageRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={UI_COPY.workTitle[lang]}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onWheel={onWheel}
      onKeyDown={onKeyDown}
      className={`carousel-stage relative overflow-hidden py-3 touch-pan-y select-none ${
        total > 1 ? "cursor-grab active:cursor-grabbing" : ""
      } ${dragging ? "carousel-dragging" : ""}`}
      style={{ ["--drag-x" as string]: "0px" }}
    >
      {/* Track height established by invisible clone-free grid stacking */}
      <div className="relative mx-auto flex w-full max-w-5xl items-stretch justify-center px-5 sm:px-8">
        <div
          className={`relative w-full ${
            total === 1
              ? "max-w-4xl"
              : "w-[88%] sm:w-[80%] lg:w-[76%]"
          }`}
        >
          {/* Invisible sizing spacer matching active project layout */}
          <div className="pointer-events-none invisible" aria-hidden="true">
            <div className="grid md:grid-cols-[1.12fr_1fr]">
              <div className="aspect-[16/10] w-full md:aspect-auto md:min-h-[340px]" />
              <div className="min-h-[255px] p-5 sm:p-7 md:min-h-[340px]" />
            </div>
          </div>

          {projects.map((project, index) => {
            const offset = getRelativeOffset(index, safeActive, total);
            const isActive = offset === 0;
            const isAdjacent = Math.abs(offset) === 1;
            const isVisible = isActive || isAdjacent;

            const shiftPct = offset * 104;
            const scaleVal = isActive ? 1 : 0.94;
            const opacityVal = isActive ? 1 : isAdjacent ? 0.44 : 0;

            return (
              <div
                key={project.id}
                aria-hidden={!isVisible ? true : undefined}
                style={{
                  transform: `translate3d(calc(${shiftPct}% + var(--drag-x, 0px)), 0, 0) scale(${scaleVal})`,
                  opacity: opacityVal,
                  zIndex: isActive ? 20 : isAdjacent ? 10 : 0,
                  pointerEvents: isVisible ? "auto" : "none",
                }}
                className="carousel-slide absolute inset-0"
              >
                <button
                  type="button"
                  onClick={() => handleCardClick(project, index, isActive)}
                  onPointerMove={isActive ? onCardPointerMove : undefined}
                  tabIndex={isVisible ? 0 : -1}
                  aria-label={
                    isActive
                      ? `${project.title} — ${UI_COPY.openCaseStudy[lang]}`
                      : project.title
                  }
                  className={`editorial-card group h-full w-full focus-visible:outline-offset-4 ${
                    isActive ? "cursor-pointer" : "cursor-pointer"
                  }`}
                >
                  <div className="editorial-card-surface grid h-full overflow-hidden md:grid-cols-[1.12fr_1fr]">
                    {/* Auto-slide hairline turn progress along active card top edge */}
                    {isActive && total > 1 && !reducedMotion && (
                      <span
                        key={progressKey}
                        aria-hidden="true"
                        className="carousel-progress-bar"
                        style={{
                          animationPlayState: isAutoPlaying
                            ? "running"
                            : "paused",
                        }}
                      />
                    )}

                    {/* Cover Media */}
                    {project.image && (
                      <div className="editorial-card-media relative z-10 aspect-[16/10] w-full overflow-hidden border-b border-[var(--rule)] bg-[var(--surface)] md:aspect-auto md:h-full md:border-r md:border-b-0">
                        <img
                          src={project.image}
                          alt={project.title}
                          draggable={false}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}

                    {/* Editorial Card Body */}
                    <div className="relative z-10 flex flex-col justify-between gap-4 p-5 text-left sm:p-7">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3 text-xs text-[var(--ink-subtle)]">
                          <span className="font-medium text-[var(--ink)]">
                            {project.status[lang]}
                          </span>
                          <span className="font-mono-meta">{project.year}</span>
                        </div>

                        <div className="space-y-1.5">
                          <h3 className="text-xl font-semibold tracking-tight text-[var(--ink)] transition-colors group-hover:text-[var(--accent)] sm:text-2xl">
                            {project.title}
                          </h3>
                          <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                            {project.summary[lang]}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {project.stack.slice(0, 4).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md bg-[var(--surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-muted)]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-[var(--rule)] pt-4 text-xs font-medium text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                        <span>{UI_COPY.openCaseStudy[lang]}</span>
                        <ArrowSwap className="text-sm" />
                      </div>
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
