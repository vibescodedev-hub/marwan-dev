"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  CERTIFICATES,
  UI_COPY,
  type CertificateItem,
  type Lang,
} from "@/data/content";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  ExpandIcon,
} from "./Icons";
import { Magnetic } from "./Magnetic";

interface CertificatesSectionProps {
  lang: Lang;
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

export function CertificatesSection({ lang }: CertificatesSectionProps) {
  const [selected, setSelected] = useState<CertificateItem | null>(null);
  const [direction, setDirection] = useState<"next" | "prev" | "none">("none");

  const dialogRef = useRef<HTMLDialogElement>(null);
  const closingRef = useRef(false);

  const currentIndex = selected
    ? CERTIFICATES.findIndex((c) => c.id === selected.id)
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

    if (selected) {
      dialog.removeAttribute("data-closing");
      closingRef.current = false;
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      void requestAnimatedClose();
    }
  }, [selected, requestAnimatedClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onCloseEvent = () => {
      dialog.returnValue = "";
      dialog.removeAttribute("data-closing");
      closingRef.current = false;
      setSelected(null);
      setDirection("none");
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
  }, [requestAnimatedClose]);

  useEffect(() => {
    if (!selected || CERTIFICATES.length < 2) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setDirection("next");
        setSelected(CERTIFICATES[(currentIndex + 1) % CERTIFICATES.length]);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setDirection("prev");
        setSelected(
          CERTIFICATES[
            (currentIndex - 1 + CERTIFICATES.length) % CERTIFICATES.length
          ]
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected, currentIndex]);

  const handlePrev = () => {
    if (CERTIFICATES.length < 2 || currentIndex < 0) return;
    setDirection("prev");
    setSelected(
      CERTIFICATES[
        (currentIndex - 1 + CERTIFICATES.length) % CERTIFICATES.length
      ]
    );
  };

  const handleNext = () => {
    if (CERTIFICATES.length < 2 || currentIndex < 0) return;
    setDirection("next");
    setSelected(CERTIFICATES[(currentIndex + 1) % CERTIFICATES.length]);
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
    <section
      id="certificates"
      className="mx-auto max-w-5xl border-t border-[var(--rule)] px-5 py-16 sm:px-8 sm:py-22"
    >
      <div className="reveal-item mb-10 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {UI_COPY.certificatesTitle[lang]}
          </h2>
          <p className="text-sm text-[var(--ink-muted)]">
            {UI_COPY.certificatesSubtitle[lang]}
          </p>
        </div>
        <p className="font-mono-meta text-xs text-[var(--ink-subtle)]">
          {CERTIFICATES.length} {UI_COPY.certificatesCount[lang]}
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {CERTIFICATES.map((cert, idx) => (
          <div
            key={cert.id}
            style={{ ["--reveal-delay" as string]: `${idx * 60}ms` }}
            className="reveal-item"
          >
            <button
              type="button"
              onClick={() => {
                setDirection("none");
                setSelected(cert);
              }}
              onPointerMove={onCardPointerMove}
              aria-label={`${cert.title[lang]} — ${UI_COPY.viewCertificate[lang]}`}
              className="editorial-card group h-full w-full focus-visible:outline-offset-4"
            >
              <div className="editorial-card-surface flex h-full flex-col overflow-hidden">
                <div className="editorial-card-media relative z-10 aspect-[16/11] w-full overflow-hidden border-b border-[var(--rule)] bg-[var(--surface)]">
                  <img
                    src={cert.image}
                    alt={cert.title[lang]}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="relative z-10 flex flex-1 flex-col justify-between gap-4 p-5 text-left">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3 text-xs text-[var(--ink-subtle)]">
                      <span className="font-medium text-[var(--ink)]">
                        {cert.issuer}
                      </span>
                      <span className="font-mono-meta">{cert.year}</span>
                    </div>

                    <h3 className="text-base font-semibold leading-snug tracking-tight text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                      {cert.title[lang]}
                    </h3>

                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {cert.topics[lang].map((topic) => (
                        <span
                          key={topic}
                          className="rounded-md bg-[var(--surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-muted)]"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[var(--rule)] pt-3.5 text-xs font-medium text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                    <span>{UI_COPY.viewCertificate[lang]}</span>
                    <ExpandIcon className="h-3.5 w-3.5 opacity-80" />
                  </div>
                </div>
              </div>
            </button>
          </div>
        ))}
      </div>

      {/* Native top-layer <dialog> certificate image lightbox (no external links) */}
      <dialog
        ref={dialogRef}
        className="cert-lightbox"
        aria-labelledby="cert-lightbox-title"
        {...({ closedby: "any" } as Record<string, string>)}
      >
        {selected && (
          <div className="flex max-h-[92dvh] flex-col">
            <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[var(--rule)] bg-[var(--paper-elevated)] px-5 py-3.5 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="font-mono-meta text-xs text-[var(--ink-subtle)]">
                  {currentIndex + 1} / {CERTIFICATES.length}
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

            <div
              key={selected.id}
              className={`flex flex-1 flex-col overflow-y-auto p-5 sm:p-6 ${swapClass}`}
            >
              <div className="overflow-hidden rounded-lg border border-[var(--rule)] bg-[var(--surface)]">
                <img
                  src={selected.image}
                  alt={selected.title[lang]}
                  className="max-h-[68dvh] w-full object-contain"
                />
              </div>

              <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <h3
                    id="cert-lightbox-title"
                    className="text-lg font-semibold tracking-tight text-[var(--ink)]"
                  >
                    {selected.title[lang]}
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)]">
                    {selected.issuer} ·{" "}
                    <span className="font-mono-meta">{selected.year}</span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selected.topics[lang].map((topic) => (
                    <span
                      key={topic}
                      className="rounded-md border border-[var(--rule)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-muted)]"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
