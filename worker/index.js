const APP_HOST = "kysyour0-arch.github.io";
const LOCAL_HOSTS = ["localhost", "127.0.0.1"];
const DEFAULT_MODEL = "gemini-3.8-flash";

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
function toGeminiPart(part) {
  if (part.type === "input_text" && typeof part.text === "string") return { text: part.text };
  if (part.type === "input_image" && typeof part.image_url === "string") {
    const match = part.image_url.match(/^data:([^;,]+);base64,([A-Za-z0-9+/=]+)$/);
    if (match) return { inlineData: { mimeType: match[1], data: match[2] } };
  }
  return null;
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    const cors = corsHeaders(origin);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (!isAllowedOrigin(origin)) return json({ error: "Origin not allowed." }, 403, cors);
    const model = env.GEMINI_MODEL || DEFAULT_MODEL;
    if (url.pathname === "/health" && request.method === "GET") {
      return json({ ok: true, provider: "Google Gemini", model, configured: !!env.GEMINI_API_KEY }, 200, cors);
    }
    if (url.pathname !== "/api/chat" || request.method !== "POST") return json({ error: "Not found." }, 404, cors);
    if (!env.TURNSTILE_SECRET_KEY) return json({ error: "Backend wymaga konfiguracji Cloudflare Turnstile." }, 503, cors);
    if (!env.GEMINI_API_KEY) return json({ error: "Backend nie ma skonfigurowanego GEMINI_API_KEY." }, 503, cors);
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
    const input = Array.isArray(payload.input) ? payload.input : [];
    if (!input.length || input.length > 12) return json({ error: "Nieprawidłowa liczba wiadomości." }, 400, cors);
    const contents = input.map(msg => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: (Array.isArray(msg.content) ? msg.content : []).map(toGeminiPart).filter(Boolean)
    })).filter(msg => msg.parts.length);
    if (!contents.length) return json({ error: "Brak treści wiadomości." }, 400, cors);
    const body = {
      systemInstruction: { parts: [{ text: String(payload.instructions || "").slice(0, 12000) }] },
      contents,
      generationConfig: { maxOutputTokens: Math.min(Math.max(Number(payload.max_output_tokens) || 1200, 100), 3000), temperature: 0.7 }
    };
    let upstream = null;
    let usedModel = model;
    let timedOut = false;
    const fallbackModel = env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite";
    const modelAttempts = [
      { name: model, timeoutMs: 22000 },
      ...(fallbackModel !== model ? [{ name: fallbackModel, timeoutMs: 32000 }] : [])
    ];

    // Keep the preferred model, but switch to the lighter free-tier model if it stalls or is overloaded.
    for (let index = 0; index < modelAttempts.length; index++) {
      const attempt = modelAttempts[index];
      usedModel = attempt.name;
      const controller = new AbortController();
      const startedAt = Date.now();
      const timeout = setTimeout(() => controller.abort(), attempt.timeoutMs);
      const geminiUrl = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(attempt.name) + ":generateContent";
      try {
        upstream = await fetch(geminiUrl, {
          method: "POST",
          headers: { "x-goog-api-key": env.GEMINI_API_KEY, "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: controller.signal
        });
      } catch (error) {
        if (controller.signal.aborted) {
          timedOut = true;
          console.warn("Gemini request timed out", { model: attempt.name, elapsedMs: Date.now() - startedAt });
        } else {
          console.error("Gemini transport error", { model: attempt.name, message: String(error && error.message || error) });
        }
        upstream = null;
        continue;
      } finally {
        clearTimeout(timeout);
      }

      if (upstream.ok) break;
      // Quota/rate-limit and temporary provider errors should not terminate the chat:
      // try the configured fallback model instead of returning Google's raw overload message.
      if ([429, 500, 502, 503, 504].includes(upstream.status) && index < modelAttempts.length - 1) {
        console.warn("Gemini temporary/rate-limit error; trying fallback", { model: attempt.name, status: upstream.status });
        upstream = null;
        continue;
      }
      break;
    }

    if (!upstream) {
      return json({
        error: timedOut
          ? "Gemini nie odpowiedziało na czas — próba z modelem zapasowym również się nie powiodła. Spróbuj ponownie za chwilę."
          : "Nie udało się połączyć z Google Gemini ani z modelem zapasowym."
      }, timedOut ? 504 : 502, cors);
    }
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const message = data && data.error && data.error.message ? data.error.message : "Gemini API zwróciło błąd.";
      const status = upstream.status === 429 ? 503 : (upstream.status >= 400 && upstream.status < 500 ? upstream.status : 502);
      const friendly = upstream.status === 429
        ? "Google Gemini ograniczyło chwilowo liczbę zapytań lub jest przeciążone. Model zapasowy też nie odpowiedział. Spróbuj ponownie za 30–60 sekund."
        : message;
      return json({ error: friendly, provider_status: upstream.status, model: usedModel }, status, cors);
    }
    const outputText = (((data.candidates || [])[0] || {}).content || {}).parts || [];
    const answer = outputText.map(part => part.text || "").join("");
    if (!answer.trim()) return json({ error: "Gemini nie zwróciło tekstowej odpowiedzi." }, 502, cors);
    return json({ output_text: answer, model: data.modelVersion || usedModel }, 200, cors);
  }
};
