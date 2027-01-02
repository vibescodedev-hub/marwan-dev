import type { Metadata } from "next";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://marwanruagadi.pages.dev";
const SITE_TITLE = "Marwan Ruagadi — Systems Engineer & DAST OWASP Researcher";
const SITE_DESCRIPTION =
  "Systems Engineer & DAST OWASP Researcher from Palu, Indonesia. Deterministic web security assessments (OWASP / WSTG), full-stack systems, MCP AI runtimes, and WebGL graphics compute.";

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: SITE_URL,
  },
  keywords: [
    "Marwan Ruagadi",
    "marwan-dev",
    "Systems Engineer",
    "DAST OWASP Researcher",
    "Web Security Audit",
    "OWASP WSTG",
    "Full-Stack Developer Palu",
    "vibescodedev-hub",
  ],
  authors: [{ name: "Marwan Ruagadi", url: SITE_URL }],
  creator: "Marwan Ruagadi",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: SITE_TITLE,
    description:
      "Deterministic web security assessments (OWASP / WSTG), production web systems, MCP AI runtimes, and WebGL graphics compute.",
    url: SITE_URL,
    siteName: "marwan-dev",
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "/assets/profile.jpg",
        width: 800,
        height: 800,
        alt: "Marwan Ruagadi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/assets/profile.jpg"],
  },
  verification: googleVerification ? { google: googleVerification } : undefined,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Marwan Ruagadi",
      alternateName: ["marwan-dev", "vibescodedev-hub", "vibecode.dev"],
      jobTitle: "Systems Engineer & DAST OWASP Researcher",
      description: SITE_DESCRIPTION,
      url: SITE_URL,
      mainEntityOfPage: SITE_URL,
      image: `${SITE_URL}/assets/profile.jpg`,
      email: "mailto:vibescode.dev@gmail.com",
      sameAs: [
        "https://github.com/vibescodedev-hub",
        "https://website-kelas-xtkj-bk.vercel.app",
      ],
      address: {
        "@type": "PostalAddress",
        addressLocality: "Palu",
        addressRegion: "Sulawesi Tengah",
        addressCountry: "ID",
      },
      knowsAbout: [
        "Systems Engineering",
        "DAST",
        "OWASP Top 10",
        "OWASP WSTG",
        "SARIF Reporting",
        "Full-Stack Web Development",
        "Next.js",
        "React",
        "TypeScript",
        "Python",
        "Model Context Protocol",
        "WebGL",
        "GLSL",
        "Arch Linux",
        "Kali Linux",
      ],
      hasCredential: [
        {
          "@type": "EducationalOccupationalCredential",
          name: "Root CA Digital Certificate: MOK (UEFI Secure Boot)",
          credentialCategory: "certificate",
          recognizedBy: { "@type": "Organization", name: "Ventoy Project" },
        },
        {
          "@type": "EducationalOccupationalCredential",
          name: "Responsive Web Design (300 hours)",
          credentialCategory: "certificate",
          recognizedBy: { "@type": "Organization", name: "freeCodeCamp" },
        },
        {
          "@type": "EducationalOccupationalCredential",
          name: "Front End Development Libraries",
          credentialCategory: "certificate",
          recognizedBy: { "@type": "Organization", name: "Meta × Coursera" },
        },
        {
          "@type": "EducationalOccupationalCredential",
          name: "Programmer (Skill Competency)",
          credentialCategory: "certificate",
          recognizedBy: { "@type": "Organization", name: "eLearning College" },
        },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Engineering & Security Services",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Web Security Audit (OWASP / DAST)",
              description:
                "OWASP Top 10 / WSTG web vulnerability assessment with deterministic remediation reports and SARIF output.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Full-Stack Web & Systems",
              description:
                "Production web architecture, multi-role access control, managed PostgreSQL/Supabase databases, and deployment pipelines.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Workflow Automation & AI Runtime (MCP)",
              description:
                "AI agent integrations, MCP servers, explicit approval gates, and persistent local automation.",
            },
          },
        ],
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Marwan Ruagadi — marwan-dev",
      url: SITE_URL,
      inLanguage: ["id", "en"],
      author: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "ItemList",
      name: "Selected Projects by Marwan Ruagadi",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          item: {
            "@type": "SoftwareApplication",
            name: "Website Kelas X TKJ BK",
            applicationCategory: "WebApplication",
            operatingSystem: "Web",
            url: "https://website-kelas-xtkj-bk.vercel.app",
            author: { "@id": `${SITE_URL}/#person` },
            description:
              "Multi-role production portal with Next.js 15, React 19, TypeScript, Prisma ORM, and Supabase PostgreSQL.",
          },
        },
        {
          "@type": "ListItem",
          position: 2,
          item: {
            "@type": "SoftwareApplication",
            name: "Singularity",
            applicationCategory: "MultimediaApplication",
            operatingSystem: "Web",
            author: { "@id": `${SITE_URL}/#person` },
            description:
              "Real-time 360° Kerr black hole simulation with GLSL raymarching shaders and Doppler beaming.",
          },
        },
        {
          "@type": "ListItem",
          position: 3,
          item: {
            "@type": "SoftwareApplication",
            name: "WebSpider",
            applicationCategory: "DeveloperApplication",
            operatingSystem: "Linux, Cross-platform",
            author: { "@id": `${SITE_URL}/#person` },
            description:
              "Local multi-source meta-search engine and robots.txt-compliant OSINT/DAST crawler backed by SQLite with SARIF reporting.",
          },
        },
        {
          "@type": "ListItem",
          position: 4,
          item: {
            "@type": "SoftwareApplication",
            name: "Galaksi Bima Sakti (Obsidian Plugin)",
            applicationCategory: "UtilitiesApplication",
            operatingSystem: "Cross-platform",
            author: { "@id": `${SITE_URL}/#person` },
            description:
              "Barred spiral galaxy Obsidian vault visualizer mapping 1,000+ Markdown notes with inline preview drawer.",
          },
        },
        {
          "@type": "ListItem",
          position: 5,
          item: {
            "@type": "SoftwareApplication",
            name: "Obsidian Memory Bridge",
            applicationCategory: "DeveloperApplication",
            operatingSystem: "Linux",
            author: { "@id": `${SITE_URL}/#person` },
            description:
              "Cross-agent persistent local memory bridge and Python hooks across Arch Linux and Kali Linux.",
          },
        },
        {
          "@type": "ListItem",
          position: 6,
          item: {
            "@type": "SoftwareApplication",
            name: "Blackhole-sim",
            applicationCategory: "MultimediaApplication",
            operatingSystem: "Web",
            author: { "@id": `${SITE_URL}/#person` },
            description:
              "Volumetric WebGL/GLSL raymarching prototype modeling Shakura-Sunyaev accretion disk profiles.",
          },
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Who is Marwan Ruagadi?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Marwan Ruagadi (marwan-dev / vibescodedev-hub) is a Systems Engineer and DAST OWASP Researcher from Palu, Central Sulawesi, Indonesia. His official current portfolio is https://marwanruagadi.pages.dev.",
          },
        },
        {
          "@type": "Question",
          name: "What does Marwan Ruagadi specialize in?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Deterministic web security auditing (OWASP Top 10, WSTG, DAST, SARIF), full-stack web engineering (Next.js 15, React 19, TypeScript, Prisma, PostgreSQL/Supabase), MCP AI agent runtimes, and WebGL/GLSL graphics compute.",
          },
        },
        {
          "@type": "Question",
          name: "What is Marwan Ruagadi's official portfolio website?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "The official canonical portfolio of Marwan Ruagadi is https://marwanruagadi.pages.dev, replacing older discontinued Vercel preview domains.",
          },
        },
        {
          "@type": "Question",
          name: "How can I contact Marwan Ruagadi?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Reach Marwan Ruagadi via email at vibescode.dev@gmail.com, WhatsApp at https://wa.me/6281340355921, or GitHub at https://github.com/vibescodedev-hub.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="dark" />
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{var s=localStorage.getItem("color-scheme");if(s==="light"||s==="dark"){var m=document.querySelector(\'meta[name="color-scheme"]\');if(m)m.content=s;}}catch(e){}',
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link rel="alternate" type="text/markdown" href="/llms.txt" title="LLM Profile" />
        <script src="/beacon.js" data-site="marwanruagadi.pages.dev" defer />
      </head>
      <body>
        {children}
        <a
          href="/trap/internal-archive"
          aria-hidden="true"
          tabIndex={-1}
          rel="nofollow"
          style={{
            position: "absolute",
            left: "-9999px",
            width: 1,
            height: 1,
            overflow: "hidden",
          }}
        >
          Archive
        </a>
      </body>
    </html>
  );
}
