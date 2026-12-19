// Teste BIN-6: CORS, cod de acces, limitarea cererilor (fără rețea, AI simulat).
import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { originePermisa } from "../src/index.js";

const BAZA = "https://bingo.exemplu.workers.dev";
const URL_CHAT = BAZA + "/api/chat";
const CORP = JSON.stringify({ message: "salut", history: [], car: {} });

function mediu(extra = {}) {
  const apeluri = [];
  return { apeluri, env: { AI: { run: async () => (apeluri.push(1), { response: "ok" }) }, ...extra } };
}

const post = (antete = {}) =>
  new Request(URL_CHAT, { method: "POST", headers: { "Content-Type": "application/json", ...antete }, body: CORP });

test("aceeași origine este permisă și primește antete CORS", async () => {
  const { env } = mediu();
  const r = await worker.fetch(post({ Origin: BAZA }), env);
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("Access-Control-Allow-Origin"), BAZA);
  assert.equal(r.headers.get("Vary"), "Origin");
});

test("originea străină este respinsă cu 403, fără apel AI", async () => {
  const { env, apeluri } = mediu();
  const r = await worker.fetch(post({ Origin: "https://site-strain.ro" }), env);
  assert.equal(r.status, 403);
  assert.equal(r.headers.get("Access-Control-Allow-Origin"), null);
  assert.equal(apeluri.length, 0);
});

test("ORIGINI_PERMISE adaugă origini, inclusiv pentru preflight OPTIONS", async () => {
  const { env } = mediu({ ORIGINI_PERMISE: "https://bingoai.ro, https://app.bingoai.ro" });
  const pre = await worker.fetch(new Request(URL_CHAT, { method: "OPTIONS", headers: { Origin: "https://app.bingoai.ro" } }), env);
  assert.equal(pre.status, 204);
  assert.equal(pre.headers.get("Access-Control-Allow-Origin"), "https://app.bingoai.ro");
  assert.match(pre.headers.get("Access-Control-Allow-Headers"), /Authorization/);
  assert.equal((await worker.fetch(post({ Origin: "https://bingoai.ro" }), env)).status, 200);
  assert.equal(originePermisa("https://altul.ro", new URL(URL_CHAT), env), false);
  assert.equal(originePermisa("null", new URL(URL_CHAT), env), false, "originea null (file://) nu e permisă implicit");
});

test("cod de acces: lipsă/greșit -> 401, corect -> 200", async () => {
  const { env, apeluri } = mediu({ ACCES_TOKEN: "cod-secret-123" });
  assert.equal((await worker.fetch(post(), env)).status, 401);
  assert.equal((await worker.fetch(post({ Authorization: "Bearer gresit" }), env)).status, 401);
  assert.equal((await worker.fetch(post({ Authorization: "cod-secret-123" }), env)).status, 401);
  assert.equal(apeluri.length, 0);
  const r = await worker.fetch(post({ Authorization: "Bearer cod-secret-123" }), env);
  assert.equal(r.status, 200);
  const j = await worker.fetch(post(), env).then((x) => x.json());
  assert.equal(j.error.code, "acces");
});

test("fără ACCES_TOKEN configurat, accesul este liber (uz personal)", async () => {
  const { env } = mediu();
  assert.equal((await worker.fetch(post(), env)).status, 200);
});

test("limitarea cererilor: după limită -> 429 cu Retry-After, fără apel AI", async () => {
  const chei = [];
  let n = 0;
  const LIMITA_CHAT = { limit: async ({ key }) => (chei.push(key), { success: ++n <= 2 }) };
  const { env, apeluri } = mediu({ LIMITA_CHAT });
  const cu = (ip) => post({ "CF-Connecting-IP": ip });
  assert.equal((await worker.fetch(cu("1.2.3.4"), env)).status, 200);
  assert.equal((await worker.fetch(cu("1.2.3.4"), env)).status, 200);
  const r = await worker.fetch(cu("1.2.3.4"), env);
  assert.equal(r.status, 429);
  assert.equal(r.headers.get("Retry-After"), "60");
  assert.equal((await r.json()).error.code, "prea_multe_cereri");
  assert.equal(apeluri.length, 2);
  assert.deepEqual(chei, ["ip:1.2.3.4", "ip:1.2.3.4", "ip:1.2.3.4"]);
});

test("cu cod de acces, cheia de limitare este amprenta codului, nu IP-ul", async () => {
  const chei = [];
  const LIMITA_CHAT = { limit: async ({ key }) => (chei.push(key), { success: true }) };
  const { env } = mediu({ LIMITA_CHAT, ACCES_TOKEN: "abc" });
  await worker.fetch(post({ Authorization: "Bearer abc", "CF-Connecting-IP": "9.9.9.9" }), env);
  assert.match(chei[0], /^t:[0-9a-f]{24}$/);
  assert.ok(!chei[0].includes("abc"));
});

test("erorile păstrează antetele CORS pentru originea permisă", async () => {
  const { env } = mediu();
  const r = await worker.fetch(new Request(URL_CHAT, { method: "GET", headers: { Origin: BAZA } }), env);
  assert.equal(r.status, 405);
  assert.equal(r.headers.get("Access-Control-Allow-Origin"), BAZA);
});

import { raspunsJson as _rj } from "../src/index.js";
test("BIN-12: răspunsurile API au antete de securitate", () => {
  const r = _rj({ ok: true });
  assert.equal(r.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(r.headers.get("Content-Security-Policy"), "default-src 'none'; frame-ancestors 'none'");
  assert.equal(r.headers.get("Referrer-Policy"), "no-referrer");
  assert.equal(r.headers.get("X-Frame-Options"), "DENY");
  assert.equal(r.headers.get("Cache-Control"), "no-store");
});
