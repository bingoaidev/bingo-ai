# BINGO AI 0.7 — Punct de reluare

Ultima actualizare: 18 decembrie 2026, de Perplexity Computer (extinderea strategică 3.0 planificată și documentată; BIN-3 reverificat, copie de siguranță descărcabilă livrată; nicio implementare nouă începută; actualizările Linear sunt în așteptare, vezi `docs/LINEAR_ACTUALIZARI_3.0.md`).
Plan și sarcini: [Linear – proiectul BINGO AI](https://linear.app/bingo-ai-dev/project/bingo-ai-0bd4a2f87257), echipa BINGO AI, sarcinile BIN-2 … BIN-72.

## Direcția oficială (din 18.12.2026)
BINGO AI devine un asistent complet pentru administrarea, întreținerea și diagnoza automobilelor, cu distribuție comercială prin Google Play. Proiectul continuă peste v0.7, fără reconstrucție, păstrând BIN-7/9/10/18, designul, mascota, animațiile și compatibilitatea `bingo06`. Planul complet este în `docs/PLAN_2.0.md`: etape, ordine, arhitectură (inițial PWA + TWA; din 18.12.2026 Capacitor preferat, sub rezerva BIN-37; Workers AI cu rutare multi-model), costuri, riscuri și strategia Google Play. În Linear există 6 etape (milestones): v0.8, v0.9, v1.0 (prima lansare, gratuită), v1.1, v1.5, v2.0.

## Extinderea strategică 3.0 (aprobată ca direcție la 18.12.2026)
Planul continuă după 2.0 în `docs/PLAN_3.0.md`, fără a modifica versiunile 0.8 – 2.0 și sarcinile BIN-3 … BIN-72. Versiuni noi: **v2.5 BINGO Automotive Ecosystem** și **v3.0 BINGO Intelligence și Business**. 35 de sarcini noi (coduri provizorii ADAPT … AVAIL) + 2 porți (GATE25, GATE30), fiecare cu dependențe, surse de date, costuri, riscuri, limitări și criterii de acceptare. Funcționalitățile sunt clasificate: obligatorii, experimentale și dependente de aprobări externe. Documente noi: `docs/ARHITECTURA.md`, `docs/COMPATIBILITATE_AUTO.md`, `docs/RISCURI_DEPENDENTE.md`, `docs/LINEAR_ACTUALIZARI_3.0.md`. Acestea sunt planificare: niciun modul nou nu este implementat.

## BINGO AI Quality Standard (obligatoriu, din 18.12.2026)
**Calitate înaintea vitezei, utilitate înaintea monetizării și încredere înaintea popularității.** Standardul complet este în `docs/STANDARD_CALITATE.md`. Fiecare versiune are o poartă de calitate în Linear (BIN-67 … BIN-72) și nu este considerată pregătită de lansare fără dovezi pentru: teste trecute, zero vulnerabilități și erori critice sau majore, Android real, online și offline, AI real, actualizare fără pierderi de date, cerințe Google Play, procedură de revenire. Lista de verificare pentru fiecare modificare este în `.github/pull_request_template.md`.

## Arhitectura finală
GitHub pentru cod; Cloudflare Workers pentru găzduirea aplicației și API; Cloudflare Workers AI pentru AI. GitHub Pages iese din arhitectură, cu procedura din `docs/BIN-3_MIGRARE.md`, executată doar cu aprobare. Pentru Android se recomandă Capacitor, cu același cod din `app/`; TWA (BIN-17) rămâne plan de rezervă. Decizia se confirmă practic în BIN-37. Diferențele reale Chrome / TWA / WebView / Capacitor și stratul modular nativ (widgeturi, Bluetooth, Wear OS) sunt în `docs/ARHITECTURA.md`. Build-ul Android se va face în GitHub Actions (CIAND), pentru că dezvoltarea se administrează de pe telefon.

## Confirmat
- Repository: bingoaidev/bingo-ai.
- Ramura `main` este rezervată versiunii originale; lucrăm exclusiv în `development-v07`.
- Sursa originală `BINGO_v07_telefon.html` este **încărcată în `development-v07`**, byte cu byte, fără modificări.
  - 889.551 bytes; SHA-256 `9c3d21c5a8839798adc927945b4d09119ab891ef5b7a57b884ddb13290508c0b` (`BINGO_v07_telefon.html.sha256`).
  - `node --check` trecut; fără chei API, secrete sau date personale (verificat și în metadatele imaginilor).
- Verificarea completă: `docs/VERIFICARE_V07.md`. Test reproductibil pe Android emulat: `teste/verificare_v07.py`. Are 8 teste izolate, fiecare limitat la 60 s; un test eșuat este consemnat și rularea continuă. Ultimele rezultate sunt în `teste/rezultate_v07.json` (toate 8 executate, ~21 s în total).
- Funcții existente (păstrate): limbă + intro animat cu steag și mascota-anvelopă, profil mașină, RCA/ITP/rovinietă, calcul schimb ulei, căutare piese Google, chat cu server AI configurabil, XP/nivel/accesorii, mesaj offline, export JSON.
- Cheia `localStorage` `bingo06` trebuie păstrată pentru compatibilitate. Structura actuală: `{lang, car:{make,model,year,km}, name, endpoint, rca, itp, rov, oil, interval, xp, chat?}`. Valorile numerice și datele rămân text, ca în v0.7. Chei auxiliare: `bingo06_backup` (copie de siguranță), `bingo06_corupt` (date deteriorate păstrate).
- Contractul AI existent, care se păstrează: `POST {message, history, car}` → `{reply}`.
- GitHub Pages este încă activ pe `main` (site public). Decizia îi aparține proprietarului (BIN-3).

## Structura de lucru
- `BINGO_v07_telefon.html` – originalul, **nu se modifică** (referință, verificat prin SHA-256).
- `app/index.html` – copia de lucru, pe care se aplică remedierile (un commit per sarcină Linear).
- `teste/verificare_v07.py` – documentează defectele originalului.
- `teste/test_app.py` + `teste/cadru.py` – teste automate și de regresie pentru `app/index.html` (maximum 60 s per test, continuă la eșec, rezultate în `teste/rezultate_app.json`). Include o comparație pixel cu pixel cu originalul, ca dovadă că designul s-a păstrat.

## Defecte confirmate în v0.7 (detalii în docs/VERIFICARE_V07.md)
D1 date corupte blochează aplicația · D2 fără tratarea cotei de stocare · D3 fără timeout AI · D4 cereri simultane · D5 Enter nu trimite pe Android · D6 răspunsul nou nu e adus în vizor · D7 profil fără validare/editare · D8 istoric nepăstrat · D9 fără offline · D10 erori în engleză · D11 HTML invalid / etichete lipsă.

## Ordinea de lucru (Linear)
| Pas | Sarcină | Stare |
|---|---|---|
| 1 | BIN-2 Încărcare sursă + integritate | Finalizat |
| 2 | BIN-4 Audit securitate v0.7 | Finalizat (riscurile sunt distribuite în BIN-5/7/10/12) |
| 3 | BIN-10 Stocare robustă (D1, D2, D7, D8) | Finalizat – `d1ab57b`, `6c04c76`, `a00cde2`; 43/43 teste |
| 4 | BIN-8 Android: Enter, vizor, safe-area (D5, D6) | Finalizat în emulare – 28/28 teste; test pe telefon real în BIN-15 |
| 5 | BIN-5 Worker Cloudflare Workers AI (`worker/`) | Finalizat ca cod – 10/10 teste cu AI simulat + `wrangler deploy --dry-run` valid; **nepublicat**, AI real netestat |
| 5b | BIN-6 Protecție endpoint (CORS, rate limit, acces) | Cod finalizat – 18/18 teste Worker + dry-run valid; **nepublicat** |
| 6 | BIN-7 Chat: timeout, anti-dublare, erori în română (D3, D4, D10) | Finalizat – 35/35 teste, inclusiv test end-to-end cu codul Worker-ului (AI simulat); AI real netestat |
| 7 | BIN-9 PWA + offline + imagini optimizate (D9) | Finalizat în emulare – `eb6ff0b`, `f99ebc6`, `9ebed5b`, `61c37ae`, `ab46977`; 56/56 teste; instalarea pe un telefon real se testează în BIN-15 |
| 8 | BIN-18 Expirări documente + ulei (I1, I2) | Finalizat – `84de7c3`, `e8a40e1`, `7fb15fa`, `cc5529f`; 70/70 teste |
| 8b | BIN-11, BIN-12, BIN-13, BIN-14, BIN-19 | Următorul: BIN-11 (așteaptă aprobarea proprietarului) |
| 9 | BIN-15 Test real Android | După BIN-9 |
| 10 | BIN-3, BIN-16, BIN-17 | Doar cu aprobarea proprietarului |
| v0.8 | BIN-3 → BIN-13 → BIN-14 → BIN-60 → BIN-12 → BIN-11 → BIN-19 → BIN-20 → BIN-21 → BIN-16 → BIN-15 → BIN-67 | Planificat; următorul: BIN-3 (pregătit, așteaptă aprobarea) |
| v0.9 | BIN-37 → BIN-22 → BIN-61 → BIN-23 → BIN-29 → BIN-24 → BIN-25 → BIN-26 → BIN-27 → BIN-28 → BIN-30 → BIN-31 → BIN-32 → BIN-68 | Planificat |
| v1.0 | BIN-33 → BIN-36 → BIN-34 → BIN-35 → BIN-63 → BIN-38 → BIN-65 → BIN-64 → BIN-39 → BIN-62 → aplicația Android (Capacitor; BIN-17 rezervă) → BIN-40 → BIN-41 → BIN-42 → BIN-43 → BIN-69 | Planificat; publicare doar cu acord explicit |
| v1.1 | BIN-44 → BIN-45 → BIN-46 → BIN-47 → BIN-48 → BIN-49 → BIN-50 → BIN-66 → BIN-70 | Planificat |
| v1.5 | BIN-51 → BIN-52 → BIN-55 → BIN-54 → BIN-71 | Planificat |
| v2.0 | BIN-53 → BIN-56 → BIN-57 → BIN-58 → BIN-59 → BIN-72 | Planificat |
| v2.5 | TWIN, PASS, SEARCH, MEM, FAMILY, BUYER, TRAVEL, SURSE, OEMAPI, AUTOUI, I18N → GATE25 | Planificat (planul 3.0) |
| v3.0 | MULTI, FLEET, MARKET, COMPARE, WEAR, AAUTO, BC3, AVAIL → GATE30 | Planificat (planul 3.0) |

Sarcini noi în versiunile existente (planul 3.0), inserate după dependențele lor: v0.9 ADAPT (după BIN-60, BIN-61), CIAND (după BIN-37); v1.0 AISIG (înainte de publicarea BIN-33), OBS, ABUZ, LOAD (după BIN-16), BC1; v1.1 WID1, BIO, BC2; v1.5 DIAGINT, CONFIG, RECALL; v2.0 OBDSAFE (înainte de BIN-56 public), WID2, CDMAT. Ordinea sarcinilor existente nu se schimbă.

## Jurnal
- 18.12.2026 18:00 – Perplexity: BIN-2 finalizat, commit `52120f9` (sursă originală, verificare, test).
- 18.12.2026 18:25 – Perplexity: aparent blocaj la testele Android. Cauza: testul inițial rula secvențial, într-un singur proces, și avea două așteptări intenționate (20 s pentru verificarea lipsei de timeout + un server AI simulat care nu răspundea 40 s), fără limită per test. Rularea a durat ~70 s și s-a încheiat cu succes; nu a rămas niciun proces activ. Scriptul a fost restructurat: teste izolate, limită de 60 s per test, continuare la eșec, rezultate salvate în JSON.

- 18.12.2026 – Perplexity: BIN-10 în `app/index.html`. Citire protejată a `bingo06` (date corupte → restaurare din `bingo06_backup` sau pornire curată; conținutul corupt e păstrat în `bingo06_corupt`). Validare la încărcare, profil, documente, întreținere și import. Salvare protejată (cotă depășită, stocare blocată → aviz, aplicația rulează în memorie). Copie de siguranță la fiecare salvare. Câmpurile necunoscute se păstrează. Editare profil, import JSON cu confirmare, conversația păstrată (maximum 40 de mesaje), sincronizare între taburi, `navigator.storage.persist()`. Format `bingo06` compatibil; noul câmp opțional este `chat`.
- 18.12.2026 – Perplexity: BIN-8 în `app/index.html`. Chatul și căutarea de piese sunt în `<form>`, deci Enter/„Trimite” de pe tastatura Android funcționează, fără cereri duble. Câmpul de mesaj și ultimul răspuns sunt aduși în ecran după fiecare mesaj. Adăugate: `interactive-widget=resizes-content`, `enterkeyhint`, padding cu `env(safe-area-inset-*)`. Designul a rămas identic pixel cu pixel.
- 18.12.2026 – Perplexity: BIN-5 în `worker/`. `POST /api/chat` cu contractul v0.7, validare, limite, timeout 25 s, erori Workers AI (3036/5035/3040) traduse în română. Modelul implicit este `@cf/google/gemma-4-26b-a4b-it`, pentru că Llama 3.1 8B fp8-fast a fost retras. Static Assets servește `app/`. Nu s-a făcut deploy, nu s-a rulat `wrangler dev` și nu s-au consumat neuroni. Primul test cu AI real se face doar după aprobare (BIN-16).
- 18.12.2026 – Perplexity: BIN-6 în `worker/`. CORS restrictiv (originea proprie + `ORIGINI_PERMISE`), binding Rate Limiting `LIMITA_CHAT` (10/60 s), cod de acces opțional `ACCES_TOKEN` (secret). Wrangler actualizat la 4.176, care cere Node ≥ 22.19.
- 18.12.2026 – Perplexity: BIN-7 în `app/index.html`, commit `da70fb1`. Cererea expiră după 30 s (AbortController). Butonul e blocat cât timp rulează o cerere, deci nu se trimit cereri simultane. Erorile apar în română și se preia `error.message` de la Worker. Pe `*.workers.dev`, adresa implicită este `/api/chat`; sunt acceptate și căile relative `/api/...`. Codul de acces e opțional, se trimite ca Bearer și nu apare în export. Se trimit cel mult 20 de mesaje din istoric. `teste/server_worker.mjs` rulează codul real al Worker-ului local, cu AI simulat, pentru testul end-to-end.
- 18.12.2026 18:40 – Perplexity: BIN-9 a fost oprit la cererea proprietarului, după analiza imaginilor; nu s-a salvat nimic. BIN-10 a fost redeschis, pentru că față de criteriile din Linear lipseau migrarea versionată și protecția la import.
- 18.12.2026 – Perplexity: BIN-10, etapa 1, commit `6c04c76`. S-a adăugat câmpul `schema` (valoarea curentă 1). Formatul rămâne plat, deci originalul v0.7 citește în continuare datele (există test). O schemă lipsă sau invalidă este tratată ca v0.7. Datele dintr-o versiune mai nouă se păstrează neschimbate în `bingo06_versiune_noua`. Pașii de migrare se adaugă în `MIGRARI`. Rulare parțială: `python test_app.py <filtru>`.
- 18.12.2026 – Perplexity: BIN-10, etapa 2, commit `a00cde2`. Înainte de import, datele se salvează în `bingo06_inainte_import`, iar butonul „Anulează importul” le restaurează, cu confirmare. Reimportul unui export nu mai șterge codul de acces local. Test de dimensiune maximă: 40 de mesaje × 4.000 de caractere înseamnă aproximativ 307.000 de caractere (cheie + backup), mult sub limita de aproximativ 5 MiB, așa că IndexedDB nu este necesar acum. Dacă istoricul se mărește, mutați chatul în IndexedDB. BIN-10 este finalizat: 43/43 teste.
- 18.12.2026 – Perplexity: BIN-9, etapa 1, commit `eb6ff0b`. S-a adăugat `app/manifest.webmanifest`, cu căi relative, deci funcționează atât sub `/app/`, cât și la rădăcina Worker-ului. Pictogramele din `app/icons/` (192, 512, maskable 512, apple-touch 180, favicon 48) sunt generate din mascota originală. Chrome validează manifestul fără erori (test prin CDP). Designul a rămas identic.
- 18.12.2026 – Perplexity: BIN-9, etapa 2, commit `f99ebc6`. Fișierul `app/sw.js` conține cache-ul versionat `bingo-shell-<VERSIUNE>`, cu strategia cache-first pentru interfață. Cererile `/api/*` și cele către domenii externe merg doar prin rețea, deci nu se pun în cache și nu există răspunsuri AI simulate offline. După prima încărcare, profilul, documentele, întreținerea, setările și istoricul funcționează fără internet; modificările făcute offline se păstrează. Testul de control arată că fără service worker reîncărcarea offline eșuează (`ERR_INTERNET_DISCONNECTED`). **Regulă: la fiecare versiune nouă care ajunge la utilizatori se schimbă `VERSIUNE` din `app/sw.js`** (acum `0.7.1`, încă nepublicată), altfel telefoanele nu primesc actualizarea.
- 18.12.2026 – Perplexity: BIN-9, etapa 3, commit `9ebed5b`. Testul de actualizare folosește o copie temporară, `teste/_tmp_pwa/`, ignorată de git. Când `VERSIUNE` se schimbă, noua versiune se instalează în fundal și apare anunțul „Este disponibilă o versiune nouă”; reîncărcarea simplă nu o aplică. După apăsarea pe „Actualizează”, versiunea nouă devine activă, `bingo06` și `bingo06_backup` rămân identice octet cu octet, cache-ul vechi este șters, iar noua versiune funcționează offline.
- 18.12.2026 – Perplexity: BIN-9, etapa 4, commit `61c37ae`. Imaginile mascotei au fost mutate în `app/img/anvelopa.webp` (512 px) și `app/img/fata.webp` (260 px), aproximativ 45 KB în loc de 659 KB, deci `index.html` a scăzut de la 899 KB la 24 KB. Imaginile sunt preîncărcate și incluse în precache. Comparată cu originalul în 3 cadre de intro, mascota are o diferență medie de aproximativ 0,1/255, adică este identică vizual.
- 18.12.2026 – Perplexity: BIN-9, etapa 5, commit `ab46977`. Chrome nu raportează nicio eroare de instalare (`Page.getInstallabilityErrors`). BIN-9 este finalizat în emulare. Pe Cloudflare Static Assets nu e nevoie de nicio modificare de configurație: `sw.js` primește implicit `Cache-Control: public, max-age=0, must-revalidate`, deci actualizările sunt detectate. Rămâne de făcut: instalarea și modul offline pe un Android real (BIN-15) și publicarea (doar cu aprobare).
- 18.12.2026 – Perplexity: BIN-18, etapa 1, commit `84de7c3`. Funcții pure `zileRamase`, `stareDoc` și `stareUlei`. Zilele se calculează din componentele locale ale datei, cu `Date.UTC`, deci nu apar decalaje de fus orar sau la schimbarea orei; testat în 5 fusuri orare, inclusiv pentru ani bisecți și anul 2100. Praguri: verde peste 30 de zile, portocaliu la cel mult 30, roșu la cel mult 7 sau expirat. Ulei: pragul de avertizare este de 1.000 km rămași.
- 18.12.2026 – Perplexity: BIN-18, etapa 2, commit `e8a40e1`. În tabul Documente, sub fiecare dată apare starea (`#rcaSt`, `#itpSt`, `#rovSt`, clasele `st-ok`, `st-warn`, `st-bad`), iar elementele goale sunt ascunse. Testul de design ascunde doar elementele noi BIN-18 (`NOI_BIN18`) și compară restul paginii pixel cu pixel cu originalul.
- 18.12.2026 – Perplexity: BIN-18, etapa 3, commit `7fb15fa`. Câmpul `#kmNow` din Întreținere se salvează în `data.car.km` și e sincron cu editarea profilului. Starea schimbului de ulei apare în `#oilState`. Valorile invalide nu se salvează. Un kilometraj mai mic decât cel anterior se salvează, ca să permită corecturi, dar apare o avertizare.
- 18.12.2026 – Perplexity: BIN-18, etapa 4, commit `cc5529f`. În tabul Asistent apare rezumatul `#alerte`: documentele care expiră în cel mult 30 de zile sau au expirat și uleiul care se apropie sau e depășit, fiecare rând cu culoarea lui. Termenele se recalculează la fiecare minut și la revenirea în aplicație. Totul funcționează offline. BIN-18 este finalizat. Notificările push rămân în afara scopului: ar cere permisiune și, pentru trimiterea de pe server, un serviciu suplimentar. `VERSIUNE` din `sw.js` a rămas `0.7.1`, pentru că nicio versiune nu a fost publicată.
- 18.12.2026 – Perplexity: planificarea extinderii 2.0. Starea a fost verificată înainte: `main` `2f176d8` nemodificat, SHA-256 al originalului corect, 70/70 teste aplicație, 8/8 scenarii de verificare, 18/18 teste Worker. Creat `docs/PLAN_2.0.md` (commit separat). În Linear: 6 etape și 40 de sarcini noi (BIN-20 … BIN-59), cu prioritate, dependențe, criterii de acceptare, cost, servicii externe și limite. Sarcinile existente au fost păstrate și atribuite etapelor, fiecare cu un comentariu. Nu s-a implementat nimic, nu s-a publicat nimic, nu s-a activat niciun serviciu cu plată și Cloudflare nu a fost modificat. BIN-11 nu a fost continuat. Se așteaptă aprobarea proprietarului.
- 18.12.2026 – Perplexity: BINGO AI Quality Standard adoptat oficial. Creat `docs/STANDARD_CALITATE.md`, cu obiective măsurabile, metode de măsurare și porți de calitate, plus lista de verificare `.github/pull_request_template.md`. Linear: 7 sarcini noi pentru cerințele neacoperite (BIN-60 performanță, BIN-61 strat de platformă, BIN-62 stabilitate, BIN-63 scor auto, BIN-64 realizări dezactivabile, BIN-65 preferințe, BIN-66 rapoarte) și 6 porți de calitate (BIN-67 … BIN-72). Sarcinile existente au fost completate prin comentarii. Pornirea a fost măsurată în emulare cu `teste/masurare_pornire.py`: primul conținut afișat la 144–184 ms (CPU ×4) și 276–336 ms (CPU ×6, rețea lentă), 9,5 MB memorie JS; telefonul real rămâne de verificat în BIN-15. BIN-3 este pregătit, nu executat: dependențe verificate, copie de siguranță completă verificată (bundle cu toate ramurile, configurația Pages, pagina publicată), proceduri de migrare și revenire în `docs/BIN-3_MIGRARE.md`. Arhitectura Android recomandată a devenit Capacitor, pentru că WebView-ul nu are Web Bluetooth sau Web Push, iar TWA nu acoperă OBD-II Classic și notificările locale; schimbarea ulterioară ar muta datele utilizatorilor. BIN-37 a fost mutat în v0.9. Nu s-a modificat nimic în GitHub Pages, `main`, Cloudflare sau la servicii cu plată.
- 18.12.2026 – Perplexity: extinderea strategică 3.0, doar documentare și planificare. Integritate verificată: `main` `2f176d8` neschimbat, SHA-256 al originalului corect, ramura curată. Creat `docs/PLAN_3.0.md`, `docs/ARHITECTURA.md`, `docs/COMPATIBILITATE_AUTO.md`, `docs/RISCURI_DEPENDENTE.md`, `docs/LINEAR_ACTUALIZARI_3.0.md`; actualizate `docs/STANDARD_CALITATE.md` (Adaptive Performance, matricea de dispozitive reale, 99,99% sesiuni fără blocaje cu metodologie și prag statistic, SLO backend 99,99%, porțile GATE25/GATE30), `docs/PLAN_2.0.md` și `docs/BIN-3_MIGRARE.md`. **Corectură:** intrarea anterioară din jurnal afirma că TWA nu acoperă OBD-II Classic. Este greșit: din Chrome 138, Web Serial funcționează pe Android prin Bluetooth RFCOMM, deci TWA poate accesa ELM327 Classic, iar WebView/Capacitor nu, fără plugin nativ. Capacitor rămâne preferat pentru widgeturi, Wear OS, module auto, notificări locale și date accesibile codului nativ. Android Auto și AAOS nu au în prezent o categorie eligibilă pentru diagnoză. Descrierile celor 6 versiuni din Linear au fost comparate cu planul: nicio cerință pierdută, dar descrierile nu enumerau toate sarcinile; textele complete sunt în `docs/LINEAR_ACTUALIZARI_3.0.md`. **Linear nu a putut fi accesat** (eroare de acces a conectorului), deci sarcinile noi și descrierile nu sunt încă în Linear. BIN-3 reverificat; copia de siguranță descărcabilă `BINGO_AI_backup_BIN-3_2026-12-18.zip` (1.424.322 bytes, SHA-256 `6bf3443842c4c1de01d850e8e3cbca7beb69ceec86db646ea491fdd1b903e3ed`; conține `main` `2f176d8` și `development-v07` `3b4bb54`) a fost livrată proprietarului, cu restaurare de probă reușită; nu există încă găzduire publică alternativă (Worker nepublicat). Nu s-a modificat nimic în GitHub Pages, `main`, Cloudflare, Google Play sau la servicii cu plată.

## Reguli de coordonare ChatGPT ↔ Perplexity
1. La început: `git fetch`, citește ultimul commit din `development-v07` și acest fișier, apoi verifică în Linear sarcina marcată „In Progress”.
2. O singură sarcină Linear activă o dată. Pune-o „In Progress” înainte de lucru și scrie în comentariu cine lucrează (ChatGPT sau Perplexity).
3. Un commit = o sarcină. Mesajul începe cu ID-ul, de exemplu `BIN-10: tratarea datelor corupte din bingo06`.
4. Nu suprascrie `BINGO_v07_telefon.html` original. Remedierile se fac în commit-uri separate, cu diferențe mici și verificabile, iar designul și funcțiile existente se păstrează. Nu se reconstruiește aplicația.
5. Fiecare sarcină respectă `docs/STANDARD_CALITATE.md` (lista din `.github/pull_request_template.md`). După fiecare sarcină: rulează `cd teste && python test_app.py` (toate testele trebuie să treacă) și, la nevoie, `python teste/verificare_v07.py` (fiecare test are maximum 60 s; nu rula comenzi fără limită de timp), actualizează tabelul de mai sus și marchează sarcina „Done” în Linear, cu un rezumat.
6. La întrerupere: reia prima sarcină nefinalizată din tabel. Nu recrea ramura.

## Restricții
Nu modifica `main`, `Muse-app` sau Cloudflare fără aprobare. Nu folosi GitHub Pages. Nu publica, nu face deploy și nu activa servicii contra cost (Workers Paid, AI Gateway, Google Play) fără aprobarea proprietarului. Nu declara AI sau offline funcționale înainte de teste automate și test pe un Android real. Inteligența artificială se face prin Cloudflare Workers AI, cu chei/secrete doar pe server. Documentație și comunicare în română. Nu introduce date personale ori secrete în repository-ul public.


## Jurnal 19.12.2026 (continuare)
- BIN-21 (ecba883): politică de confidențialitate și termeni, PROIECT RO+EN, în aplicație (Setări), offline, test automat care o compară cu codul. Necesită aprobarea textului și datele de contact ale operatorului.
- BIN-16: pregătit integral în `docs/BIN16_PUBLICARE.md`; NEPUBLICAT (așteaptă aprobare).
- Teste: aplicație 75/75, Worker 32/32, dry-run OK.

### Reluare exactă
1. Aprobare publicare → pașii din `docs/BIN16_PUBLICARE.md`.
2. După publicare: 30 întrebări BIN-20 cu AI real, calibrare plafoane.
3. Telefon Android real: BIN-15, BIN-60, BIN-11 (TalkBack, Lighthouse).
4. Decizii: LICENSE, ruleset main, 6 limbi (BIN-19), text politică (BIN-21).

## 20 decembrie 2026 · ui-premium-turcoaz

- BIN-11. Prototipul mobil deschide Asistentul la apăsarea AI. Cele șase butoane încap pe un rând la 320, 393 și 800 px, verificate în Chromium cu atingere emulată. Profilul trimis la chat exclude câmpul VIN. Exportul exclude codul de acces.
- BIN-2. Pe această ramură fișierul de la rădăcină era deja un prototip editat. Originalul recuperat din development-v07 este în arhiva/BINGO_v07_telefon.html. Am păstrat valoarea SHA-256 inițială și am orientat verificarea și testele istorice către copie. Cele opt scenarii istorice au fost executate și descriu inclusiv defectele originale.
- Fluxul de publicare este manual. Directorul servit este app/. Nu s-au modificat ramurile main, development-v07 și backup-bingo-2026-12-20. Nu s-a făcut publicare.

### BIN-23 · Garajul în aplicația web 0.7.3

- Pornirea cu profil salvat deschide Garajul. Animația rămâne opțională în Setări. Meniul inferior are șase destinații. Indicatorul din Garaj descrie completarea celor opt câmpuri de bază.
- Sunt disponibile editarea și anularea profilului, VIN opțional, alerte RCA de la 90 de zile, ITP și rovinietă de la 30 de zile, schimb de ulei de la 1.000 km rămași. Se păstrează formatul bingo06 cu o singură mașină. Garajul cu mai multe automobile rămâne de implementat.
- Preferința de stil este folosită de Worker. VIN-ul este exclus atât la construirea cererii, cât și la validarea pe server. Importul nu transferă codul de acces la o adresă schimbată.
- 78 din 78 de teste Playwright trecute în Chromium, inclusiv actualizarea aplicației offline, datele vechi, revenirea din AI și cele șase file la 320, 393 și 820 px. Testele pentru piese verifică adresa Google într-o fereastră interceptată local. Testele vizuale verifică separat imaginile originale ale mascotei și stabilitatea noului Garaj. 33 din 33 de teste Worker trecute cu model simulat. Testul pe dispozitiv fizic și serviciile reale rămân separate.

### BIN-38 · Termene și notificări în versiunea web de test 0.7.4

- Termen opțional de revizie, export ICS cu alerte și Web Push opțional, configurat separat pentru fiecare browser. Nu am activat un serviciu online. Modul local de test nu solicită permisiunea pentru notificări. Detalii în [NOTIFICARI.md](docs/NOTIFICARI.md).
- Compilarea dry-run a trecut, însă workerd a semnalat că vechile exporturi de constante nu sunt acceptate ca handler. Punctul de intrare nou este worker/src/worker.js. Pachetul compilat a pornit și a rulat programare, anulare, reprogramare și livrarea unei singure notificări către un transport interceptat local.
- 83/83 teste ale aplicației, 40/40 teste Node, 3 dimensiuni pentru fișierul HTML autonom, 8 scenarii istorice executate. Verificarea SHA-256 a originalului a trecut. npm audit a raportat zero vulnerabilități cunoscute la această rulare. În emulare, medianele de afișare au fost de 151 ms și 973 ms pentru cele două profiluri. Rezultatele se află în directorul teste.
- Pentru reluare, folosește doar ramura ui-premium-turcoaz și aplicația din app/. Punctul de reluare anterior rămâne document istoric. Nicio modificare pe main, development-v07, backup sau Cloudflare. Nicio cheie și nicio dată de utilizator în cod. Nu s-au apelat modele reale. Linear nu a fost actualizat.
- Urmează configurarea mediului de test cu aprobarea proprietarului, testarea pe un dispozitiv Android real și verificarea permisiunilor în fundal. Nu s-a construit un APK, nu s-a publicat în magazine și nu a fost utilizată o cotă de AI reală.

### BIN-37 · Prototipul Android

- Proiectul de test din mobil/ folosește Capacitor 8 și resursele PWA. Identificatorul temporar este ro.bingoai.garaj.test. Proiectul se generează local, fără chei de semnare de producție. Vezi [instrucțiunile pentru Android](mobil/README.md).
- Instalarea dependențelor, sincronizarea Android și validarea manifestului sursă, resurselor și celor trei pluginuri au trecut. 4/4 teste pentru programarea locală au trecut. În Chromium cu interfața nativă simulată au trecut permisiunea, programarea, anularea și exporturile JSON și ICS.
- Compilarea Gradle locală este blocată de conexiunea la serviciul de distribuție Gradle. Mediul nu are Android SDK sau JDK complet. Proprietarul permite verificarea compilării, fără publicarea sau încărcarea unui APK în GitHub.
- În main, fluxul manual pentru Cloudflare citește development-v07. Modificările din ui-premium-turcoaz nu devin active automat prin acest flux. Nu s-au integrat ramuri și nu s-a solicitat publicare.

### CIAND · Verificarea compilării din 20 decembrie 2026

- [GitHub Actions, rularea 50655722619](https://github.com/bingoaidev/bingo-ai/actions/runs/50655722619) a verificat commitul `c98cb4f298a129d53d167f7409466d34e21ebd82` pe ui-premium-turcoaz. Compilarea Android de test pe JDK 21 și SDK 36 a reușit. Gradle a raportat 186 operații executate în 1 min 37 s.
- Identificatorul din manifestul final este `ro.bingoai.garaj.test`. Verificarea a confirmat prezența POST_NOTIFICATIONS și absența SCHEDULE_EXACT_ALARM și USE_EXACT_ALARM. Nu s-au cerut permisiuni de pe telefonul proprietarului.
- Etapa de ștergere a pachetului temporar a trecut. Lista de artefacte a rulării conține zero elemente. Nu există un APK descărcabil. Proprietarul a cerut exclusiv verificarea compilării, fără publicarea pachetului.
- Această verificare folosește un flux limitat la modificările propriului fișier pe ramura ui-premium-turcoaz, cu mesaj de commit care începe cu CIAND. Nu se declanșează la actualizarea acestui jurnal. Fluxul nu încarcă fișiere și nu publică în Cloudflare sau Google Play.
- Următoarele verificări pe un Android fizic presupun o metodă de instalare privată aleasă de proprietar. Rămân de verificat livrarea efectivă a notificărilor cu aplicația închisă, după repornire și în regim de economisire a bateriei, partajarea prin meniul sistemului și AI real. Nu presupune că o compilare reușită confirmă aceste funcții.
