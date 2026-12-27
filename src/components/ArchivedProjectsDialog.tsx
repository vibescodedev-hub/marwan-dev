"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  ARCHIVED_PROJECTS,
  UI_COPY,
  type Lang,
  type ProjectItem,
} from "@/data/content";
import {
  ArchiveIcon,
  ArrowSwap,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
} from "./Icons";
import { Magnetic } from "./Magnetic";

interface ArchivedProjectsDialogProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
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

export function ArchivedProjectsDialog({
  open,
  lang,
  onClose,
}: ArchivedProjectsDialogProps) {
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [direction, setDirection] = useState<"next" | "prev" | "none">("none");

  const dialogRef = useRef<HTMLDialogElement>(null);
  const closingRef = useRef(false);

  const currentIndex = activeProject
    ? ARCHIVED_PROJECTS.findIndex((p) => p.id === activeProject.id)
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

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      dialog.removeAttribute("data-closing");
      closingRef.current = false;
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      void requestAnimatedClose();
    }
  }, [open, requestAnimatedClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onCloseEvent = () => {
      dialog.returnValue = "";
      dialog.removeAttribute("data-closing");
      closingRef.current = false;
      setActiveProject(null);
      setDirection("none");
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

  useEffect(() => {
    if (!open || !activeProject || ARCHIVED_PROJECTS.length < 2) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setDirection("next");
        setActiveProject(
          ARCHIVED_PROJECTS[(currentIndex + 1) % ARCHIVED_PROJECTS.length]
        );
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setDirection("prev");
        setActiveProject(
          ARCHIVED_PROJECTS[
            (currentIndex - 1 + ARCHIVED_PROJECTS.length) %
              ARCHIVED_PROJECTS.length
          ]
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, activeProject, currentIndex]);

  const handlePrev = () => {
    if (ARCHIVED_PROJECTS.length < 2 || currentIndex < 0) return;
    setDirection("prev");
    setActiveProject(
      ARCHIVED_PROJECTS[
        (currentIndex - 1 + ARCHIVED_PROJECTS.length) % ARCHIVED_PROJECTS.length
      ]
    );
  };

  const handleNext = () => {
    if (ARCHIVED_PROJECTS.length < 2 || currentIndex < 0) return;
    setDirection("next");
    setActiveProject(
      ARCHIVED_PROJECTS[(currentIndex + 1) % ARCHIVED_PROJECTS.length]
    );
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

  const swapClass =
    direction === "next"
      ? "drawer-content-next"
      : direction === "prev"
      ? "drawer-content-prev"
      : "";

  return (
    <dialog
      ref={dialogRef}
      className="case-drawer case-drawer-wide"
      aria-labelledby="archived-dialog-title"
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <div className="flex min-h-full flex-col">
        {/* Sticky toolbar */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[var(--rule)] bg-[var(--paper-elevated)]/92 px-6 py-4 backdrop-blur-md sm:px-8">
          {activeProject ? (
            <div className="flex items-center gap-3">
              <Magnetic strength={3}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveProject(null);
                    setDirection("none");
                  }}
                  className="ui-btn inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[var(--rule)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--rule-strong)] hover:bg-[var(--surface)]"
                >
                  <ChevronLeftIcon className="h-3.5 w-3.5" />
                  <span className="btn-label">
                    {UI_COPY.backToArchive[lang]}
                  </span>
                </button>
              </Magnetic>
              <span className="font-mono-meta hidden text-xs text-[var(--ink-subtle)] sm:inline">
                {currentIndex + 1} {UI_COPY.drawerCounter[lang]}{" "}
                {ARCHIVED_PROJECTS.length}
              </span>
              <div className="flex items-center gap-1 border-l border-[var(--rule)] pl-3">
                <Magnetic strength={3}>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label={UI_COPY.prevProject[lang]}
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
                    className="ui-btn inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[var(--rule)] text-[var(--ink-muted)] hover:border-[var(--rule-strong)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
                  >
                    <ChevronRightIcon className="h-4 w-4" />
                  </button>
                </Magnetic>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <ArchiveIcon className="h-4 w-4 text-[var(--ink-muted)]" />
              <span className="text-sm font-semibold tracking-tight text-[var(--ink)]">
                {UI_COPY.archivedProjectsTitle[lang]}
              </span>
              <span className="font-mono-meta text-xs text-[var(--ink-subtle)]">
                {ARCHIVED_PROJECTS.length} {UI_COPY.workCount[lang]}
              </span>
            </div>
          )}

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

        {/* Body: List view or Detail view */}
        {!activeProject ? (
          <div className="flex flex-1 flex-col gap-6 p-6 sm:p-8">
            <div className="space-y-1.5">
              <h2
                id="archived-dialog-title"
                className="text-2xl font-semibold tracking-tight text-[var(--ink)]"
              >
                {UI_COPY.archivedProjectsTitle[lang]}
              </h2>
              <p className="max-w-[60ch] text-sm leading-relaxed text-[var(--ink-muted)]">
                {UI_COPY.archivedProjectsNote[lang]}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {ARCHIVED_PROJECTS.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => {
                    setDirection("none");
                    setActiveProject(project);
                  }}
                  onPointerMove={onCardPointerMove}
                  className="editorial-card group h-full w-full focus-visible:outline-offset-4"
                >
                  <div className="editorial-card-surface flex h-full flex-col overflow-hidden">
                    {project.image && (
                      <div className="editorial-card-media relative z-10 aspect-[16/10] w-full overflow-hidden border-b border-[var(--rule)] bg-[var(--surface)]">
                        <img
                          src={project.image}
                          alt={project.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}

                    <div className="relative z-10 flex flex-1 flex-col justify-between gap-3.5 p-4 text-left sm:p-5">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-3 text-xs text-[var(--ink-subtle)]">
                          <span className="font-medium text-[var(--ink)]">
                            {project.status[lang]}
                          </span>
                          <span className="font-mono-meta">{project.year}</span>
                        </div>

                        <h3 className="text-base font-semibold tracking-tight text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                          {project.title}
                        </h3>

                        <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                          {project.summary[lang]}
                        </p>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {project.stack.slice(0, 3).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md bg-[var(--surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-muted)]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-[var(--rule)] pt-3 text-xs font-medium text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                        <span>{UI_COPY.openCaseStudy[lang]}</span>
                        <ArrowSwap className="text-xs" />
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div
            key={activeProject.id}
            className={`flex flex-1 flex-col p-6 sm:p-8 ${swapClass}`}
          >
            <div className="mb-6 space-y-2">
              <h2
                id="archived-dialog-title"
                className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl"
              >
                {activeProject.title}
              </h2>
              <p className="max-w-[58ch] text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
                {activeProject.summary[lang]}
              </p>
            </div>

            {activeProject.image && (
              <div className="mb-6 overflow-hidden rounded-xl border border-[var(--rule)] bg-[var(--surface)]">
                <img
                  src={activeProject.image}
                  alt={activeProject.title}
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
                  {activeProject.role[lang]}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--ink-subtle)]">
                  {UI_COPY.statusLabel[lang]}
                </dt>
                <dd className="mt-1 font-medium text-[var(--ink)]">
                  {activeProject.status[lang]}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--ink-subtle)]">
                  {UI_COPY.yearLabel[lang]}
                </dt>
                <dd className="font-mono-meta mt-1 font-medium text-[var(--ink)]">
                  {activeProject.year}
                </dd>
              </div>
            </dl>

            <p className="mb-6 max-w-[62ch] text-sm leading-relaxed text-[var(--ink-muted)]">
              {activeProject.description[lang]}
            </p>

            <div className="mb-6 space-y-3">
              <h3 className="text-xs font-semibold text-[var(--ink)]">
                {UI_COPY.highlightsLabel[lang]}
              </h3>
              <ul className="space-y-2.5 text-sm text-[var(--ink-muted)]">
                {activeProject.highlights[lang].map((item, idx) => (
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

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-[var(--ink)]">
                {UI_COPY.stackLabel[lang]}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {activeProject.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-[var(--rule)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-muted)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
