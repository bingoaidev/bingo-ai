# BINGO AI

Asistent auto personal pentru Android: profilul mașinii, termenele documentelor (RCA, ITP, rovinietă), întreținere și ulei, chat AI (Cloudflare Workers AI). Aplicația este o PWA care funcționează și offline.

> Ramura `ui-premium-turcoaz` conține versiunea de test 0.7.8. Vezi [Atelierul 3D și analiza foto](docs/ATELIER.md), [ghidul fotografiilor, jurnalului și medaliilor](docs/MAESTRO.md) și [jurnalul verificărilor](PROGRES.md). Chatul AI, cluburile și alertele web necesită un server configurat.

## Animația de pornire

La deschidere și la revenirea din fundal, BINGO se scrie în alb pe negru. G și O devin roțile unei mașini care accelerează spre dreapta. Animația durează 1,86 s și funcționează offline. O atingere sau tasta Escape o închide imediat. Cu mișcare redusă, sigla rămâne fixă timp de 0,62 s.

Schimbarea secțiunilor păstrează navigarea obișnuită. Pentru reluare manuală, alege **Setări → ↻ Intro**.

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
# generează motorul OCR și modulul 3D local, apoi pornește interfața fără AI real
(cd worker && npm ci)
python3 -m http.server 8765    # apoi http://127.0.0.1:8765/app/

# teste aplicație (Python 3.11+, Playwright)
pip install playwright pillow && python3 -m playwright install chromium
(cd teste && python3 test_app.py && python3 test_telefon.py && python3 test_maestro.py && python3 test_atelier.py && python3 test_pornire.py)

# previzualizare opțională la 60 de cadre pe secundă, cu FFmpeg
python3 scripts/intro.py ../BINGO-GO.mp4

# teste Worker (Node ≥ 22.19)
(cd worker && npm ci && npm test && npm run test:integrare)
python3 teste/test_club.py
```

Testele folosesc întotdeauna AI simulat și nu consumă din cota Cloudflare.

## Restricții

- Nu se rulează `wrangler deploy`, `wrangler dev` sau `wrangler secret put` fără aprobarea proprietarului (consumă cota AI sau publică).
- Secretele stau doar în Cloudflare (`wrangler secret`) sau în `.dev.vars` local, ignorat de git.
- Ramura `main` și GitHub Pages nu se modifică fără aprobare.
- Licență: neselectată încă (decizia proprietarului). Până atunci, toate drepturile sunt rezervate.

## Calitate

Fiecare modificare respectă [`docs/STANDARD_CALITATE.md`](docs/STANDARD_CALITATE.md) și lista din `.github/pull_request_template.md`. Fluxul automat de teste rulează la push pe `development-v07`, la cereri de integrare către `development-v07` sau `main` și la declanșare manuală.
