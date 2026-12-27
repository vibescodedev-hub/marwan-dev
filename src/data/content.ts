export type Lang = "id" | "en";

export type ProjectCategory = "all" | "web" | "graphics" | "tools";

export interface LocalizedText {
  id: string;
  en: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  year: string;
  category: Exclude<ProjectCategory, "all">;
  featured?: boolean;
  status: LocalizedText;
  summary: LocalizedText;
  role: LocalizedText;
  description: LocalizedText;
  highlights: { id: string[]; en: string[] };
  stack: string[];
  image?: string;
  liveUrl?: string;
  repoUrl?: string;
}

export interface CapabilityGroup {
  group: LocalizedText;
  category: Exclude<ProjectCategory, "all">;
  items: string[];
}

export interface ContactService {
  id: string;
  label: LocalizedText;
  summary: LocalizedText;
  subject: LocalizedText;
  message: LocalizedText;
}

export interface TechStackItem {
  id: string;
  name: string;
}

export const PROFILE = {
  brand: "marwan-dev",
  name: "Marwan Ruagadi",
  location: {
    id: "Palu, Sulawesi Tengah",
    en: "Palu, Central Sulawesi",
  },
  role: {
    id: "Systems Engineer & DAST OWASP Researcher",
    en: "Systems Engineer & DAST OWASP Researcher",
  },
  email: "vibescode.dev@gmail.com",
  whatsappNumber: "6281340355921",
  whatsappDisplay: "+62 813-4035-5921",
  whatsappUrl: "https://wa.me/6281340355921",
  githubUrl: "https://github.com/vibescodedev-hub",
  githubHandle: "vibescodedev-hub",
  githubLabel: "vibecode.dev",
  headline: {
    id: "Systems Engineer & DAST OWASP Researcher.",
    en: "Systems Engineer & DAST OWASP Researcher.",
  },
  intro: {
    id: "Riset dan rekayasa perangkat lunak level sistem: engine asesmen keamanan web deterministik (DAST / OWASP WSTG), arsitektur aplikasi web produksi, runtime AI berbasis MCP, dan komputasi grafika WebGL.",
    en: "Systems-level software engineering and security research: deterministic web security assessment engines (DAST / OWASP WSTG), production web architecture, MCP AI runtimes, and WebGL graphics compute.",
  },
  about: {
    id: [
      "Fokus kerja saya berada di persimpangan antara rekayasa sistem, keamanan aplikasi web ofensif-defensif berbasis OWASP Top 10 / WSTG, dan pengembangan antarmuka produksi yang cepat serta terukur. Setiap temuan keamanan didokumentasikan secara deterministik agar tim developer dapat langsung memperbaikinya.",
      "Lingkungan kerja harian saya berjalan di Arch Linux dan Kali Linux (dual-boot) dengan alur berbasis terminal, Docker, TypeScript, Python, serta otomasi pengetahuan persisten di Obsidian."
    ],
    en: [
      "My work sits at the intersection of systems engineering, OWASP Top 10 / WSTG web application security research, and resilient production web engineering. Every security finding is documented deterministically with actionable remediation for engineering teams.",
      "I operate daily across Arch Linux and Kali Linux (dual-boot), combining terminal workflows, Docker, TypeScript, Python, and persistent local automation in Obsidian."
    ],
  },
};

export const CONTACT_SERVICES: ContactService[] = [
  {
    id: "security-audit",
    label: {
      id: "Audit Keamanan Web (OWASP / DAST)",
      en: "Web Security Audit (OWASP / DAST)",
    },
    summary: {
      id: "Pengujian celah aplikasi web berbasis OWASP Top 10 / WSTG dengan laporan teknis & SARIF siap eksekusi.",
      en: "OWASP Top 10 / WSTG web vulnerability assessment with actionable remediation reports and SARIF output.",
    },
    subject: {
      id: "Permintaan Audit Keamanan Web (OWASP / DAST)",
      en: "Web Security Audit Inquiry (OWASP / DAST)",
    },
    message: {
      id: "Halo Marwan, saya ingin mendiskusikan layanan Audit Keamanan Web (OWASP / DAST) untuk aplikasi kami.",
      en: "Hi Marwan, I would like to discuss a Web Security Audit (OWASP / DAST) for our application.",
    },
  },
  {
    id: "fullstack-web",
    label: {
      id: "Aplikasi Web & Sistem Full-Stack",
      en: "Full-Stack Web & Systems",
    },
    summary: {
      id: "Arsitektur aplikasi web produksi, kontrol akses multi-role, database terkelola, dan deploy siap pakai.",
      en: "Production web architecture, multi-role access control, managed databases, and deployment pipelines.",
    },
    subject: {
      id: "Diskusi Proyek Aplikasi Web & Sistem Full-Stack",
      en: "Full-Stack Web & Systems Project Inquiry",
    },
    message: {
      id: "Halo Marwan, saya ingin mendiskusikan pengembangan Aplikasi Web & Sistem Full-Stack.",
      en: "Hi Marwan, I would like to discuss building a Full-Stack Web & Systems project.",
    },
  },
  {
    id: "ai-automation",
    label: {
      id: "Otomasi Alur Kerja & Runtime AI (MCP)",
      en: "Workflow Automation & AI Runtime (MCP)",
    },
    summary: {
      id: "Integrasi agent, MCP server, approval gate, dan otomasi operasional berbasis data internal Anda.",
      en: "Agent integrations, MCP servers, approval gates, and operational automation grounded in your internal data.",
    },
    subject: {
      id: "Diskusi Otomasi Alur Kerja & Runtime AI (MCP)",
      en: "Workflow Automation & AI Runtime (MCP) Inquiry",
    },
    message: {
      id: "Halo Marwan, saya ingin mendiskusikan layanan Otomasi Alur Kerja & Runtime AI (MCP).",
      en: "Hi Marwan, I would like to discuss Workflow Automation & AI Runtime (MCP) services.",
    },
  },
];

export const TECH_STACK_ROWS: [TechStackItem[], TechStackItem[]] = [
  [
    { id: "typescript", name: "TypeScript" },
    { id: "javascript", name: "JavaScript" },
    { id: "python", name: "Python" },
    { id: "react", name: "React" },
    { id: "nextjs", name: "Next.js" },
    { id: "nodejs", name: "Node.js" },
    { id: "tailwind", name: "Tailwind CSS" },
    { id: "postgresql", name: "PostgreSQL" },
    { id: "webgl", name: "WebGL / GLSL" },
  ],
  [
    { id: "owasp", name: "OWASP / DAST" },
    { id: "docker", name: "Docker" },
    { id: "arch", name: "Arch Linux" },
    { id: "kali", name: "Kali Linux" },
    { id: "prisma", name: "Prisma ORM" },
    { id: "supabase", name: "Supabase" },
    { id: "sqlite", name: "SQLite" },
    { id: "threejs", name: "Three.js" },
    { id: "git", name: "Git" },
  ],
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "website-kelas",
    title: "Website Kelas X TKJ BK",
    year: "2026",
    category: "web",
    featured: true,
    status: { id: "Produksi", en: "Production" },
    summary: {
      id: "Portal web multi-role dengan autentikasi aman, moderasi galeri, dan log aktivitas.",
      en: "Multi-role web portal featuring hardened authentication, moderated gallery, and activity logs.",
    },
    role: { id: "Full-stack Developer", en: "Full-stack Developer" },
    description: {
      id: "Dibangun untuk mengelola informasi secara terpusat dengan tiga tingkat akses (Developer, Admin, dan Pengguna), autentikasi aman memakai bcrypt serta sesi HMAC, rate limiting, dan penyimpanan Postgres di Supabase.",
      en: "Built to centralize operations across three access tiers (Developer, Admin, and Users), secured with bcrypt hashing, HMAC sessions, rate limiting, and Supabase Postgres storage.",
    },
    highlights: {
      id: [
        "9 model relasional Prisma ORM di atas PostgreSQL",
        "3 role akses terpisah dengan alur moderasi galeri",
        "Aktif dipakai di lingkungan produksi Vercel",
      ],
      en: [
        "9 relational Prisma ORM models backed by PostgreSQL",
        "3 distinct role tiers with gallery moderation flow",
        "Deployed live in production on Vercel",
      ],
    },
    stack: ["Next.js 15", "React 19", "TypeScript", "Prisma", "Supabase", "Tailwind v4"],
    image: "/assets/website-kelas-cover.webp",
    liveUrl: "https://website-kelas-xtkj-bk.vercel.app",
  },
  {
    id: "singularity",
    title: "Singularity",
    year: "2026",
    category: "graphics",
    featured: true,
    status: { id: "Selesai", en: "Completed" },
    summary: {
      id: "Simulasi lubang hitam Kerr 360° real-time dengan raymarching dan Doppler beaming.",
      en: "Real-time 360° Kerr black hole simulation with raymarching and relativistic Doppler beaming.",
    },
    role: { id: "Graphics & Frontend", en: "Graphics & Frontend" },
    description: {
      id: "Menghitung pembelokan cahaya gravitasi, piringan akresi volumetrik, dan pergeseran warna Doppler secara langsung di GPU lewat shader GLSL kustom. Dilengkapi 4 preset astronomi: Sagittarius A*, Gargantua, M87*, dan Quasar.",
      en: "Computes gravitational light deflection, volumetric accretion disks, and Doppler frequency shifts directly on the GPU via custom GLSL shaders. Includes 4 presets: Sagittarius A*, Gargantua, M87*, and Quasar.",
    },
    highlights: {
      id: [
        "Shader GLSL raymarching interaktif 360°",
        "Parameter spin Kerr (a), lensing, dan kecerahan disk live",
        "HUD telemetri fisika relativitas umum",
      ],
      en: [
        "Interactive 360° GLSL raymarching shader",
        "Live Kerr spin (a), lensing, and disk brightness controls",
        "General relativity telemetry HUD",
      ],
    },
    stack: ["React 19", "WebGL", "GLSL", "Three.js", "Vite", "Python"],
    image: "/assets/singularity-cover.webp",
  },
  {
    id: "webspider",
    title: "WebSpider",
    year: "2026",
    category: "tools",
    status: { id: "Aktif", en: "Active" },
    summary: {
      id: "Mesin meta-search multi-sumber dan crawler DAST / OSINT lokal dengan penyimpanan SQLite.",
      en: "Local multi-source meta-search engine and DAST / OSINT crawler backed by SQLite.",
    },
    role: { id: "Systems & Security Engineer", en: "Systems & Security Engineer" },
    description: {
      id: "Menggabungkan hasil pencarian GitHub, Hacker News, Wikipedia, Wayback, urlscan, dan Tavily menggunakan Reciprocal Rank Fusion. Mendukung mode OSINT yang patuh robots.txt, asesmen permukaan berizin, dan ekspor laporan ke JSON, Markdown, HTML, serta SARIF.",
      en: "Aggregates results from GitHub, Hacker News, Wikipedia, Wayback, urlscan, and Tavily using Reciprocal Rank Fusion. Includes robots.txt-compliant OSINT crawling, authorized surface checks, and exports to JSON, Markdown, HTML, and SARIF.",
    },
    highlights: {
      id: [
        "Berjalan penuh di Node.js ≥ 22.5 dengan node:sqlite bawaan",
        "Reciprocal Rank Fusion untuk merangking hasil lintas sumber",
        "Dashboard spider real-time berbasis WebSocket & ekspor SARIF",
      ],
      en: [
        "Runs natively on Node.js ≥ 22.5 using built-in node:sqlite",
        "Reciprocal Rank Fusion ranking across multiple providers",
        "Real-time WebSocket spider dashboard and SARIF reporting",
      ],
    },
    stack: ["Node.js", "Express 5", "SQLite", "WebSocket", "Cheerio"],
    image: "/assets/webspider-cover.webp",
  },
  {
    id: "milkyway-obsidian",
    title: "Galaksi Bima Sakti (Obsidian Plugin)",
    year: "2026",
    category: "graphics",
    status: { id: "Aktif", en: "Active" },
    summary: {
      id: "Plugin visualisasi vault Obsidian berbentuk galaksi spiral berpalang dengan preview note.",
      en: "Obsidian vault visualizer shaped like a barred spiral galaxy with inline note previews.",
    },
    role: { id: "Plugin Developer", en: "Plugin Developer" },
    description: {
      id: "Memetakan lebih dari seribu catatan Markdown menjadi bintang di sepanjang batang inti emas (Sagitarius A*) dan empat lengan spiral Bima Sakti. Dilengkapi rotasi 3D ringan (<1 ms/frame), konstelasi wikilink bersih, serta panel preview Markdown langsung di samping galaksi.",
      en: "Maps over a thousand Markdown notes as stars across the golden central bar (Sagittarius A*) and four Milky Way spiral arms. Features smooth 3D tilt (<1 ms/frame), clean wikilink constellations, and a side Markdown preview drawer.",
    },
    highlights: {
      id: [
        "Tekstur galaksi prosedural offscreen tanpa dependency eksternal",
        "Panel preview kanan untuk membaca ringkasan & frontmatter file",
        "Timeline pertumbuhan galaksi berdasarkan tanggal catatan",
      ],
      en: [
        "Zero-dependency procedural offscreen galaxy backdrop",
        "Side preview drawer for reading note excerpts and frontmatter",
        "Growth timeline replay ordered by note creation date",
      ],
    },
    stack: ["JavaScript", "Obsidian API", "Canvas 2D", "CSS"],
    image: "/assets/bimasakti-plugin-cover.svg",
  },
  {
    id: "obsidian-memory",
    title: "Obsidian Memory Bridge",
    year: "2026",
    category: "tools",
    status: { id: "Aktif", en: "Active" },
    summary: {
      id: "Jembatan memori lokal lintas AI agent dan CLI Python untuk mengelola knowledge base Obsidian.",
      en: "Cross-agent local memory bridge and Python CLI for managing an Obsidian knowledge base.",
    },
    role: { id: "Tooling Developer", en: "Tooling Developer" },
    description: {
      id: "Menghubungkan sesi AI agent (Antigravity, Claude Code, Codex, Hermes) dengan vault Obsidian lokal sehingga profil, konfigurasi environment Arch/Kali, dan ringkasan sesi otomatis tersimpan dan dimuat ulang secara konsisten.",
      en: "Connects local AI agent sessions (Antigravity, Claude Code, Codex, Hermes) to an Obsidian vault so profile state, Arch/Kali environment notes, and session summaries persist automatically.",
    },
    highlights: {
      id: [
        "Hook otomatis SessionStart dan Stop berbasis Python",
        "Terbagi bersama lintas OS dual-boot Arch Linux dan Kali Linux",
        "Integrasi REST API lokal untuk baca/cari catatan otomatis",
      ],
      en: [
        "Automated SessionStart and Stop Python hooks",
        "Shared across dual-boot Arch Linux and Kali Linux environments",
        "Local REST API integration for reading and searching notes",
      ],
    },
    stack: ["Python", "Local REST API", "Hooks", "Linux"],
    image: "/assets/obsidian-cli-illustration.svg",
  },
  {
    id: "blackhole-sim",
    title: "Blackhole-sim",
    year: "2026",
    category: "graphics",
    status: { id: "Arsip Studi", en: "Prototype" },
    summary: {
      id: "Eksperimen raymarching volumetrik pertama yang menjadi fondasi bagi Singularity.",
      en: "First volumetric raymarching experiment that laid the foundation for Singularity.",
    },
    role: { id: "Solo Developer", en: "Solo Developer" },
    description: {
      id: "Prototipe awal untuk memahami matematika pembelokan cahaya di sekitar lubang hitam dan profil suhu piringan akresi Shakura-Sunyaev menggunakan WebGL dan server Python ringan.",
      en: "Early prototype exploring gravitational light-bending math and Shakura-Sunyaev accretion disk temperature profiles using WebGL and a lightweight Python backend.",
    },
    highlights: {
      id: [
        "3 preset warna: NASA Gold, Quasar Blue, dan Deep Crimson",
        "Implementasi awal efek Doppler beaming di GLSL",
        "Menjadi dasar arsitektur untuk simulasi Singularity",
      ],
      en: [
        "3 color presets: NASA Gold, Quasar Blue, and Deep Crimson",
        "Initial GLSL implementation of Doppler beaming",
        "Served as the technical foundation for Singularity",
      ],
    },
    stack: ["React", "WebGL", "GLSL", "Python"],
    image: "/assets/blackhole-sim-illustration.svg",
  },
];

export const CAPABILITIES: CapabilityGroup[] = [
  {
    group: { id: "Web & Arsitektur Sistem", en: "Web & Systems Architecture" },
    category: "web",
    items: ["Next.js 15", "React 19", "TypeScript", "Tailwind CSS v4", "Prisma ORM", "PostgreSQL / Supabase"],
  },
  {
    group: { id: "DAST, OWASP & Automasi", en: "DAST, OWASP & Automation" },
    category: "tools",
    items: ["OWASP Top 10 / WSTG", "SARIF Reporting", "Node.js", "Python", "SQLite", "MCP & Local REST API"],
  },
  {
    group: { id: "Grafis & Infrastruktur Linux", en: "Graphics & Linux Systems" },
    category: "graphics",
    items: ["WebGL / GLSL", "Three.js", "Canvas 2D", "Arch Linux", "Kali Linux", "Docker"],
  },
];

export const UI_COPY = {
  navWork: { id: "Karya", en: "Work" },
  navStack: { id: "Stack", en: "Stack" },
  navAbout: { id: "Tentang", en: "About" },
  navContact: { id: "Kontak", en: "Contact" },
  workTitle: { id: "Karya pilihan", en: "Selected work" },
  workCount: { id: "proyek", en: "projects" },
  filterAll: { id: "Semua", en: "All" },
  filterWeb: { id: "Web", en: "Web" },
  filterGraphics: { id: "Grafis & 3D", en: "Graphics & 3D" },
  filterTools: { id: "Tools", en: "Tools" },
  techStackTitle: { id: "Tech stack", en: "Tech stack" },
  pauseOrbit: { id: "Jeda", en: "Pause" },
  playOrbit: { id: "Putar", en: "Play" },
  aboutTitle: { id: "Tentang", en: "About" },
  capabilitiesTitle: { id: "Fokus teknis", en: "Technical focus" },
  contactTitle: { id: "Layanan & kontak", en: "Contact service" },
  contactNote: {
    id: "Pilih kebutuhan teknis Anda untuk langsung terhubung ke WhatsApp atau email dengan pesan yang sudah disiapkan. Konsultasi awal dan estimasi lingkup dalam 1–2 hari kerja.",
    en: "Select a service below to reach out directly via WhatsApp or email with a prefilled inquiry. Initial scoping and timeline estimate within 1–2 business days.",
  },
  contactServiceLabel: { id: "Pilih layanan", en: "Select service" },
  whatsappCta: { id: "Chat WhatsApp", en: "WhatsApp" },
  emailCta: { id: "Kirim Email", en: "Send Email" },
  copyEmail: { id: "Salin email", en: "Copy email" },
  emailCopied: { id: "Email tersalin", en: "Email copied" },
  closeLabel: { id: "Tutup", en: "Close" },
  liveLabel: { id: "Kunjungi situs", en: "Visit live site" },
  repoLabel: { id: "Lihat GitHub", en: "View GitHub" },
  roleLabel: { id: "Peran", en: "Role" },
  statusLabel: { id: "Status", en: "Status" },
  yearLabel: { id: "Tahun", en: "Year" },
  highlightsLabel: { id: "Ringkasan teknis", en: "Highlights" },
  stackLabel: { id: "Teknologi", en: "Stack" },
  lightLabel: { id: "Terang", en: "Light" },
  darkLabel: { id: "Gelap", en: "Dark" },
  exploreWork: { id: "Lihat karya", en: "Explore work" },
  contactDirect: { id: "Hubungi langsung", en: "Get in touch" },
  copyHandle: { id: "Salin GitHub", en: "Copy GitHub" },
  copiedHandle: { id: "Tersalin", en: "Copied" },
  openCaseStudy: { id: "Detail proyek", en: "Read case study" },
  featuredLabel: { id: "Sorotan", en: "Featured" },
  indexLabel: { id: "Indeks karya", en: "Project index" },
  prevProject: { id: "Sebelumnya", en: "Previous" },
  nextProject: { id: "Berikutnya", en: "Next" },
  backToTop: { id: "Ke atas", en: "Back to top" },
  localTimeLabel: { id: "Palu · WITA", en: "Palu · WITA" },
  shortcutsHint: {
    id: "Pintasan: T tema, L bahasa, ←/→ proyek",
    en: "Shortcuts: T theme, L language, ←/→ projects",
  },
  switchToDark: { id: "Beralih ke mode gelap", en: "Switch to dark theme" },
  switchToLight: { id: "Beralih ke mode terang", en: "Switch to light theme" },
  drawerCounter: { id: "dari", en: "of" },
  relatedFilterHint: {
    id: "Klik fokus untuk memfilter",
    en: "Click a capability to filter",
  },
};
