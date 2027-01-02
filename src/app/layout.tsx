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
      name: "Marwan Ruagadi",
      alternateName: ["marwan-dev", "vibescodedev-hub", "vibecode.dev"],
      jobTitle: "Systems Engineer & DAST OWASP Researcher",
      url: SITE_URL,
      image: `${SITE_URL}/assets/profile.jpg`,
      email: "mailto:vibescode.dev@gmail.com",
      sameAs: ["https://github.com/vibescodedev-hub"],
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
        "Full-Stack Web Development",
        "Next.js",
        "TypeScript",
        "Python",
        "Model Context Protocol",
        "WebGL",
      ],
    },
    {
      "@type": "WebSite",
      name: "Marwan Ruagadi — marwan-dev",
      url: SITE_URL,
      inLanguage: ["id", "en"],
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
