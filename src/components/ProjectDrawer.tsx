"use client";

import { useCallback, useEffect, useRef } from "react";
import {
  PROFILE,
  UI_COPY,
  type Lang,
  type ProjectItem,
} from "@/data/content";
import {
  ArrowSwap,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  GithubIcon,
  GlobeIcon,
} from "./Icons";
import { Magnetic } from "./Magnetic";

interface ProjectDrawerProps {
  project: ProjectItem | null;
  projects: ProjectItem[];
  direction: "next" | "prev" | "none";
  lang: Lang;
  onClose: () => void;
  onNavigate: (project: ProjectItem, dir: "next" | "prev") => void;
}

let cachedDisplayTransitionSupport: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (cachedDisplayTransitionSupport !== undefined) {
    return cachedDisplayTransitionSupport;
  }
  if (
    typeof window === "undefined" ||
    !window.CSS?.supports?.("transition-behavior", "allow-discrete") ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText =
    "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === "block";
  probe.remove();
  return cachedDisplayTransitionSupport;
}

function supportsTopLayerExit(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(window.CSS?.supports?.("overlay", "auto")) &&
    canTransitionDisplay()
  );
}

export function ProjectDrawer({
  project,
  projects,
  direction,
  lang,
  onClose,
  onNavigate,
}: ProjectDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closingRef = useRef(false);

  const currentIndex = project
    ? projects.findIndex((p) => p.id === project.id)
    : -1;

  const requestAnimatedClose = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open || closingRef.current) return;

    if (!supportsTopLayerExit()) {
      closingRef.current = true;
      dialog.setAttribute("data-closing", "");
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 1200)),
        ]);
      }
      if (!dialog.hasAttribute("data-closing")) {
        closingRef.current = false;
        return;
      }
      dialog.removeAttribute("data-closing");
      closingRef.current = false;
    }

    dialog.close();
  }, []);

  // Sync dialog open/closed state with selected project prop
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project) {
      dialog.removeAttribute("data-closing");
      closingRef.current = false;
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      void requestAnimatedClose();
    }
  }, [project, requestAnimatedClose]);

  // Native cancel routing + closedby="any" fallback for browsers without native support
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onCloseEvent = () => {
      dialog.returnValue = "";
      dialog.removeAttribute("data-closing");
      closingRef.current = false;
      onClose();
    };

    const onCancel = (e: Event) => {
      if (!supportsTopLayerExit()) {
        e.preventDefault();
        void requestAnimatedClose();
      }
    };

    dialog.addEventListener("close", onCloseEvent);
    dialog.addEventListener("cancel", onCancel);

    let cleanupPointerFallback: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      let pressedOutside = false;
      const onDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) {
          void requestAnimatedClose();
        }
        pressedOutside = false;
      };
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
      cleanupPointerFallback = () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", onCloseEvent);
      dialog.removeEventListener("cancel", onCancel);
      cleanupPointerFallback?.();
    };
  }, [onClose, requestAnimatedClose]);

  // Keyboard ArrowLeft / ArrowRight navigation while drawer is open
  useEffect(() => {
    if (!project || projects.length < 2) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        const next = projects[(currentIndex + 1) % projects.length];
        onNavigate(next, "next");
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const prev =
          projects[(currentIndex - 1 + projects.length) % projects.length];
        onNavigate(prev, "prev");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, projects, currentIndex, onNavigate]);

  const handlePrev = () => {
    if (projects.length < 2 || currentIndex < 0) return;
    const prev =
      projects[(currentIndex - 1 + projects.length) % projects.length];
    onNavigate(prev, "prev");
  };

  const handleNext = () => {
    if (projects.length < 2 || currentIndex < 0) return;
    const next = projects[(currentIndex + 1) % projects.length];
    onNavigate(next, "next");
  };

  const swapClass =
    direction === "next"
      ? "drawer-content-next"
      : direction === "prev"
      ? "drawer-content-prev"
      : "";

  return (
    <dialog
      ref={dialogRef}
      className="case-drawer"
      aria-labelledby="drawer-project-title"
      {...({ closedby: "any" } as Record<string, string>)}
    >
      {project && (
        <div className="flex min-h-full flex-col">
          {/* Sticky drawer toolbar */}
          <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[var(--rule)] bg-[var(--paper-elevated)]/92 px-6 py-4 backdrop-blur-md sm:px-8">
            <div className="flex items-center gap-3">
              <span className="font-mono-meta text-xs text-[var(--ink-subtle)]">
                {currentIndex + 1} {UI_COPY.drawerCounter[lang]}{" "}
                {projects.length}
              </span>
              {projects.length > 1 && (
                <div className="flex items-center gap-1 border-l border-[var(--rule)] pl-3">
                  <Magnetic strength={3}>
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label={UI_COPY.prevProject[lang]}
                      title={UI_COPY.prevProject[lang]}
                      className="ui-btn inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[var(--rule)] text-[var(--ink-muted)] hover:border-[var(--rule-strong)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
                    >
                      <ChevronLeftIcon className="h-4 w-4" />
                    </button>
                  </Magnetic>
                  <Magnetic strength={3}>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label={UI_COPY.nextProject[lang]}
                      title={UI_COPY.nextProject[lang]}
                      className="ui-btn inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[var(--rule)] text-[var(--ink-muted)] hover:border-[var(--rule-strong)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
                    >
                      <ChevronRightIcon className="h-4 w-4" />
                    </button>
                  </Magnetic>
                </div>
              )}
            </div>

            <Magnetic strength={3}>
              <button
                type="button"
                onClick={() => void requestAnimatedClose()}
                autoFocus
                className="ui-btn inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[var(--rule)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--rule-strong)] hover:bg-[var(--surface)]"
              >
                <CloseIcon className="h-3.5 w-3.5" />
                <span className="btn-label">{UI_COPY.closeLabel[lang]}</span>
              </button>
            </Magnetic>
          </div>

          {/* Animated project body */}
          <div
            key={project.id}
            className={`flex flex-1 flex-col p-6 sm:p-8 ${swapClass}`}
          >
            <div className="mb-6 space-y-2">
              <h1
                id="drawer-project-title"
                className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl"
              >
                {project.title}
              </h1>
              <p className="max-w-[54ch] text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
                {project.summary[lang]}
              </p>
            </div>

            {project.image && (
              <div className="mb-6 overflow-hidden rounded-xl border border-[var(--rule)] bg-[var(--surface)]">
                <img
                  src={project.image}
                  alt={project.title}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            )}

            <dl className="mb-6 grid grid-cols-3 gap-4 border-y border-[var(--rule)] py-4 text-xs">
              <div>
                <dt className="text-[var(--ink-subtle)]">
                  {UI_COPY.roleLabel[lang]}
                </dt>
                <dd className="mt-1 font-medium text-[var(--ink)]">
                  {project.role[lang]}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--ink-subtle)]">
                  {UI_COPY.statusLabel[lang]}
                </dt>
                <dd className="mt-1 font-medium text-[var(--ink)]">
                  {project.status[lang]}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--ink-subtle)]">
                  {UI_COPY.yearLabel[lang]}
                </dt>
                <dd className="font-mono-meta mt-1 font-medium text-[var(--ink)]">
                  {project.year}
                </dd>
              </div>
            </dl>

            <p className="mb-6 max-w-[60ch] text-sm leading-relaxed text-[var(--ink-muted)]">
              {project.description[lang]}
            </p>

            <div className="mb-6 space-y-3">
              <h2 className="text-xs font-semibold text-[var(--ink)]">
                {UI_COPY.highlightsLabel[lang]}
              </h2>
              <ul className="space-y-2.5 text-sm text-[var(--ink-muted)]">
                {project.highlights[lang].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      className="mt-0.5 shrink-0 font-mono-meta text-xs text-[var(--accent)]"
                      aria-hidden="true"
                    >
                      /
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mb-8 space-y-2.5">
              <h2 className="text-xs font-semibold text-[var(--ink)]">
                {UI_COPY.stackLabel[lang]}
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-[var(--rule)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-muted)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-[var(--rule)] pt-5">
              {project.liveUrl && (
                <Magnetic strength={4}>
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="ui-btn ui-btn-primary group inline-flex items-center gap-2 rounded-lg bg-[var(--ink)] px-4 py-2.5 text-sm font-medium text-[var(--paper)] hover:opacity-94"
                  >
                    <GlobeIcon className="h-4 w-4" />
                    <span className="btn-label">{UI_COPY.liveLabel[lang]}</span>
                    <ArrowSwap className="text-xs opacity-80" />
                  </a>
                </Magnetic>
              )}
              <Magnetic strength={4}>
                <a
                  href={project.repoUrl || PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ui-btn group inline-flex items-center gap-2 rounded-lg border border-[var(--rule)] bg-[var(--paper-elevated)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] hover:border-[var(--rule-strong)] hover:bg-[var(--surface)]"
                >
                  <GithubIcon className="h-4 w-4" />
                  <span className="btn-label">{UI_COPY.repoLabel[lang]}</span>
                  <ArrowSwap className="text-xs opacity-70" />
                </a>
              </Magnetic>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
