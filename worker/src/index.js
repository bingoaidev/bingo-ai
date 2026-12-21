import { fotoCerere, familie } from './piesa.js';
import { club } from './club.js';
import { alerte } from "./alerte.js";
export { AlarmeAuto } from "./alerte.js";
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
  const personality = ["direct", "friendly", "expert"].includes(corp.personality) ? corp.personality : "direct";
  return { ok: true, date: { message: corp.message.trim(), history, car, personality } };
}

// BIN-20: reguli anti-halucinație (prompt de sistem). Regulile de siguranță se aplică și determinist, în cod (vezi REGULI_SIGURANTA).
export const REGULI_SISTEM = [
  "Ești BINGO, un asistent auto personal. Răspunde în limba română, clar și concis.",
  "Ajuți cu întreținerea mașinii, documente (RCA, ITP, rovinietă), simptome de defecte și piese auto.",
  "Nu inventa coduri OEM, numere de piese, specificații tehnice (cupluri de strângere, capacități, presiuni), prețuri sau termene legale. Dacă nu știi sigur, spune explicit că nu știi și indică sursa oficială potrivită (manualul mașinii, service autorizat, RAR).",
  "Separă clar ce este „probabil” (ipoteză din simptome) de ce este „confirmat” (doar după verificare la service sau cu aparatură). Nu prezenta o ipoteză drept diagnostic.",
  "La simptome care pot afecta siguranța (frâne, direcție, martor roșu de ulei sau temperatură, airbag, fum, miros de combustibil) recomandă oprirea în siguranță și verificarea la un service autorizat.",
  "Nu deduce compatibilitatea din imagine. Cere codul piesei și motorizarea când este necesar. Recomandă verificarea VIN în profil și confirmarea în catalogul producătorului. Pentru injecție sub presiune sau intervenții interne la motor explică rolul și ce verifică atelierul, fără proceduri improvizate.",
  "Nu cere și nu repeta date personale (CNP, adresă, număr de telefon).",
].join(" ");

/** Construiește lista de mesaje pentru model: instrucțiuni de sistem în română + istoric + mesaj. */
export function construiesteMesaje({ message, history, car, personality }) {
  const masina = [car.make, car.model, car.year && `an ${car.year}`, car.km && `${car.km} km`].filter(Boolean).join(", ");
  const stil = personality === "friendly" ? "Folosește un ton cald și explică termenii pe înțelesul tuturor."
    : personality === "expert" ? "Explică tehnic și ordonează pașii de verificare după prioritate."
    : "Începe cu răspunsul direct și limitează detaliile la ce este necesar.";
  const sistem = REGULI_SISTEM + " " + stil + " " + (masina ? `Mașina utilizatorului: ${masina}.` : "Utilizatorul nu a completat profilul mașinii.");
  return [{ role: "system", content: sistem }, ...history, { role: "user", content: message }];
}

// ---------------- BIN-20: rutare multi-model ----------------

const DIAGNOZA = /\b(p|c|b|u)[0-3][0-9a-f]{3}\b|martor|bec(ul)? de|zgomot|sun[ăa]|bate|vibr|tremur|nu (mai )?porne|se opre|scurg|pierde|fum|miros|supraînc|temperatur|consum mare|calare|rateu|rateaz|scârț|scart|frân|frana|direc[țt]i|ambreiaj|cutie de viteze|turbo|injector|baterie desc|alternator|diagnos|defect|eroare|check engine/i;

/** Alege ruta: „diagnoza” pentru simptome/defecte sau conversații lungi, altfel „simplu”. */
export function alegeRuta({ message, history }) {
  if (DIAGNOZA.test(message) || message.length > 300) return "diagnoza";
  if (history.slice(-4).some((m) => m.role === "user" && DIAGNOZA.test(m.content))) return "diagnoza";
  return "simplu";
}

/** Tabelul de rutare vine din variabile (wrangler.jsonc), fără modele scrise în cod; MODEL_IMPLICIT e doar ultima rezervă. */
export function tabelRutare(env) {
  const baza = env.AI_MODEL || MODEL_IMPLICIT;
  return {
    simplu: env.AI_MODEL_SIMPLU || baza,
    diagnoza: env.AI_MODEL_DIAGNOZA || baza,
    rezerva: env.AI_MODEL_REZERVA || "",
  };
}

// Reguli de siguranță deterministe (nu depind de AI): avertismentul se adaugă indiferent de ce răspunde modelul.
export const REGULI_SIGURANTA = [
  /frân|frana|pedala .*(moale|la fund)/i,
  /direc[țt]i[ae]?\b.{0,20}(grea|blocat|trage)|volanul (tremur|vibr|blocat)/i,
  /martor(ul)? (roșu|rosu)|presiune(a)? (de )?ulei|ulei .*martor/i,
  /supraînc|temperatur(a)? .*(mare|ridicat|roșu|rosu)|fierbe|abur/i,
  /airbag/i,
  /\bfum\b|miros de (benzin|motorin|combustibil|ars)|\bfoc\b|flăcăr/i,
];
export const AVERTISMENT_SIGURANTA =
  "⚠️ Siguranță: simptomul descris poate afecta siguranța. Dacă ești în mers, oprește în siguranță și nu continua drumul până la o verificare la un service autorizat. Informațiile de mai sus sunt orientative, nu un diagnostic confirmat.";
export const esteRiscSiguranta = (t) => REGULI_SIGURANTA.some((r) => r.test(t));

// Erorile la care se încearcă modelul de rezervă (o singură dată): capacitate, model indisponibil, timeout.
const RECUPERABIL = (e) => (e && e.timeout) || /3040|capacity|5035|requires.*paid|upgrade|\b403\b|5007|no such model|not found/i.test(String((e && e.message) || e));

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

  const ruta = alegeRuta(v.date);
  const rute = tabelRutare(env);
  const modele = [rute[ruta], rute.rezerva].filter((m, i, a) => m && a.indexOf(m) === i);
  const mesaje = construiesteMesaje(v.date);
  const start = Date.now();
  let rezultat, model, ultima;
  for (const [i, m] of modele.entries()) {
    const ramas = LIMITE.timeoutMs - (Date.now() - start);
    if (i > 0 && ramas < 3000) break; // rezerva doar dacă mai rămâne timp util
    try {
      // `max_tokens` este acceptat de toate modelele text Workers AI (la Gemma 4 e marcat „deprecated” în favoarea `max_completion_tokens`).
      rezultat = await cuTimeout(env.AI.run(m, { messages: mesaje, max_tokens: LIMITE.tokeni }), ramas);
      model = m;
      break;
    } catch (e) {
      ultima = e;
      console.error("Workers AI:", m, String((e && e.message) || e).slice(0, 300));
      if (!RECUPERABIL(e)) break;
    }
  }
  if (!model) {
    if (ultima && ultima.timeout) return eroare(504, "timeout", "Serviciul AI nu a răspuns la timp. Încearcă din nou.");
    return eroareAI(ultima);
  }
  let reply = extrageText(rezultat).trim();
  if (!reply) return eroare(502, "raspuns_gol", "Serviciul AI a întors un răspuns gol.");
  // Câmpuri noi, opționale (contractul v0.7 rămâne compatibil: interfața folosește doar `reply`).
  const extra = { ruta, rezerva: model !== modele[0] };
  if (esteRiscSiguranta(v.date.message)) {
    reply += "\n\n" + AVERTISMENT_SIGURANTA;
    extra.avertisment_siguranta = true;
  }
  return raspunsJson({ reply, ...extra });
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

// ---------------- BIN-20 / BIN-6: plafoane zilnice (cost AI) ----------------
// Un Durable Object (SQLite, disponibil pe planul Workers Free) per zi UTC numără cererile atomic.
// Se stochează doar amprente SHA-256 trunchiate ale cheilor (IP sau cod de acces), nu IP-uri în clar; datele se șterg după 2 zile.
export class ContorZilnic {
  constructor(state) {
    this.state = state;
  }
  async rezerva(cheie, limitaUtilizator, limitaGlobala) {
    const s = this.state.storage;
    if (!(await s.getAlarm())) await s.setAlarm(Date.now() + 2 * 86400000);
    const total = (await s.get("total")) || 0;
    if (total >= limitaGlobala) return { ok: false, motiv: "global" };
    const u = (await s.get("u:" + cheie)) || 0;
    if (u >= limitaUtilizator) return { ok: false, motiv: "utilizator" };
    await s.put({ total: total + 1, ["u:" + cheie]: u + 1 });
    return { ok: true, ramase: limitaUtilizator - u - 1 };
  }
  async fetch(request) {
    const { cheie, lu, lg } = await request.json();
    return Response.json(await this.rezerva(String(cheie), Number(lu), Number(lg)));
  }
  async alarm() {
    await this.state.storage.deleteAll();
  }
}

export const PLAFOANE_IMPLICITE = { utilizator: 30, global: 250 };

/** Verifică plafoanele zilnice. Fără binding (teste, mediu local) nu se aplică. */
export async function verificaPlafon(env, cheie, azi = new Date()) {
  if (!env.CONTOR_ZILNIC) return { ok: true };
  const zi = azi.toISOString().slice(0, 10);
  const lim = (v, d) => (Number.isInteger(Number(v)) && Number(v) > 0 ? Number(v) : d);
  const stub = env.CONTOR_ZILNIC.get(env.CONTOR_ZILNIC.idFromName("zi-" + zi));
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(cheie));
  const amprenta = [...new Uint8Array(d)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
  const r = await stub.fetch("https://contor/rezerva", { method: "POST", body: JSON.stringify({
    cheie: amprenta, lu: lim(env.AI_LIMITA_ZILNICA_UTILIZATOR, PLAFOANE_IMPLICITE.utilizator), lg: lim(env.AI_LIMITA_ZILNICA_GLOBALA, PLAFOANE_IMPLICITE.global) }) });
  return r.json();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/club") {
      const origine = request.headers.get("Origin");
      if (origine === "null" || !originePermisa(origine,url,env)) return eroare(403,"origine","Origine nepermisă.");
      const cors = anteteCors(origine);
      try { return await club(request,env,accesPermis(request,env),cors); }
      catch { return eroare(503,"club","Club temporar indisponibil.",cors); }
    }
    if (url.pathname === "/api/alerte" || url.pathname === "/api/alerte/config") {
      try { return await alerte(request, env, accesPermis(request,env)); }
      catch { return eroare(503, "alerte", "Programarea notificărilor este momentan indisponibilă."); }
    }
    const verificare = url.pathname === "/api/stare";
    const vizual = url.pathname === "/api/piesa";
    if (!verificare && !vizual && url.pathname !== "/api/chat") {
      // Restul căilor sunt servite de Static Assets (app/); aici ajung doar căile /api/* necunoscute.
      return eroare(404, "negasit", "Ruta nu există.");
    }
    const origine = request.headers.get("Origin");
    if (origine === "null" || !originePermisa(origine, url, env)) return eroare(403, "origine", "Originea cererii nu este permisă.", { Vary: "Origin" });
    const cors = anteteCors(origine);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return eroare(405, "metoda", "Folosește metoda POST.", { Allow: "POST, OPTIONS", ...cors });
    if (!accesPermis(request, env)) return eroare(401, "acces", "Cod de acces lipsă sau greșit. Verifică Setările.", cors);
    if (env.LIMITA_CHAT && typeof env.LIMITA_CHAT.limit === "function") {
      const { success } = await env.LIMITA_CHAT.limit({ key: await cheieLimita(request, env) });
      if (!success) return eroare(429, "prea_multe_cereri", "Prea multe mesaje într-un timp scurt. Așteaptă un minut.", { "Retry-After": "60", ...cors });
    }
    // Probăm doar accesul și configurația locală. Nu invocăm modelul sau contorul zilnic.
    if (verificare) {
      const chat = typeof env.AI?.run === 'function' && typeof env.CONTOR_ZILNIC?.get === 'function';
      const photo = Boolean(chat && env.ACCES_TOKEN && env.AI_VIZUAL === 'da');
      return raspunsJson({ service:'bingo', protocol:1, chat, photo }, 200, cors);
    }
    let foto;
    if (vizual) {
      if (env.AI_VIZUAL !== "da" || !env.ACCES_TOKEN || !env.CONTOR_ZILNIC || !env.AI?.run)
        return eroare(503, "foto_oprit", "Analiza foto nu este activă pe acest server.", cors);
      foto = await fotoCerere(request);
      if (foto.error) return eroare(foto.error, "foto_invalida", "Verifică imaginea JPEG și acordul.", cors);
    }
    const cheie = await cheieLimita(request, env);
    let plafon;
    try {
      plafon = await verificaPlafon(env, cheie);
    } catch (e) {
      // Contorul indisponibil (ex. limita zilnică gratuită Durable Objects): se refuză, ca să nu se consume AI fără control.
      console.error("Contor zilnic:", String((e && e.message) || e).slice(0, 200));
      return eroare(503, "contor_indisponibil", "Serviciul AI este temporar indisponibil. Încearcă din nou mai târziu.", cors);
    }
    if (!plafon.ok)
      return eroare(429, "limita_zilnica", plafon.motiv === "global"
        ? "Limita zilnică de mesaje AI a aplicației a fost atinsă. Încearcă din nou mâine."
        : "Ai atins limita zilnică de mesaje AI. Încearcă din nou mâine.", { "Retry-After": "3600", ...cors });
    if (vizual) {
      try {
        const family = await cuTimeout(familie(env, foto.image), LIMITE.timeoutMs);
        return raspunsJson({ family, confirmed: false }, 200, cors);
      } catch (e) {
        return eroare(e?.timeout ? 504 : 502, "foto_ai", "Analiza vizuală nu a reușit.", cors);
      }
    }
    const r = await trateazaChat(request, env);
    for (const [k, v] of Object.entries(cors)) r.headers.set(k, v);
    return r;
  },
};
