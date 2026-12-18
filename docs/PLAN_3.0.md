# Planul oficial BINGO AI 2.0 → 3.0 (extinderea strategică)

Aprobat ca direcție de proprietar la 18 decembrie 2026. Completează `docs/PLAN_2.0.md` fără să îl înlocuiască: versiunile 0.8 – 2.0, sarcinile BIN-3 … BIN-72 și ordinea lor rămân valabile. Planul se supune `docs/STANDARD_CALITATE.md`.

**Principiul BINGO AI:** fiecare etapă verificată, fiecare funcționalitate validată, fiecare versiune mai bună decât precedenta. Calitate înaintea vitezei, utilitate înaintea monetizării și încredere înaintea popularității.

Acest document este **planificare, nu implementare**. Nicio funcție de mai jos nu este considerată existentă sau finalizată. Obiectivele (de exemplu 99,99%) sunt ținte măsurabile, nu rezultate obținute sau garantate.

Documente asociate:
- `docs/ARHITECTURA.md` – arhitectura, diferențele TWA / Chrome / WebView / Capacitor, stratul nativ, build în GitHub Actions;
- `docs/COMPATIBILITATE_AUTO.md` – Connected Drive: matricea producătorilor, Android Auto, Android Automotive OS, CarPlay, OBD-II;
- `docs/RISCURI_DEPENDENTE.md` – registrul riscurilor, dependențelor și costurilor.

## 1. Clasificarea funcționalităților
| Clasă | Înțeles | Regula de livrare |
|---|---|---|
| **O – Obligatoriu** | Face parte din versiune; poarta de calitate nu trece fără ea | Teste automate + telefon real |
| **E – Experimental** | Livrat doar ca opțiune marcată „experimental”, dezactivabil | Teste + avertizare vizibilă; poate fi amânat fără a bloca versiunea |
| **D – Dependent de aprobări externe** | Depinde de producători, platforme (Google, Apple) sau furnizori de date licențiate | Nu se începe implementarea fără aprobare, contract sau eligibilitate confirmată în scris |

## 2. Versiunile (existente + noi)
Versiunile 0.8 – 2.0 rămân neschimbate ca scop și ordine. Sarcinile noi se adaugă la ele doar unde dependențele tehnice o cer (de exemplu, siguranța AI trebuie să existe înainte ca diagnoza să ajungă la utilizatori în 1.0).

| Versiune | Nume | Ce adaugă planul 3.0 |
|---|---|---|
| v0.8 | Stabilizare și fundație (existent) | Nicio sarcină nouă. BIN-60 primește matricea de dispozitive reale și metodologia de măsurare; BIN-14 primește analiza dependențelor. |
| v0.9 | Garaj virtual și carte de service (existent) | Performanță adaptivă (ADAPT), build Android în cloud (CIAND) |
| v1.0 | Prima lansare Google Play, gratuită (existent) | Siguranța AI (AISIG), monitorizare și SLO (OBS), anti-abuz și costuri (ABUZ), Business Center faza 1 (BC1), teste de încărcare (LOAD) |
| v1.1 | Premium și multimodal (existent) | Widgeturi native (WID1), biometrie (BIO), Business Center faza 2 (BC2) |
| v1.5 | Date externe și estimări (existent) | Diagnoză interactivă (DIAGINT), adaptare la configurație (CONFIG), rechemări (RECALL) |
| v2.0 | Asistent inteligent complet (existent) | Politica OBD-II doar citire (OBDSAFE), widget OBD-II (WID2), matricea Connected Drive validată (CDMAT) |
| **v2.5** | **BINGO Automotive Ecosystem (nou)** | Digital Twin, Passport, Car Buyer, Travel, Family, Smart Search, memorie AI, surse autorizate, pilot API OEM, interfață pentru ecrane auto, internaționalizare |
| **v3.0** | **BINGO Intelligence și Business (nou)** | Multimodal complet, Fleet, Market, Compare, Wear OS, Android Auto / AAOS (dacă devine eligibil), Business Center complet, arhitectura de disponibilitate |
| după 3.0 | — | CarPlay (doar după o versiune iOS), integrări OEM suplimentare |

Fiecare versiune nouă are propria poartă de calitate (GATE25, GATE30), după modelul BIN-67 … BIN-72.

## 3. Ordinea sarcinilor existente (păstrată)
v0.8: BIN-3 → BIN-13 → BIN-14 → BIN-60 → BIN-12 → BIN-11 → BIN-19 → BIN-20 → BIN-21 → BIN-16 → BIN-15 → BIN-67.

Singura ajustare propusă, justificată tehnic: **BIN-16 înaintea executării finale a BIN-3**, dacă proprietarul dorește o găzduire publică funcțională înainte de dezactivarea GitHub Pages (vezi `docs/BIN-3_MIGRARE.md`). Fără această dorință, ordinea rămâne neschimbată. BIN-11 și BIN-16 nu se execută fără aprobarea explicită a proprietarului.

## 4. Corespondența modulelor cu sarcinile existente
Modulele cerute sunt construite din sarcinile existente acolo unde acestea acoperă deja nevoia. Nu se dublează nimic.

### BINGO Automotive Ecosystem
| Modul | Sarcini existente reutilizate | Sarcini noi | Clasă |
|---|---|---|---|
| Digital Twin | BIN-22, BIN-23, BIN-26 | TWIN | O |
| Health Score | BIN-63 | — | O |
| Guardian (avertizări) | BIN-38, BIN-57 | — | O |
| Financial | BIN-27, BIN-28, BIN-66 | — | O |
| Scanner | BIN-35, BIN-46, BIN-48, BIN-56 | — | O |
| Mechanic | BIN-31, BIN-33 | DIAGINT, AISIG | O |
| Predictive | BIN-58 | — | O (rezultat mereu „probabil”) |
| Passport | BIN-24, BIN-30 | PASS | O |
| Car Buyer | BIN-51 | BUYER | O/D |
| Travel | BIN-25, BIN-47 | TRAVEL | E |
| Family | BIN-44, BIN-50 | FAMILY | O |
| Fleet | — | FLEET | E |
| Emergency | BIN-32 | — | O |
| Recall | BIN-51 | RECALL | O/D |
| Market | — | MARKET | D |
| Compare | BIN-28 | COMPARE | E |
| Voice | BIN-49 | — | O |
| Smart Search | BIN-31 | SEARCH | O |
| Security (biometrie) | BIN-42 | BIO | O |
| Watch (Wear OS) | — | WEAR | E |

### BINGO Intelligence
| Capacitate | Sarcini existente | Sarcini noi | Clasă |
|---|---|---|---|
| Memorie AI controlată de utilizator | BIN-21, BIN-65 | MEM | O |
| Diagnoză interactivă prin întrebări succesive | BIN-33 | DIAGINT | O |
| Verificare prin surse autorizate | BIN-53, BIN-59 | SURSE | D |
| Analiza nivelului de risc | BIN-33 | AISIG | O |
| Adaptare la motor, transmisie și configurație | BIN-22, BIN-51 | CONFIG | O |
| Multimodal (text, foto, voce, documente, sunet, video) | BIN-46, BIN-47, BIN-48, BIN-49, BIN-55 | MULTI | O/E |
| Indicarea incertitudinii | BIN-20 (câmpul `nivel_incredere`) | AISIG | O |
| Validarea recomandărilor critice prin reguli tehnice | — | AISIG | O |

Toate răspunsurile AI rămân pe Cloudflare Workers AI. Offline, AI-ul nu se simulează: aplicația spune clar că e nevoie de internet.

## 5. BINGO Adaptive Performance
| Mod | Comportament |
|---|---|
| **Eco** | Fără animații decorative (mascota statică, intro scurtat), fără preîncărcare, imagini reduse, temporizatoare oprite în fundal, actualizări de widget rare |
| **Standard** | Implicit: animațiile actuale, bugetele din standard |
| **Ultra** | Animații complete, la rata ecranului acolo unde platforma permite |
| **Automat** | Alege modul pe baza semnalelor disponibile: memoria dispozitivului, nucleele procesorului, „mișcare redusă”, economisirea datelor, nivelul bateriei (unde API-ul există), timpii de cadru măsurați în primele secunde. Afișează modul ales și motivul |

Obiective (detaliate în `docs/STANDARD_CALITATE.md`): minimum 60 FPS pe dispozitivele de referință; pornire completă ≤ 2 s; 99,99% sesiuni fără blocaje.

Limitare verificată pentru 90/120 Hz: derularea nativă din Chrome rulează la rata ecranului, dar callback-urile `requestAnimationFrame` sunt limitate la 60 Hz în afara gesturilor tactile ([Chromium Issue 581558205](https://issuetracker.google.com/issues/581558205)), iar WebView-ul Android are probleme cunoscute de sacadare la ecranele cu rată mare ([Issue 40839122](https://issuetracker.google.com/issues/40839122)). Concluzie: „suport 90/120 Hz” înseamnă animații calculate după timp (nu după numărul de cadre), derulare nativă fluidă și zero cadre pierdute la 60 FPS. 120 FPS pentru animațiile JS nu se promite.

## 6. Widgeturi native Android
Prezentate în `docs/ARHITECTURA.md`, secțiunea 4. Pe scurt: Kotlin + Jetpack Glance în modulul Android al proiectului Capacitor, cu date copiate de stratul de platformă (BIN-61) într-o stocare nativă. Faza 1 (WID1, v1.1): stare auto, RCA/ITP/rovinietă, revizii și ulei, kilometraj și consum, cheltuieli lunare, avertizări, acces rapid la AI și scanare, mașina activă. Faza 2 (WID2, v2.0): OBD-II, doar cu conexiune compatibilă. Cerințe: teme luminoasă și întunecată, mod privat pentru date sensibile, momentul ultimei actualizări.

## 7. BINGO AI Connected Drive
Prezentat în `docs/COMPATIBILITATE_AUTO.md`. Concluziile principale:
1. Conexiunea Bluetooth obișnuită (apeluri, muzică) **nu** dă acces la datele tehnice ale mașinii. Datele tehnice vin doar prin adaptor OBD-II, prin API-urile producătorului (cu acordul proprietarului) sau prin platforma auto, acolo unde e permis.
2. OBD-II este **strict în citire** în această etapă (OBDSAFE): fără modificarea parametrilor ECU, fără comenzi critice, fără ștergerea automată a erorilor, fără ocolirea mecanismelor de securitate.
3. Android Auto și Android Automotive OS acceptă doar anumite categorii de aplicații. Nu există o categorie pentru diagnoză sau întreținere, deci BINGO AI **nu este eligibil în prezent** ca aplicație de diagnoză pe aceste platforme. Distribuirea nu este presupusă (sarcina AAUTO, clasă D).
4. Accesul la datele producătorilor se face prin portalurile EU Data Act sau programele pentru dezvoltatori, cu aprobare și, uneori, cu plată (OEMAPI, clasă D).

## 8. BINGO Business Center
Panou de administrare doar pentru proprietar, livrat în trei faze, ca să existe controlul costurilor înainte de lansarea publică:
- **BC1 (v1.0):** costuri AI și infrastructură, erori și blocaje, disponibilitate, bugete și limite AI, MFA, jurnal de audit, acces minim necesar;
- **BC2 (v1.1):** abonamente și venituri, feedback și suport, versiuni;
- **BC3 (v3.0):** utilizatori activi și statistici anonimizate, alerte de securitate.

## 9. Infrastructură profesională
| Cerință | Unde este acoperită |
|---|---|
| Monitorizarea erorilor | BIN-62 (client), OBS (server) |
| Testare continuă | BIN-14 (CI), CIAND (build Android) |
| Analiza dependențelor și vulnerabilităților | BIN-14 (completare: analiză automată a dependențelor), BIN-42 |
| Teste de încărcare | LOAD |
| Actualizări progresive | BIN-41 (lansări etapizate Play) |
| Revenire (rollback) | Porțile BIN-67 … BIN-72, GATE25, GATE30; AVAIL |
| Recuperarea datelor | BIN-29, BIN-50, AVAIL |
| Anti-abuz și limitarea costurilor | BIN-6, ABUZ |
| Beta | BIN-43 (12 testeri × 14 zile) |
| Accesibilitate | BIN-11 (doar cu aprobare) |
| Internaționalizare | BIN-19, I18N |
| Evaluare de securitate și confidențialitate | BIN-21, BIN-39, BIN-42 |
| Documentație | `docs/`, actualizată la fiecare etapă |
| Disponibilitate backend 99,99% | OBS (măsurare), AVAIL (arhitectură); fezabilitate și cost în `docs/RISCURI_DEPENDENTE.md` |

## 10. Sarcinile noi, pe versiuni
Codurile (ADAPT, AISIG …) sunt provizorii. Numerele BIN se atribuie la crearea în Linear (vezi `docs/LINEAR_ACTUALIZARI_3.0.md`). Pentru fiecare sarcină: dependențe, surse de date, costuri, riscuri, limitări și criterii de acceptare.

### v0.9 Garaj virtual și carte de service

| Cod | Sarcină | Clasă | Dependențe | Surse de date | Cost | Riscuri | Limitări | Criterii de acceptare |
|---|---|---|---|---|---|---|---|---|
| ADAPT | Performanță adaptivă: moduri Eco, Standard, Ultra și Automat | Obligatoriu | BIN-60, BIN-61 | Măsurători locale: timp de cadru, memorie disponibilă, preferința „mișcare redusă”, economisirea datelor, baterie (unde API-ul există) | 0 USD infrastructură; ~5–7 zile dezvoltare | Detecția automată poate alege greșit modul; API-urile de baterie și memorie diferă între Chrome, WebView și versiuni Android | Modul Automat folosește doar semnale disponibile pe dispozitiv; nu se promite 120 FPS pentru animațiile JS din WebView | Cele 4 moduri sunt selectabile și păstrate în preferințe; Eco dezactivează animațiile decorative, preîncărcarea și temporizatoarele din fundal; Automat comută pe baza măsurătorilor și explică utilizatorului alegerea; Teste automate pentru fiecare mod (max. 60 s), plus măsurare pe telefon real |
| CIAND | Build Android în GitHub Actions: APK de test descărcabil de pe telefon | Obligatoriu | BIN-14, BIN-37 | Codul din repository | 0 USD (runnere standard gratuite pentru repository public) | Cheia de semnare de lansare nu are voie să ajungă în repository; artefactele publice pot fi descărcate de oricine | Semnarea de lansare se configurează doar cu aprobare, ca secret GitHub; APK-ul de test se semnează cu cheie de depanare | Fiecare push pe development-v07 produce un APK de test; APK-ul se instalează și pornește pe telefonul proprietarului; Niciun secret în jurnalele de build; Durata build-ului este consemnată |

### v1.0 Prima lansare Google Play (gratuită)

| Cod | Sarcină | Clasă | Dependențe | Surse de date | Cost | Riscuri | Limitări | Criterii de acceptare |
|---|---|---|---|---|---|---|---|---|
| AISIG | Siguranța AI: nivel de risc, incertitudine afișată și validarea recomandărilor critice prin reguli tehnice | Obligatoriu | BIN-20, BIN-33 | Reguli tehnice scrise și revizuite (ex.: martor roșu de presiune ulei, frâne, temperatură, direcție = oprire în siguranță) | 0 USD infrastructură; ~5–8 zile dezvoltare | Regulile incomplete pot lăsa cazuri critice neacoperite; AI-ul rămâne probabilistic | Regulile acoperă doar situațiile documentate; restul se marchează „incert, verificați la service” | Fiecare răspuns de diagnoză are nivel de risc (oprire imediată / programare / monitorizare) și nivel de încredere; Recomandările critice trec prin reguli deterministe care pot suprascrie AI-ul; Set de minimum 50 de scenarii critice testate automat cu AI simulat și manual cu AI real; Niciun cod OEM, preț sau specificație fără sursă |
| OBS | Monitorizarea erorilor și a disponibilității backend (SLO 99,99%) | Obligatoriu | BIN-16, BIN-62 | Jurnale Worker (fără date personale), verificări externe de disponibilitate, Android vitals | 0 USD în planul gratuit, în limitele lui; costul unui monitor extern se verifică înainte de activare | Planul gratuit Cloudflare nu are SLA; un SLO măsurat nu este o garanție | 99,99% înseamnă cel mult ~4,3 minute de indisponibilitate pe lună; nu se raportează înainte de minimum 30 de zile de măsurare | Panou cu disponibilitate, rată de erori și latență; Alertă către proprietar la depășirea bugetului de erori; Metoda de calcul a SLO documentată în STANDARD_CALITATE.md; Fără date personale în jurnale |
| ABUZ | Protecție anti-abuz și limitarea costurilor AI | Obligatoriu | BIN-6, BIN-20, BIN-16 | Contoare în Worker per instalare și global | 0 USD infrastructură; reduce riscul de cost | Limitele prea stricte afectează utilizatorii legitimi | Plafoanele exacte se stabilesc după primul test cu AI real (doar cu aprobare) | Plafon zilnic per utilizator și plafon global lunar; La atingerea plafonului global AI se oprește controlat, cu mesaj clar, fără simulare; Teste de depășire a limitelor; Alertă de buget către proprietar |
| BC1 | Business Center faza 1: costuri AI, erori, disponibilitate, limite, MFA și jurnal de audit | Obligatoriu | OBS, ABUZ | Datele agregate din OBS și ABUZ; fără date personale | 0 USD dacă se folosesc servicii gratuite; autentificarea proprietarului se alege în sarcină, cu aprobare dacă implică cost | Un panou de administrare expus public este o țintă de atac | Acces doar pentru proprietar, cu MFA; principiul accesului minim | Acces cu MFA, testat; Jurnal de audit pentru fiecare acțiune administrativă; Modificarea limitelor AI din panou, cu confirmare; Test de securitate: fără acces anonim |
| LOAD | Teste de încărcare pentru Worker | Obligatoriu | BIN-16 | Mediu de test separat | Poate consuma din cotele gratuite; Workers AI nu se apelează în testele de încărcare (AI simulat) | Testele pe producție pot afecta utilizatorii sau costurile | Se rulează doar pe mediu de test, cu aprobare | Raport cu latență p50/p95/p99 și rata de erori la sarcina țintă; AI simulat în testele de încărcare; Fiecare rulare ≤ 60 s |

### v1.1 Premium și multimodal

| Cod | Sarcină | Clasă | Dependențe | Surse de date | Cost | Riscuri | Limitări | Criterii de acceptare |
|---|---|---|---|---|---|---|---|---|
| WID1 | Widgeturi native Android (Kotlin + Jetpack Glance): stare, termene RCA/ITP/rovinietă, revizie și ulei, kilometraj și consum, cheltuieli lunare, avertizări, acces rapid la AI și scanare, mașina activă | Obligatoriu | BIN-37, BIN-40, BIN-61, BIN-22, BIN-23 | Datele locale ale aplicației, copiate de stratul de platformă într-o stocare nativă citibilă de widget | 0 USD; ~10–15 zile dezvoltare | Datele afișate pe ecranul principal sunt vizibile oricui ține telefonul; actualizările prea dese consumă baterie | Actualizare la modificarea datelor și cel mult periodic, în limitele Android (minim 30 min pentru updatePeriodMillis) | Teme luminoasă și întunecată; Afișează momentul ultimei actualizări; Mod privat implicit pentru sume și număr de înmatriculare; Funcționează offline; Testat pe minimum 2 telefoane reale și 2 dimensiuni de widget |
| BIO | Securitate: blocare biometrică opțională a aplicației și a datelor sensibile | Obligatoriu | BIN-37, BIN-61 | API-ul biometric Android, prin plugin Capacitor | 0 USD | Pierderea accesului dacă biometria se schimbă | Opțional; mereu cu alternativă PIN/parolă a dispozitivului | Activare și dezactivare din setări; Datele rămân accesibile prin alternativa sistemului; Testat pe telefon real cu și fără biometrie înregistrată |
| BC2 | Business Center faza 2: abonamente și venituri, feedback și suport, versiuni | Obligatoriu | BC1, BIN-45 | Google Play Console (rapoarte), formularul de feedback din aplicație | 0 USD suplimentar | Datele financiare sunt sensibile | Doar date agregate; nicio dată de plată a utilizatorilor | Rapoarte lunare de venituri și costuri; Feedback cu stare (nou / în lucru / rezolvat); Versiunea activă și distribuția pe versiuni |

### v1.5 Date externe și estimări

| Cod | Sarcină | Clasă | Dependențe | Surse de date | Cost | Riscuri | Limitări | Criterii de acceptare |
|---|---|---|---|---|---|---|---|---|
| DIAGINT | Diagnoză interactivă prin întrebări succesive | Obligatoriu | BIN-33, AISIG | Workers AI + regulile din AISIG | Cost Workers AI per conversație (estimat în BIN-20) | Conversațiile lungi cresc costul și riscul de răspunsuri incoerente | Maximum de întrebări pe sesiune; la incertitudine mare recomandă service-ul | AI-ul pune întrebări de clarificare înainte de concluzie; Istoricul întrebărilor apare în raport; Teste cu scenarii scriptate |
| CONFIG | Recomandări adaptate la motor, transmisie și configurație | Obligatoriu | BIN-22, BIN-51 | Profilul introdus de utilizator; VIN din surse autorizate (BIN-51) | 0 USD dezvoltare; costul VIN din BIN-51 | Datele de configurație greșite produc recomandări greșite | Fără specificații tehnice inventate; câmpurile necunoscute sunt marcate | Câmpuri pentru motor, combustibil, transmisie, tracțiune; Recomandările menționează configurația folosită; Test: aceeași întrebare cu configurații diferite dă recomandări diferite, documentate |
| RECALL | Recall: verificarea campaniilor de rechemare | Obligatoriu (fază de bază) / Dependent (fază OEM) | BIN-51 | RAR (trimite la verificarea producătorului), EU Safety Gate, API-uri OEM autorizate | 0 USD pentru legături oficiale; API-urile OEM au condiții proprii | Nu există o bază publică UE cu căutare după VIN | Faza O: legături oficiale către verificarea producătorului; faza D: interogare automată doar cu acordul producătorului | Legături corecte pentru mărcile din matrice; Nicio afirmație „fără rechemări” fără răspunsul oficial; Sursa și data verificării afișate |

### v2.0 Asistent inteligent complet

| Cod | Sarcină | Clasă | Dependențe | Surse de date | Cost | Riscuri | Limitări | Criterii de acceptare |
|---|---|---|---|---|---|---|---|---|
| OBDSAFE | Politica OBD-II strict în citire | Obligatoriu | BIN-56 | Standardul OBD-II generic (moduri de citire) | 0 USD | Unele adaptoare sau aplicații pot trimite comenzi de scriere | Listă albă de comenzi de citire; ștergerea codurilor (mod 04), scrierea ECU și comenzile critice sunt blocate în această etapă | Comenzile din afara listei albe sunt refuzate și înregistrate; Test automat care încearcă comenzi interzise; Avertisment de siguranță la conectare |
| WID2 | Widget OBD-II (doar cu conexiune compatibilă activă) | Experimental | WID1, BIN-56 | Ultima citire OBD-II salvată local | 0 USD | Conexiunea Bluetooth în fundal este limitată de Android | Afișează ultima citire, cu ora; fără citire continuă din fundal | Starea „neconectat” clară; Ora ultimei citiri; Test pe telefon real cu adaptor |
| CDMAT | Matricea de compatibilitate Connected Drive validată prin teste | Obligatoriu | BIN-56 | Teste reale cu adaptoare și mașini; documentația producătorilor | Costul adaptoarelor de test (de aprobat) | Comportamentul diferă după model, an, regiune și versiunea de software | Se marchează doar combinațiile testate; restul rămân „neverificat” | Fiecare intrare are model, an, regiune, sistem multimedia, versiune software, adaptor, data testului; Nicio compatibilitate declarată fără test |

### v2.5 BINGO Automotive Ecosystem

| Cod | Sarcină | Clasă | Dependențe | Surse de date | Cost | Riscuri | Limitări | Criterii de acceptare |
|---|---|---|---|---|---|---|---|---|
| TWIN | Digital Twin: profilul complet al mașinii din datele existente | Obligatoriu | BIN-22, BIN-23, BIN-24, BIN-26, BIN-63 | Datele locale: garaj, istoric, componente, scor | 0 USD | Afișarea poate sugera o precizie pe care datele nu o au | Arată doar date introduse sau citite; fiecare valoare are sursa și data | Vedere unificată pe mașină; Fiecare valoare are sursă și dată; Funcționează offline |
| PASS | Passport: istoric de service exportabil, cu verificare de integritate | Obligatoriu | BIN-24, BIN-29, BIN-30 | Istoricul local + documentele atașate | 0 USD | Un istoric introdus manual poate fi falsificat | Integritatea arată doar că exportul nu a fost modificat după generare, nu că datele sunt adevărate | Export PDF + JSON cu amprentă SHA-256; Verificarea amprentei în aplicație; Mesaj clar despre ce garantează și ce nu |
| BUYER | Car Buyer: verificarea unei mașini înainte de cumpărare | Obligatoriu (fază de bază) / Dependent (fază OEM) | BIN-51, RECALL | Listă de verificare proprie; VIN și rechemări din surse autorizate; istoric din furnizori licențiați (D) | 0 USD pentru lista de verificare; furnizorii de istoric au costuri neverificate încă | Datele de istoric pot fi incomplete | Fără evaluări de valoare sau stare inventate | Listă de verificare pe sisteme; Rezultate cu surse; Faza D doar după contract cu furnizorul |
| TRAVEL | Travel: pregătirea mașinii pentru călătorie | Experimental | BIN-25, BIN-47 | Planul de întreținere și documentele locale; legături oficiale pentru vignete | 0 USD | Regulile din alte țări se schimbă | Doar legături către surse oficiale, fără prețuri afișate din memorie | Listă de verificare înainte de plecare; Documente necesare din arhivă |
| FAMILY | Family: partajarea mașinilor cu membri ai familiei, pe roluri | Obligatoriu | BIN-44, BIN-50 | Contul și sincronizarea (BIN-44, BIN-50) | Cost de stocare în cloud, conform BIN-50 | Acces neautorizat la date partajate | Invitație explicită, roluri, revocare | Invitare, roluri (proprietar / șofer / vizualizare), revocare; Test de izolare a datelor între conturi |
| SEARCH | Smart Search: căutare în istoric, documente și ghiduri | Obligatoriu | BIN-24, BIN-47, BIN-31 | Datele locale | 0 USD (căutare locală) | Performanța pe telefoane slabe | Căutare locală; căutarea semantică AI doar opțional | Rezultate în ≤ 300 ms pe dispozitivul slab de referință; Funcționează offline |
| MEM | Memorie AI controlată de utilizator | Obligatoriu | BIN-21, BIN-65, BIN-44 | Preferințe și fapte confirmate de utilizator | 0 USD stocare locală; cloud conform BIN-50 | Memorie greșită sau date personale păstrate fără acord | Dezactivată implicit până la acord; vizibilă, editabilă și ștearsă la cerere | Listă vizibilă a elementelor memorate; Editare, ștergere individuală și totală; Test: după ștergere, AI-ul nu mai primește elementul |
| SURSE | Verificare prin surse autorizate (cataloage și documentație licențiate) | Dependent de aprobări externe | BIN-53, BIN-59 | Cataloage licențiate (BIN-53), parteneri (BIN-59) | Licențe neverificate; nu se estimează fără ofertă | Licențele pot fi scumpe sau interzice afișarea | Fără licență, aplicația spune explicit că nu are sursă autorizată | Fiecare afirmație tehnică verificată are sursa citată; Fără sursă = marcaj „neverificat” |
| OEMAPI | Pilot API OEM prin EU Data Act (un producător) | Dependent de aprobări externe | BIN-44, BIN-50, BC1 | Portalurile producătorilor (BMW CarData, Mercedes-Benz, VW Group, Hyundai/Kia, Volvo, Tesla) | Diferă: de la gratuit la plată pe utilizare (ex. Tesla); unele prețuri nu sunt publice | Aprobări, contracte-cadru, schimbări de API (ex. Volvo a închis Extended Vehicle API la 31.12.2025) | Doar citire, doar cu acordul proprietarului mașinii | Contract sau înregistrare aprobată; Flux de consimțământ testat; Revocarea accesului testată |
| AUTOUI | Interfață pentru ecrane auto: mod staționar și mod de deplasare | Experimental / Dependent de platformă | BIN-61, ADAPT | — | 0 USD dezvoltare în aplicația de telefon | Distragerea atenției șoferului | Pe telefon: modul de deplasare reduce interacțiunea; pe Android Auto/AAOS doar dacă devine eligibil (vezi AAUTO) | În modul de deplasare: fără text lung, fără introducere de text; Comutare automată la detectarea deplasării, testată |
| I18N | Internaționalizare extinsă | Experimental | BIN-19 | Traduceri verificate de vorbitori nativi | Costul traducerilor (de aprobat) | Traduceri tehnice greșite | Limbile noi doar după verificare umană | Toate textele din fișiere de traducere; Test de lungime a textelor pe ecran mic |

### v3.0 BINGO Intelligence și Business

| Cod | Sarcină | Clasă | Dependențe | Surse de date | Cost | Riscuri | Limitări | Criterii de acceptare |
|---|---|---|---|---|---|---|---|---|
| MULTI | Intelligence multimodal: text, foto, voce, documente, sunet și video | Obligatoriu (text, foto, voce, documente) / Experimental (sunet, video) | BIN-46, BIN-47, BIN-48, BIN-49, BIN-55 | Modele Workers AI disponibile la data implementării | Cost Workers AI per cerere; video estimat separat | Analiza sunetului și video este nesigură pentru diagnoză | Sunet și video rămân experimentale; rezultatul este mereu „probabil” | Fiecare modalitate are set de test și rată de eroare publicată intern; Incertitudinea este afișată |
| FLEET | Fleet: administrarea flotelor mici | Experimental | FAMILY, BC2 | Datele conturilor de flotă | Cost de stocare și sincronizare | Obligații de protecția datelor pentru angajați | Fără urmărirea locației șoferilor în această etapă | Mai multe mașini și utilizatori pe cont de flotă; Rapoarte de cost pe flotă |
| MARKET | Market: estimarea valorii de piață | Dependent de aprobări externe | BIN-51 | Doar furnizori de date licențiați | Neverificat; fără ofertă nu se estimează | Estimări greșite au consecințe financiare | Fără sursă licențiată, modulul nu se activează | Valoare cu interval și sursă; Data datelor afișată |
| COMPARE | Compare: compararea costurilor între mașini | Experimental | BIN-28, BIN-66 | Datele utilizatorului; MARKET pentru modele străine (D) | 0 USD pentru mașinile proprii | Comparații înșelătoare cu date incomplete | Compară doar date existente, cu acoperirea afișată | Cost/km, cheltuieli, consum între mașinile din garaj |
| WEAR | Watch: Wear OS (tile și complicație cu termene și avertizări) | Experimental | WID1 | Datele sincronizate de pe telefon | 0 USD; dezvoltare Kotlin separată | Modul Wear OS este o aplicație separată, cu cerințe proprii | Doar afișare și acces rapid; fără diagnoză pe ceas | Tile cu termenele apropiate; Testat pe ceas real sau declarat explicit ca emulat |
| AAUTO | Android Auto și Android Automotive OS: eligibilitate și, dacă e permis, modul auto | Dependent de aprobări externe | AUTOUI, CDMAT | Documentația Android for Cars; programele producătorilor | Necunoscut până la aprobare | Categoria potrivită pentru o aplicație de diagnoză nu există în prezent | Nu se dezvoltă până când nu există o categorie eligibilă, un program al producătorului sau un parteneriat confirmat | Eligibilitate confirmată în scris sau prin documentația oficială; Respectarea Car App Quality |
| BC3 | Business Center complet: utilizatori activi anonimizați, alerte de securitate, suport | Obligatoriu | BC2 | Date agregate, anonimizate | 0 USD suplimentar estimat | Reidentificarea din statistici | Praguri minime de agregare | Statistici doar agregate (praguri minime); Alertă de securitate testată |
| AVAIL | Arhitectură de disponibilitate pentru SLO 99,99%: rezervă AI, revenire automată, recuperarea datelor | Obligatoriu | OBS, BIN-29, BIN-50 | — | Planul gratuit: fără SLA; SLA contractual Workers doar în Enterprise (preț la cerere) | Dependența de un singur furnizor | SLO intern, nu garanție contractuală, cât timp nu există plan Enterprise | Exercițiu de revenire documentat; Rezervă la indisponibilitatea AI fără simulare (mesaj onest); Măsurare pe 90 de zile |

### Porți de calitate noi
| Cod | Versiune | Conținut |
|---|---|---|
| GATE25 | v2.5 | Condițiile din `STANDARD_CALITATE.md` §7 pentru v2.5; modulele D incluse doar cu aprobările confirmate |
| GATE30 | v3.0 | Condițiile din §7 pentru v3.0, plus SLO-ul de disponibilitate măsurat pe 90 de zile |

## 11. Ce rămâne neschimbat
- versiunile 0.8 – 2.0, sarcinile BIN-3 … BIN-72, ordinea de lucru și porțile BIN-67 … BIN-72;
- Cloudflare Workers AI ca direcție principală pentru AI; fără simulare offline;
- `main`, GitHub Pages, Cloudflare și Google Play rămân neatinse fără aprobarea explicită a proprietarului;
- BIN-11 și BIN-16 nu se execută fără aprobare explicită.

## 12. Următoarea operațiune recomandată
1. Proprietarul decide asupra BIN-16 (publicarea Worker-ului pe `workers.dev`, plan gratuit), dacă dorește o găzduire publică funcțională înainte de dezactivarea GitHub Pages.
2. Altfel, BIN-3 se poate executa direct: GitHub Pages servește doar pagina demonstrativă `index.html` de pe `main`, nu aplicația din `development-v07`.
3. Apoi BIN-13, conform ordinii existente.
