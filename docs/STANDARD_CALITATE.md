# BINGO AI Quality Standard

Adoptat oficial de proprietar la 18 decembrie 2026. Se aplică tuturor versiunilor, de la 0.8 până la 3.0 și ulterior. Actualizat la 18 decembrie 2026 cu extinderea strategică 3.0 (secțiunile 9 și 10).

**Principiul fundamental BINGO AI: calitate înaintea vitezei, utilitate înaintea monetizării și încredere înaintea popularității.**

Standardele de mai jos sunt **obiective măsurabile și criterii de acceptare**, nu garanții absolute privind inexistența oricărui bug. Fiecare obiectiv are o metodă de măsurare și o poartă de calitate în care este verificat.

## 1. Stabilitate și fiabilitate

| Cerință | Obiectiv măsurabil | Cum se măsoară | Unde se verifică |
|---|---|---|---|
| Funcționalitate declarată | 100% din funcțiile declarate disponibile trec testele de acceptare | Criteriile de acceptare din Linear + teste automate | Poarta fiecărei versiuni (BIN-67 … BIN-72) |
| Erori la lansare | 0 erori critice sau majore cunoscute | Lista de defecte deschise din Linear (etichetă Bug, prioritate P0/P1) | Poarta versiunii |
| Sesiuni fără blocare | ≥ 99,99% (ridicat de la 99,9% la 18.12.2026, la cererea proprietarului) | Metodologia din secțiunea 9.4: Android vitals (blocări și ANR) + jurnal local de erori JS (BIN-62) | După testarea închisă și în producție, doar peste pragul statistic |
| Praguri Google Play | Sub 1,09% rată de blocare și sub 0,47% rată ANR (pragurile oficiale de „comportament necorespunzător”), cu ținta internă mult mai strictă de mai sus | [Android vitals](https://developer.android.com/topic/performance/vitals/) | Producție |
| Date | 0 pierderi sau corupții de date în testele de migrare, import, cotă și actualizare | Teste octet cu octet (model BIN-9, BIN-10) | Fiecare sarcină care atinge datele |
| Erori și întreruperi | Recuperare fără pierderi după închidere bruscă, lipsă rețea, timeout AI, stocare plină | Teste automate de întrerupere | Fiecare sarcină |
| Teste | Teste unitare, funcționale, de integrare și de regresie după fiecare implementare, fiecare test limitat la 60 s | `teste/test_app.py`, `teste/verificare_v07.py`, `worker` `npm test`, CI (BIN-14) | Fiecare commit |

## 2. Performanță și optimizare

Dispozitivele de referință (un telefon Android slab și unul mediu) se stabilesc în BIN-60 și BIN-15, împreună cu proprietarul. Pornirea ≤ 2 s și 60 FPS sunt obiectivele cerute de proprietar; bugetele de memorie și transfer sunt propuneri inițiale, confirmate sau ajustate în BIN-60 pe baza măsurătorilor.

| Cerință | Obiectiv | Cum se măsoară |
|---|---|---|
| Pornire | ≤ 2 s până la ecranul principal complet, pe dispozitivele de referință, cu date existente, la rece și la cald | Script de măsurare (CDP) + telefon real; Android vitals după lansare |
| Fluiditate | Minimum 60 FPS la animații și derulare; derulare la rata ecranului pe 90/120 Hz (secțiunea 9.2); fără sarcini JS lungi > 50 ms în timpul animațiilor | Urmărire de performanță Chrome DevTools |
| Memorie | Memorie JS ≤ 30 MB în utilizare normală (buget inițial, revizuit în BIN-60) | `performance.memory` / profilare |
| Internet | Prima încărcare ≤ 300 KB; 0 cereri de rețea pentru funcțiile locale | Măsurare transfer; test offline |
| Baterie | Fără temporizatoare active când aplicația este ascunsă; fără alarme exacte; fără activitate în fundal nejustificată | Revizuire de cod + Android vitals (baterie) |
| Telefoane slabe | Toate bugetele se verifică și cu procesor încetinit ×6 și rețea lentă | Test automat |
| Offline | Toate modulele care nu au nevoie de internet funcționează offline; AI nu este simulat offline | Teste offline (model BIN-9) |

**Valori de bază măsurate la 18.12.2026 (emulare Pixel 7, nu telefon real):**
- pornirea cu date existente: primul conținut afișat în 160–184 ms la procesor ×4 și în 296–336 ms la procesor ×6 cu rețea lentă;
- memorie JS 9,5 MB;
- transfer 34–73 KB.

Intro-ul animat de 4,6 s apare numai la prima configurare sau la cerere („Reia intro”), deci nu face parte din pornirea obișnuită. Confirmarea pe un telefon real se face în BIN-15.

Constatare pentru BIN-60: temporizatorul de recalculare a termenelor (BIN-18) rulează la fiecare minut și când aplicația este ascunsă. Browserele îl limitează, dar standardul cere oprirea lui explicită.

## 3. Experiența utilizatorului
- Interfață modernă, intuitivă și coerentă. Se păstrează identitatea vizuală: mascota-anvelopă, animațiile, culorile și personalitatea BINGO AI. Testele de design compară pixel cu pixel cu originalul.
- Funcțiile importante (urgență, termene, diagnoză) sunt accesibile din cel mult două atingeri.
- Animațiile sunt fluide și respectă `prefers-reduced-motion`.
- Personalizare după automobil și preferințe (BIN-65).
- Accesibilitate: contrast WCAG 2.2 AA, etichete, cititoare de ecran, focus vizibil (BIN-11), text lizibil la mărirea fontului de sistem.

## 4. Fidelizare sănătoasă
Utilizatorii trebuie să revină datorită utilității, calității și încrederii, nu prin mecanisme manipulative.

| Element | Sarcină |
|---|---|
| Scor personalizat al stării automobilului, doar din date disponibile și verificabile | BIN-63 |
| Recomandări inteligente și proactive | BIN-63 (local), BIN-33 (AI) |
| Rapoarte periodice despre automobil; istoricul progresului și al economiilor | BIN-66 |
| Obiective, realizări, recompense simbolice pentru întreținere responsabilă (extinde XP/nivel/accesorii existente) | BIN-64 |
| Avertizări personalizate și notificări configurabile | BIN-38, BIN-65 |
| Interacțiuni naturale cu asistentul | BIN-20, BIN-33, BIN-49 |
| Dezactivarea notificărilor și a gamificării | BIN-65 |

Interzise: serii care penalizează, presiune de timp artificială, notificări de reangajare fără valoare, recompense în bani, ascunderea avertismentelor de siguranță sub elemente de joc.

## 5. Calitatea inteligenței artificiale
- Răspunsuri precise, relevante și personalizate după mașina activă.
- Separare explicită între **confirmat** (constatare reală introdusă de utilizator: cod citit, verificare la service), **estimare** și **suspiciune de diagnoză (probabil)**.
- Interzisă inventarea codurilor OEM, a specificațiilor tehnice și a prețurilor. Se folosesc surse verificabile atunci când există; altfel aplicația spune că nu are date.
- Avertismente clare în situațiile periculoase: frâne, direcție, supraîncălzire, miros de combustibil, fum, martori roșii.
- Raportarea răspunsurilor incorecte direct în aplicație (BIN-36).
- Viteză și cost: rutare multi-model și cache (BIN-20). Ținta este primul răspuns în ≤ 10 s la percentila 90, măsurat după BIN-16.
- Protecție la abuz: CORS, limitare de cereri, plafon zilnic per utilizator (BIN-6, BIN-20).
- Evaluare: set de control de cel puțin 30 de întrebări, evaluate înainte de fiecare versiune cu funcții AI. Rezultatele se păstrează în repository, fără date personale.

## 6. Securitate și confidențialitate
- Datele personale și documentele auto rămân local implicit. Sincronizarea este criptată end-to-end (BIN-50), iar backup-ul poate fi criptat cu parolă (BIN-29).
- Cheile API și token-urile există doar ca secrete Worker. Telefonul și repository-ul nu conțin secrete.
- GDPR și politicile Google Play: politică de confidențialitate (BIN-21), Data safety, export și ștergere (BIN-39), raportare AI (BIN-36).
- Copii de siguranță și proceduri de recuperare: BIN-29, BIN-41 și procedura BIN-3 (`docs/BIN-3_MIGRARE.md`).
- Audit de securitate înaintea fiecărei lansări majore: inclus în fiecare poartă de calitate (BIN-67 … BIN-72) și în BIN-42 pentru 1.0.
- Interzisă publicarea datelor sensibile în repository-ul GitHub public: chei, keystore, date personale, exporturi reale.

## 7. Condiții obligatorii înainte de lansare
Nicio versiune nu este pregătită pentru lansare până când nu sunt îndeplinite, cu dovezi, toate criteriile aplicabile:
- [ ] toate testele obligatorii trec;
- [ ] nu există vulnerabilități critice sau majore cunoscute;
- [ ] nu există erori critice sau majore cunoscute;
- [ ] aplicația este testată pe dispozitive Android reale;
- [ ] funcționarea online și offline este verificată;
- [ ] AI-ul real este testat (pentru versiunile cu funcții AI);
- [ ] actualizările nu provoacă pierderea datelor;
- [ ] cerințele Google Play aplicabile sunt respectate, verificate în documentația oficială la data lansării;
- [ ] există o procedură de revenire la versiunea stabilă anterioară.

Aceste condiții sunt sarcini Linear separate, câte una pe versiune:

| Versiune | Poartă |
|---|---|
| 0.8 | BIN-67 |
| 0.9 | BIN-68 |
| 1.0 | BIN-69 |
| 1.1 | BIN-70 |
| 1.5 | BIN-71 |
| 2.0 | BIN-72 |
| 2.5 | GATE25 (se creează în Linear) |
| 3.0 | GATE30 (se creează în Linear) |

## 8. Aplicare
- **GitHub:** acest fișier, plus lista de verificare din `.github/pull_request_template.md`.
- **Plan:** `docs/PLAN_2.0.md`, secțiunea „Standardul de calitate”, și `docs/PLAN_3.0.md`; arhitectura în `docs/ARHITECTURA.md`; riscurile în `docs/RISCURI_DEPENDENTE.md`.
- **Progres:** `PROGRES.md`, secțiunea „Reguli de coordonare”.
- **Linear:** porțile de calitate BIN-67 … BIN-72, sarcinile BIN-60 … BIN-66 și comentarii pe sarcinile completate.
- Nicio sarcină nu se marchează „Done” fără dovezi: teste, capturi, loguri și commit.
- Testele nu se modifică doar pentru a obține rezultate favorabile. Orice schimbare a unui test se justifică în commit.

## 9. BINGO Adaptive Performance
### 9.1 Moduri
Eco, Standard, Ultra și Automat (sarcina ADAPT, v0.9; detalii în `docs/PLAN_3.0.md` §5). Fiecare mod respectă bugetele din secțiunea 2; Eco le are mai stricte. Optimizări obligatorii în toate modurile: încărcare la cerere a modulelor, suspendarea temporizatoarelor și a lucrului în fundal când aplicația este ascunsă, funcționare offline, adaptare la memoria disponibilă, recuperare după erori fără pierderi de date.

### 9.2 Obiective
| Măsură | Obiectiv | Referință oficială |
|---|---|---|
| Pornire la rece | ≤ 2 s (ținta proprietarului) | Google consideră excesivă pornirea la rece ≥ 5 s, la cald ≥ 2 s și „hot” ≥ 1,5 s ([Android vitals – launch time](https://developer.android.com/google/play/vitals/launch-time)) |
| Pornire la cald | ≤ 1 s (propunere, confirmată în BIN-60) | Idem |
| Timp de cadru | ≤ 16 ms la 60 Hz; la 90 Hz ≤ 11 ms și la 120 Hz ≤ 8 ms pentru derulare | Cadru lent > 16 ms, cadru înghețat > 700 ms ([Android – slow rendering](https://developer.android.com/topic/performance/vitals/render)) |
| Cadre pierdute | < 1% cadre lente în ecranele principale; 0 cadre înghețate în testele de referință | Google: excesiv > 50% cadre lente sau > 0,1% cadre înghețate ([Play Console Help](https://support.google.com/googleplay/android-developer/answer/9844486?hl=en)) |
| Memorie | Buget JS din secțiunea 2; fără creșteri continue într-o sesiune de 30 min | Pragurile de memorie Android vitals ([Android vitals](https://developer.android.com/topic/performance/vitals/)) |
| Baterie | 0 temporizatoare și 0 lucrări în fundal nejustificate; widgeturile respectă frecvența din `docs/ARHITECTURA.md` §4 | Android vitals |
| Stabilitate | 99,99% sesiuni fără blocaje (9.4) | Pragurile Play: 1,09% blocări, 0,47% ANR |

Limitare: în Chrome și WebView, callback-urile `requestAnimationFrame` rulează la 60 Hz în afara gesturilor tactile ([Chromium Issue 581558205](https://issuetracker.google.com/issues/581558205)). Animațiile se calculează după timp, astfel încât să fie corecte la orice rată a ecranului.

### 9.3 Matricea de testare pe dispozitive reale
Modelele exacte se aleg împreună cu proprietarul, din telefoanele disponibile. Fiecare clasă trebuie acoperită de cel puțin un telefon real înainte de poarta v1.0 (BIN-69). Google recomandă testarea pe dispozitive fizice slabe ([Android – app score](https://developer.android.com/topic/performance/app-score)).

| Clasă | RAM | Procesor | Ecran | Android | Rol |
|---|---|---|---|---|---|
| A – slab | 3 GB | entry-level | 60 Hz | cea mai veche versiune suportată | Bugete Eco, pornire, memorie |
| B – slab-mediu | 4 GB | entry/mid | 60 sau 90 Hz | versiune intermediară | Mod Automat, stabilitate |
| C – mediu | 6–8 GB | mid-range | 90/120 Hz | versiune recentă | Fluiditate la rată mare |
| D – actual | ≥ 8 GB | high-end | 120 Hz | ultima versiune (API 36) | Compatibilitate țintă Play |

Pentru fiecare telefon se înregistrează: model, versiune Android, versiune WebView/Chrome, RAM, rata ecranului. Măsurătorile se fac de 10 ori și se raportează mediana și p90: pornire la rece și la cald, timp de cadru, cadre pierdute, memorie, baterie (consum în 30 min de utilizare standard), stabilitate (sesiune de 30 min fără blocare).

**Regula de raportare:** fiecare rezultat poartă eticheta „telefon real” sau „emulat”. Rezultatele emulate (CDP, emulator) nu se prezintă niciodată drept rezultate pe dispozitive reale.

### 9.4 Metodologia pentru 99,99% sesiuni fără blocaje
- **Definiție:** sesiune = o deschidere a aplicației în prim-plan până la închidere sau 30 min de inactivitate. Sesiune cu blocaj = blocare (crash) nativă, ANR sau eroare JS neprinsă care oprește interfața.
- **Formulă:** rata = 1 − (sesiuni cu blocaj / total sesiuni), pe o fereastră de 28 de zile.
- **Surse:** Android vitals (blocări și ANR; Google le raportează pe utilizatori zilnici, nu pe sesiuni, deci cele două valori se raportează separat) și jurnalul propriu BIN-62, numai cu consimțământ și fără date personale.
- **Prag statistic:** cu 0 blocaje în n sesiuni, limita superioară de 95% a ratei de blocaj este aproximativ 3/n („regula lui trei”). Pentru a susține 99,99% (1 la 10.000) sunt necesare **minimum ~30.000 de sesiuni măsurate**. Sub acest prag, rezultatul se raportează ca „nedeterminat statistic”, cu numărul de sesiuni.
- **Înainte de producție:** testele automate de stres și sesiunile pe telefoane reale verifică doar absența blocajelor cunoscute; nu demonstrează 99,99%.

## 10. Infrastructură și disponibilitate
- **Disponibilitate backend:** obiectiv SLO 99,99% (cel mult ~4,3 min de indisponibilitate pe lună), măsurat extern pe 30 de zile (OBS) și pe 90 de zile pentru GATE30. Este un obiectiv intern, nu o garanție: planul gratuit Cloudflare nu are SLA, iar SLA-ul de 99,99% pentru Workers există doar în Enterprise ([Cloudflare Workers SLA](https://www.cloudflare.com/workers-service-level-agreement/)). Bugetul de erori lunar: 0,01%.
- **Obligatorii înainte de v1.0:** monitorizarea erorilor (BIN-62, OBS), testare continuă (BIN-14), analiza dependențelor și vulnerabilităților (BIN-14, BIN-42), teste de încărcare (LOAD), protecție anti-abuz și limitarea costurilor (ABUZ), Business Center faza 1 (BC1), actualizări progresive și revenire (BIN-41), beta închis (BIN-43), evaluare de securitate și confidențialitate (BIN-21, BIN-39, BIN-42).
- **Ulterior:** internaționalizare extinsă (I18N), arhitectura de disponibilitate (AVAIL).
- **Siguranța AI (AISIG):** fiecare recomandare de diagnoză are nivel de risc și nivel de încredere; recomandările critice sunt validate prin reguli tehnice deterministe.
- **OBD-II (OBDSAFE):** strict în citire până la o decizie nouă a proprietarului.
