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
| 429 | `limita_ai` | alocarea zilnică gratuită Workers AI a fost epuizată (eroarea 3036) |
| 502 | `eroare_ai`, `raspuns_gol` | modelul nu a generat răspuns |
| 503 | `model_indisponibil`, `capacitate` | model rezervat planului Paid (5035) / capacitate (3040) |
| 504 | `timeout` | modelul nu a răspuns în 25 s |

Limite: mesaj 2.000 caractere, ultimele 20 de mesaje din istoric (4.000 caractere fiecare), 600 de tokeni generați.

## Model
Implicit: `@cf/google/gemma-4-26b-a4b-it` (variabila `AI_MODEL` din `wrangler.jsonc`). Nu figurează pe [lista modelelor rezervate planului Paid](https://developers.cloudflare.com/changelog/post/2026-07-28-models-require-workers-paid). Modelul `llama-3.1-8b-instruct-fp8-fast` este marcat retras în [catalog](https://developers.cloudflare.com/workers-ai/models/).

## Costuri
- Workers Free: [100.000 cereri/zi](https://developers.cloudflare.com/workers/platform/pricing/).
- Workers AI: [10.000 neuroni/zi gratuit](https://developers.cloudflare.com/workers-ai/platform/pricing/); după epuizare, Worker-ul răspunde 429 cu mesaj în română.

## Comenzi
```bash
npm install
npm test                 # teste locale, AI simulat, fără rețea și fără cost
npm run verifica-config  # wrangler deploy --dry-run: validează configurația, NU publică
```

> **Nu rula `wrangler deploy` sau `wrangler dev` fără aprobarea proprietarului.**
> Workers AI nu are simulare locală, așa că și `wrangler dev` consumă neuroni reali.
> Publicarea este sarcina BIN-16 și necesită aprobare.
