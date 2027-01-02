import type { Env, EventContext } from "../../lib/types";
import { jsonResponse, timingSafeEqual } from "../../lib/types";
import { getStats, listVisits, insertDemoVisits } from "../../lib/db";

const COOKIE_NAME = "radar_key";

function parseCookie(header: string | null, name: string): string {
  if (!header) return "";
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) return decodeURIComponent(part.slice(idx + 1).trim());
  }
  return "";
}

async function isAuthorized(request: Request, env: Env): Promise<boolean> {
  const expected = env.RADAR_ADMIN_KEY;
  if (!expected) return true;
  const auth = request.headers.get("authorization") || "";
  const bearer = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const xKey = request.headers.get("x-radar-key") || "";
  const cookieKey = parseCookie(request.headers.get("cookie"), COOKIE_NAME);
  const provided = bearer || xKey || cookieKey;
  if (!provided) return false;
  return timingSafeEqual(provided, expected);
}

export async function onRequest(context: EventContext<Env>): Promise<Response> {
  const { request, env, params } = context;
  const url = new URL(request.url);
  const rawPath = params.path;
  const route = Array.isArray(rawPath) ? rawPath.join("/") : String(rawPath || "");

  if (route === "health" && request.method === "GET") {
    return jsonResponse({ ok: true, runtime: "cloudflare-d1", authEnabled: Boolean(env.RADAR_ADMIN_KEY) });
  }

  // Auth login endpoint (sets HttpOnly cookie)
  if (route === "auth" && request.method === "POST") {
    if (!env.RADAR_ADMIN_KEY) return jsonResponse({ ok: true, authEnabled: false });
    let body: { key?: string } = {};
    try {
      body = (await request.json()) as { key?: string };
    } catch {
      return jsonResponse({ ok: false, error: "Invalid JSON" }, 400);
    }
    const ok = body.key ? await timingSafeEqual(body.key.trim(), env.RADAR_ADMIN_KEY) : false;
    if (!ok) return jsonResponse({ ok: false, error: "Kunci akses salah" }, 401);

    const isSecure = url.protocol === "https:";
    return jsonResponse(
      { ok: true },
      200,
      {
        "Set-Cookie": `${COOKIE_NAME}=${encodeURIComponent(body.key!.trim())}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${isSecure ? "; Secure" : ""}`,
      }
    );
  }

  if (route === "auth" && request.method === "DELETE") {
    return jsonResponse({ ok: true }, 200, {
      "Set-Cookie": `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`,
    });
  }

  if (!(await isAuthorized(request, env))) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }

  if (!env.RADAR_DB) {
    return jsonResponse({ error: "RADAR_DB binding missing" }, 503);
  }

  if (route === "stats" && request.method === "GET") {
    const stats = await getStats(env.RADAR_DB, {
      range: url.searchParams.get("range") || "24h",
      site: url.searchParams.get("site") || "all",
    });
    return jsonResponse({ ...stats, authEnabled: Boolean(env.RADAR_ADMIN_KEY) });
  }

  if (route === "visits" && request.method === "GET") {
    const data = await listVisits(env.RADAR_DB, {
      category: url.searchParams.get("category") || "all",
      q: url.searchParams.get("q") || "",
      site: url.searchParams.get("site") || "all",
      limit: Number(url.searchParams.get("limit") || 60),
      offset: Number(url.searchParams.get("offset") || 0),
    });
    return jsonResponse(data);
  }

  if (route === "visits" && request.method === "DELETE") {
    const scope = url.searchParams.get("scope") === "all" ? "all" : "demo";
    const res =
      scope === "all"
        ? await env.RADAR_DB.prepare(`DELETE FROM visits`).run()
        : await env.RADAR_DB.prepare(`DELETE FROM visits WHERE source = 'demo'`).run();
    return jsonResponse({ deleted: Number(res.meta?.changes || 0) });
  }

  if (route === "simulate" && request.method === "POST") {
    const out = await insertDemoVisits(env.RADAR_DB, env.RADAR_IP_SALT || "marwan-dev-default", 12);
    return jsonResponse({ ok: true, ...out }, 201);
  }

  return jsonResponse({ error: "Not found" }, 404);
}
