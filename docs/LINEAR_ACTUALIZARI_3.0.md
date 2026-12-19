# Actualizări Linear (planul 3.0) — APLICAT 19.12.2026

Toate actualizările de mai jos au fost aplicate în Linear la 19.12.2026, fără duplicate (verificat: niciuna dintre sarcini nu exista). Corespondență coduri → BIN: ADAPT = BIN-73, CIAND = BIN-74, AISIG = BIN-75, OBS = BIN-76, ABUZ = BIN-77, BC1 = BIN-78, LOAD = BIN-79, WID1 = BIN-80, BIO = BIN-81, BC2 = BIN-82, DIAGINT = BIN-83, CONFIG = BIN-84, RECALL = BIN-85, OBDSAFE = BIN-86, WID2 = BIN-87, CDMAT = BIN-88, TWIN = BIN-89, PASS = BIN-90, BUYER = BIN-91, TRAVEL = BIN-92, FAMILY = BIN-93, SEARCH = BIN-94, MEM = BIN-95, SURSE = BIN-96, OEMAPI = BIN-97, AUTOUI = BIN-98, I18N = BIN-99, MULTI = BIN-100, FLEET = BIN-101, MARKET = BIN-102, COMPARE = BIN-103, WEAR = BIN-104, AAUTO = BIN-105, BC3 = BIN-106, AVAIL = BIN-107, GATE25 = BIN-108, GATE30 = BIN-109.

Linear nu a putut fi accesat la 18.12.2026 (eroare de acces a conectorului, de două ori). Actualizările de mai jos se aplică imediat ce accesul revine; după aplicare, acest fișier se marchează „aplicat”, cu data.

## 1. Descrierile complete ale celor șase versiuni existente
Restaurarea anterioară a folosit textul de bază din plan plus propoziția porții de calitate. Comparația cu `docs/PLAN_2.0.md` arată că acel text nu numea toate sarcinile versiunii (lipseau, de exemplu, BIN-60 și BIN-21 în v0.8, BIN-62, BIN-64, BIN-65 și BIN-40 … BIN-42 în v1.0, BIN-66 în v1.1, BIN-59 în v2.0). Cerințele nu s-au pierdut, pentru că sarcinile există în Linear și în plan, dar descrierile nu le enumerau. Textele de mai jos le enumeră pe toate.

### v0.8 Stabilizare și fundație
```
Închide sarcinile tehnice existente, primul test cu AI real (doar cu aprobare), test pe Android real, rutare multi-model AI. Fără module noi vizibile pentru utilizator.

Sarcini existente: BIN-3, BIN-5, BIN-6, BIN-11, BIN-12, BIN-13, BIN-14, BIN-15, BIN-16, BIN-19, BIN-20, BIN-21, BIN-60.
Criteriu de acceptare: poarta de calitate BIN-67 (BINGO AI Quality Standard, https://github.com/bingoaidev/bingo-ai/blob/development-v07/docs/STANDARD_CALITATE.md) trece cu dovezi.
```

### v0.9 Garaj virtual și carte de service
```
Decizia de ambalare Android (BIN-37), strat de adaptare a platformei, model de date v2 cu migrare din bingo06, mai multe mașini, istoric, plan de întreținere, componente, consum, cost/km, backup, PDF, ghiduri, mod urgență. Totul local și offline.

Sarcini existente: BIN-22, BIN-23, BIN-24, BIN-25, BIN-26, BIN-27, BIN-28, BIN-29, BIN-30, BIN-31, BIN-32, BIN-37, BIN-61.
Sarcini noi din planul 3.0 (coduri provizorii, BIN la creare): ADAPT, CIAND. Detalii: https://github.com/bingoaidev/bingo-ai/blob/development-v07/docs/PLAN_3.0.md
Criteriu de acceptare: poarta de calitate BIN-68 (BINGO AI Quality Standard, https://github.com/bingoaidev/bingo-ai/blob/development-v07/docs/STANDARD_CALITATE.md) trece cu dovezi.
```

### v1.0 Prima lansare Google Play (gratuită)
```
Diagnoză AI text probabil/confirmat, martori de bord, coduri OBD-II generice, scor de stare, notificări configurabile, conformitate (confidențialitate, Data safety, raportare AI), aplicație Android (Capacitor recomandat, TWA rezervă), testare închisă 12 testeri × 14 zile, publicare doar cu acord explicit.

Sarcini existente: BIN-17, BIN-33, BIN-34, BIN-35, BIN-36, BIN-38, BIN-39, BIN-40, BIN-41, BIN-42, BIN-43, BIN-62, BIN-63, BIN-64, BIN-65.
Sarcini noi din planul 3.0 (coduri provizorii, BIN la creare): AISIG, OBS, ABUZ, BC1, LOAD. Detalii: https://github.com/bingoaidev/bingo-ai/blob/development-v07/docs/PLAN_3.0.md
Criteriu de acceptare: poarta de calitate BIN-69 (BINGO AI Quality Standard, https://github.com/bingoaidev/bingo-ai/blob/development-v07/docs/STANDARD_CALITATE.md) trece cu dovezi.
```

### v1.1 Premium și multimodal
```
Abonamente Google Play Billing, analiză foto, OCR, arhivă documente, asistent vocal, cont și sincronizare securizată.

Sarcini existente: BIN-44, BIN-45, BIN-46, BIN-47, BIN-48, BIN-49, BIN-50, BIN-66.
Sarcini noi din planul 3.0 (coduri provizorii, BIN la creare): WID1, BIO, BC2. Detalii: https://github.com/bingoaidev/bingo-ai/blob/development-v07/docs/PLAN_3.0.md
Criteriu de acceptare: poarta de calitate BIN-70 (BINGO AI Quality Standard, https://github.com/bingoaidev/bingo-ai/blob/development-v07/docs/STANDARD_CALITATE.md) trece cu dovezi.
```

### v1.5 Date externe și estimări
```
VIN din surse autorizate, localizare service-uri, estimare cost reparații din surse verificabile, sunet și video (experimental).

Sarcini existente: BIN-51, BIN-52, BIN-54, BIN-55.
Sarcini noi din planul 3.0 (coduri provizorii, BIN la creare): DIAGINT, CONFIG, RECALL. Detalii: https://github.com/bingoaidev/bingo-ai/blob/development-v07/docs/PLAN_3.0.md
Criteriu de acceptare: poarta de calitate BIN-71 (BINGO AI Quality Standard, https://github.com/bingoaidev/bingo-ai/blob/development-v07/docs/STANDARD_CALITATE.md) trece cu dovezi.
```

### v2.0 Asistent inteligent complet
```
OBD-II Bluetooth, monitorizare inteligentă, mentenanță predictivă, piese și coduri OEM din cataloage licențiate, integrare service-uri.

Sarcini existente: BIN-53, BIN-56, BIN-57, BIN-58, BIN-59.
Sarcini noi din planul 3.0 (coduri provizorii, BIN la creare): OBDSAFE, WID2, CDMAT. Detalii: https://github.com/bingoaidev/bingo-ai/blob/development-v07/docs/PLAN_3.0.md
Criteriu de acceptare: poarta de calitate BIN-72 (BINGO AI Quality Standard, https://github.com/bingoaidev/bingo-ai/blob/development-v07/docs/STANDARD_CALITATE.md) trece cu dovezi.
```

### v2.5 BINGO Automotive Ecosystem (versiune nouă)
```
Ecosistemul auto construit pe datele din 0.9–2.0: Digital Twin, Passport, Car Buyer, Travel, Family, Smart Search, memorie AI controlată de utilizator, surse autorizate, pilot API OEM (EU Data Act), interfață pentru ecrane auto, internaționalizare. Modulele dependente de aprobări externe nu blochează poarta.

Sarcini noi: TWIN, PASS, BUYER, TRAVEL, FAMILY, SEARCH, MEM, SURSE, OEMAPI, AUTOUI, I18N. Detalii: https://github.com/bingoaidev/bingo-ai/blob/development-v07/docs/PLAN_3.0.md
Criteriu de acceptare: poarta de calitate GATE25 (BINGO AI Quality Standard, https://github.com/bingoaidev/bingo-ai/blob/development-v07/docs/STANDARD_CALITATE.md) trece cu dovezi.
```

### v3.0 BINGO Intelligence și Business (versiune nouă)
```
Intelligence multimodal, Fleet, Market, Compare, Wear OS, Android Auto/AAOS doar dacă devine eligibil, Business Center complet, arhitectura de disponibilitate (SLO 99,99%, nu garanție).

Sarcini noi: MULTI, FLEET, MARKET, COMPARE, WEAR, AAUTO, BC3, AVAIL. Detalii: https://github.com/bingoaidev/bingo-ai/blob/development-v07/docs/PLAN_3.0.md
Criteriu de acceptare: poarta de calitate GATE30 (BINGO AI Quality Standard, https://github.com/bingoaidev/bingo-ai/blob/development-v07/docs/STANDARD_CALITATE.md) trece cu dovezi.
```

## 2. Sarcini noi
| Cod | Titlu | Versiune | Clasă | Dependențe |
|---|---|---|---|---|
| ADAPT | Performanță adaptivă: moduri Eco, Standard, Ultra și Automat | v0.9 | Obligatoriu | BIN-60, BIN-61 |
| CIAND | Build Android în GitHub Actions: APK de test descărcabil de pe telefon | v0.9 | Obligatoriu | BIN-14, BIN-37 |
| AISIG | Siguranța AI: nivel de risc, incertitudine afișată și validarea recomandărilor critice prin reguli tehnice | v1.0 | Obligatoriu | BIN-20, BIN-33 |
| OBS | Monitorizarea erorilor și a disponibilității backend (SLO 99,99%) | v1.0 | Obligatoriu | BIN-16, BIN-62 |
| ABUZ | Protecție anti-abuz și limitarea costurilor AI | v1.0 | Obligatoriu | BIN-6, BIN-20, BIN-16 |
| BC1 | Business Center faza 1: costuri AI, erori, disponibilitate, limite, MFA și jurnal de audit | v1.0 | Obligatoriu | OBS, ABUZ |
| LOAD | Teste de încărcare pentru Worker | v1.0 | Obligatoriu | BIN-16 |
| WID1 | Widgeturi native Android (Kotlin + Jetpack Glance): stare, termene RCA/ITP/rovinietă, revizie și ulei, kilometraj și consum, cheltuieli lunare, avertizări, acces rapid la AI și scanare, mașina activă | v1.1 | Obligatoriu | BIN-37, BIN-40, BIN-61, BIN-22, BIN-23 |
| BIO | Securitate: blocare biometrică opțională a aplicației și a datelor sensibile | v1.1 | Obligatoriu | BIN-37, BIN-61 |
| BC2 | Business Center faza 2: abonamente și venituri, feedback și suport, versiuni | v1.1 | Obligatoriu | BC1, BIN-45 |
| DIAGINT | Diagnoză interactivă prin întrebări succesive | v1.5 | Obligatoriu | BIN-33, AISIG |
| CONFIG | Recomandări adaptate la motor, transmisie și configurație | v1.5 | Obligatoriu | BIN-22, BIN-51 |
| RECALL | Recall: verificarea campaniilor de rechemare | v1.5 | Obligatoriu (fază de bază) / Dependent (fază OEM) | BIN-51 |
| OBDSAFE | Politica OBD-II strict în citire | v2.0 | Obligatoriu | BIN-56 |
| WID2 | Widget OBD-II (doar cu conexiune compatibilă activă) | v2.0 | Experimental | WID1, BIN-56 |
| CDMAT | Matricea de compatibilitate Connected Drive validată prin teste | v2.0 | Obligatoriu | BIN-56 |
| TWIN | Digital Twin: profilul complet al mașinii din datele existente | v2.5 | Obligatoriu | BIN-22, BIN-23, BIN-24, BIN-26, BIN-63 |
| PASS | Passport: istoric de service exportabil, cu verificare de integritate | v2.5 | Obligatoriu | BIN-24, BIN-29, BIN-30 |
| BUYER | Car Buyer: verificarea unei mașini înainte de cumpărare | v2.5 | Obligatoriu (fază de bază) / Dependent (fază OEM) | BIN-51, RECALL |
| TRAVEL | Travel: pregătirea mașinii pentru călătorie | v2.5 | Experimental | BIN-25, BIN-47 |
| FAMILY | Family: partajarea mașinilor cu membri ai familiei, pe roluri | v2.5 | Obligatoriu | BIN-44, BIN-50 |
| SEARCH | Smart Search: căutare în istoric, documente și ghiduri | v2.5 | Obligatoriu | BIN-24, BIN-47, BIN-31 |
| MEM | Memorie AI controlată de utilizator | v2.5 | Obligatoriu | BIN-21, BIN-65, BIN-44 |
| SURSE | Verificare prin surse autorizate (cataloage și documentație licențiate) | v2.5 | Dependent de aprobări externe | BIN-53, BIN-59 |
| OEMAPI | Pilot API OEM prin EU Data Act (un producător) | v2.5 | Dependent de aprobări externe | BIN-44, BIN-50, BC1 |
| AUTOUI | Interfață pentru ecrane auto: mod staționar și mod de deplasare | v2.5 | Experimental / Dependent de platformă | BIN-61, ADAPT |
| I18N | Internaționalizare extinsă | v2.5 | Experimental | BIN-19 |
| MULTI | Intelligence multimodal: text, foto, voce, documente, sunet și video | v3.0 | Obligatoriu (text, foto, voce, documente) / Experimental (sunet, video) | BIN-46, BIN-47, BIN-48, BIN-49, BIN-55 |
| FLEET | Fleet: administrarea flotelor mici | v3.0 | Experimental | FAMILY, BC2 |
| MARKET | Market: estimarea valorii de piață | v3.0 | Dependent de aprobări externe | BIN-51 |
| COMPARE | Compare: compararea costurilor între mașini | v3.0 | Experimental | BIN-28, BIN-66 |
| WEAR | Watch: Wear OS (tile și complicație cu termene și avertizări) | v3.0 | Experimental | WID1 |
| AAUTO | Android Auto și Android Automotive OS: eligibilitate și, dacă e permis, modul auto | v3.0 | Dependent de aprobări externe | AUTOUI, CDMAT |
| BC3 | Business Center complet: utilizatori activi anonimizați, alerte de securitate, suport | v3.0 | Obligatoriu | BC2 |
| AVAIL | Arhitectură de disponibilitate pentru SLO 99,99%: rezervă AI, revenire automată, recuperarea datelor | v3.0 | Obligatoriu | OBS, BIN-29, BIN-50 |
| GATE25 | Poarta de calitate v2.5 (BINGO AI Quality Standard) | v2.5 | Obligatoriu | TWIN, PASS, BUYER, TRAVEL, FAMILY, SEARCH, MEM, SURSE, OEMAPI, AUTOUI, I18N |
| GATE30 | Poarta de calitate v3.0 (BINGO AI Quality Standard) | v3.0 | Obligatoriu | MULTI, FLEET, MARKET, COMPARE, WEAR, AAUTO, BC3, AVAIL |

Descrierile complete (surse, costuri, riscuri, limitări, criterii de acceptare) sunt în `docs/PLAN_3.0.md`, secțiunea 10.

## 3. Comentarii pe sarcini existente

- **BIN-60:** Completare plan 3.0: matricea de dispozitive reale (inclusiv 3–4 GB RAM, procesor slab, ecran 90/120 Hz), măsurători pornire la rece/cald, timp de cadru, cadre pierdute, memorie, baterie, stabilitate; metodologia 99,99% sesiuni fără blocaje. Rezultatele emulate se marchează separat. Vezi docs/STANDARD_CALITATE.md §2 și §9.
- **BIN-14:** Completare plan 3.0: analiză automată a dependențelor și vulnerabilităților în CI; build Android în GitHub Actions (CIAND, v0.9).
- **BIN-37:** Corectură 18.12.2026: TWA (Chrome) poate accesa ELM327 Bluetooth Classic prin Web Serial (Chrome 138+). WebView/Capacitor nu, fără plugin nativ. Capacitor rămâne preferat pentru widgeturi, Wear OS, module auto, notificări locale și date accesibile codului nativ. Vezi docs/ARHITECTURA.md §3.
- **BIN-56:** Completare plan 3.0: acces strict în citire (OBDSAFE); în Capacitor e nevoie de plugin nativ pentru Classic și BLE. Bluetooth multimedia nu dă acces la date tehnice. Vezi docs/COMPATIBILITATE_AUTO.md.
- **BIN-33:** Completare plan 3.0: dependență de AISIG (nivel de risc, incertitudine, reguli pentru recomandări critice) înainte de lansarea 1.0; DIAGINT în 1.5.
- **BIN-3:** Pregătire reverificată la 18.12.2026: Pages neschimbat (main, /, built), pagina 200 cu SHA-256 02b3f2ae…; copie descărcabilă BINGO_AI_backup_BIN-3 livrată proprietarului. Nu există încă găzduire publică alternativă (Worker nepublicat, BIN-16). Nu se dezactivează Pages fără aprobare.
- **BIN-62:** Completare plan 3.0: metodologia pentru 99,99% sesiuni fără blocaje (prag statistic ~30.000 sesiuni) în STANDARD_CALITATE.md.
