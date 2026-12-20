# BINGO AI

Asistent auto personal pentru Android: profilul mașinii, termenele documentelor (RCA, ITP, rovinietă), întreținere și ulei, chat AI (Cloudflare Workers AI). Aplicația este o PWA care funcționează și offline.

> Stare: dezvoltare (v0.8, ramura `development-v07`). Nimic nu este publicat încă. Progresul exact este în [`PROGRES.md`](PROGRES.md).

## Structură

| Cale | Conținut |
|---|---|
| `app/` | Aplicația completă (interfață, `manifest.webmanifest`, `sw.js` pentru offline, pictograme, imagini) |
| `worker/` | Cloudflare Worker: servește `app/` ca Static Assets și `POST /api/chat` prin Workers AI |
| `teste/` | Teste automate (Playwright, Android emulat Pixel 7, AI simulat) |
| `docs/` | Plan, arhitectură, standard de calitate, riscuri |
| `BINGO_v07_telefon.html` | Prototipul mobil turcoaz de pe această ramură. Aplicația servită prin Cloudflare se află în `app/`. |
| `arhiva/BINGO_v07_telefon.html` | Originalul v0.7 – nu se modifică (verificat prin SHA-256) |

Arhitectură: un singur Worker servește atât aplicația, cât și API-ul, deci pe Android se deschide aplicația completă (instalabilă ca PWA), nu doar API-ul. Detalii în [`docs/ARHITECTURA.md`](docs/ARHITECTURA.md).

## Rulare locală

```bash
# aplicația (fără AI real)
python3 -m http.server 8765    # apoi http://127.0.0.1:8765/app/

# teste aplicație (Python 3.11+, Playwright)
pip install playwright pillow && python3 -m playwright install chromium
cd teste && python3 test_app.py

# teste Worker (Node ≥ 22.19)
cd worker && npm ci && npm test
```

Testele folosesc întotdeauna AI simulat și nu consumă din cota Cloudflare.

## Restricții

- Nu se rulează `wrangler deploy`, `wrangler dev` sau `wrangler secret put` fără aprobarea proprietarului (consumă cota AI sau publică).
- Secretele stau doar în Cloudflare (`wrangler secret`) sau în `.dev.vars` local, ignorat de git.
- Ramura `main` și GitHub Pages nu se modifică fără aprobare.
- Licență: neselectată încă (decizia proprietarului). Până atunci, toate drepturile sunt rezervate.

## Calitate

Fiecare modificare respectă [`docs/STANDARD_CALITATE.md`](docs/STANDARD_CALITATE.md) și lista din `.github/pull_request_template.md`. CI rulează testele la fiecare push (`.github/workflows/teste.yml`).
