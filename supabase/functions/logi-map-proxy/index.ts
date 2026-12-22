import { createClient } from "npm:@supabase/supabase-js@2.89.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("LOGI_MAP_ALLOWED_ORIGIN") || "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin"
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

function validPoint(point: unknown): point is { lat: number; lon: number } {
  if (!point || typeof point !== "object") return false;
  const p = point as Record<string, unknown>;
  return typeof p.lat === "number" && typeof p.lon === "number" &&
    Number.isFinite(p.lat) && Number.isFinite(p.lon) &&
    Number(p.lat) >= -90 && Number(p.lat) <= 90 &&
    Number(p.lon) >= -180 && Number(p.lon) <= 180;
}

function configuredHttpsUrl(name: string): string | null {
  const raw = Deno.env.get(name);
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

async function authenticate(req: Request): Promise<boolean> {
  const authorization = req.headers.get("Authorization") || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) return false;

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const keySet = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
  let publishableKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
  if (keySet) {
    try {
      const parsed = JSON.parse(keySet);
      publishableKey = parsed.default || Object.values(parsed)[0] || publishableKey;
    } catch {
      return false;
    }
  }
  if (!supabaseUrl || !publishableKey) return false;

  const client = createClient(supabaseUrl, String(publishableKey), {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: "Bearer " + match[1] } }
  });
  const { data, error } = await client.auth.getUser(match[1]);
  return !error && Boolean(data.user);
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin");
  const allowedOrigin = Deno.env.get("LOGI_MAP_ALLOWED_ORIGIN");
  // Browser requests require an explicitly configured exact origin. Requests
  // without an Origin header (server-to-server) are still handled by JWT auth.
  if (origin && (!allowedOrigin || origin !== allowedOrigin)) {
    return json({ error: "Origine non autorisée. Configurez LOGI_MAP_ALLOWED_ORIGIN avec l'origine exacte de l'application." }, 403);
  }

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);

  if (!await authenticate(req)) return json({ error: "Authentification requise." }, 401);

  const pathname = new URL(req.url).pathname.replace(/\/+$/, "");
  const isGeocode = pathname.endsWith("/geocode");
  const isRoute = pathname.endsWith("/route");
  if (!isGeocode && !isRoute) return json({ error: "Point d'accès inconnu." }, 404);

  const contentLength = Number(req.headers.get("Content-Length") || "0");
  if (contentLength > 8192) return json({ error: "Requête trop volumineuse." }, 413);

  let input: Record<string, unknown>;
  try {
    const rawBody = await req.text();
    if (new TextEncoder().encode(rawBody).byteLength > 8192) {
      return json({ error: "Requête trop volumineuse." }, 413);
    }
    const parsed = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return json({ error: "Corps JSON invalide." }, 400);
    }
    input = parsed as Record<string, unknown>;
  } catch {
    return json({ error: "Corps JSON invalide." }, 400);
  }

  if (isGeocode) {
    if (typeof input.query !== "string" || input.query.trim().length < 2 || input.query.trim().length > 180) {
      return json({ error: "La recherche doit contenir entre 2 et 180 caractères." }, 400);
    }
    if (input.countryCode !== undefined &&
      (typeof input.countryCode !== "string" || !/^[A-Z]{2}$/.test(input.countryCode))) {
      return json({ error: "Code pays invalide." }, 400);
    }
    if (input.language !== undefined &&
      (typeof input.language !== "string" || !/^[a-z]{2}(-[A-Z]{2})?$/.test(input.language))) {
      return json({ error: "Langue invalide." }, 400);
    }
  } else {
    if (!validPoint(input.origin) || !validPoint(input.destination) ||
      (input.profile !== undefined && input.profile !== "driving")) {
      return json({ error: "Coordonnées ou profil d'itinéraire invalides." }, 400);
    }
  }

  const envName = isGeocode ? "LOGI_GEOCODING_URL" : "LOGI_ROUTING_URL";
  const upstreamUrl = configuredHttpsUrl(envName);
  if (!upstreamUrl) return json({ error: "Fournisseur cartographique non configuré côté serveur." }, 503);

  const headers = new Headers({ "Content-Type": "application/json", "Accept": "application/json" });
  const authHeaderName = Deno.env.get("LOGI_MAP_UPSTREAM_AUTH_HEADER") || "Authorization";
  const authValue = Deno.env.get("LOGI_MAP_UPSTREAM_AUTH_VALUE");
  if (authValue) headers.set(authHeaderName, authValue);
  headers.set("User-Agent", "LogiControlAI/1.0 (authenticated route service)");

  try {
    const upstream = await fetch(upstreamUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(10000)
    });
    if (!upstream.ok) {
      return json({ error: "Le fournisseur cartographique a refusé la demande.", upstreamStatus: upstream.status }, 502);
    }
    const raw = await upstream.text();
    if (raw.length > 1_000_000) return json({ error: "Réponse du fournisseur trop volumineuse." }, 502);
    let parsed: unknown;
    try { parsed = JSON.parse(raw); } catch { return json({ error: "Réponse JSON invalide du fournisseur." }, 502); }
    return json(parsed, 200);
  } catch {
    return json({ error: "Le fournisseur cartographique est indisponible ou a dépassé le délai autorisé." }, 502);
  }
});
