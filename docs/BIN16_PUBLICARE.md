# BIN-16 – Publicarea Worker-ului pe planul gratuit (PREGĂTIT, NEPUBLICAT)

Publicarea se face numai după aprobarea explicită a proprietarului. GitHub Pages rămâne activ.

## Actualizare pentru 0.7.7

Versiunea include și [analiza foto opțională](ATELIER.md). Configurația din Git păstrează `AI_VIZUAL` la `nu`. Chatul text se poate testa independent de fotografie. Accesul vizual cere un secret de acces și un contor zilnic funcțional. Verifică separat costul imaginilor înainte de a activa acest traseu. Probele automate folosesc doar răspunsuri simulate.

## Ce se publică
Un singur Worker (`worker/`) servește aplicația PWA completă din `app/` (assets) și API-ul `/api/chat` pe aceeași origine. Pe Android aplicația se deschide în Chrome la `https://<nume>.workers.dev/` și se instalează din meniu („Adaugă pe ecranul de pornire”); funcționează offline prin service worker.

## Pași (de rulat de proprietar sau la aprobare)
1. `cd worker && npm ci`
2. `npx wrangler login` (contul Cloudflare al proprietarului, plan Free)
3. Opțional, cod de acces: `npx wrangler secret put ACCES_TOKEN`
4. `npx wrangler deploy` (Node ≥ 22.19)
5. Verificări după publicare:
   - `curl -sI https://<nume>.workers.dev/` – antetele CSP, HSTS, nosniff din `app/_headers`;
   - `curl -s -X POST https://<nume>.workers.dev/api/chat -H 'content-type: application/json' -d '{"message":"Ce ulei pentru Logan 1.5 dCi?"}'`;
   - cele 30 de întrebări de control BIN-20 cu AI real, notate și salvate;
   - test pe un telefon Android real (instalare, offline, chat).

## Configurație verificată
| Element | Valoare |
|---|---|
| Model simplu | `@cf/zai-org/glm-4.7-flash` |
| Model diagnoză | `@cf/google/gemma-4-26b-a4b-it` |
| Rezervă | `@cf/openai/gpt-oss-20b` (la 3040, 5035, timeout) |
| Plafon utilizator / global | 30 / 250 mesaje pe zi (Durable Object SQLite, permis pe Free) |
| Jurnale | doar erori explicite; invocation logs dezactivate |
| Dry-run | `wrangler deploy --dry-run` trece (local și în CI) |

## Limite plan gratuit
- Workers AI: 10.000 neuroni/zi, resetare 00:00 UTC; peste limită cererile eșuează (fără facturare pe Free).
- Durable Objects: 100.000 cereri/zi.
- Plafonul global de 250 mesaje/zi e estimat să rămână sub 10.000 neuroni; se calibrează după primele măsurători reale.

## Rămas după publicare
Calibrarea plafoanelor, aprobarea politicii (BIN-21), răspunsurile reale BIN-20.
