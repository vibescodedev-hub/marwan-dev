import type { Env, EventContext } from "../lib/types";
import { jsonResponse } from "../lib/types";
import { classifyVisit, hashIp, maskIp } from "../lib/classifier";

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

export async function onRequestPost(context: EventContext<Env>): Promise<Response> {
  const { request, env } = context;
  if (!env.RADAR_DB) return jsonResponse({ ok: false, error: "DB not bound" }, 503);

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON" }, 400);
  }

  const url = new URL(request.url);
  const ip = request.headers.get("cf-connecting-ip") || "";
  const salt = env.RADAR_IP_SALT || "marwan-dev-default";
  const ipHashed = await hashIp(ip, salt);
  const path = String(body.path || "/").slice(0, 500);
  const webdriver = Boolean(body.webdriver);
  const ua = (request.headers.get("user-agent") || "").slice(0, 600);
  const referer = String(body.referer || request.headers.get("referer") || "").slice(0, 500);
  const acceptLang = (request.headers.get("accept-language") || "").slice(0, 120);
  const secFetchMode = (request.headers.get("sec-fetch-mode") || "").slice(0, 40);
  const secChUa = (request.headers.get("sec-ch-ua") || "").slice(0, 200);

  const cls = classifyVisit({
    user_agent: ua,
    path,
    referer,
    accept_lang: acceptLang,
    sec_fetch_mode: secFetchMode,
    sec_ch_ua: secChUa,
    headers_provided: true,
    js_verified: true,
    webdriver,
  });

  // Upgrade the most recent matching edge hit from the same visitor & path within 2 minutes
  const cutoff = Date.now() - 2 * 60 * 1000;
  const recent = await env.RADAR_DB.prepare(
    `SELECT id FROM visits WHERE ip_hash = ? AND path = ? AND ts >= ? ORDER BY ts DESC, id DESC LIMIT 1`
  )
    .bind(ipHashed, path, cutoff)
    .first<{ id: number }>();

  if (recent) {
    await env.RADAR_DB.prepare(
      `UPDATE visits
       SET js_verified = 1, category = ?, label = ?, provider = ?, purpose = ?, confidence = ?, reasons_json = ?
       WHERE id = ?`
    )
      .bind(
        cls.category,
        cls.label,
        cls.provider,
        cls.purpose,
        cls.confidence,
        JSON.stringify(cls.reasons),
        recent.id
      )
      .run();
    return jsonResponse({ ok: true, updated: true, category: cls.category });
  }

  await env.RADAR_DB.prepare(
    `INSERT INTO visits (
      event_id, ts, site, ip_hash, ip_masked, country, asn, as_org, method, path, query, status,
      referer, referer_host, user_agent, accept_lang, sec_fetch_mode, sec_ch_ua,
      category, label, provider, purpose, confidence, reasons_json, dns_status, js_verified, source
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      crypto.randomUUID(),
      Date.now(),
      String(body.site || url.hostname).slice(0, 80),
      ipHashed,
      maskIp(ip),
      request.cf?.country || "",
      request.cf?.asn ? `AS${request.cf.asn}` : "",
      request.cf?.asOrganization || "",
      "GET",
      path,
      String(body.query || "").slice(0, 500),
      200,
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
      "n/a",
      1,
      "beacon"
    )
    .run();

  return jsonResponse({ ok: true, created: true, category: cls.category }, 201);
}
