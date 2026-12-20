# Worker Cloudflare – BINGO AI

Backend pentru chatul BINGO, construit pe **Cloudflare Workers AI**. Un singur Worker:
- servește interfața din `../app/` ca [Static Assets](https://developers.cloudflare.com/workers/static-assets/);
- răspunde la `POST /api/chat` cu [Workers AI](https://developers.cloudflare.com/workers-ai/configuration/bindings/) (`env.AI.run`).

Nicio cheie API nu ajunge în browser.

## Contract (identic cu interfața v0.7)

```
POST /api/chat
Content-Type: application/json
{ "message": "text", "history": [{"role":"user|assistant","content":"..."}], "car": {"make","model","year","km"} }

200 { "reply": "text" }
4xx/5xx { "error": { "code": "...", "message": "mesaj în română" } }
```

| Cod | `error.code` | Situație |
|---|---|---|
| 400 | `json_invalid`, `date_invalide` | corp invalid |
| 405 | `metoda` | altă metodă decât POST |
| 413 | `prea_mare` | cerere > 32 KB |
| 415 | `tip_continut` | lipsește `application/json` |
| 401 | `acces` | cod de acces lipsă sau greșit (dacă `ACCES_TOKEN` este setat) |
| 403 | `origine` | origine nepermisă (CORS) |
| 429 | `prea_multe_cereri` | peste 10 mesaje / 60 s |
| 429 | `limita_ai` | alocarea zilnică gratuită Workers AI a fost epuizată (eroarea 3036) |
| 502 | `eroare_ai`, `raspuns_gol` | modelul nu a generat răspuns |
| 503 | `model_indisponibil`, `capacitate` | model rezervat planului Paid (5035) / capacitate (3040) |
| 504 | `timeout` | modelul nu a răspuns în 25 s |

Limite: mesaj 2.000 caractere, ultimele 20 de mesaje din istoric (4.000 caractere fiecare), 600 de tokeni generați.

## Protecție (BIN-6)
| Măsură | Detalii |
|---|---|
| CORS | Permisă implicit doar originea Worker-ului; alte origini în `ORIGINI_PERMISE`. Origine străină → 403 (`origine`). Preflight `OPTIONS` → 204. [Exemplu oficial CORS](https://developers.cloudflare.com/workers/examples/cors-header-proxy/) |
| Limitarea cererilor | Binding `LIMITA_CHAT`: 10 mesaje / 60 s per cheie → 429 (`prea_multe_cereri`, `Retry-After: 60`). [Rate Limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/): limita este aproximativă și per locație |
| Cod de acces (opțional) | Dacă secretul `ACCES_TOKEN` există: `Authorization: Bearer <cod>`, altfel 401 (`acces`). Comparație în timp constant. Cheia de limitare devine amprenta codului, nu IP-ul |
| Cost | Pe planul Workers Free, depășirea celor 10.000 de neuroni/zi nu se facturează, ci întoarce 429 (`limita_ai`) |

Fără `ACCES_TOKEN`, endpoint-ul este deschis oricui știe adresa (limitat doar de rate limit). Înainte de publicare (BIN-16) se recomandă setarea codului de acces: `wrangler secret put ACCES_TOKEN`, doar cu aprobare, deoarece [comanda publică imediat o versiune nouă](https://developers.cloudflare.com/workers/configuration/secrets/). Turnstile rămâne o opțiune ulterioară.

## Model
Implicit: `@cf/google/gemma-4-26b-a4b-it` (variabila `AI_MODEL` din `wrangler.jsonc`). Nu figurează pe [lista modelelor rezervate planului Paid](https://developers.cloudflare.com/changelog/post/2026-07-28-models-require-workers-paid). Modelul `llama-3.1-8b-instruct-fp8-fast` este marcat retras în [catalog](https://developers.cloudflare.com/workers-ai/models/).

## Costuri
- Workers Free: [100.000 cereri/zi](https://developers.cloudflare.com/workers/platform/pricing/).
- Workers AI: [10.000 neuroni/zi gratuit](https://developers.cloudflare.com/workers-ai/platform/pricing/); după epuizare, Worker-ul răspunde 429 cu mesaj în română.

## Comenzi
Necesită Node.js ≥ 22.19 (cerință Wrangler 4.176). Testele rulează și pe Node 20.
```bash
npm install
npm test                 # teste locale, AI simulat, fără rețea și fără cost
npm run verifica-config  # wrangler deploy --dry-run: validează configurația, NU publică
```

> **Nu rula `wrangler deploy` sau `wrangler dev` fără aprobarea proprietarului.**
> Workers AI nu are simulare locală, așa că și `wrangler dev` consumă neuroni reali.
> Publicarea este sarcina BIN-16 și necesită aprobare.

### Stilul asistentului

Câmpul opțional `personality` acceptă `direct`, `friendly` sau `expert`. Worker-ul selectează una dintre cele trei instrucțiuni fixe și păstrează regulile de siguranță. Profilul pentru chat cuprinde doar marca, modelul, anul și kilometrajul. VIN-ul rămâne în aplicație și în exportul JSON.

### Alerte web

Punctul de intrare pentru Cloudflare este `src/worker.js`. Acesta expune handlerul și clasele Durable Objects. Logica HTTP se află în `src/index.js`. Pentru configurare, date transmise și testare locală, vezi [notificările BINGO](../docs/NOTIFICARI.md). Comanda `npm run test:integrare` verifică pachetul compilat cu o livrare locală interceptată.
