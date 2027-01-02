// Edge-compatible Traffic Radar classifier (Cloudflare Pages Functions)

export type TrafficCategory = "manusia" | "bot-google" | "ai" | "scraper-nyasar";

export interface ClassificationResult {
  category: TrafficCategory;
  label: string;
  provider: string;
  purpose: string;
  confidence: "high" | "medium" | "low";
  referer_host: string;
  reasons: string[];
  verifySuffixes: string[];
  dns_status?: string;
}

const HONEYPOT_PATHS = ["/trap/internal-archive", "/__radar_trap", "/admin-backup-hidden"];

const SCANNER_PATH_PATTERNS = [
  /\/\.env(?:\.|$|\/)/i,
  /\/\.git(?:\/|$)/i,
  /\/\.aws(?:\/|$)/i,
  /\/\.htaccess/i,
  /\/\.htpasswd/i,
  /\/wp-admin(?:\/|$)/i,
  /\/wp-login\.php/i,
  /\/wp-content\/plugins/i,
  /\/wp-includes/i,
  /\/xmlrpc\.php/i,
  /\/phpmyadmin/i,
  /\/pma(?:\/|$)/i,
  /\/config\.php/i,
  /\/actuator(?:\/|$)/i,
  /\/vendor\/phpunit/i,
  /\/cgi-bin(?:\/|$)/i,
  /\/boaform/i,
  /\/autodiscover/i,
  /\/server-status/i,
  /\/eval-stdin\.php/i,
  /\/etc\/passwd/i,
  /\/id_rsa/i,
  /\.\.\//,
  /%2e%2e/i,
];

const AI_RULES = [
  { re: /OAI-SearchBot/i, label: "OAI-SearchBot", provider: "OpenAI", purpose: "live-search" },
  { re: /ChatGPT-User/i, label: "ChatGPT-User", provider: "OpenAI", purpose: "user-fetch" },
  { re: /GPTBot/i, label: "GPTBot", provider: "OpenAI", purpose: "training" },
  { re: /Claude-SearchBot/i, label: "Claude-SearchBot", provider: "Anthropic", purpose: "live-search" },
  { re: /Claude-User/i, label: "Claude-User", provider: "Anthropic", purpose: "user-fetch" },
  { re: /Claude-Web/i, label: "Claude-Web", provider: "Anthropic", purpose: "user-fetch" },
  { re: /ClaudeBot/i, label: "ClaudeBot", provider: "Anthropic", purpose: "training" },
  { re: /anthropic-ai/i, label: "Anthropic-AI", provider: "Anthropic", purpose: "training" },
  { re: /Perplexity-User/i, label: "Perplexity-User", provider: "Perplexity", purpose: "user-fetch" },
  { re: /PerplexityBot/i, label: "PerplexityBot", provider: "Perplexity", purpose: "live-search" },
  { re: /Google-Extended/i, label: "Google-Extended", provider: "Google AI", purpose: "training" },
  { re: /Applebot-Extended/i, label: "Applebot-Extended", provider: "Apple AI", purpose: "training" },
  { re: /Meta-ExternalAgent/i, label: "Meta-ExternalAgent", provider: "Meta AI", purpose: "training" },
  { re: /Meta-ExternalFetcher/i, label: "Meta-ExternalFetcher", provider: "Meta AI", purpose: "user-fetch" },
  { re: /FacebookBot/i, label: "FacebookBot", provider: "Meta AI", purpose: "training" },
  { re: /Bytespider/i, label: "Bytespider", provider: "ByteDance", purpose: "training" },
  { re: /CCBot/i, label: "CCBot", provider: "Common Crawl", purpose: "training" },
  { re: /Amazonbot/i, label: "Amazonbot", provider: "Amazon", purpose: "training" },
  { re: /MistralAI-User/i, label: "MistralAI-User", provider: "Mistral AI", purpose: "user-fetch" },
  { re: /cohere-training-data-crawler|cohere-ai/i, label: "CohereBot", provider: "Cohere", purpose: "training" },
  { re: /Diffbot/i, label: "Diffbot", provider: "Diffbot", purpose: "training" },
  { re: /YouBot/i, label: "YouBot", provider: "You.com", purpose: "live-search" },
  { re: /DuckAssistBot/i, label: "DuckAssistBot", provider: "DuckDuckGo AI", purpose: "user-fetch" },
  { re: /DeepSeekBot/i, label: "DeepSeekBot", provider: "DeepSeek", purpose: "training" },
  { re: /AI2Bot/i, label: "AI2Bot", provider: "Allen AI", purpose: "training" },
  { re: /PetalBot/i, label: "PetalBot", provider: "Huawei Petal", purpose: "live-search" },
  { re: /Omgilibot|Omgili/i, label: "Omgilibot", provider: "Webz.io", purpose: "training" },
  { re: /TimpiBot/i, label: "TimpiBot", provider: "Timpi", purpose: "training" },
  { re: /ImagesiftBot/i, label: "ImagesiftBot", provider: "ImageSift", purpose: "training" },
];

const SEARCH_BOT_RULES = [
  { re: /Googlebot-Image/i, label: "Googlebot-Image", provider: "Google", verifySuffixes: [".googlebot.com", ".google.com"] },
  { re: /Googlebot-Video/i, label: "Googlebot-Video", provider: "Google", verifySuffixes: [".googlebot.com", ".google.com"] },
  { re: /Googlebot-News/i, label: "Googlebot-News", provider: "Google", verifySuffixes: [".googlebot.com", ".google.com"] },
  { re: /Googlebot/i, label: "Googlebot", provider: "Google", verifySuffixes: [".googlebot.com", ".google.com"] },
  { re: /Google-InspectionTool/i, label: "Google-InspectionTool", provider: "Google", verifySuffixes: [".googlebot.com", ".google.com"] },
  { re: /AdsBot-Google/i, label: "AdsBot-Google", provider: "Google", verifySuffixes: [".googlebot.com", ".google.com"] },
  { re: /Mediapartners-Google/i, label: "Mediapartners-Google", provider: "Google", verifySuffixes: [".googlebot.com", ".google.com"] },
  { re: /Storebot-Google/i, label: "Storebot-Google", provider: "Google", verifySuffixes: [".googlebot.com", ".google.com"] },
  { re: /GoogleOther/i, label: "GoogleOther", provider: "Google", verifySuffixes: [".googlebot.com", ".google.com"] },
  { re: /bingbot|BingPreview|adidxbot|msnbot/i, label: "Bingbot", provider: "Microsoft Bing", verifySuffixes: [".search.msn.com"] },
  { re: /DuckDuckBot/i, label: "DuckDuckBot", provider: "DuckDuckGo", verifySuffixes: [] },
  { re: /Applebot/i, label: "Applebot", provider: "Apple Search", verifySuffixes: [".applebot.apple.com"] },
  { re: /Yandex(?:Bot|Images|MobileBot|RenderResourcesBot)/i, label: "YandexBot", provider: "Yandex", verifySuffixes: [".yandex.ru", ".yandex.com", ".yandex.net"] },
  { re: /Slurp/i, label: "Yahoo Slurp", provider: "Yahoo", verifySuffixes: [".crawl.yahoo.net"] },
  { re: /Baiduspider/i, label: "Baiduspider", provider: "Baidu", verifySuffixes: [".crawl.baidu.com", ".crawl.baidu.jp"] },
  { re: /BraveBot/i, label: "BraveBot", provider: "Brave Search", verifySuffixes: [] },
  { re: /SeznamBot/i, label: "SeznamBot", provider: "Seznam", verifySuffixes: [".seznam.cz"] },
  { re: /Qwantify/i, label: "Qwantify", provider: "Qwant", verifySuffixes: [] },
  { re: /Yeti\//i, label: "Naver Yeti", provider: "Naver", verifySuffixes: [] },
];

const SECURITY_SCANNER_RULES = [
  { re: /sqlmap/i, label: "sqlmap", provider: "Security Scanner" },
  { re: /nikto/i, label: "Nikto", provider: "Security Scanner" },
  { re: /nmap/i, label: "Nmap", provider: "Security Scanner" },
  { re: /masscan/i, label: "Masscan", provider: "Security Scanner" },
  { re: /nuclei/i, label: "Nuclei", provider: "Security Scanner" },
  { re: /zgrab/i, label: "ZGrab", provider: "Internet Scanner" },
  { re: /dirbuster|gobuster|ffuf/i, label: "Dir Fuzzer", provider: "Security Scanner" },
  { re: /wpscan/i, label: "WPScan", provider: "Security Scanner" },
  { re: /acunetix|nessus|qualys/i, label: "Vuln Scanner", provider: "Security Scanner" },
  { re: /shodan|censys|internetmeasurement/i, label: "Internet Scanner", provider: "Internet Scanner" },
];

const HEADLESS_RULES = [
  { re: /HeadlessChrome/i, label: "Headless Chrome", provider: "Automation" },
  { re: /Puppeteer/i, label: "Puppeteer", provider: "Automation" },
  { re: /Playwright/i, label: "Playwright", provider: "Automation" },
  { re: /Selenium/i, label: "Selenium", provider: "Automation" },
  { re: /PhantomJS/i, label: "PhantomJS", provider: "Automation" },
];

const SCRAPER_CLIENT_RULES = [
  { re: /python-requests/i, label: "python-requests", provider: "Python Script" },
  { re: /python-urllib/i, label: "python-urllib", provider: "Python Script" },
  { re: /python-httpx|httpx\//i, label: "httpx", provider: "Python Script" },
  { re: /aiohttp/i, label: "aiohttp", provider: "Python Script" },
  { re: /Scrapy/i, label: "Scrapy", provider: "Scraper Framework" },
  { re: /^curl\//i, label: "curl", provider: "CLI Client" },
  { re: /^wget\//i, label: "wget", provider: "CLI Client" },
  { re: /Go-http-client/i, label: "Go-http-client", provider: "Go Script" },
  { re: /axios\//i, label: "axios", provider: "Node.js Script" },
  { re: /node-fetch|undici|got\//i, label: "Node HTTP Client", provider: "Node.js Script" },
  { re: /libwww-perl/i, label: "libwww-perl", provider: "Perl Script" },
  { re: /okhttp/i, label: "OkHttp", provider: "HTTP Client" },
  { re: /Java\/|Apache-HttpClient/i, label: "Java HTTP Client", provider: "Java Script" },
  { re: /GuzzleHttp/i, label: "GuzzleHttp", provider: "PHP Script" },
  { re: /HTTrack/i, label: "HTTrack", provider: "Site Mirror" },
  { re: /colly/i, label: "Colly", provider: "Go Scraper" },
];

const SEO_SCRAPER_RULES = [
  { re: /WebSpider/i, label: "WebSpider", provider: "OSINT Tool" },
  { re: /AhrefsBot/i, label: "AhrefsBot", provider: "Ahrefs SEO" },
  { re: /SemrushBot/i, label: "SemrushBot", provider: "Semrush SEO" },
  { re: /MJ12bot/i, label: "MJ12bot", provider: "Majestic SEO" },
  { re: /DotBot/i, label: "DotBot", provider: "Moz SEO" },
  { re: /BLEXBot/i, label: "BLEXBot", provider: "WebmeUp SEO" },
  { re: /DataForSeoBot/i, label: "DataForSeoBot", provider: "DataForSEO" },
  { re: /Screaming Frog/i, label: "Screaming Frog", provider: "SEO Crawler" },
  { re: /MegaIndex/i, label: "MegaIndex", provider: "SEO Crawler" },
  { re: /Sogou/i, label: "Sogou Spider", provider: "Sogou" },
  { re: /SeobilityBot/i, label: "SeobilityBot", provider: "Seobility SEO" },
  { re: /ZoominfoBot/i, label: "ZoominfoBot", provider: "ZoomInfo" },
];

const LINK_PREVIEW_RULES = [
  { re: /WhatsApp/i, label: "WhatsApp Preview", provider: "Link Preview" },
  { re: /TelegramBot/i, label: "Telegram Preview", provider: "Link Preview" },
  { re: /Discordbot/i, label: "Discord Preview", provider: "Link Preview" },
  { re: /Twitterbot/i, label: "X / Twitter Preview", provider: "Link Preview" },
  { re: /Slackbot/i, label: "Slack Preview", provider: "Link Preview" },
  { re: /LinkedInBot/i, label: "LinkedIn Preview", provider: "Link Preview" },
  { re: /facebookexternalhit/i, label: "Facebook Preview", provider: "Link Preview" },
];

export function isHoneypotPath(pathname: string): boolean {
  const lower = (pathname || "").toLowerCase();
  return HONEYPOT_PATHS.some((p) => lower === p || lower.startsWith(`${p}/`));
}

export function parseRefererHost(referer?: string): string {
  if (!referer) return "";
  try {
    return new URL(referer).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

function describeReferer(host: string): string {
  if (!host) return "Direct";
  if (/google\./i.test(host)) return "Google Search";
  if (/bing\./i.test(host)) return "Bing Search";
  if (/duckduckgo\./i.test(host)) return "DuckDuckGo";
  if (/yandex\./i.test(host)) return "Yandex Search";
  if (/chatgpt\.com|openai\.com/i.test(host)) return "ChatGPT";
  if (/perplexity\.ai/i.test(host)) return "Perplexity";
  if (/claude\.ai/i.test(host)) return "Claude";
  if (/github\.com/i.test(host)) return "GitHub";
  if (/t\.co|x\.com|twitter\.com/i.test(host)) return "X / Twitter";
  if (/instagram\.com/i.test(host)) return "Instagram";
  if (/tiktok\.com/i.test(host)) return "TikTok";
  if (/linkedin\.com|lnkd\.in/i.test(host)) return "LinkedIn";
  if (/reddit\.com/i.test(host)) return "Reddit";
  if (/youtube\.com|youtu\.be/i.test(host)) return "YouTube";
  return host;
}

function parseBrowserLabel(ua: string): string {
  let browser = "Browser";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/SamsungBrowser/i.test(ua)) browser = "Samsung Browser";
  else if (/Firefox\/|FxiOS/i.test(ua)) browser = "Firefox";
  else if (/Chrome\/|CriOS/i.test(ua)) browser = "Chrome";
  else if (/Safari\//i.test(ua) && /Version\//i.test(ua)) browser = "Safari";

  let os = "";
  if (/iPhone/i.test(ua)) os = "iPhone";
  else if (/iPad/i.test(ua)) os = "iPad";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Macintosh|Mac OS X/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";
  return os ? `${browser} • ${os}` : browser;
}

export function maskIp(ip: string): string {
  const clean = (ip || "").trim().replace(/^::ffff:/i, "");
  if (!clean) return "unknown";
  if (clean.includes(".")) {
    const p = clean.split(".");
    return p.length === 4 ? `${p[0]}.${p[1]}.${p[2]}.x` : clean;
  }
  if (clean.includes(":")) {
    const p = clean.split(":").filter(Boolean);
    return `${p.slice(0, 3).join(":")}::x`;
  }
  return clean;
}

export async function hashIp(ip: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${ip || "unknown"}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 16);
}

export function classifyVisit(input: {
  user_agent?: string;
  path?: string;
  referer?: string;
  accept_lang?: string;
  sec_fetch_mode?: string;
  sec_ch_ua?: string;
  headers_provided?: boolean;
  js_verified?: boolean;
  webdriver?: boolean;
  honeypot?: boolean;
}): ClassificationResult {
  const ua = String(input.user_agent || "").trim();
  const path = String(input.path || "/");
  const refererHost = parseRefererHost(input.referer);
  const acceptLang = String(input.accept_lang || "").trim();
  const secFetchMode = String(input.sec_fetch_mode || "").trim();
  const secChUa = String(input.sec_ch_ua || "").trim();
  const headersProvided = Boolean(input.headers_provided);
  const jsVerified = Boolean(input.js_verified);
  const webdriver = Boolean(input.webdriver);
  const honeypot = Boolean(input.honeypot) || isHoneypotPath(path);

  if (honeypot) {
    return {
      category: "scraper-nyasar",
      label: "Honeypot Trigger",
      provider: "Trap Hit",
      purpose: "honeypot",
      confidence: "high",
      referer_host: refererHost,
      reasons: [`Akses link jebakan (honeypot): ${path}`],
      verifySuffixes: [],
    };
  }

  if (SCANNER_PATH_PATTERNS.some((re) => re.test(path))) {
    return {
      category: "scraper-nyasar",
      label: "Vulnerability Scanner",
      provider: "Path Probe",
      purpose: "scanner",
      confidence: "high",
      referer_host: refererHost,
      reasons: [`Akses path mencurigakan: ${path}`],
      verifySuffixes: [],
    };
  }

  if (webdriver) {
    return {
      category: "scraper-nyasar",
      label: "Headless Browser",
      provider: "WebDriver",
      purpose: "automation",
      confidence: "high",
      referer_host: refererHost,
      reasons: ["Signal navigator.webdriver = true dari beacon JS"],
      verifySuffixes: [],
    };
  }

  if (ua.length < 8) {
    return {
      category: "scraper-nyasar",
      label: "No User-Agent",
      provider: "Unknown Client",
      purpose: "scraper",
      confidence: "high",
      referer_host: refererHost,
      reasons: ["User-Agent kosong atau terlalu pendek"],
      verifySuffixes: [],
    };
  }

  for (const rule of AI_RULES) {
    if (rule.re.test(ua)) {
      const desc =
        rule.purpose === "live-search"
          ? "live search / indexing AI"
          : rule.purpose === "user-fetch"
            ? "diambil saat user chat dengan AI"
            : "crawler training dataset AI";
      return {
        category: "ai",
        label: rule.label,
        provider: rule.provider,
        purpose: rule.purpose,
        confidence: "high",
        referer_host: refererHost,
        reasons: [`Cocok signature AI ${rule.provider} (${desc})`],
        verifySuffixes: [],
      };
    }
  }

  for (const rule of SEARCH_BOT_RULES) {
    if (rule.re.test(ua)) {
      return {
        category: "bot-google",
        label: rule.label,
        provider: rule.provider,
        purpose: "search-index",
        confidence: rule.verifySuffixes.length ? "medium" : "high",
        referer_host: refererHost,
        reasons: [
          `Cocok User-Agent search engine ${rule.provider}`,
          rule.verifySuffixes.length
            ? "Menunggu verifikasi FCrDNS (DoH)"
            : "Tidak memiliki pola FCrDNS resmi",
        ],
        verifySuffixes: rule.verifySuffixes,
      };
    }
  }

  for (const rule of SECURITY_SCANNER_RULES) {
    if (rule.re.test(ua)) {
      return {
        category: "scraper-nyasar",
        label: rule.label,
        provider: rule.provider,
        purpose: "scanner",
        confidence: "high",
        referer_host: refererHost,
        reasons: [`Signature security scanner: ${rule.label}`],
        verifySuffixes: [],
      };
    }
  }

  for (const rule of HEADLESS_RULES) {
    if (rule.re.test(ua)) {
      return {
        category: "scraper-nyasar",
        label: rule.label,
        provider: rule.provider,
        purpose: "automation",
        confidence: "high",
        referer_host: refererHost,
        reasons: [`Signature headless browser: ${rule.label}`],
        verifySuffixes: [],
      };
    }
  }

  for (const rule of SCRAPER_CLIENT_RULES) {
    if (rule.re.test(ua)) {
      return {
        category: "scraper-nyasar",
        label: rule.label,
        provider: rule.provider,
        purpose: "scraper",
        confidence: "high",
        referer_host: refererHost,
        reasons: [`HTTP client / script: ${rule.label}`],
        verifySuffixes: [],
      };
    }
  }

  for (const rule of SEO_SCRAPER_RULES) {
    if (rule.re.test(ua)) {
      return {
        category: "scraper-nyasar",
        label: rule.label,
        provider: rule.provider,
        purpose: "seo-crawler",
        confidence: "high",
        referer_host: refererHost,
        reasons: [`Crawler SEO komersial: ${rule.label}`],
        verifySuffixes: [],
      };
    }
  }

  for (const rule of LINK_PREVIEW_RULES) {
    if (rule.re.test(ua)) {
      return {
        category: "scraper-nyasar",
        label: rule.label,
        provider: rule.provider,
        purpose: "link-preview",
        confidence: "high",
        referer_host: refererHost,
        reasons: [`Bot preview tautan (${rule.label})`],
        verifySuffixes: [],
      };
    }
  }

  if (/\b(bot|crawler|spider|scraper|slurp|archiver|fetcher|harvest)\b/i.test(ua)) {
    return {
      category: "scraper-nyasar",
      label: "Unknown Bot",
      provider: "Generic Bot",
      purpose: "scraper",
      confidence: "medium",
      referer_host: refererHost,
      reasons: ["User-Agent mengandung kata kunci bot/crawler/spider/scraper"],
      verifySuffixes: [],
    };
  }

  const looksLikeBrowser =
    /Mozilla\/5\.0/i.test(ua) && /(Chrome|Firefox|Safari|Edg|OPR)\//i.test(ua);

  if (looksLikeBrowser) {
    if (headersProvided && !jsVerified && !acceptLang && !secFetchMode && !secChUa) {
      return {
        category: "scraper-nyasar",
        label: "Suspicious Browser UA",
        provider: "Header Anomaly",
        purpose: "scraper",
        confidence: "medium",
        referer_host: refererHost,
        reasons: ["Mengaku browser modern tapi tanpa Accept-Language & Sec-Fetch-*"],
        verifySuffixes: [],
      };
    }

    const origin = describeReferer(refererHost);
    const reasons = [`Browser valid (${parseBrowserLabel(ua)})`, `Asal: ${origin}`];
    if (jsVerified) reasons.push("Eksekusi JavaScript terverifikasi via beacon");
    else if (acceptLang || secFetchMode) reasons.push("Header browser lengkap (Accept-Language / Sec-Fetch-*)");

    return {
      category: "manusia",
      label: parseBrowserLabel(ua),
      provider: origin,
      purpose: refererHost ? "referral" : "direct",
      confidence: jsVerified ? "high" : acceptLang || secFetchMode ? "high" : "medium",
      referer_host: refererHost,
      reasons,
      verifySuffixes: [],
    };
  }

  return {
    category: "scraper-nyasar",
    label: "Unrecognized Client",
    provider: "Unknown",
    purpose: "scraper",
    confidence: "low",
    referer_host: refererHost,
    reasons: ["Format User-Agent bukan browser standar & bukan bot terdaftar"],
    verifySuffixes: [],
  };
}

function ipToPtrName(ip: string): string | null {
  const clean = (ip || "").trim().replace(/^::ffff:/i, "");
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(clean)) {
    return `${clean.split(".").reverse().join(".")}.in-addr.arpa`;
  }
  return null;
}

export async function verifySearchBotDoH(
  ip: string,
  expectedSuffixes: string[]
): Promise<{ status: string; hostname?: string }> {
  if (!expectedSuffixes.length) return { status: "skipped" };
  const ptrName = ipToPtrName(ip);
  if (!ptrName) return { status: "skipped" };

  try {
    const ptrRes = await fetch(
      `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(ptrName)}&type=PTR`,
      { headers: { Accept: "application/dns-json" } }
    );
    if (!ptrRes.ok) return { status: "error" };
    const ptrJson = (await ptrRes.json()) as { Answer?: Array<{ data?: string }> };
    const hostnames = (ptrJson.Answer || [])
      .map((a) => (a.data || "").replace(/\.$/, "").toLowerCase())
      .filter(Boolean);

    if (!hostnames.length) return { status: "failed" };

    const matched = hostnames.find((h) =>
      expectedSuffixes.some((s) => h.endsWith(s.toLowerCase()))
    );
    if (!matched) return { status: "failed", hostname: hostnames[0] };

    const fwdRes = await fetch(
      `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(matched)}&type=A`,
      { headers: { Accept: "application/dns-json" } }
    );
    if (!fwdRes.ok) return { status: "error", hostname: matched };
    const fwdJson = (await fwdRes.json()) as { Answer?: Array<{ data?: string }> };
    const ips = (fwdJson.Answer || []).map((a) => (a.data || "").trim());

    return ips.includes(ip.trim())
      ? { status: "verified", hostname: matched }
      : { status: "failed", hostname: matched };
  } catch {
    return { status: "error" };
  }
}

export function applyDnsVerification(
  cls: ClassificationResult,
  dnsResult: { status: string; hostname?: string }
): ClassificationResult {
  const existing = cls.reasons.filter((r) => !r.startsWith("Menunggu verifikasi FCrDNS"));
  if (dnsResult.status === "skipped") {
    return { ...cls, dns_status: "skipped", reasons: existing };
  }
  if (dnsResult.status === "verified") {
    return {
      ...cls,
      category: "bot-google",
      confidence: "high",
      dns_status: "verified",
      reasons: [...existing, `FCrDNS DoH valid: ${dnsResult.hostname}`],
    };
  }
  if (dnsResult.status === "failed") {
    return {
      ...cls,
      category: "scraper-nyasar",
      label: `Fake ${cls.label}`,
      provider: "Spoofed Bot",
      purpose: "spoofed-bot",
      confidence: "high",
      dns_status: "failed",
      reasons: [
        ...existing,
        dnsResult.hostname
          ? `FCrDNS GAGAL: PTR ${dnsResult.hostname} tidak cocok domain resmi`
          : "FCrDNS GAGAL: IP tidak memiliki PTR resmi",
      ],
    };
  }
  return { ...cls, dns_status: dnsResult.status, reasons: existing };
}
