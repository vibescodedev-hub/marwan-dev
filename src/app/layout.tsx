import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Marwan Ruagadi — Systems Engineer & DAST OWASP Researcher",
  description:
    "Systems Engineer & DAST OWASP Researcher from Palu, Indonesia. Deterministic web security assessments (OWASP / WSTG), full-stack systems, MCP AI runtimes, and WebGL graphics compute.",
  metadataBase: new URL("https://marwan-dev.vercel.app"),
  openGraph: {
    title: "Marwan Ruagadi — Systems Engineer & DAST OWASP Researcher",
    description:
      "Deterministic web security assessments (OWASP / WSTG), production web systems, MCP AI runtimes, and WebGL graphics compute.",
    url: "https://marwan-dev.vercel.app",
    siteName: "marwan-dev",
    locale: "id_ID",
    type: "website",
  },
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
      </head>
      <body>{children}</body>
    </html>
  );
}
