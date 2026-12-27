const APP_HOST = "kysyour0-arch.github.io";
const LOCAL_HOSTS = ["localhost", "127.0.0.1"];

function isAllowedOrigin(origin) {
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    return parsed.origin === "https://" + APP_HOST ||
      (parsed.protocol === "http:" && LOCAL_HOSTS.includes(parsed.hostname));
  } catch { return false; }
}

const corsHeaders = (origin) => {
  const okOrigin = origin && isAllowedOrigin(origin);
  return {
    "Access-Control-Allow-Origin": okOrigin ? origin : "null",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
};

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: Object.assign({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }, headers || {})
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    const cors = corsHeaders(origin);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (!isAllowedOrigin(origin)) return json({ error: "Origin not allowed." }, 403, cors);
    if (url.pathname === "/health" && request.method === "GET") {
      return json({ ok: true, model: env.OPENAI_MODEL || "gpt-6.3-astra" }, 200, cors);
    }
    if (url.pathname !== "/api/chat" || request.method !== "POST") return json({ error: "Not found." }, 404, cors);
    if (!env.TURNSTILE_SECRET_KEY) return json({ error: "Backend wymaga konfiguracji Cloudflare Turnstile." }, 503, cors);
    if (!env.OPENAI_API_KEY) return json({ error: "Backend nie ma skonfigurowanego OPENAI_API_KEY." }, 503, cors);
    const length = Number(request.headers.get("Content-Length") || 0);
    if (length > 1_500_000) return json({ error: "Żądanie jest zbyt duże." }, 413, cors);
    let payload;
    try { payload = await request.json(); } catch { return json({ error: "Nieprawidłowy JSON." }, 400, cors); }
    const turnstileToken = String(payload.turnstileToken || "");
    if (!turnstileToken) return json({ error: "Brak tokenu weryfikacji Turnstile." }, 403, cors);
    const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: turnstileToken, remoteip: request.headers.get("CF-Connecting-IP") || "" })
    }).then(r => r.json()).catch(() => null);
    const allowedHosts = [APP_HOST, "localhost", "127.0.0.1"];
    if (!verification || verification.success !== true ||
        verification.action !== "iom_ai_chat" ||
        !allowedHosts.includes(String(verification.hostname || "").toLowerCase())) {
      return json({ error: "Weryfikacja antybotowa nie powiodła się (token, akcja lub domena)." }, 403, cors);
    }
    const model = String(payload.model || env.OPENAI_MODEL || "gpt-6.3-astra");
    const allowedModels = ["gpt-6.3-astra"];
    if (!allowedModels.includes(model)) return json({ error: "Niedozwolony model." }, 400, cors);
    const input = Array.isArray(payload.input) ? payload.input : [];
    if (!input.length || input.length > 12) return json({ error: "Nieprawidłowa liczba wiadomości." }, 400, cors);
    const body = {
      model,
      instructions: String(payload.instructions || "").slice(0, 12000),
      input,
      max_output_tokens: Math.min(Math.max(Number(payload.max_output_tokens) || 1200, 100), 3000),
      store: false
    };
    let upstream;
    try {
      upstream = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: { "Authorization": "Bearer " + env.OPENAI_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
    } catch {
      return json({ error: "Nie udało się połączyć z OpenAI." }, 502, cors);
    }
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const message = data && data.error && data.error.message ? data.error.message : "OpenAI API zwróciło błąd.";
      return json({ error: message }, upstream.status >= 400 && upstream.status < 500 ? upstream.status : 502, cors);
    }
    let outputText = data.output_text || "";
    if (!outputText && Array.isArray(data.output)) {
      outputText = data.output.map(item => (item.content || []).map(part => part.text || "").join("")).join("\n");
    }
    return json({ output_text: outputText, model: data.model || model }, 200, cors);
  }
};
