# BINGO AI 0.7.7 · Atelier 3D

## Pe telefon sau tabletă

1. În versiunea veche, exportă datele JSON din Setări. Deschide versiunea nouă în Chrome. Dacă browserul a creat un spațiu de stocare separat, folosește **Setări → Importă date JSON**. Fotografiile personale rămân în baza locală a browserului vechi.
2. Completează culoarea și, opțional, VIN-ul și fotografia mașinii. Pentru a vedea mașina ta exact așa cum arată, folosește propria fotografie. Variantele din catalog sunt imagini de referință.
3. Deschide **Garaj → Atelier 3D**, **Piese** sau pictograma de cameră de lângă câmpul de conversație. Poți scrie și „Arată-mi injectorul în 3D”. O cerere de vizualizare este interpretată local.
4. Fotografiază piesa sau alege o imagine. Poți compara originalul cu schița alb-negru. Pentru suprapunere, selectează ansamblul și apasă **Peste poză**. Trage pentru rotire sau activează **Mută**. Apropie sau depărtează degetele pentru scară și rotește două degete pentru a schimba unghiul.
5. Apasă **Separă**, modifică distanța cu glisorul și atinge o componentă sau numele ei din listă. **Lecție animată** parcurge reperele. Pozițiile explică funcționarea. Ordinea de afișare nu este o procedură de demontare.
6. Dacă există un marcaj lizibil, alege **Citește codul** și verifică manual literele și cifrele. **Verifică** compară local codul cu zece referințe documentate din trei familii. Pentru alte coduri, se poate deschide o căutare după confirmare. Un rezultat potrivit ca familie nu stabilește compatibilitatea cu vehiculul.
7. În **Clipuri**, lecția despre injector durează 40 de secunde și include text în limba română. Folosește butonul pentru ecran complet unde browserul îl permite. Lecțiile despre injector și piston deschid direct modelul interactiv.

## Ce funcționează local

| Ansamblu | Repere selectabile | Limita reprezentării |
|---|---:|---|
| Electromotor | 7 | Exemplu cu solenoid, furcă și pinion |
| Injector | 6 | Exemplu diesel Common Rail cu solenoid |
| Piston și bielă | 6 | Exemplu cu trei segmenți |

Modelele sunt originale și simplificate. Se pot roti în spațiu. BINGO suprapune modelul ales peste imaginea ta, cu aliniere manuală. Componentele ascunse nu pot fi măsurate dintr-o singură fotografie. Nu se estimează uzura sau viața rămasă în kilometri. Lucrările la injecția sub presiune și în interiorul motorului se verifică în atelier după documentația motorului.

Pentru HTML și Android, motorul OCR și geometria 3D sunt incluse. Pe web se încarcă la prima utilizare. Pe dispozitive fără WebGL 2 rămân disponibile fișele, citirea marcajului și schița. Camera folosește selectorul sistemului de operare. Rezoluția de captură depinde de dispozitiv. Imaginea de lucru este redusă la cel mult 2.100 de pixeli pe latura mare. Nicio poză a piesei nu intră în istoric, export sau Club.

Fotografia personală din Garaj este asociată local cu marca, modelul, anul, VIN-ul, generația, caroseria, culoarea și codul de vopsea. Modificarea acestor câmpuri poate schimba fotografia activă. O fotografie din 0.7.6 se poate reasocia din **Fotografia mea**, în același spațiu de stocare. Jurnalul și termenele se identifică în continuare prin marcă, model și an.

## Funcții care cer conectare

- **Verifică VIN online** cere confirmare înainte de a trimite seria la [vPIC](https://vpic.nhtsa.dot.gov/). Acoperirea este orientată către piața SUA. Datele incomplete și conflictele lasă profilul neschimbat. Nu se presupun culoarea sau compatibilitatea unei piese din răspuns.
- **Analiza vizuală** cere acordul pentru fiecare transmitere. Din fotografia de lucru se creează o copie JPEG fără metadatele fișierului inițial, de cel mult 896 px pe latura mare. Elementele personale vizibile în imagine rămân vizibile. Cererea nu include VIN-ul din profil, istoricul sau textul OCR.
- Pe Worker, `POST /api/piesa` acceptă exclusiv `image` și `consent: true`. Folosește [Moondream 3.1](https://developers.cloudflare.com/workers-ai/models/moondream3.1-9B-A2B/) prin binding-ul AI, numai când `AI_VIZUAL` este `da` și sunt configurate secretul `ACCES_TOKEN` și contorul zilnic. Răspunsul este limitat la o familie permisă sau `unknown`. Până la confirmarea utilizatorului, sugestia nu schimbă modelul 3D.
- Configurația livrată păstrează analiza vizuală oprită. Pentru proba online se folosește aceeași origine ca aplicația web sau o origine Android autorizată explicit. Fișierul local deschis prin `file:` nu se autorizează prin relaxarea regulilor de origine. Nu introduce chei de furnizor în aplicație. Înainte de o probă live trebuie verificate accesul, plafoanele și procesarea datelor.
- Comenzile de navigație pentru ecranele mașinilor se limitează la patru categorii de puncte de interes. Aplicația de navigație gestionează poziția, ordinea rezultatelor și traseul. Pe ecranul destinat condusului nu se deschid camera, chatul sau clipurile.

## Surse tehnice

- [HELLA, principiul demarorului](https://www.hella.com/techworld/us/technical/car-electronics-and-electrics/starting-and-charging-system/checking-the-starter/)
- [Bosch Mobility, injectorul Common Rail](https://www.bosch-mobility.com/en/solutions/injectors/solenoid-valve-injector-cri2/) și [Delphi, înlocuire și control](https://www.delphiautoparts.com/products-technologies/gasoline-fuel-systems/fuel-injection-system/gdi-systems/best-practice-advice-for-servicing-common-rail-injectors)
- [Motorservice, segmenți](https://www.ms-motorservice.com/int/en/technipedia/fitting-of-piston-rings-1073) și [MAHLE, deteriorarea componentelor](https://www.mahle-aftermarket.com/media/homepage/facelift/media-center/workshop/damage-brochure/mah-schadensbroschuere-motorenteile-en-241108-screen.pdf)
- [Google, aplicații pentru puncte de interes](https://developer.android.com/training/cars/apps/poi), [Android Auto](https://developer.android.com/training/cars/apps/auto) și [Android Automotive OS](https://developer.android.com/training/cars/apps/automotive-os)

## Reproducere și verificare

Cu Node, Python, Chromium Playwright și FFmpeg instalate, din rădăcina proiectului se pot rula comenzile de mai jos. Primul pas instalează dependențele fixate și generează local modulul Three.js și motorul OCR.

```sh
(cd worker && npm ci && npm test && npm run test:integrare)
python3 scripts/telefon.py ../BINGO-AI-0.7.7.html
python3 teste/test_atelier.py ../BINGO-AI-0.7.7.html
python3 teste/test_maestro.py ../BINGO-AI-0.7.7.html
(cd mobil && npm ci && npm test && npm run pregateste)
```

`python3 scripts/lectie.py ../BINGO-Injector-3D.mp4` produce un MP4 vertical de 720 × 1280 la 24 cadre/s. Opțiunea `--webm` înlocuiește și copia video din aplicație. Opțiunea `--plan` exportă mostrele pentru control vizual. Lecția are opt secvențe și este fără sunet. Redarea din aplicație folosește versiunea comprimată WebM. Materialul este creat din geometria din `laborator/modele.js` și este revizuit înainte de includere.
