# BINGO AI — Planul oficial de dezvoltare 0.7 → 2.0

Data: 18 decembrie 2026. Autor: Perplexity Computer, la cererea proprietarului.
Stare: **direcția a fost decisă de proprietar; planul așteaptă aprobarea. Implementarea modulelor noi NU a început.** BIN-11 nu se continuă fără aprobare.
Sarcini: [Linear – proiectul BINGO AI](https://linear.app/bingo-ai-dev/project/bingo-ai-0bd4a2f87257), BIN-2 … BIN-59, grupate în 6 etape (milestones).

## 1. Noua direcție

BINGO AI devine un asistent complet pentru administrarea, întreținerea și diagnoza automobilelor, distribuit comercial prin Google Play. Proiectul **nu se reîncepe**: se construiește peste v0.7 din `app/index.html` (PWA) și `worker/` (Cloudflare Workers AI).

Se păstrează obligatoriu:
- BIN-7 (chat cu timeout, anti-dublare), BIN-9 (PWA, offline, actualizare fără pierderi), BIN-10 (stocare robustă, migrare versionată), BIN-18 (expirări, ulei);
- designul, mascota-anvelopă, animațiile, intro-ul și cheia `bingo06` cu compatibilitate înapoi;
- Cloudflare Workers AI ca direcție principală pentru AI;
- toate sarcinile existente (BIN-3, 5, 6, 11–17, 19).

Principii:
1. **Local-first și offline**: tot ce nu are nevoie de AI sau de date externe funcționează fără internet. AI nu se simulează offline.
2. **Fără date inventate**: diagnosticele AI sunt marcate „probabil”; „confirmat” doar pe baza unei constatări reale (cod citit, verificare la service) introduse de utilizator. Codurile OEM, specificațiile și prețurile apar doar cu sursă verificabilă; altfel aplicația spune că nu are date.
3. **Siguranță**: la frâne, direcție, supraîncălzire, miros de combustibil sau fum, recomandarea este oprirea în siguranță și service; ghidurile nu includ operații periculoase.
4. **Date personale minime**: cheile rămân doar pe server (secrete Worker), VIN-ul și documentele rămân local, iar sincronizarea viitoare este criptată end-to-end.

## 2. Starea actuală verificată (18.12.2026)

| Element | Stare verificată |
|---|---|
| Ramura `development-v07` | 33 de commit-uri, HEAD `c9a9aec`, sincronizată cu GitHub |
| Ramura `main` | `2f176d8`, nemodificată |
| Originalul `BINGO_v07_telefon.html` | SHA-256 `9c3d21c5…` identic cu `BINGO_v07_telefon.html.sha256` |
| Teste aplicație (`teste/test_app.py`) | 70/70 trecute, rulate azi |
| Verificarea originalului (`teste/verificare_v07.py`) | 8/8 scenarii executate (documentează defectele D1–D11 ale v0.7) |
| Teste Worker (`npm test`) | 18/18 trecute (AI simulat) |
| Worker Cloudflare | Cod finalizat (BIN-5, BIN-6), **nepublicat**; AI real **netestat** |
| PWA offline | Funcțional în emulare (BIN-9); **netestat pe Android real** (BIN-15) |
| GitHub Pages | Încă activ public pe `main` — decizie BIN-3 |
| Repository | Public — nu se adaugă date personale, chei sau materiale de semnare |

Sarcini finalizate cu teste: BIN-2, BIN-4, BIN-7, BIN-8, BIN-9, BIN-10, BIN-18. În lucru (cod gata, nepublicat): BIN-5, BIN-6.

## 3. Funcționalități existente și viitoare

### Existente (v0.7 + remedieri)
| Funcție | Offline | Stare |
|---|---|---|
| Limbă + intro animat cu mascota | Da | Existentă |
| Profil mașină (marcă, model, an, km) cu validare și editare | Da | BIN-10 |
| RCA / ITP / rovinietă cu zile rămase și avertizări | Da | BIN-18 |
| Schimb ulei comparat cu kilometrajul curent | Da | BIN-18 |
| Rezumat alerte în tabul Asistent | Da | BIN-18 |
| Chat AI (Workers AI) cu timeout, erori în română, istoric 40 mesaje | Nu (mesaj clar offline) | BIN-5/6/7 — AI real netestat |
| Căutare piese pe Google | Nu | Existentă |
| XP / nivel / accesorii mascotă | Da | Existentă |
| Export / import JSON cu anulare | Da | BIN-10 |
| PWA instalabilă, actualizare fără pierderi | Da | BIN-9 |

### Viitoare — gratuit vs Premium, lansare 1.0 vs ulterior
| Modul | Sarcină | Versiune | Gratuit / Premium |
|---|---|---|---|
| Rutare multi-model AI + reguli anti-halucinație | BIN-20 | 0.8 | Gratuit (limită zilnică) |
| Politică de confidențialitate și termeni | BIN-21 | 0.8 | — |
| Model de date v2 (mai multe mașini, IndexedDB) | BIN-22 | 0.9 | — |
| Garaj virtual | BIN-23 | 0.9 | Gratuit 2 mașini / Premium nelimitat |
| Istoric reparații, carte de service | BIN-24 | 0.9 | Gratuit |
| Plan de întreținere preventivă | BIN-25 | 0.9 | Gratuit |
| Monitorizare distribuție, filtre, lichide, frâne, baterie, anvelope | BIN-26 | 0.9 | Gratuit |
| Consum și cheltuieli | BIN-27 | 0.9 | Gratuit |
| Cost real pe km | BIN-28 | 0.9 | Gratuit |
| Backup și restaurare | BIN-29 | 0.9 | Gratuit |
| Export PDF | BIN-30 | 0.9 | Gratuit de bază / Premium extins |
| Ghiduri cu avertismente de siguranță | BIN-31 | 0.9 | Gratuit |
| Mod urgență | BIN-32 | 0.9 | Gratuit mereu |
| Diagnoză AI după mașină, motor, km, simptome | BIN-33 | 1.0 | Gratuit cu limită / Premium mai mult |
| Martori de bord | BIN-34 | 1.0 | Gratuit catalog / Premium foto |
| Coduri OBD-II generice | BIN-35 | 1.0 | Gratuit |
| Raportare conținut AI | BIN-36 | 1.0 | Gratuit (obligatoriu Play) |
| Decizie TWA vs Capacitor | BIN-37 | 1.0 | — |
| Notificări cu aplicația închisă | BIN-38 | 1.0 | Gratuit |
| Data safety, permisiuni, export/ștergere | BIN-39 | 1.0 | — |
| Materiale Play Store | BIN-40 | 1.0 | — |
| Versionare, actualizare, rollback | BIN-41 | 1.0 | — |
| Audit final securitate/performanță/stabilitate | BIN-42 | 1.0 | — |
| Testare internă și închisă | BIN-43 | 1.0 | — |
| Cont opțional + ștergere cont | BIN-44 | 1.1 | Gratuit |
| Abonamente Play Billing | BIN-45 | 1.1 | Premium |
| Analiză foto | BIN-46 | 1.1 | Premium |
| Arhivă facturi și documente | BIN-47 | 1.1 | Gratuit 50 MB / Premium |
| OCR documente | BIN-48 | 1.1 | Premium |
| Asistent vocal | BIN-49 | 1.1 | Premium |
| Sincronizare securizată | BIN-50 | 1.1 | Premium |
| VIN din surse autorizate | BIN-51 | 1.5 | Gratuit |
| Localizare service-uri | BIN-52 | 1.5 | Gratuit |
| Estimare cost reparații | BIN-54 | 1.5 | Premium |
| Sunet și video (experimental) | BIN-55 | 1.5 | Premium |
| Piese, coduri OEM, prețuri, furnizori (catalog licențiat) | BIN-53 | 2.0 | Premium |
| OBD-II Bluetooth | BIN-56 | 2.0 | Premium |
| Monitorizare inteligentă | BIN-57 | 2.0 | Premium |
| Mentenanță predictivă | BIN-58 | 2.0 | Premium |
| Integrare service-uri | BIN-59 | 2.0 | Gratuit pentru utilizator |

**Prima lansare comercială = v1.0, gratuită**, cu funcțiile locale complete și diagnoză AI cu limită zilnică. Abonamentele vin în v1.1, după ce lansarea 1.0 este stabilă. Motivul: Play Billing cere verificarea achizițiilor pe server și confirmarea lor în 3 zile, altfel se rambursează automat ([Chrome for Developers – Play Billing în TWA](https://developer.chrome.com/docs/android/trusted-web-activity/play-billing)), deci adaugă risc la prima lansare.

## 4. Etape și sarcini (cu dependențe)

Fiecare sarcină din Linear conține: obiectiv, criterii de acceptare, prioritate, dependențe, complexitate, timp, cost, servicii externe, limite, gratuit/Premium și lansare 1.0/ulterior.

### v0.8 Stabilizare și fundație

Sarcini existente atribuite: BIN-3, BIN-5, BIN-6, BIN-11, BIN-12, BIN-13, BIN-14, BIN-15, BIN-16, BIN-19.

| ID | Sarcină | Prioritate | Depinde de | Plan | Complexitate / timp | Cost | Servicii externe |
|---|---|---|---|---|---|---|---|
| BIN-20 | AI: rutare multi-model după complexitate + reguli anti-halucinație | P2 | BIN-5, BIN-6 | Gratuit (cu limite zilnice) | M / 4–6 zile | Fără cost la dezvoltare (AI simulat); test real doar după BIN-16 | Cloudflare Workers AI; opțional AI Gateway (funcțiile de bază gratuite) |
| BIN-21 | Politică de confidențialitate și termeni (RO/EN) + pagină în aplicație | P2 | — | Gratuit | S / 2–3 zile | 0 (redactare); recomandată verificare juridică externă (cost de aprobat) | Pagină publică (Worker static) pentru linkul din Play Console |

### v0.9 Garaj virtual și carte de service

| ID | Sarcină | Prioritate | Depinde de | Plan | Complexitate / timp | Cost | Servicii externe |
|---|---|---|---|---|---|---|---|
| BIN-22 | Model de date v2: mai multe mașini + IndexedDB, cu migrare din bingo06 | P1 | BIN-14 | Gratuit | L / 6–8 zile | 0 | Niciunul (local) |
| BIN-23 | Garaj virtual: mai multe mașini, profil extins (motor, combustibil, VIN opțional) | P2 | BIN-22 | Gratuit: 2 mașini; Premium: nelimitat | M / 4–5 zile | 0 | Niciunul |
| BIN-24 | Istoric reparații și carte de service digitală | P2 | BIN-23 | Gratuit | M / 4–5 zile | 0 | Niciunul |
| BIN-25 | Plan de întreținere preventivă (după km și timp) | P2 | BIN-24 | Gratuit | M / 4–6 zile | 0 | Niciunul |
| BIN-26 | Monitorizare componente: distribuție, filtre, lichide, frâne, baterie, anvelope | P2 | BIN-25 | Gratuit | M / 4–5 zile | 0 | Niciunul |
| BIN-27 | Consum de combustibil și cheltuieli | P3 | BIN-23 | Gratuit | M / 3–4 zile | 0 | Niciunul |
| BIN-28 | Cost real pe kilometru | P3 | BIN-27, BIN-24 | Gratuit | S / 2 zile | 0 | Niciunul |
| BIN-29 | Backup și restaurare complete (fișier, opțional criptat) | P2 | BIN-22 | Gratuit | M / 3–4 zile | 0 | Niciunul (fișier local) |
| BIN-30 | Export PDF: carte de service și raport de cheltuieli | P3 | BIN-24, BIN-28 | Gratuit (de bază); Premium (raport extins) | M / 3 zile | 0 | Niciunul (generare locală) |
| BIN-31 | Ghiduri de întreținere cu avertismente de siguranță | P3 | BIN-26 | Gratuit | M / 4–6 zile (conținut) | 0 | Niciunul |
| BIN-32 | Mod urgență: pași de siguranță, 112, locație, asistență rutieră | P2 | BIN-23 | Gratuit (mereu) | S / 2–3 zile | 0 | Geolocație din telefon (cu permisiune) |

### v1.0 Prima lansare Google Play (gratuită)

Sarcini existente atribuite: BIN-17.

| ID | Sarcină | Prioritate | Depinde de | Plan | Complexitate / timp | Cost | Servicii externe |
|---|---|---|---|---|---|---|---|
| BIN-33 | Diagnoză AI text: mașină, motor, km, simptome → probabil vs confirmat | P1 | BIN-20, BIN-23, BIN-16 | Gratuit: limită zilnică; Premium: limită mai mare | L / 6–8 zile | ~0,00027 USD/cerere (vezi costuri) | Workers AI |
| BIN-34 | Martori de bord: catalog local verificat + identificare din foto (online) | P2 | BIN-33 | Gratuit (catalog); foto în Premium | M / 5–7 zile | Catalog 0; foto ~0,001 USD/imagine | Workers AI vision (după VISION) |
| BIN-35 | Dicționar coduri OBD-II generice (P0/C0/B0/U0), offline | P2 | BIN-33 | Gratuit | M / 4–5 zile + verificare licență | 0 sau cost de licență (de aprobat) | Sursă de date cu licență clară |
| BIN-36 | Raportare conținut AI în aplicație + jurnal anonim de feedback | P1 | BIN-33 | Gratuit | S / 2 zile | 0 (stocare minimă) | Worker (endpoint de raportare) |
| BIN-38 | Notificări cu aplicația închisă (documente, ulei, întreținere) | P2 | BIN-25, BIN-37 | Gratuit | L / 5–8 zile | 0 pe Workers Free / inclus în Workers Paid | Web Push din Worker (Cron) sau notificări locale Capacitor — decis în TWAPOC |
| BIN-37 | Decizie arhitectură ambalare: TWA (Bubblewrap) vs Capacitor — dovadă practică | P1 | BIN-15 | — | M / 3–4 zile | 0 (fără publicare) | Bubblewrap, Android SDK |
| BIN-39 | Conformitate Play: Data safety, permisiuni, export și ștergere date | P1 | BIN-21, BIN-33 | Gratuit | M / 3 zile | 0 | Play Console |
| BIN-40 | Materiale Play Store: pictograme, capturi, descrieri RO/EN, grafică | P3 | BIN-37 | — | S / 2–3 zile | 0 | Play Console |
| BIN-41 | Versionare, semnare, actualizare și rollback | P2 | BIN-37 | — | M / 2–3 zile | 0 | Play App Signing, Play Console |
| BIN-42 | Audit final: securitate, performanță, stabilitate, accesibilitate | P1 | BIN-33, BIN-38, BIN-39, BIN-12, BIN-11 | — | M / 3–4 zile | 0 | Lighthouse, teste automate |
| BIN-43 | Testare internă și închisă Google Play (12 testeri × 14 zile) | P1 | BIN-42, BIN-40, BIN-41 | — | M / minimum 14 zile calendaristice | 25 USD taxă unică cont dezvoltator (doar cu aprobare) | Google Play Console |

### v1.1 Premium și multimodal

| ID | Sarcină | Prioritate | Depinde de | Plan | Complexitate / timp | Cost | Servicii externe |
|---|---|---|---|---|---|---|---|
| BIN-45 | Abonamente Premium prin Google Play Billing (Digital Goods API) | P2 | BIN-43, BIN-44 | Infrastructură Premium | L / 6–8 zile | Comision Google 15% din abonamente | Play Billing, Google Play Developer API, Worker |
| BIN-46 | Analiză foto (piese, scurgeri, uzură, martori) cu model vision | P2 | BIN-20, BIN-45 | Premium | M / 4–5 zile | ~0,001 USD/imagine (ipoteză) | Workers AI: llama-4-scout sau gemma-4 (vision) |
| BIN-48 | Scanare documente cu camera (OCR) — RCA, ITP, facturi | P3 | BIN-47 | Premium | M / 4–6 zile | Local 0 / online ~0,001 USD/pagină | OCR local (de evaluat) sau Workers AI |
| BIN-47 | Arhivă facturi și documente (foto/PDF) pe mașină | P3 | BIN-22, BIN-24 | Gratuit: 50 MB; Premium: mai mult + sincronizare | M / 3–4 zile | 0 local; R2 la sincronizare | IndexedDB; R2 doar cu SYNC |
| BIN-49 | Asistent vocal (dictare și citire răspuns) | P3 | BIN-33 | Premium | M / 3–4 zile | ~0,0005 USD/minut audio (whisper) | Web Speech API sau Workers AI whisper-large-v3-turbo |
| BIN-44 | Cont utilizator opțional + ștergere cont (în aplicație și web) | P2 | BIN-43 | Gratuit | L / 6–8 zile | Workers Paid 5 USD/lună la volum | Worker + D1 |
| BIN-50 | Sincronizare securizată între dispozitive (criptare end-to-end) | P2 | BIN-44, BIN-29 | Premium | XL / 10–14 zile | D1 5 GB inclus, R2 10 GB gratuit apoi 0,015 USD/GB | Cloudflare D1, R2 |

### v1.5 Date externe și estimări

| ID | Sarcină | Prioritate | Depinde de | Plan | Complexitate / timp | Cost | Servicii externe |
|---|---|---|---|---|---|---|---|
| BIN-51 | Decodare VIN din surse autorizate | P3 | BIN-23 | Gratuit (decodare de bază) | M / 3–4 zile | 0 (NHTSA vPIC); surse UE posibil cu plată | NHTSA vPIC (gratuit, limitat); furnizor UE licențiat (de evaluat) |
| BIN-52 | Localizare service-uri în apropiere | P3 | BIN-32 | Gratuit | M / 3–4 zile | 0 cu OpenStreetMap (politică de utilizare); Google Places cu plată | OpenStreetMap/Overpass sau furnizor cu plată (de aprobat) |
| BIN-54 | Estimare cost reparații din surse verificabile | P3 | BIN-24, BIN-53 | Premium | L / 5–7 zile | Depinde de sursa de prețuri (de aprobat) | Catalog/prețuri licențiate sau istoricul propriu |
| BIN-55 | Înregistrare sunet și video pentru diagnoză (experimental) | P3 | BIN-46 | Premium | L / 5–8 zile | ~0,001 USD/cadru + 0,0005 USD/min audio | Workers AI (vision pe cadre extrase; whisper doar pentru vorbire) |

### v2.0 Asistent inteligent complet

| ID | Sarcină | Prioritate | Depinde de | Plan | Complexitate / timp | Cost | Servicii externe |
|---|---|---|---|---|---|---|---|
| BIN-56 | OBD-II prin Bluetooth (citire coduri și date live) | P2 | BIN-35, BIN-37 | Premium | XL / 12–18 zile | Adaptor cumpărat de utilizator; cost dezvoltare | Web Bluetooth (BLE) sau plugin nativ Capacitor (Bluetooth Classic SPP) |
| BIN-57 | Monitorizare inteligentă a stării mașinii | P3 | BIN-56, BIN-26 | Premium | L / 6–8 zile | Inclus | OBD live + istoric |
| BIN-58 | Mentenanță predictivă | P3 | BIN-57, BIN-28 | Premium | L / 8–10 zile | AI ~0,0003 USD/analiză | Workers AI + reguli locale |
| BIN-53 | Piese compatibile, coduri OEM, prețuri și furnizori — doar din cataloage licențiate | P3 | BIN-23, BIN-51 | Premium | XL / 10–15 zile + negociere | Licență catalog (de negociat, de aprobat) | Catalog licențiat (ex. de tip TecDoc) / API furnizori |
| BIN-59 | Integrare service-uri (programări, oferte) | P3 | BIN-52, BIN-44 | Gratuit pentru utilizator; model comercial cu service-urile | XL / 15+ zile | De stabilit | API parteneri |


## 5. Ordinea exactă de lucru

Fiecare pas începe doar cu aprobarea proprietarului, are commit separat, teste online și offline și actualizarea Linear și a acestui fișier.

**v0.8 Stabilizare**
1. BIN-3 — decizia privind GitHub Pages pe `main` (proprietar).
2. BIN-13 — igiena repository-ului public.
3. BIN-14 — CI pentru teste.
4. BIN-12 — CSP și antete de securitate.
5. BIN-11 — accesibilitate (doar cu aprobare).
6. BIN-19 — traduceri, „v0.6”, intro.
7. BIN-20 — rutare multi-model AI, testată cu AI simulat.
8. BIN-21 — politică de confidențialitate și termeni.
9. BIN-16 — publicare pe Cloudflare (doar cu aprobare explicită) → BIN-5 și BIN-6 finalizate cu AI real.
10. BIN-15 — test pe Android real (instalare, offline, tastatură, actualizare).

**v0.9 Garaj și carte de service** (local, offline)
11. BIN-22 → 12. BIN-23 → 13. BIN-29 → 14. BIN-24 → 15. BIN-25 → 16. BIN-26 → 17. BIN-27 → 18. BIN-28 → 19. BIN-30 → 20. BIN-31 → 21. BIN-32.

**v1.0 Prima lansare Google Play**
22. BIN-37 (decizie TWA/Capacitor) → 23. BIN-33 → 24. BIN-36 → 25. BIN-34 → 26. BIN-35 → 27. BIN-38 → 28. BIN-39 → 29. BIN-17 (construire TWA) → 30. BIN-40 → 31. BIN-41 → 32. BIN-42 → 33. BIN-43 (cont Play de 25 USD doar cu aprobare; 12 testeri × 14 zile) → publicare în producție doar cu acord explicit.

**v1.1** 34. BIN-44 → 35. BIN-45 → 36. BIN-46 → 37. BIN-47 → 38. BIN-48 → 39. BIN-49 → 40. BIN-50.
**v1.5** 41. BIN-51 → 42. BIN-52 → 43. BIN-55 → 44. BIN-54 (după BIN-53).
**v2.0** 45. BIN-53 → 46. BIN-56 → 47. BIN-57 → 48. BIN-58 → 49. BIN-59.

## 6. Arhitectura recomandată

### Aplicație
- Se păstrează PWA-ul actual (`app/`) ca bază unică de cod. Datele mari (atașamente, istoric extins) trec în IndexedDB prin migrarea `MIGRARI` (schema 1→2), cu `bingo06` păstrat și copie înainte de migrare.
- **Ambalare Google Play: Trusted Web Activity (TWA) cu Bubblewrap** pentru v1.0. Bubblewrap generează proiectul Android și AAB-ul, iar cheia generată devine cheia de încărcare ([Google Codelabs – PWA în Play](https://developers.google.com/codelabs/pwa-in-play)). Asocierea domeniului se face prin Digital Asset Links ([Chrome for Developers – TWA quick start](https://developer.chrome.com/docs/android/trusted-web-activity/quick-start)). Avantaje: zero rescriere, actualizările web ajung imediat, iar BIN-9 rămâne valabil.
- **Capacitor doar dacă devine necesar**: Bluetooth Classic (adaptoare ELM327 SPP), notificări locale programate fără server ([Capacitor Local Notifications](https://capacitorjs.com/docs/apis/local-notifications)) sau OCR nativ. Capacitor reutilizează același cod web, deci nu este o rescriere. Decizia se ia în BIN-37, cu dovezi.
- Aplicație nativă (Kotlin): nerecomandată, pentru că ar însemna rescrierea completă și ar pierde designul existent.

| Opțiune | Rescriere | Offline | Bluetooth | Notificări cu aplicația închisă | Billing | Recomandare |
|---|---|---|---|---|---|---|
| PWA simplă | Nu | Da | BLE | Web Push | Nu în Play | Rămâne baza |
| TWA (Bubblewrap) | Nu | Da (service worker) | BLE (Web Bluetooth) | Web Push delegat Android | Digital Goods API | **v1.0** |
| Capacitor | Nu (ambalare + plugin-uri) | Da | BLE + Classic (plugin) | Locale native | Plugin | v2.0, dacă e nevoie |
| Nativ | Da, completă | Da | Complet | Complet | Complet | Nu |

### AI (Cloudflare Workers AI)
- **Rutare după complexitate** (BIN-20), configurabilă fără cod:
  - întrebări simple, reformulări, traduceri: model mic (de exemplu `granite-4.0-h-micro` sau `llama-3.2-3b-instruct`);
  - diagnoză și explicații: `@cf/google/gemma-4-26b-a4b-it` (modelul actual);
  - imagini: `llama-4-scout-17b-16e-instruct`, care are capacitate vision ([Cloudflare – Llama 4 Scout](https://developers.cloudflare.com/workers-ai/models/llama-4-scout-17b-16e-instruct/)), sau gemma-4 vision;
  - voce: `whisper-large-v3-turbo` (doar transcrierea vorbirii).
- **AI Gateway** pentru cache, analiză și limitare; funcțiile de bază sunt gratuite ([Cloudflare – AI Gateway pricing](https://developers.cloudflare.com/ai-gateway/reference/pricing/)). Se activează doar cu aprobare.
- Răspuns structurat: `{reply, nivel_incredere, surse?, avertisment?}`, compatibil înapoi cu `{reply}`.
- Prompt de sistem: interzice codurile OEM, specificațiile și prețurile fără sursă; cere „probabil” la orice ipoteză și trimiterea la service la riscuri de siguranță.
- Cheile și token-urile rămân doar ca secrete Worker; telefonul nu conține chei.

### Date externe
- VIN: NHTSA vPIC este gratuit, fără înregistrare, cu limitare de trafic ([NHTSA vPIC API](https://vpic.nhtsa.dot.gov/api/)), dar acoperă vehiculele destinate pieței SUA ([vPIC FAQ](https://vpic.nhtsa.dot.gov/api/home/index/faq)). Pentru UE se decodează local doar producătorul și anul; un furnizor UE licențiat se evaluează separat (cost de aprobat).
- Piese, coduri OEM, prețuri: doar din cataloage licențiate. Până atunci rămâne căutarea Google existentă.
- Sincronizare: Cloudflare D1 (5 GB incluși în Workers Paid) și R2 (10 GB gratuit), date criptate pe telefon ([Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)).

## 7. Costuri estimate (lunare, la utilizatori activi)

Prețuri oficiale Cloudflare: 0,011 USD per 1.000 de neuroni, cu 10.000 de neuroni gratuiți pe zi; Gemma 4 26B costă 0,100 USD/M tokeni de intrare și 0,300 USD/M de ieșire; Llama 4 Scout 0,270/0,850 USD; Whisper large v3 turbo 0,0005 USD pe minut audio ([Cloudflare – Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)). Workers Paid costă 5 USD pe lună, cu 10 milioane de cereri incluse ([Cloudflare – Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)).

Ipoteze (de validat după testul cu AI real):
- 30 de mesaje text pe lună per utilizator activ, ~1.500 tokeni intrare + 400 ieșire, cu Gemma 4 ≈ 24,5 neuroni ≈ 0,00027 USD per mesaj;
- 3 fotografii pe lună (≈ 2.500 tokeni intrare + 500 ieșire cu Llama 4 Scout) ≈ 100 neuroni ≈ 0,0011 USD per imagine;
- 1 minut audio pe lună ≈ 45 neuroni;
- total ≈ 1.082 neuroni ≈ 0,012 USD per utilizator activ pe lună; cota gratuită ≈ 300.000 neuroni pe lună.

| Utilizatori activi | Neuroni/lună | AI peste cota gratuită | Workers Paid | Stocare R2/D1 (sincronizare, 10% Premium × 50 MB) | Total estimat/lună |
|---|---|---|---|---|---|
| 100 | ~0,11 M | 0 USD | 0 (Free ajunge) | 0 | **~0 USD** |
| 1.000 | ~1,08 M | ~8,6 USD | 5 USD | 0 | **~14 USD** |
| 10.000 | ~10,8 M | ~116 USD | 5 USD | ~1 USD | **~122 USD** |
| 100.000 | ~108 M | ~1.187 USD | 5 USD | ~8–10 USD | **~1.200 USD** |

- La utilizare intensă (×3) costurile AI se triplează; plafonul zilnic per utilizator (BIN-20) limitează riscul. Cache-ul și modelele mici pentru întrebările simple pot reduce costurile.
- Costuri fixe: taxa unică de 25 USD pentru contul Google Play Developer ([Google Play Console Help](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en)); domeniu propriu (opțional); verificare juridică (opțională, de aprobat).
- Din abonamente, Google reține 15% în SEE: 10% taxă de serviciu plus 5% taxă de facturare ([Google Play – taxe de serviciu](https://support.google.com/googleplay/android-developer/answer/112622)).
- Necunoscute, de aprobat separat: licență catalog piese/OEM, furnizor VIN UE, Google Places (dacă OpenStreetMap nu ajunge).
- **Nimic din lista de mai sus nu se activează fără aprobarea proprietarului.**

## 8. Strategia Google Play

1. **Format și semnare**: aplicațiile noi se publică ca Android App Bundle (AAB) cu Play App Signing ([Android Developers – App Bundle](https://developer.android.com/guide/app-bundle/); [Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756?hl=en)). Cheia de încărcare stă în afara repository-ului public, cu copie de siguranță offline.
2. **Nivel API țintă**: din 31 august 2026, aplicațiile noi și actualizările trebuie să țintească Android 16 (API 36), cu prelungire posibilă până la 1 noiembrie 2026 ([Google Play Console Help – target API](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en); [Android Developers – target SDK](https://developer.android.com/google/play/requirements/target-sdk)). BIN-37 verifică faptul că Bubblewrap generează `targetSdk 36`.
3. **Versionare**: `versionCode` crescător la fiecare AAB; `VERSIUNE` din `sw.js` se schimbă la fiecare publicare web (regula din BIN-9).
4. **Confidențialitate și GDPR**: politică în aplicație și în Play Console ([User Data policy](https://support.google.com/googleplay/android-developer/answer/10144311?hl=en)); formularul Data safety completat după fluxurile reale de date. Fără cont în v1.0 nu se aplică cerința de ștergere a contului; când apare contul (v1.1), ștergerea trebuie oferită în aplicație și printr-un link web ([Account deletion](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en)).
5. **Conținut generat de AI**: aplicațiile cu AI generativ trebuie să ofere raportarea conținutului direct în aplicație ([AI-Generated Content policy](https://support.google.com/googleplay/android-developer/answer/14094294?hl=en)) — BIN-36.
6. **Permisiuni**: doar notificări (Android 13+, cerute după acțiunea utilizatorului), cameră și microfon la cerere, locație doar în modul urgență și la service-uri. Fără alarme exacte: pe Android 14+ sunt refuzate implicit, iar `USE_EXACT_ALARM` este rezervat aplicațiilor de tip ceas sau calendar ([Android 14 – exact alarms](https://developer.android.com/about/versions/14/changes/schedule-exact-alarms)).
7. **Testare**: testare internă, apoi închisă. Conturile personale create după 13.11.2023 au nevoie de cel puțin 12 testeri înscriși continuu timp de 14 zile înainte de accesul la producție ([Play Console Help – cerințe de testare](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)).
8. **Materiale**: pictogramă, grafică, capturi, descrieri RO/EN. Capturile pentru ecrane mari și pliabile devin obligatorii din aprilie 2027 ([Android Developers Blog](https://developer.android.com/blog/posts/google-play-adaptive-quality-standards)).
9. **Abonamente (v1.1)**: Play Billing prin Digital Goods API și Payment Request în TWA, Chrome 101+, cu confirmarea achiziției pe server în 3 zile ([Chrome for Developers](https://developer.chrome.com/docs/android/trusted-web-activity/play-billing)).
10. **Actualizare și rollback**: conținutul web se actualizează prin Worker (rollback = revenirea la versiunea anterioară, cu `VERSIUNE` nouă). Partea Android se lansează etapizat și se poate opri dacă apar probleme. Datele utilizatorului se păstrează (testul de actualizare din BIN-9 se extinde la TWA).
11. **Publicarea în producție se face numai cu acordul explicit al proprietarului.**

## 9. Riscuri și limitări

| Risc | Impact | Măsură |
|---|---|---|
| Halucinații AI la diagnoză | Ridicat (siguranță, răspundere) | „Probabil” vs „confirmat”, set de control, avertismente, termeni, raportare AI |
| Adaptoarele OBD ELM327 Bluetooth Classic nu sunt accesibile din browser/TWA (Web Bluetooth = doar BLE) | Mediu | BLE în TWA; Classic doar prin Capacitor + plugin nativ (BIN-56) |
| Notificări programate fără server, imposibile în TWA; alarmele exacte refuzate | Mediu | Web Push din Worker cu date minime sau Capacitor (decizie BIN-37) |
| Nu există sursă gratuită autorizată pentru coduri OEM și prețuri | Ridicat pentru BIN-53/54 | Catalog licențiat sau funcția rămâne căutarea Google |
| vPIC acoperă doar vehiculele pentru SUA | Mediu | Decodare locală parțială + furnizor UE licențiat |
| Descrierile codurilor OBD: licență pentru setul de date | Mediu | BIN-35 verifică licența înainte de import |
| Analiză sunet: lipsește un model validat pentru zgomote de motor | Mediu | Funcție experimentală, fără promisiuni |
| 12 testeri × 14 zile | Întârzie lansarea ≥ 2 săptămâni | Recrutarea testerilor începe în v0.9 |
| Cerințe Play care se schimbă (API 36, apoi API 37 din 2027) | Mediu | Verificare la fiecare lansare (BIN-41) |
| GDPR: VIN, locație, documente | Ridicat | Local-first, criptare E2E, Data safety exact |
| Repository public | Ridicat | BIN-13, fără chei sau materiale de semnare în git; BIN-3 |
| Costuri AI la scară | Mediu | Plafon zilnic, rutare către modele mici, cache, alertă de buget |
| Pierderea datelor la migrare (bingo06 → v2) | Ridicat | Copie înainte de migrare, teste de migrare, compatibilitate v0.7 |
| Retragerea modelelor Workers AI | Mediu | Modele configurabile, rezervă automată |

## 10. Următoarea sarcină recomandată

1. **BIN-3** — decizia proprietarului privind GitHub Pages pe `main` (urgent, repository public).
2. Apoi v0.8 în ordinea de la secțiunea 5: BIN-13 → BIN-14 → BIN-12 → BIN-11 (doar cu aprobare) → BIN-19 → BIN-20 → BIN-21 → BIN-16 (aprobare) → BIN-15.

Nicio sarcină nouă nu începe fără aprobarea proprietarului.
