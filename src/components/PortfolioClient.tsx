"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ARCHIVED_PROJECTS,
  CAPABILITIES,
  CONTACT_SERVICES,
  PROFILE,
  PROJECTS,
  UI_COPY,
  type Lang,
  type ProjectCategory,
  type ProjectItem,
} from "@/data/content";
import { ArchivedProjectsDialog } from "./ArchivedProjectsDialog";
import { CertificatesSection } from "./CertificatesSection";
import { EntryLoader } from "./EntryLoader";
import {
  ArchiveIcon,
  ArrowDownIcon,
  ArrowSwap,
  ArrowUpIcon,
  CheckIcon,
  CopyIcon,
  GithubIcon,
  MailIcon,
  MessageCircleIcon,
  MoonIcon,
  ShieldCheckIcon,
  SunIcon,
} from "./Icons";
import { KineticBlocksBackdrop } from "./KineticBlocksBackdrop";
import { LiquidFollowBackdrop } from "./LiquidFollowBackdrop";
import { Magnetic } from "./Magnetic";
import { ProjectCarousel } from "./ProjectCarousel";
import { ProjectDrawer } from "./ProjectDrawer";
import { TechStackOrbit } from "./TechStackOrbit";

function getEffectiveDark(): boolean {
  if (typeof document === "undefined") return true;
  const meta = document.querySelector('meta[name="color-scheme"]');
  const content = meta?.getAttribute("content");
  if (content === "light") return false;
  return true;
}

function formatWitaTime(): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Makassar",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "--:--";
  }
}

export default function PortfolioClient() {
  const [lang, setLang] = useState<Lang>("id");
  const [isDark, setIsDark] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [filter, setFilter] = useState<ProjectCategory>("all");
  const [selectedServiceId, setSelectedServiceId] = useState(
    CONTACT_SERVICES[0].id
  );
  const [selected, setSelected] = useState<ProjectItem | null>(null);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [drawerDir, setDrawerDir] = useState<"next" | "prev" | "none">("none");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [witaTime, setWitaTime] = useState<string>("");

  const mainRef = useRef<HTMLElement>(null);
  const filterTrackRef = useRef<HTMLDivElement>(null);
  const filterThumbRef = useRef<HTMLSpanElement>(null);
  const filterBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const progressRef = useRef<HTMLDivElement>(null);
  const copyEmailTimerRef = useRef<number | null>(null);

  // Sync initial color scheme & cross-tab storage changes
  useEffect(() => {
    const syncTheme = () => setIsDark(getEffectiveDark());
    syncTheme();

    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onSchemeChange = () => syncTheme();
    const onStorage = (e: StorageEvent) => {
      if (e.key === "color-scheme") {
        const meta = document.querySelector('meta[name="color-scheme"]');
        if (meta) {
          meta.setAttribute(
            "content",
            e.newValue === "light" || e.newValue === "dark"
              ? e.newValue
              : "dark"
          );
        }
        syncTheme();
      }
    };

    mql.addEventListener("change", onSchemeChange);
    window.addEventListener("storage", onStorage);
    return () => {
      mql.removeEventListener("change", onSchemeChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  // Pure black dark default <-> crisp light toggle
  const toggleTheme = useCallback(() => {
    const currentlyDark = getEffectiveDark();
    const target = currentlyDark ? "light" : "dark";

    try {
      if (target === "dark") {
        localStorage.removeItem("color-scheme");
      } else {
        localStorage.setItem("color-scheme", "light");
      }
    } catch {
      // Ignore storage errors (private browsing, blocked storage)
    }

    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute("content", target);
    }
    setIsDark(target === "dark");
  }, []);

  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === "id" ? "en" : "id"));
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Live Palu WITA clock (updates every 30s, pauses when hidden)
  useEffect(() => {
    const update = () => {
      if (!document.hidden) setWitaTime(formatWitaTime());
    };
    update();
    const timer = window.setInterval(update, 30000);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  // Header elevation + scroll-progress fallback for browsers without animation-timeline
  useEffect(() => {
    const hasCssScrollTimeline = CSS.supports("animation-timeline", "scroll()");
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (!hasCssScrollTimeline && progressRef.current) {
        const scrollable =
          document.documentElement.scrollHeight - window.innerHeight;
        const pct = scrollable > 0 ? Math.min(1, Math.max(0, y / scrollable)) : 0;
        progressRef.current.style.setProperty("--scroll-progress", pct.toFixed(4));
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Global keyboard shortcuts: T (theme), L (language)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (selected || archiveOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      if (key === "t") {
        toggleTheme();
      } else if (key === "l") {
        toggleLang();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected, archiveOpen, toggleTheme, toggleLang]);

  // Progressive section/card reveal using IntersectionObserver
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    main.setAttribute("data-reveal-ready", "true");
    const items = main.querySelectorAll<HTMLElement>(".reveal-item");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-visible", "true");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -48px 0px", threshold: 0.08 }
    );

    items.forEach((el) => {
      if (el.getAttribute("data-visible") !== "true") {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [filter]);

  // Measure and position sliding filter underline (compositor-only transform)
  const updateFilterThumb = useCallback(() => {
    const activeBtn = filterBtnRefs.current[filter];
    const thumb = filterThumbRef.current;
    if (!activeBtn || !thumb) return;
    thumb.style.transform = `translate3d(${activeBtn.offsetLeft}px, 0, 0) scaleX(${activeBtn.offsetWidth})`;
    thumb.style.opacity = "1";
  }, [filter]);

  useLayoutEffect(() => {
    updateFilterThumb();
  }, [updateFilterThumb, lang]);

  useEffect(() => {
    const track = filterTrackRef.current;
    if (!track) return;
    const ro = new ResizeObserver(updateFilterThumb);
    ro.observe(track);
    return () => ro.disconnect();
  }, [updateFilterThumb]);

  const copyText = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
  }, []);

  const handleCopyEmail = useCallback(async () => {
    await copyText(PROFILE.email);
    setCopiedEmail(true);
    if (copyEmailTimerRef.current) window.clearTimeout(copyEmailTimerRef.current);
    copyEmailTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 1800);
  }, [copyText]);

  useEffect(() => {
    return () => {
      if (copyEmailTimerRef.current) window.clearTimeout(copyEmailTimerRef.current);
    };
  }, []);

  const visibleProjects = useMemo(
    () =>
      filter === "all"
        ? PROJECTS
        : PROJECTS.filter((p) => p.category === filter),
    [filter]
  );

  const activeService = useMemo(
    () =>
      CONTACT_SERVICES.find((s) => s.id === selectedServiceId) ??
      CONTACT_SERVICES[0],
    [selectedServiceId]
  );

  const whatsappHref = `${PROFILE.whatsappUrl}?text=${encodeURIComponent(
    activeService.message[lang]
  )}`;
  const emailHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
    activeService.subject[lang]
  )}&body=${encodeURIComponent(activeService.message[lang])}`;

  const filterOptions: { key: ProjectCategory; label: string }[] = [
    { key: "all", label: UI_COPY.filterAll[lang] },
    { key: "web", label: UI_COPY.filterWeb[lang] },
    { key: "graphics", label: UI_COPY.filterGraphics[lang] },
    { key: "tools", label: UI_COPY.filterTools[lang] },
  ];

  const handleOpenProject = useCallback((project: ProjectItem) => {
    setDrawerDir("none");
    setSelected(project);
  }, []);

  const handleNavigateProject = useCallback(
    (project: ProjectItem, dir: "next" | "prev") => {
      setDrawerDir(dir);
      setSelected(project);
    },
    []
  );

  const handleCapabilityFilter = useCallback((cat: ProjectCategory) => {
    setFilter(cat);
    const section = document.getElementById("work");
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      {/* Pure pitch-black bouncing-orbs 0–100% entry loader */}
      <EntryLoader />

      {/* Scroll progress hairline */}
      <div
        ref={progressRef}
        className="scroll-progress-bar"
        aria-hidden="true"
      />

      {/* Sticky Header */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-200 ${
          scrolled
            ? "border-[var(--rule)] bg-[var(--header-bg)] shadow-[0_1px_0_0_rgb(255_255_255_/_0.04)]"
            : "border-transparent bg-[var(--paper)]/72"
        }`}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-4">
            <a
              href="#top"
              className="text-sm font-semibold tracking-tight text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
            >
              {PROFILE.brand}
            </a>
            {witaTime && (
              <span
                className="font-mono-meta hidden border-l border-[var(--rule)] pl-4 text-[11px] text-[var(--ink-subtle)] md:inline-flex"
                title={UI_COPY.localTimeLabel[lang]}
              >
                {witaTime} WITA
              </span>
            )}
          </div>

          <nav
            aria-label="Primary"
            className="flex items-center gap-5 text-sm text-[var(--ink-muted)]"
          >
            <a href="#work" className="nav-link hidden hover:text-[var(--ink)] sm:inline">
              {UI_COPY.navWork[lang]}
            </a>
            <a href="#stack" className="nav-link hidden hover:text-[var(--ink)] sm:inline">
              {UI_COPY.navStack[lang]}
            </a>
            <a href="#about" className="nav-link hidden hover:text-[var(--ink)] sm:inline">
              {UI_COPY.navAbout[lang]}
            </a>
            <a href="#certificates" className="nav-link hidden hover:text-[var(--ink)] sm:inline">
              {UI_COPY.navCertificates[lang]}
            </a>
            <a href="#contact" className="nav-link hidden hover:text-[var(--ink)] sm:inline">
              {UI_COPY.navContact[lang]}
            </a>

            <div className="flex items-center gap-2 border-l border-[var(--rule)] pl-3 sm:pl-4">
              {/* Sliding ID / EN toggle */}
              <div
                role="group"
                aria-label="Language"
                className="relative grid grid-cols-2 rounded-lg border border-[var(--rule)] bg-[var(--surface)] p-0.5 text-[11px] font-semibold"
              >
                <span
                  aria-hidden="true"
                  className="segmented-thumb pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-md bg-[var(--paper-elevated)] shadow-xs"
                  style={{
                    transform:
                      lang === "id"
                        ? "translate3d(0, 0, 0)"
                        : "translate3d(100%, 0, 0)",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setLang("id")}
                  aria-pressed={lang === "id"}
                  className={`ui-btn ui-btn-flat relative z-10 cursor-pointer rounded-md px-2 py-1 ${
                    lang === "id"
                      ? "text-[var(--ink)]"
                      : "text-[var(--ink-subtle)] hover:text-[var(--ink)]"
                  }`}
                >
                  <span className="btn-label">ID</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  aria-pressed={lang === "en"}
                  className={`ui-btn ui-btn-flat relative z-10 cursor-pointer rounded-md px-2 py-1 ${
                    lang === "en"
                      ? "text-[var(--ink)]"
                      : "text-[var(--ink-subtle)] hover:text-[var(--ink)]"
                  }`}
                >
                  <span className="btn-label">EN</span>
                </button>
              </div>

              {/* Native color-scheme toggle */}
              <Magnetic strength={3}>
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={
                    isDark
                      ? UI_COPY.switchToLight[lang]
                      : UI_COPY.switchToDark[lang]
                  }
                  title={
                    isDark
                      ? `${UI_COPY.switchToLight[lang]} (T)`
                      : `${UI_COPY.switchToDark[lang]} (T)`
                  }
                  className="ui-btn inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--rule)] bg-[var(--paper-elevated)] text-[var(--ink)] hover:border-[var(--rule-strong)] hover:bg-[var(--surface)]"
                >
                  <span className="theme-icon-wrap">
                    {isDark ? (
                      <SunIcon className="h-4 w-4" />
                    ) : (
                      <MoonIcon className="h-4 w-4" />
                    )}
                  </span>
                </button>
              </Magnetic>
            </div>
          </nav>
        </div>
      </header>

      <main ref={mainRef} id="top">
        {/* Hero / Profile with interactive Kinetic Blocks backdrop */}
        <section className="relative overflow-hidden border-b border-[var(--rule)]">
          <KineticBlocksBackdrop />

          <div className="relative z-10 mx-auto grid max-w-5xl gap-10 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-14 lg:py-28">
            <div className="max-w-3xl space-y-6">
              <p
                style={{ ["--reveal-delay" as string]: "40ms" }}
                className="hero-reveal-soft inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-muted)]"
              >
                <ShieldCheckIcon className="h-4 w-4 text-[var(--accent)]" />
                <span>
                  {PROFILE.name}, {PROFILE.location[lang]}
                </span>
              </p>

              <h1
                style={{ ["--reveal-delay" as string]: "100ms" }}
                className="hero-reveal-mask text-[clamp(2.2rem,5.2vw,4.1rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[var(--ink)]"
              >
                {PROFILE.headline[lang]}
              </h1>

              <p
                style={{ ["--reveal-delay" as string]: "180ms" }}
                className="hero-reveal-soft max-w-[60ch] text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg"
              >
                {PROFILE.intro[lang]}
              </p>

              <div
                style={{ ["--reveal-delay" as string]: "260ms" }}
                className="hero-reveal-soft flex flex-wrap items-center gap-3 pt-2"
              >
                <Magnetic strength={5}>
                  <a
                    href="#work"
                    className="ui-btn ui-btn-primary group inline-flex items-center gap-2 rounded-lg bg-[var(--ink)] px-4.5 py-2.5 text-sm font-medium text-[var(--paper)] hover:opacity-94"
                  >
                    <span className="btn-label">{UI_COPY.exploreWork[lang]}</span>
                    <ArrowDownIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-y-0.5" />
                  </a>
                </Magnetic>

                <Magnetic strength={4}>
                  <a
                    href="#contact"
                    className="ui-btn group inline-flex items-center gap-2 rounded-lg border border-[var(--rule)] bg-[var(--paper-elevated)]/92 px-4 py-2.5 text-sm font-medium text-[var(--ink)] hover:border-[var(--rule-strong)] hover:bg-[var(--surface)]"
                  >
                    <MessageCircleIcon className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span className="btn-label">{UI_COPY.contactDirect[lang]}</span>
                  </a>
                </Magnetic>
              </div>
            </div>

            <div
              style={{ ["--reveal-delay" as string]: "220ms" }}
              className="hero-reveal-soft flex shrink-0 items-center gap-4 lg:flex-col lg:items-end lg:text-right"
            >
              <div className="rounded-full border border-[var(--rule)] bg-[var(--paper-elevated)] p-1 shadow-xs">
                <img
                  src="/assets/profile.jpg"
                  alt={PROFILE.name}
                  className="h-20 w-20 rounded-full object-cover sm:h-24 sm:w-24"
                />
              </div>
              <div className="text-xs leading-relaxed text-[var(--ink-muted)]">
                <div className="font-medium text-[var(--ink)]">
                  {PROFILE.role[lang]}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Middle-to-bottom zone backed by luminous Liquid Follow glow */}
        <div className="relative overflow-x-clip">
          <LiquidFollowBackdrop />

          <div className="relative z-10">
            {/* Selected Work — auto-sliding peeking carousel (no arrow buttons) */}
            <section id="work" className="py-16 sm:py-22">
              <div className="mx-auto mb-10 flex max-w-5xl flex-wrap items-end justify-between gap-5 px-5 sm:px-8">
                <div className="space-y-1">
                  <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    {UI_COPY.workTitle[lang]}
                  </h2>
                  <p className="font-mono-meta text-xs text-[var(--ink-subtle)]">
                    {visibleProjects.length} {UI_COPY.workCount[lang]}
                  </p>
                </div>

                {/* Sliding hairline category filter */}
                <div
                  ref={filterTrackRef}
                  role="tablist"
                  aria-label={UI_COPY.workTitle[lang]}
                  className="relative inline-flex flex-wrap items-center gap-1 border-b border-[var(--rule)]"
                >
                  <span
                    ref={filterThumbRef}
                    aria-hidden="true"
                    className="segmented-thumb pointer-events-none absolute right-auto bottom-[-1px] left-0 h-[2px] w-px bg-[var(--ink)] opacity-0"
                  />
                  {filterOptions.map((opt) => {
                    const active = filter === opt.key;
                    return (
                      <button
                        key={opt.key}
                        ref={(el) => {
                          filterBtnRefs.current[opt.key] = el;
                        }}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setFilter(opt.key)}
                        className={`ui-btn ui-btn-flat relative z-10 cursor-pointer rounded-t-md px-3 py-2 text-xs font-medium ${
                          active
                            ? "text-[var(--ink)]"
                            : "text-[var(--ink-subtle)] hover:text-[var(--ink)]"
                        }`}
                      >
                        <span className="btn-label">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div key={filter} className="filter-panel-enter">
                <ProjectCarousel
                  projects={visibleProjects}
                  lang={lang}
                  drawerOpen={Boolean(selected) || archiveOpen}
                  onSelect={handleOpenProject}
                />
              </div>

              <div className="mx-auto mt-8 flex max-w-5xl items-center justify-center px-5 sm:justify-end sm:px-8">
                <Magnetic strength={4}>
                  <button
                    type="button"
                    onClick={() => setArchiveOpen(true)}
                    className="ui-btn group inline-flex cursor-pointer items-center gap-2.5 rounded-lg border border-[var(--rule)] bg-[var(--paper-elevated)]/92 px-4 py-2.5 text-sm font-medium text-[var(--ink)] hover:border-[var(--rule-strong)] hover:bg-[var(--surface)]"
                  >
                    <ArchiveIcon className="h-4 w-4 text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink)]" />
                    <span className="btn-label">
                      {UI_COPY.archivedProjectsBtn[lang]}
                    </span>
                    <span className="font-mono-meta rounded-md border border-[var(--rule)] bg-[var(--surface)] px-1.5 py-0.5 text-[11px] text-[var(--ink-muted)]">
                      {ARCHIVED_PROJECTS.length}
                    </span>
                  </button>
                </Magnetic>
              </div>
            </section>

            {/* Circular Draggable & Hover-Pausable Tech Stack Logos */}
            <TechStackOrbit lang={lang} />

            {/* About & Interactive Capabilities */}
            <section
              id="about"
              className="mx-auto grid max-w-5xl gap-12 border-t border-[var(--rule)] px-5 py-16 sm:px-8 sm:py-22 lg:grid-cols-[1.12fr_1fr]"
            >
              <div className="reveal-item space-y-5">
                <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  {UI_COPY.aboutTitle[lang]}
                </h2>
                <div className="max-w-[62ch] space-y-4 text-base leading-relaxed text-[var(--ink-muted)]">
                  {PROFILE.about[lang].map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </div>

              <div
                style={{ ["--reveal-delay" as string]: "80ms" }}
                className="reveal-item space-y-4"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-sm font-semibold text-[var(--ink)]">
                    {UI_COPY.capabilitiesTitle[lang]}
                  </h3>
                  <span className="text-xs text-[var(--ink-subtle)]">
                    {UI_COPY.relatedFilterHint[lang]}
                  </span>
                </div>

                <div className="border-t border-[var(--rule)]">
                  {CAPABILITIES.map((cap) => (
                    <button
                      key={cap.group.en}
                      type="button"
                      onClick={() => handleCapabilityFilter(cap.category)}
                      className="ui-btn ui-btn-flat work-row group flex w-full cursor-pointer items-start justify-between gap-4 border-b border-[var(--rule)] py-4 text-left hover:bg-[var(--surface)]/65 focus-visible:bg-[var(--surface)]/65 sm:px-2"
                    >
                      <div className="space-y-1.5">
                        <div className="work-row-title text-sm font-medium text-[var(--ink)] group-hover:text-[var(--accent)]">
                          {cap.group[lang]}
                        </div>
                        <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                          {cap.items.join(", ")}
                        </p>
                      </div>
                      <span className="mt-0.5 text-sm text-[var(--ink-subtle)] transition-colors group-hover:text-[var(--accent)]">
                        <ArrowSwap />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Certificates — image previews only, zero external links */}
            <CertificatesSection lang={lang} />

            {/* Contact Service Footer — direct WhatsApp & Email */}
            <footer
              id="contact"
              className="mx-auto max-w-5xl border-t border-[var(--rule)] px-5 py-16 sm:px-8 sm:py-20"
            >
              <div className="grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:items-start">
                <div className="max-w-lg space-y-3">
                  <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    {UI_COPY.contactTitle[lang]}
                  </h2>
                  <p className="text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
                    {UI_COPY.contactNote[lang]}
                  </p>
                  <div className="space-y-1 pt-2 text-xs text-[var(--ink-muted)]">
                    <div className="font-mono-meta text-[var(--ink)]">
                      {PROFILE.email}
                    </div>
                    <div className="font-mono-meta">
                      WhatsApp: {PROFILE.whatsappDisplay}
                    </div>
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="space-y-2.5">
                    <div className="text-xs font-medium text-[var(--ink-subtle)]">
                      {UI_COPY.contactServiceLabel[lang]}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {CONTACT_SERVICES.map((svc) => {
                        const active = svc.id === activeService.id;
                        return (
                          <button
                            key={svc.id}
                            type="button"
                            onClick={() => setSelectedServiceId(svc.id)}
                            aria-pressed={active}
                            className={`ui-btn cursor-pointer rounded-lg border px-3 py-2 text-left text-xs font-medium ${
                              active
                                ? "ui-btn-primary border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                                : "border-[var(--rule)] bg-[var(--paper-elevated)]/88 text-[var(--ink-muted)] hover:border-[var(--rule-strong)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
                            }`}
                          >
                            <span className="btn-label">{svc.label[lang]}</span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="min-h-[2.6em] text-xs leading-relaxed text-[var(--ink-muted)]">
                      {activeService.summary[lang]}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Magnetic strength={5}>
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noreferrer"
                        className="ui-btn ui-btn-primary group inline-flex items-center gap-2 rounded-lg bg-[var(--ink)] px-4.5 py-2.5 text-sm font-medium text-[var(--paper)] hover:opacity-94"
                      >
                        <MessageCircleIcon className="h-4 w-4" />
                        <span className="btn-label">{UI_COPY.whatsappCta[lang]}</span>
                        <ArrowSwap className="text-xs opacity-80" />
                      </a>
                    </Magnetic>

                    <Magnetic strength={4}>
                      <a
                        href={emailHref}
                        className="ui-btn group inline-flex items-center gap-2 rounded-lg border border-[var(--rule)] bg-[var(--paper-elevated)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] hover:border-[var(--rule-strong)] hover:bg-[var(--surface)]"
                      >
                        <MailIcon className="h-4 w-4 text-[var(--accent)]" />
                        <span className="btn-label">{UI_COPY.emailCta[lang]}</span>
                        <ArrowSwap className="text-xs opacity-75" />
                      </a>
                    </Magnetic>

                    <Magnetic strength={4}>
                      <button
                        type="button"
                        onClick={() => void handleCopyEmail()}
                        className="ui-btn inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--rule)] bg-[var(--paper-elevated)] px-3.5 py-2.5 text-sm font-medium text-[var(--ink)] hover:border-[var(--rule-strong)] hover:bg-[var(--surface)]"
                      >
                        {copiedEmail ? (
                          <CheckIcon className="h-4 w-4 text-[var(--accent)]" />
                        ) : (
                          <CopyIcon className="h-4 w-4 text-[var(--ink-muted)]" />
                        )}
                        <span className="btn-label" aria-live="polite">
                          {copiedEmail
                            ? UI_COPY.emailCopied[lang]
                            : UI_COPY.copyEmail[lang]}
                        </span>
                      </button>
                    </Magnetic>
                  </div>
                </div>
              </div>

              <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--rule)] pt-6 text-xs text-[var(--ink-subtle)]">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span>
                    © 2026 {PROFILE.name} ({PROFILE.brand})
                  </span>
                  <span className="font-mono-meta">marwanruagadi.pages.dev</span>
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-1 underline decoration-[var(--rule-strong)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)]"
                  >
                    <GithubIcon className="h-3.5 w-3.5" />
                    <span>{PROFILE.githubLabel}</span>
                    <ArrowSwap className="text-[11px] opacity-75" />
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <span className="font-mono-meta hidden text-[11px] text-[var(--ink-subtle)] sm:inline">
                    {UI_COPY.shortcutsHint[lang]}
                  </span>
                  <Magnetic strength={4}>
                    <a
                      href="#top"
                      aria-label={UI_COPY.backToTop[lang]}
                      title={UI_COPY.backToTop[lang]}
                      className="ui-btn inline-flex items-center gap-1.5 rounded-lg border border-[var(--rule)] bg-[var(--paper-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--rule-strong)] hover:bg-[var(--surface)]"
                    >
                      <ArrowUpIcon className="h-3.5 w-3.5" />
                      <span className="btn-label">{UI_COPY.backToTop[lang]}</span>
                    </a>
                  </Magnetic>
                </div>
              </div>
            </footer>
          </div>
        </div>
      </main>

      {/* Native top-layer <dialog> case-study drawer */}
      <ProjectDrawer
        project={selected}
        projects={visibleProjects}
        direction={drawerDir}
        lang={lang}
        onClose={() => setSelected(null)}
        onNavigate={handleNavigateProject}
      />

      {/* Native top-layer <dialog> archived projects showcase */}
      <ArchivedProjectsDialog
        open={archiveOpen}
        lang={lang}
        onClose={() => setArchiveOpen(false)}
      />
    </div>
  );
}
