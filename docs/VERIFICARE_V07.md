# Verificarea sursei BINGO 0.7 (BIN-2)

Data: 18 decembrie 2026 · Ramura: `development-v07` · Autor verificare: Perplexity Computer

## 1. Integritate

| Proprietate | Valoare |
|---|---|
| Fișier | `BINGO_v07_telefon.html` (încărcat byte cu byte, fără modificări) |
| Dimensiune | 889.551 bytes (identică cu valoarea din `PROGRES.md`) |
| SHA-256 | `9c3d21c5a8839798adc927945b4d09119ab891ef5b7a57b884ddb13290508c0b` (vezi `BINGO_v07_telefon.html.sha256`) |
| Structură | 49 de linii; ~11 KB cod HTML/CSS/JS + două imagini PNG în base64 (~878 KB) |
| Imagini | anvelopă 890×890 px (588.771 bytes), față 260×260 px (69.887 bytes); fără metadate text/EXIF (doar IHDR, iCCP, IDAT, IEND) |
| Sintaxă JS | `node --check` trecut |

Verificare: `sha256sum -c BINGO_v07_telefon.html.sha256`

## 2. Securitate și confidențialitate

Rezultat: **nu s-au găsit chei API, tokenuri, parole, numere de înmatriculare, VIN, CNP, e-mailuri sau telefoane** în fișier, nici în imagini. Fișierul poate fi păstrat în repository-ul public.

Puncte bune:
- Toate textele dinamice se afișează cu `textContent`. Un răspuns AI simulat care conținea `<img src=x onerror=alert(1)>` a fost afișat ca text, nu ca HTML.
- Interfața avertizează explicit: „Nu introduce chei API în acest fișier”. Aplicația nu stochează nicio cheie, ci doar adresa serverului.
- Adresa serverului AI trebuie să înceapă cu `https://`.
- `window.open(..., 'noopener,noreferrer')` pentru căutarea Google.

Riscuri:
| # | Risc | Sarcină |
|---|---|---|
| S1 | Adresa serverului AI e liberă: profilul mașinii și istoricul sunt trimise la orice URL HTTPS introdus. Recomandare: valoare implicită = Worker-ul propriu, cu avertisment la schimbare. | BIN-5, BIN-7 |
| S2 | Handler-ele inline `onclick`/`onchange` și CSS-ul inline împiedică o politică CSP strictă ([MDN CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)). | BIN-12 |
| S3 | Datele (profil, date RCA/ITP) stau necriptat în `localStorage`; acceptabil pentru uz personal, dar de menționat utilizatorului. | BIN-10 |

## 3. Funcționalități confirmate (păstrate integral)

Testate automat pe Chromium cu profil **Pixel 7** (`teste/verificare_v07.py`; 8 teste izolate, maximum 60 s fiecare, rezultate în `teste/rezultate_v07.json`):

| Funcție | Rezultat |
|---|---|
| Alegere limbă (6 limbi) + intro animat cu steag și mascota-anvelopă | Funcționează |
| Profil mașină (marcă, model, an, km), păstrat după reîncărcare | Funcționează |
| Taburi Asistent / Documente / Întreținere / Piese auto / Setări | Funcționează |
| Date RCA, ITP, rovinietă – salvare locală | Funcționează |
| Calcul schimb ulei (150.000 + 10.000 → „160.000 km”) | Funcționează |
| Căutare piese pe Google (marcă + model + an + termen) | Funcționează |
| Chat cu server AI configurabil, contract `POST {message, history, car}` → `{reply}` | Funcționează cu server simulat |
| XP / nivel / accesorii (insignă, pelerină, coroană) | Funcționează |
| Mesaj offline în chat | Funcționează |
| Export date JSON | Prezent |
| `prefers-reduced-motion` | Respectat pentru animații |

## 4. Defecte confirmate prin test

| # | Defect | Dovadă | Severitate | Sarcină |
|---|---|---|---|---|
| D1 | Date `bingo06` corupte → aplicația se blochează complet (`JSON.parse` fără `try/catch`, linia 31) | eroare „Expected property name…”, butonul „Continuă” nu mai reacționează | Critică | BIN-10 |
| D2 | `persist()` fără tratarea `QuotaExceededError` ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)) | analiză cod | Ridicată | BIN-10 |
| D3 | Fără timeout la cererea AI | după 10 s încă „BINGO caută un răspuns…”, fără limită (testul anulează cererea la 12 s) | Ridicată | BIN-7 |
| D4 | Cereri simultane: 3 apăsări rapide → 3 cereri, toate cu istoric gol | `cereri_simultane = 3` | Ridicată | BIN-7 |
| D5 | Tasta Enter / „Trimite” de pe tastatura Android nu trimite mesajul (nu există `<form>`) | `enter_trimite_mesajul = false` | Ridicată (Android) | BIN-8 |
| D6 | Răspunsurile noi nu sunt aduse în vizor; câmpul de mesaj ajunge sub ecran (y = 899 px, ecran 839 px) | test Pixel 7 | Medie | BIN-8 |
| D7 | Profil fără validare (an −5, km −100 acceptate și afișate „Volvo · XC60 · -5”); profilul nu mai poate fi editat după salvare | test | Medie | BIN-10 |
| D8 | Istoricul chatului nu se păstrează la reîncărcare și crește nelimitat în payload | test | Medie | BIN-7, BIN-10 |
| D9 | Fără service worker: reîncărcare offline → `ERR_INTERNET_DISCONNECTED` | test | Ridicată | BIN-9 |
| D10 | Mesaje de eroare tehnice în engleză (`e.message`) | analiză cod | Scăzută | BIN-7 |
| D11 | 31 de erori html-validate (butoane/inputuri fără `type`, lipsă `<head>/<body>`, stil inline); câmpurile profilului au doar placeholder, fără etichetă | `html-validate` | Medie | BIN-11 |

## 5. Funcții incomplete

| # | Constatare | Sarcină |
|---|---|---|
| I1 | Datele RCA/ITP/rovinietă se salvează, dar nu se calculează zilele rămase și nu există avertizare la expirare | BIN-18 |
| I2 | Uleiul nu este comparat cu kilometrajul curent, iar kilometrajul nu poate fi actualizat | BIN-18 |
| I3 | Cele 6 limbi schimbă doar steagul și „Bun venit”; restul interfeței e doar în română | BIN-19 |
| I4 | Textul „Previzualizare v0.6” pe ecranul de start, deși titlul e 0.7; „↻ Intro” repetat de mai multe ori adaugă timere suprapuse; intro-ul (4,6 s) nu poate fi sărit | BIN-19 |

## 6. Compatibilitate Android

- Pozitiv: `viewport-fit=cover`, `min-height:100dvh`, câmpuri `type="date"`/`number` cu tastaturi native, font ≥ 16 px, design lizibil pe 412 px lățime.
- De remediat: D5, D6, lipsa `env(safe-area-inset-*)` deși este setat `viewport-fit=cover` ([MDN env()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/env)), lipsa `interactive-widget=resizes-content` ([Chrome](https://developer.chrome.com/blog/viewport-resize-behavior)), `inputmode="numeric"` pentru km.
- Performanță: imaginea anvelopei are 890×890 px, dar e afișată la 180 px. Ca base64 adaugă ~0,8 MB la fiecare încărcare și nu poate fi cache-uită separat. Recomandare (BIN-9): extragere în fișiere WebP ~360 px, cu aspect vizual identic.
- Risc de verificat pe telefon real (BIN-15): deschiderea fișierului direct din memoria telefonului (`file://` / `content://`) dă origine `null`. Asta afectează CORS și persistența `localStorage`. Recomandare: servire prin HTTPS (Cloudflare Workers Static Assets).

## 7. Direcția AI: Cloudflare Workers AI

Contractul existent în v0.7 se păstrează, ca Worker-ul să fie compatibil fără schimbări în interfață:

```
POST /api/chat
Content-Type: application/json
{ "message": "text", "history": [{"role":"user|assistant","content":"..."}], "car": {"make","model","year","km"} }
→ 200 { "reply": "text" }
```

Worker-ul folosește binding-ul `AI` și `env.AI.run()` ([Workers AI bindings](https://developers.cloudflare.com/workers-ai/configuration/bindings/)). Alocarea gratuită este de 10.000 neuroni/zi ([prețuri](https://developers.cloudflare.com/workers-ai/platform/pricing/)), iar unele modele cer planul Paid ([changelog](https://developers.cloudflare.com/changelog/post/2026-07-28-models-require-workers-paid)). Nu se face deploy fără aprobare.

## 8. Ce NU s-a modificat
- `main`, GitHub Pages, `Muse-app`, contul Cloudflare: neatinse.
- `BINGO_v07_telefon.html`: încărcat identic. Remedierile se fac în commit-uri separate, pe sarcini Linear, ca să rămână vizibilă diferența față de original.
