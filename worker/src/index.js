// BINGO AI – Worker Cloudflare (BIN-5)
// POST /api/chat  { message, history:[{role,content}], car:{make,model,year,km} }  ->  { reply }
// Contractul este identic cu cel folosit de interfața BINGO 0.7 (app/index.html).
// Inteligența artificială: Cloudflare Workers AI prin binding-ul `AI` (env.AI.run).
// Nicio cheie API nu ajunge în browser.

export const MODEL_IMPLICIT = "@cf/google/gemma-4-26b-a4b-it";

export const LIMITE = {
  corpOcteti: 32 * 1024, // dimensiunea maximă a cererii
  mesaj: 2000, // caractere pentru mesajul curent
  istoric: 20, // ultimele N mesaje păstrate din istoric
  continut: 4000, // caractere per mesaj din istoric
  camp: 40, // caractere pentru câmpurile profilului auto
  tokeni: 600, // tokeni maximi generați per răspuns
  timeoutMs: 25000, // timp maxim de așteptare a modelului
};

const ANTETE_JSON = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  // BIN-12: răspunsurile API nu se pot încadra, executa sau trimite referrer
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
};

export function raspunsJson(obj, status = 200, antete = {}) {
  return new Response(JSON.stringify(obj), { status, headers: { ...ANTETE_JSON, ...antete } });
}

export function eroare(status, cod, mesaj, antete) {
  return raspunsJson({ error: { code: cod, message: mesaj } }, status, antete);
}

const text = (v, max) => (typeof v === "string" || typeof v === "number" ? String(v).trim().slice(0, max) : "");

/** Validează corpul cererii. Întoarce { ok:true, date } sau { ok:false, mesaj }. */
export function valideaza(corp) {
  if (!corp || typeof corp !== "object" || Array.isArray(corp)) return { ok: false, mesaj: "Corpul cererii trebuie să fie un obiect JSON." };
  if (typeof corp.message !== "string" || !corp.message.trim()) return { ok: false, mesaj: "Câmpul „message” lipsește sau este gol." };
  if (corp.message.length > LIMITE.mesaj) return { ok: false, mesaj: `Mesajul depășește ${LIMITE.mesaj} de caractere.` };
  if (corp.history !== undefined && !Array.isArray(corp.history)) return { ok: false, mesaj: "Câmpul „history” trebuie să fie o listă." };
  const history = (corp.history || [])
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-LIMITE.istoric)
    .map((m) => ({ role: m.role, content: m.content.slice(0, LIMITE.continut) }));
  const c = corp.car && typeof corp.car === "object" && !Array.isArray(corp.car) ? corp.car : {};
  const car = { make: text(c.make, LIMITE.camp), model: text(c.model, LIMITE.camp), year: text(c.year, 4), km: text(c.km, 8) };
  return { ok: true, date: { message: corp.message.trim(), history, car } };
}

/** Construiește lista de mesaje pentru model: instrucțiuni de sistem în română + istoric + mesaj. */
export function construiesteMesaje({ message, history, car }) {
  const masina = [car.make, car.model, car.year && `an ${car.year}`, car.km && `${car.km} km`].filter(Boolean).join(", ");
  const sistem =
    "Ești BINGO, un asistent auto personal. Răspunde în limba română, clar și concis. " +
    "Ajuți cu întreținerea mașinii, documente (RCA, ITP, rovinietă), simptome de defecte și piese auto. " +
    "Pentru probleme de siguranță recomandă verificarea la un service autorizat. Nu inventa coduri OEM sau prețuri. " +
    (masina ? `Mașina utilizatorului: ${masina}.` : "Utilizatorul nu a completat profilul mașinii.");
  return [{ role: "system", content: sistem }, ...history, { role: "user", content: message }];
}

/** Extrage textul răspunsului din formatele Workers AI (clasic `response` sau compatibil OpenAI `choices`). */
export function extrageText(r) {
  if (typeof r === "string") return r;
  if (r && typeof r.response === "string") return r.response;
  const c = r && Array.isArray(r.choices) && r.choices[0];
  if (c && c.message && typeof c.message.content === "string") return c.message.content;
  if (c && typeof c.text === "string") return c.text;
  return "";
}

/** Traduce erorile Workers AI în răspunsuri clare, în română. */
export function eroareAI(e) {
  const m = String((e && e.message) || e);
  if (/3036|daily free allocation|neurons/i.test(m) || /\b429\b/.test(m))
    return eroare(429, "limita_ai", "Limita zilnică gratuită pentru AI a fost atinsă. Încearcă din nou mâine.");
  if (/5035|requires.*paid|upgrade/i.test(m) || /\b403\b/.test(m))
    return eroare(503, "model_indisponibil", "Modelul AI configurat nu este disponibil pe planul actual Cloudflare.");
  if (/3040|capacity/i.test(m)) return eroare(503, "capacitate", "Serviciul AI este momentan aglomerat. Încearcă din nou în câteva momente.");
  return eroare(502, "eroare_ai", "Serviciul AI nu a putut genera un răspuns.");
}

function cuTimeout(promisiune, ms) {
  let t;
  return Promise.race([
    promisiune,
    new Promise((_, rej) => (t = setTimeout(() => rej(Object.assign(new Error("timeout"), { timeout: true })), ms))),
  ]).finally(() => clearTimeout(t));
}

/** Tratează POST /api/chat (fără antete CORS; acestea se adaugă în `fetch`). */
export async function trateazaChat(request, env) {
  if (!env.AI || typeof env.AI.run !== "function") return eroare(500, "configurare", "Binding-ul Workers AI („AI”) nu este configurat.");
  const tip = request.headers.get("Content-Type") || "";
  if (!tip.toLowerCase().includes("application/json")) return eroare(415, "tip_continut", "Cererea trebuie trimisă ca application/json.");
  const lungime = Number(request.headers.get("Content-Length") || 0);
  if (lungime > LIMITE.corpOcteti) return eroare(413, "prea_mare", "Cererea este prea mare.");
  const brut = await request.text();
  if (brut.length > LIMITE.corpOcteti) return eroare(413, "prea_mare", "Cererea este prea mare.");
  let corp;
  try {
    corp = JSON.parse(brut);
  } catch {
    return eroare(400, "json_invalid", "Corpul cererii nu este JSON valid.");
  }
  const v = valideaza(corp);
  if (!v.ok) return eroare(400, "date_invalide", v.mesaj);

  const model = env.AI_MODEL || MODEL_IMPLICIT;
  let rezultat;
  try {
    rezultat = await cuTimeout(
      // `max_tokens` este acceptat de toate modelele text Workers AI (la Gemma 4 e marcat „deprecated” în favoarea `max_completion_tokens`).
      env.AI.run(model, { messages: construiesteMesaje(v.date), max_tokens: LIMITE.tokeni }),
      LIMITE.timeoutMs,
    );
  } catch (e) {
    if (e && e.timeout) return eroare(504, "timeout", "Serviciul AI nu a răspuns la timp. Încearcă din nou.");
    console.error("Workers AI:", String((e && e.message) || e).slice(0, 300));
    return eroareAI(e);
  }
  const reply = extrageText(rezultat).trim();
  if (!reply) return eroare(502, "raspuns_gol", "Serviciul AI a întors un răspuns gol.");
  return raspunsJson({ reply });
}

// ---------------- BIN-6: protecția endpoint-ului ----------------

/** Originile permise: originea Worker-ului + lista din variabila ORIGINI_PERMISE (separate prin virgulă). */
export function originePermisa(origine, url, env) {
  if (!origine) return true; // cereri fără Origin (ex. curl) – limitate de rate limit și codul de acces
  if (origine === url.origin) return true;
  const lista = String(env.ORIGINI_PERMISE || "").split(",").map((o) => o.trim()).filter(Boolean);
  return lista.includes(origine);
}

function anteteCors(origine) {
  return origine
    ? {
        "Access-Control-Allow-Origin": origine,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Max-Age": "86400",
        Vary: "Origin",
      }
    : { Vary: "Origin" };
}

function egalSigur(a, b) {
  // comparație în timp constant (evită aflarea codului prin măsurarea timpului de răspuns)
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let dif = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) dif |= (x[i] || 0) ^ (y[i] || 0);
  return dif === 0;
}

/** Cod de acces opțional: dacă secretul ACCES_TOKEN există, cererea trebuie să trimită „Authorization: Bearer <cod>”. */
export function accesPermis(request, env) {
  if (!env.ACCES_TOKEN) return true;
  const h = request.headers.get("Authorization") || "";
  return h.startsWith("Bearer ") && egalSigur(h.slice(7).trim(), String(env.ACCES_TOKEN));
}

async function cheieLimita(request, env) {
  // Documentația recomandă o cheie per utilizator; cu cod de acces se folosește amprenta lui, altfel IP-ul.
  const h = request.headers.get("Authorization");
  if (env.ACCES_TOKEN && h) {
    const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(h));
    return "t:" + [...new Uint8Array(d)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  return "ip:" + (request.headers.get("CF-Connecting-IP") || "necunoscut");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/chat") {
      // Restul căilor sunt servite de Static Assets (app/); aici ajung doar căile /api/* necunoscute.
      return eroare(404, "negasit", "Ruta nu există.");
    }
    const origine = request.headers.get("Origin");
    if (!originePermisa(origine, url, env)) return eroare(403, "origine", "Originea cererii nu este permisă.", { Vary: "Origin" });
    const cors = anteteCors(origine);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return eroare(405, "metoda", "Folosește metoda POST.", { Allow: "POST, OPTIONS", ...cors });
    if (!accesPermis(request, env)) return eroare(401, "acces", "Cod de acces lipsă sau greșit. Verifică Setările.", cors);
    if (env.LIMITA_CHAT && typeof env.LIMITA_CHAT.limit === "function") {
      const { success } = await env.LIMITA_CHAT.limit({ key: await cheieLimita(request, env) });
      if (!success) return eroare(429, "prea_multe_cereri", "Prea multe mesaje într-un timp scurt. Așteaptă un minut.", { "Retry-After": "60", ...cors });
    }
    const r = await trateazaChat(request, env);
    for (const [k, v] of Object.entries(cors)) r.headers.set(k, v);
    return r;
  },
};
