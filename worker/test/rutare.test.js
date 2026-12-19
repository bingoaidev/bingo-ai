// Teste BIN-20: rutare multi-model, rezervă la eroare, reguli de siguranță, plafoane zilnice.
// AI și Durable Object simulate – nu se consumă neuroni și nu se apelează Cloudflare.
import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { alegeRuta, tabelRutare, REGULI_SISTEM, AVERTISMENT_SIGURANTA, ContorZilnic, verificaPlafon, MODEL_IMPLICIT } from "../src/index.js";

const URL_CHAT = "https://bingo.exemplu.workers.dev/api/chat";
const RUTE = { AI_MODEL_SIMPLU: "@cf/test/mic", AI_MODEL_DIAGNOZA: "@cf/test/mare", AI_MODEL_REZERVA: "@cf/test/rezerva" };
const post = (message, history = [], ip = "203.0.113.7") =>
  new Request(URL_CHAT, { method: "POST", headers: { "Content-Type": "application/json", "CF-Connecting-IP": ip }, body: JSON.stringify({ message, history, car: { make: "Dacia" } }) });
function ai(comportament = {}) {
  const apeluri = [];
  return { apeluri, run: async (model) => { apeluri.push(model); const c = comportament[model]; if (c instanceof Error) throw c; return { response: c || "răspuns " + model }; } };
}

// Durable Object simulat: aceeași clasă ContorZilnic, cu stocare în memorie.
function contorSimulat() {
  const obiecte = new Map();
  const stocare = () => { const m = new Map(); let alarma = null; return {
    get: async (k) => m.get(k), put: async (o) => { for (const [k, v] of Object.entries(o)) m.set(k, v); },
    getAlarm: async () => alarma, setAlarm: async (t) => { alarma = t; }, deleteAll: async () => m.clear(), _m: m }; };
  return { obiecte, idFromName: (n) => n, get: (id) => { if (!obiecte.has(id)) obiecte.set(id, new ContorZilnic({ storage: stocare() })); const o = obiecte.get(id);
    return { fetch: (u, init) => o.fetch(new Request(u, init)) }; } };
}

test("rutare: întrebări simple -> modelul mic, simptome/coduri -> modelul de diagnoză", () => {
  for (const m of ["Când expiră RCA-ul?", "Ce ulei recomanzi pentru iarnă?", "Salut"]) assert.equal(alegeRuta({ message: m, history: [] }), "simplu", m);
  for (const m of ["Am martorul de motor aprins", "Cod P0420 la Logan", "Se aude un zgomot la frânare", "Mașina nu pornește dimineața", "Vibrează volanul la 100 km/h"])
    assert.equal(alegeRuta({ message: m, history: [] }), "diagnoza", m);
  assert.equal(alegeRuta({ message: "x".repeat(301), history: [] }), "diagnoza", "mesaj lung");
  assert.equal(alegeRuta({ message: "și acum?", history: [{ role: "user", content: "am un zgomot la roată" }] }), "diagnoza", "continuarea unei diagnoze");
});

test("tabelul de rutare vine din variabile; fără variabile, totul folosește AI_MODEL sau modelul implicit", () => {
  assert.deepEqual(tabelRutare(RUTE), { simplu: "@cf/test/mic", diagnoza: "@cf/test/mare", rezerva: "@cf/test/rezerva" });
  assert.deepEqual(tabelRutare({}), { simplu: MODEL_IMPLICIT, diagnoza: MODEL_IMPLICIT, rezerva: "" });
  assert.deepEqual(tabelRutare({ AI_MODEL: "@cf/x/y" }), { simplu: "@cf/x/y", diagnoza: "@cf/x/y", rezerva: "" });
});

test("fiecare rută apelează modelul ei; răspunsul păstrează contractul v0.7 (reply) + câmpuri opționale", async () => {
  const A = ai();
  let r = await worker.fetch(post("Când expiră ITP-ul?"), { AI: A, ...RUTE });
  assert.deepEqual(await r.json(), { reply: "răspuns @cf/test/mic", ruta: "simplu", rezerva: false });
  r = await worker.fetch(post("Cod P0300, ce înseamnă?"), { AI: A, ...RUTE });
  assert.deepEqual(await r.json(), { reply: "răspuns @cf/test/mare", ruta: "diagnoza", rezerva: false });
  assert.deepEqual(A.apeluri, ["@cf/test/mic", "@cf/test/mare"]);
});

for (const [cod, text] of [["3040", "3040: Capacity temporarily exceeded"], ["5035", "5035: model requires paid plan"]]) {
  test(`rezervă la eroarea ${cod}: se încearcă o singură dată modelul de rezervă`, async () => {
    const A = ai({ "@cf/test/mare": new Error(text) });
    const r = await worker.fetch(post("Am un zgomot la motor"), { AI: A, ...RUTE });
    assert.equal(r.status, 200);
    assert.deepEqual(await r.json(), { reply: "răspuns @cf/test/rezerva", ruta: "diagnoza", rezerva: true });
    assert.deepEqual(A.apeluri, ["@cf/test/mare", "@cf/test/rezerva"]);
  });
}

test("rezerva eșuează și ea -> eroare clară în română, fără bucle", async () => {
  const A = ai({ "@cf/test/mic": new Error("3040 capacity"), "@cf/test/rezerva": new Error("3040 capacity") });
  const r = await worker.fetch(post("Salut"), { AI: A, ...RUTE });
  assert.equal(r.status, 503);
  assert.equal((await r.json()).error.code, "capacitate");
  assert.equal(A.apeluri.length, 2);
});

test("limita zilnică Workers AI (3036) nu încearcă rezerva (ar consuma aceeași cotă)", async () => {
  const A = ai({ "@cf/test/mic": new Error("3036: daily free allocation exceeded") });
  const r = await worker.fetch(post("Salut"), { AI: A, ...RUTE });
  assert.equal(r.status, 429);
  assert.deepEqual(A.apeluri, ["@cf/test/mic"]);
});

test("reguli anti-halucinație în promptul de sistem", () => {
  for (const s of ["Nu inventa coduri OEM", "prețuri", "„probabil”", "„confirmat”", "service autorizat", "nu știi"]) assert.ok(REGULI_SISTEM.includes(s), s);
});

test("avertisment de siguranță determinist pentru frâne, direcție, ulei, temperatură, airbag, fum", async () => {
  for (const m of ["Pedala de frână e moale", "Direcția e grea brusc", "S-a aprins martorul roșu de presiune ulei", "Temperatura e foarte mare și fierbe", "Martor airbag aprins", "Iese fum de sub capotă"]) {
    const r = await (await worker.fetch(post(m), { AI: ai(), ...RUTE })).json();
    assert.equal(r.avertisment_siguranta, true, m);
    assert.ok(r.reply.endsWith(AVERTISMENT_SIGURANTA), m);
  }
  for (const m of ["Când schimb uleiul?", "Am un Ford Focus din 2012", "Ce înseamnă direcția de rulare a anvelopei?"]) {
    const r = await (await worker.fetch(post(m), { AI: ai(), ...RUTE })).json();
    assert.equal(r.avertisment_siguranta, undefined, "fals pozitiv: " + m);
  }
});

test("plafon zilnic per utilizator: după limită 429 limita_zilnica, fără apel AI; alt utilizator continuă", async () => {
  const C = contorSimulat(), A = ai();
  const env = { AI: A, ...RUTE, CONTOR_ZILNIC: C, AI_LIMITA_ZILNICA_UTILIZATOR: "3", AI_LIMITA_ZILNICA_GLOBALA: "100" };
  for (let i = 0; i < 3; i++) assert.equal((await worker.fetch(post("Salut"), env)).status, 200);
  const r = await worker.fetch(post("Salut"), env);
  assert.equal(r.status, 429);
  assert.equal((await r.json()).error.code, "limita_zilnica");
  assert.equal(A.apeluri.length, 3);
  assert.equal((await worker.fetch(post("Salut", [], "198.51.100.9"), env)).status, 200);
});

test("plafon global zilnic protejează cota gratuită; contorul nu stochează IP-uri în clar și se șterge", async () => {
  const C = contorSimulat();
  const env = { AI: ai(), ...RUTE, CONTOR_ZILNIC: C, AI_LIMITA_ZILNICA_UTILIZATOR: "10", AI_LIMITA_ZILNICA_GLOBALA: "2" };
  assert.equal((await worker.fetch(post("a", [], "10.0.0.1"), env)).status, 200);
  assert.equal((await worker.fetch(post("b", [], "10.0.0.2"), env)).status, 200);
  const r = await worker.fetch(post("c", [], "10.0.0.3"), env);
  assert.equal(r.status, 429);
  assert.match((await r.json()).error.message, /aplicației/);
  const [o] = C.obiecte.values();
  const chei = [...o.state.storage._m.keys()].join(" ");
  assert.ok(!/10\.0\.0/.test(chei), chei);
  assert.ok(await o.state.storage.getAlarm(), "ștergere programată");
  await o.alarm();
  assert.equal(o.state.storage._m.size, 0);
});

test("o zi nouă (UTC) folosește alt contor", async () => {
  const C = contorSimulat();
  const env = { CONTOR_ZILNIC: C, AI_LIMITA_ZILNICA_UTILIZATOR: "1", AI_LIMITA_ZILNICA_GLOBALA: "5" };
  assert.equal((await verificaPlafon(env, "ip:x", new Date("2026-12-19T23:59:00Z"))).ok, true);
  assert.equal((await verificaPlafon(env, "ip:x", new Date("2026-12-19T23:59:30Z"))).ok, false);
  assert.equal((await verificaPlafon(env, "ip:x", new Date("2026-12-20T00:00:01Z"))).ok, true);
});

test("contor indisponibil -> 503 fără apel AI (fără consum necontrolat)", async () => {
  const A = ai();
  const env = { AI: A, ...RUTE, CONTOR_ZILNIC: { idFromName: (n) => n, get: () => ({ fetch: async () => { throw new Error("Exceeded allowed DO requests"); } }) } };
  const r = await worker.fetch(post("Salut"), env);
  assert.equal(r.status, 503);
  assert.equal(A.apeluri.length, 0);
});
