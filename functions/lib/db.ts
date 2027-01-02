import type { D1Database } from "./types";
import { classifyVisit, applyDnsVerification, maskIp, hashIp } from "./classifier";

export interface VisitRow {
  id: number;
  event_id: string;
  ts: number;
  site: string;
  ip_hash: string;
  ip_masked: string;
  country: string;
  asn: string;
  as_org: string;
  method: string;
  path: string;
  query: string;
  status: number;
  referer: string;
  referer_host: string;
  user_agent: string;
  accept_lang: string;
  sec_fetch_mode: string;
  sec_ch_ua: string;
  category: string;
  label: string;
  provider: string;
  purpose: string;
  confidence: string;
  reasons_json: string;
  dns_status: string;
  js_verified: number;
  source: string;
}

export function hydrateVisit(row: VisitRow) {
  let reasons: string[] = [];
  try {
    reasons = JSON.parse(row.reasons_json || "[]");
  } catch {
    reasons = [];
  }
  return {
    ...row,
    js_verified: Boolean(row.js_verified),
    reasons,
  };
}

function buildWhere(opts: { sinceTs?: number; site?: string; category?: string; q?: string }) {
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (opts.sinceTs && opts.sinceTs > 0) {
    clauses.push("ts >= ?");
    params.push(opts.sinceTs);
  }
  if (opts.site && opts.site !== "all") {
    clauses.push("site = ?");
    params.push(opts.site);
  }
  if (opts.category && opts.category !== "all") {
    clauses.push("category = ?");
    params.push(opts.category);
  }
  if (opts.q && opts.q.trim()) {
    const like = `%${opts.q.trim()}%`;
    clauses.push(
      "(path LIKE ? OR user_agent LIKE ? OR label LIKE ? OR provider LIKE ? OR referer_host LIKE ? OR ip_masked LIKE ? OR as_org LIKE ?)"
    );
    params.push(like, like, like, like, like, like, like);
  }
  return {
    where: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "",
    params,
  };
}

export async function getStats(db: D1Database, opts: { range?: string; site?: string }) {
  const range = opts.range || "24h";
  const site = opts.site || "all";
  const now = Date.now();

  let sinceTs = 0;
  let bucketMs = 60 * 60 * 1000;
  let bucketCount = 24;

  if (range === "24h") {
    sinceTs = now - 24 * 60 * 60 * 1000;
    bucketMs = 60 * 60 * 1000;
    bucketCount = 24;
  } else if (range === "7d") {
    sinceTs = now - 7 * 24 * 60 * 60 * 1000;
    bucketMs = 24 * 60 * 60 * 1000;
    bucketCount = 7;
  } else {
    sinceTs = 0;
    bucketMs = 24 * 60 * 60 * 1000;
    bucketCount = 14;
  }

  const { where, params } = buildWhere({ sinceTs, site });
  const andPrefix = where ? `${where} AND` : "WHERE";

  const [
    countsRes,
    humanJsRes,
    botDnsRes,
    spoofedRes,
    aiPurposeRes,
    timelineRes,
    topAgentsRes,
    topPathsRes,
    topReferersRes,
    sitesRes,
    demoRes,
  ] = await Promise.all([
    db.prepare(`SELECT category, COUNT(*) AS cnt FROM visits ${where} GROUP BY category`).bind(...params).all<{ category: string; cnt: number }>(),
    db.prepare(`SELECT COUNT(*) AS cnt FROM visits ${andPrefix} category = 'manusia' AND js_verified = 1`).bind(...params).first<{ cnt: number }>(),
    db.prepare(`SELECT COUNT(*) AS cnt FROM visits ${andPrefix} category = 'bot-google' AND dns_status = 'verified'`).bind(...params).first<{ cnt: number }>(),
    db.prepare(`SELECT COUNT(*) AS cnt FROM visits ${andPrefix} purpose = 'spoofed-bot'`).bind(...params).first<{ cnt: number }>(),
    db.prepare(`SELECT purpose, COUNT(*) AS cnt FROM visits ${andPrefix} category = 'ai' GROUP BY purpose`).bind(...params).all<{ purpose: string; cnt: number }>(),
    db.prepare(`SELECT (CAST(ts / ? AS INTEGER) * ?) AS bucket_ts, category, COUNT(*) AS cnt FROM visits ${where} GROUP BY bucket_ts, category ORDER BY bucket_ts ASC`).bind(bucketMs, bucketMs, ...params).all<{ bucket_ts: number; category: string; cnt: number }>(),
    db.prepare(`SELECT label, provider, category, purpose, COUNT(*) AS cnt FROM visits ${andPrefix} category != 'manusia' GROUP BY label, category ORDER BY cnt DESC LIMIT 8`).bind(...params).all(),
    db.prepare(`SELECT path, COUNT(*) AS cnt, SUM(CASE WHEN category='ai' THEN 1 ELSE 0 END) AS ai_cnt, SUM(CASE WHEN category='bot-google' THEN 1 ELSE 0 END) AS google_cnt, SUM(CASE WHEN category='manusia' THEN 1 ELSE 0 END) AS human_cnt, SUM(CASE WHEN category='scraper-nyasar' THEN 1 ELSE 0 END) AS scraper_cnt FROM visits ${where} GROUP BY path ORDER BY cnt DESC LIMIT 8`).bind(...params).all(),
    db.prepare(`SELECT CASE WHEN referer_host='' THEN 'Direct' ELSE referer_host END AS source_host, COUNT(*) AS cnt FROM visits ${andPrefix} category = 'manusia' GROUP BY source_host ORDER BY cnt DESC LIMIT 6`).bind(...params).all(),
    db.prepare(`SELECT site, COUNT(*) AS cnt FROM visits GROUP BY site ORDER BY cnt DESC`).all(),
    db.prepare(`SELECT COUNT(*) AS cnt FROM visits WHERE source = 'demo'`).first<{ cnt: number }>(),
  ]);

  const counts: Record<string, number> = {
    total: 0,
    manusia: 0,
    "bot-google": 0,
    ai: 0,
    "scraper-nyasar": 0,
  };
  for (const r of countsRes.results || []) {
    counts[r.category] = Number(r.cnt);
    counts.total += Number(r.cnt);
  }

  const aiBreakdown: Record<string, number> = { training: 0, "live-search": 0, "user-fetch": 0 };
  for (const r of aiPurposeRes.results || []) {
    if (r.purpose in aiBreakdown) aiBreakdown[r.purpose] = Number(r.cnt);
  }

  const startEdge = Math.floor((now - (bucketCount - 1) * bucketMs) / bucketMs) * bucketMs;
  const bucketMap = new Map<number, Record<string, number>>();
  const timeline: Array<Record<string, number>> = [];
  for (let i = 0; i < bucketCount; i++) {
    const bStart = startEdge + i * bucketMs;
    const entry = { ts: bStart, manusia: 0, "bot-google": 0, ai: 0, "scraper-nyasar": 0 };
    bucketMap.set(bStart, entry);
    timeline.push(entry);
  }
  for (const r of timelineRes.results || []) {
    const bTs = Math.floor(Number(r.bucket_ts) / bucketMs) * bucketMs;
    const target = bucketMap.get(bTs);
    if (target && r.category in target) target[r.category] += Number(r.cnt);
  }

  return {
    range,
    site,
    counts,
    meta: {
      humanJsVerified: Number(humanJsRes?.cnt || 0),
      botDnsVerified: Number(botDnsRes?.cnt || 0),
      spoofedCount: Number(spoofedRes?.cnt || 0),
      aiBreakdown,
      demoCount: Number(demoRes?.cnt || 0),
    },
    timeline,
    bucketMs,
    topAgents: topAgentsRes.results || [],
    topPaths: topPathsRes.results || [],
    topReferers: topReferersRes.results || [],
    sites: sitesRes.results || [],
    runtime: "cloudflare-d1",
  };
}

export async function listVisits(
  db: D1Database,
  opts: { category?: string; q?: string; site?: string; limit?: number; offset?: number }
) {
  const limit = Math.min(Math.max(Number(opts.limit) || 60, 1), 200);
  const offset = Math.max(Number(opts.offset) || 0, 0);
  const { where, params } = buildWhere({
    site: opts.site || "all",
    category: opts.category || "all",
    q: opts.q || "",
  });

  const [totalRow, rowsRes] = await Promise.all([
    db.prepare(`SELECT COUNT(*) AS cnt FROM visits ${where}`).bind(...params).first<{ cnt: number }>(),
    db
      .prepare(`SELECT * FROM visits ${where} ORDER BY ts DESC, id DESC LIMIT ? OFFSET ?`)
      .bind(...params, limit, offset)
      .all<VisitRow>(),
  ]);

  return {
    total: Number(totalRow?.cnt || 0),
    limit,
    offset,
    items: (rowsRes.results || []).map(hydrateVisit),
  };
}

const DEMO_SAMPLES = [
  { site: "marwanruagadi.pages.dev", ip: "114.125.10.22", country: "ID", as_org: "PT Telekomunikasi Indonesia", path: "/", referer: "https://www.google.com/", ua: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/134.0.0.0 Safari/537.36", lang: "id-ID,id;q=0.9", sec: "navigate", js: true, status: 200 },
  { site: "marwanruagadi.pages.dev", ip: "66.249.66.1", country: "US", as_org: "Google LLC", path: "/sitemap.xml", referer: "", ua: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", dnsMock: { status: "verified", hostname: "crawl-66-249-66-1.googlebot.com" }, status: 200 },
  { site: "marwanruagadi.pages.dev", ip: "23.98.142.176", country: "US", as_org: "Microsoft Corporation", path: "/", referer: "", ua: "Mozilla/5.0 AppleWebKit/537.36 (compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)", status: 200 },
  { site: "marwanruagadi.pages.dev", ip: "3.12.91.44", country: "US", as_org: "Amazon.com, Inc.", path: "/", referer: "", ua: "Mozilla/5.0 AppleWebKit/537.36 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)", status: 200 },
  { site: "marwanruagadi.pages.dev", ip: "185.220.101.4", country: "DE", as_org: "Tor Exit Node", path: "/.env", referer: "", ua: "python-requests/2.32.3", status: 404 },
  { site: "marwanruagadi.pages.dev", ip: "45.134.26.8", country: "RU", as_org: "Unknown VPS", path: "/", referer: "", ua: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", dnsMock: { status: "failed", hostname: "host-45-134.unknown-vps.net" }, status: 200 },
];

export async function insertDemoVisits(db: D1Database, salt: string, count = 12) {
  const now = Date.now();
  const total = Math.min(Math.max(Number(count) || 12, 1), 30);
  const stmts = [];

  for (let i = 0; i < total; i++) {
    const s = DEMO_SAMPLES[i % DEMO_SAMPLES.length];
    const ts = now - Math.floor(Math.random() * 18 * 60 * 60 * 1000);
    let cls = classifyVisit({
      user_agent: s.ua,
      path: s.path,
      referer: s.referer,
      accept_lang: s.lang || "",
      sec_fetch_mode: s.sec || "",
      headers_provided: true,
      js_verified: Boolean(s.js),
    });
    if (s.dnsMock) cls = applyDnsVerification(cls, s.dnsMock);

    stmts.push(
      db
        .prepare(
          `INSERT INTO visits (
            event_id, ts, site, ip_hash, ip_masked, country, asn, as_org, method, path, query, status,
            referer, referer_host, user_agent, accept_lang, sec_fetch_mode, sec_ch_ua,
            category, label, provider, purpose, confidence, reasons_json, dns_status, js_verified, source
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          crypto.randomUUID(),
          ts,
          s.site,
          await hashIp(s.ip, salt),
          maskIp(s.ip),
          s.country,
          "",
          s.as_org,
          "GET",
          s.path,
          "",
          s.status,
          s.referer,
          cls.referer_host,
          s.ua,
          s.lang || "",
          s.sec || "",
          "",
          cls.category,
          cls.label,
          cls.provider,
          cls.purpose,
          cls.confidence,
          JSON.stringify(cls.reasons),
          cls.dns_status || "n/a",
          s.js ? 1 : 0,
          "demo"
        )
    );
  }

  await db.batch(stmts);
  return { count: total };
}
