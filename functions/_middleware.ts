import type { Env, EventContext } from "./lib/types";
import {
  classifyVisit,
  applyDnsVerification,
  isHoneypotPath,
  hashIp,
  maskIp,
  verifySearchBotDoH,
} from "./lib/classifier";

const SKIP_PREFIXES = ["/_next/", "/assets/", "/radar", "/api/radar", "/api/beacon"];
const SKIP_EXACT = new Set(["/beacon.js", "/favicon.ico", "/icon.svg"]);
const SKIP_EXT_RE = /\.(css|js|mjs|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf)$/i;

function shouldSkip(pathname: string): boolean {
  if (SKIP_EXACT.has(pathname)) return true;
  if (SKIP_PREFIXES.some((p) => pathname.startsWith(p))) return true;
  // Always capture honeypot & scanner paths even if they have an extension
  if (isHoneypotPath(pathname)) return false;
  if (/\/\.env|\/wp-login\.php|\/xmlrpc\.php|\/config\.php|\/\.git/i.test(pathname)) return false;
  if (SKIP_EXT_RE.test(pathname)) return true;
  return false;
}

async function logVisit(
  context: EventContext<Env>,
  opts: { status: number; honeypot?: boolean }
) {
  const { request, env } = context;
  if (!env.RADAR_DB) return;

  const url = new URL(request.url);
  const ip = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
  const salt = env.RADAR_IP_SALT || "marwan-dev-default";
  const country = request.cf?.country || request.headers.get("cf-ipcountry") || "";
  const asn = request.cf?.asn ? `AS${request.cf.asn}` : "";
  const asOrg = request.cf?.asOrganization || "";
  const ua = (request.headers.get("user-agent") || "").slice(0, 600);
  const referer = (request.headers.get("referer") || "").slice(0, 500);
  const acceptLang = (request.headers.get("accept-language") || "").slice(0, 120);
  const secFetchMode = (request.headers.get("sec-fetch-mode") || "").slice(0, 40);
  const secChUa = (request.headers.get("sec-ch-ua") || "").slice(0, 200);

  let cls = classifyVisit({
    user_agent: ua,
    path: url.pathname,
    referer,
    accept_lang: acceptLang,
    sec_fetch_mode: secFetchMode,
    sec_ch_ua: secChUa,
    headers_provided: true,
    honeypot: opts.honeypot,
  });

  if (cls.category === "bot-google" && cls.verifySuffixes.length > 0 && ip) {
    const dnsResult = await verifySearchBotDoH(ip, cls.verifySuffixes);
    cls = applyDnsVerification(cls, dnsResult);
  }

  const eventId = crypto.randomUUID();
  const [ipHashed] = await Promise.all([hashIp(ip, salt)]);

  try {
    await env.RADAR_DB.prepare(
      `INSERT INTO visits (
        event_id, ts, site, ip_hash, ip_masked, country, asn, as_org, method, path, query, status,
        referer, referer_host, user_agent, accept_lang, sec_fetch_mode, sec_ch_ua,
        category, label, provider, purpose, confidence, reasons_json, dns_status, js_verified, source
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        eventId,
        Date.now(),
        url.hostname,
        ipHashed,
        maskIp(ip),
        country,
        asn,
        asOrg,
        request.method,
        url.pathname.slice(0, 500),
        url.search.slice(0, 500),
        opts.status,
        referer,
        cls.referer_host,
        ua,
        acceptLang,
        secFetchMode,
        secChUa,
        cls.category,
        cls.label,
        cls.provider,
        cls.purpose,
        cls.confidence,
        JSON.stringify(cls.reasons),
        cls.dns_status || "n/a",
        0,
        opts.honeypot ? "honeypot" : "edge"
      )
      .run();
  } catch (err) {
    console.error(JSON.stringify({ event: "radar_log_error", message: String(err) }));
  }
}

export async function onRequest(context: EventContext<Env>): Promise<Response> {
  const url = new URL(context.request.url);
  const pathname = url.pathname;

  if (isHoneypotPath(pathname)) {
    context.waitUntil(logVisit(context, { status: 403, honeypot: true }));
    return new Response("Forbidden", {
      status: 403,
      headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex, nofollow" },
    });
  }

  const response = await context.next();

  if (!shouldSkip(pathname)) {
    context.waitUntil(logVisit(context, { status: response.status }));
  }

  return response;
}
