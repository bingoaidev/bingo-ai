# BINGO AI Connected Drive: compatibilitate auto

## Stadiu la 21 decembrie 2026

Versiunea 0.7.7 include un serviciu pentru puncte de interes în aplicația de telefon cu Android Auto și o variantă separată pentru Android Automotive OS. Navigatorul primește, la alegerea utilizatorului, o căutare pentru service, vulcanizare, benzinărie sau stație de încărcare. Nu se citesc date de la mașină. [Detalii despre atelier și limite](ATELIER.md).

Verificarea prin compilare acoperă codul și manifestul. Rămân de verificat afișarea, gazda, compatibilitatea navigatorului și controlul pe dispozitive fizice. Tabelele de mai jos păstrează analiza de fezabilitate din 18 decembrie și versiunile planificate inițial.

## 1. Reguli de siguranță (obligatorii)
1. **Bluetooth obișnuit ≠ date tehnice.** Asocierea telefonului cu sistemul multimedia (apeluri, muzică, profilurile HFP/A2DP) nu oferă acces la temperatura motorului, coduri de eroare sau alte date tehnice. Datele tehnice vin doar prin: (a) adaptor OBD-II, (b) API-ul producătorului, cu acordul proprietarului, (c) platforma auto, acolo unde este permis.
2. **OBD-II strict în citire** în această etapă (OBDSAFE): listă albă de comenzi de citire; blocate: modificarea parametrilor ECU, comenzile critice, ștergerea automată a erorilor, ocolirea mecanismelor de securitate.
3. **Nicio distribuire presupusă.** Android Auto, Android Automotive OS, magazinele producătorilor și CarPlay au reguli de eligibilitate proprii, verificate mai jos.
4. **Nicio afirmație de compatibilitate fără test.** Comportamentul diferă după model, an, regiune, sistem multimedia și versiune software.

## 2. Căi de conectare
| Cale | Ce oferă | Limitări | Versiune | Clasă |
|---|---|---|---|---|
| Bluetooth Classic (ELM327 SPP) | Coduri DTC generice, parametri live OBD-II (temperatură, turații, tensiune etc., după mașină) | În Chrome/TWA prin Web Serial (Chrome 138+, [Chrome Platform Status](https://chromestatus.com/feature/5139978918821888)); în Capacitor doar prin plugin nativ. Calitatea adaptoarelor ieftine variază | 2.0 (BIN-56) | O |
| BLE (adaptoare OBD-II BLE) | Aceleași date | În Chrome/TWA prin Web Bluetooth (doar BLE, [Chrome for Developers](https://developer.chrome.com/docs/capabilities/bluetooth)); WebView nu are Web Bluetooth ([web.dev](https://web.dev/articles/web-on-android)) | 2.0 (BIN-56) | O |
| Date EV (baterie, autonomie) prin OBD-II | Adesea prin PID-uri specifice producătorului, nu generice | PID-urile proprietare nu se inventează; doar din surse licențiate sau documentate | după 2.0 | D |
| API-uri OEM (EU Data Act / programe pentru dezvoltatori) | Kilometraj, autonomie, baterie, avertizări de service, după producător | Aprobare, contract, uneori plată; doar cu acordul proprietarului | 2.5 (OEMAPI) | D |
| Agregator (ex. Smartcar) | Un singur API pentru mai multe mărci | Plan gratuit: 1 vehicul; Build: de la 1,99 USD / vehicul / lună ([Smartcar Pricing](https://smartcar.com/pricing)); acoperirea în Europa diferă pe mărci | 2.5 (alternativă OEMAPI) | D |
| Android Auto (proiecție de pe telefon) | Interfață pe ecranul mașinii | Doar categoriile permise, vezi secțiunea 3 | 3.0 (AAUTO) | D |
| Android Automotive OS (Google built-in) | Aplicație instalată în mașină; API-uri CarInfo | Aceleași categorii; vezi secțiunea 3 | 3.0 (AAUTO) | D |
| AAOS fără Google (ex. BYD DiLink, alte sisteme Android independente) | Magazinul propriu al producătorului | Necesită acordul producătorului; vezi secțiunea 4 | după 3.0 | D |
| CarPlay | Interfață pe ecranul mașinii | Necesită aplicație iOS; vezi secțiunea 3 | după 3.0 | D |

## 3. Eligibilitatea pe platformele auto
### Android Auto și Android Automotive OS
- Categoriile acceptate sunt: media, comunicare, navigație, puncte de interes, IoT și vreme; când mașina e parcată mai sunt permise video, jocuri și browsere ([Android for Cars](https://developer.android.com/training/cars)). **Nu există o categorie pentru diagnoză, întreținere sau asistent auto.**
- Ghidul de calitate cere ca aplicația să nu includă funcții din afara tipurilor de aplicații auto acceptate ([Car App Quality](https://developer.android.com/docs/quality-guidelines/car-app-quality)).
- Distribuirea pentru mașini trece prin verificări suplimentare ([Distribuire pentru mașini](https://developer.android.com/training/cars/distribute)). Pe Android Automotive OS, Google Play este disponibil doar în mașinile cu Google built-in ([Android Automotive OS](https://developer.android.com/training/cars/platforms/automotive-os)). Programul „car ready mobile apps” este pe bază de invitație și vizează video, jocuri și browsere ([Car ready mobile apps](https://developer.android.com/training/cars/car-ready-mobile-apps)).
- API-urile CarInfo oferă model, nivelul energiei, autonomie, viteză și kilometraj; kilometrajul **nu** este disponibil aplicațiilor AAOS instalate din Google Play ([Car hardware API](https://developer.android.com/training/cars/apps/library/car-hardware-api)).

**Concluzie:** BINGO AI **nu este eligibil în prezent** ca aplicație de diagnoză pe Android Auto sau AAOS. Căi posibile, toate clasă D: o categorie nouă anunțată oficial, un program al unui producător sau un parteneriat. Până atunci, modul de deplasare (AUTOUI) rămâne doar în aplicația de telefon.

### CarPlay
- Apple are categoria „driving task”, pentru aplicații care ajută la sarcini legate de condus, cu entitlement aprobat de Apple, maximum 2 șabloane și actualizări cel mult o dată la 10 secunde ([CarPlay App Programming Guide](https://developer.apple.com/carplay/documentation/CarPlay-App-Programming-Guide.pdf); [CarPlay](https://developer.apple.com/documentation/carplay)). Ghidul exclude în CarPlay funcțiile care nu țin de sarcina principală, de exemplu funcțiile de întreținere.
- Necesită o aplicație iOS, Apple Developer Program și aprobarea entitlementului. **Amânat după 3.0**; eligibilitatea pentru un subset (ex. avertizări de drum) se analizează atunci.

## 4. Matricea producătorilor
Legendă pentru „Stare BINGO”: toate intrările sunt **neverificat**. Coloana „Acces date” descrie ce oferă oficial producătorul, nu ce funcționează în BINGO.

| Marcă | Sistem multimedia / platformă | Acces oficial la date pentru terți | Condiții | Stare BINGO |
|---|---|---|---|---|
| Tesla | Sistem propriu | Fleet API: date, streaming, comenzi ([Tesla Developer](https://developer.tesla.com/)) | Plată pe utilizare, de ex. 1 USD / 500 cereri de date, 1 USD / 50 treziri; reducere lunară de 10 USD ([Tesla – billing](https://developer.tesla.com/docs/fleet-api/billing-and-limits)) | neverificat |
| BMW (și MINI, neverificat) | Sistem propriu | BMW CarData, pe baza consimțământului clientului ([BMW Group – CarData](https://www.bmwgroup.com/en/general/regulations/cardata.html)) | Înregistrare gratuită pentru furnizori din SEE; furnizorii plătesc datele ([BMW CarData – terți](https://bmw-cardata.bmwgroup.com/thirdparty/public/)) | neverificat |
| Mercedes-Benz | Sistem propriu | Third Party Data Access (EU Data Act); Fleet API cu contract-cadru; verificare rechemări după VIN ([Mercedes-Benz /developers](https://developer.mercedes-benz.com/products); [Connect your fleet](https://developer.mercedes-benz.com/products/connect_your_fleet/details)) | Contract | neverificat |
| Volkswagen, Audi, Škoda, Seat, Cupra | Sisteme proprii ale grupului | Portal EU Data Act și Data Hub ([VW Group – EU Data Act](https://eu-data-act.vwgroup-datahub.com/de/en); [VW Group Data Hub](https://vwgroup-datahub.com/eu-data-act); [Volkswagen România](https://www.volkswagen.ro/eu-data-act)) | Acord-cadru pentru terți | neverificat |
| Volvo | Google built-in din anul-model 2020 | Connected Vehicle API v2 (Volvo On Call 2010–2024) ([Volvo – Connected Vehicle API](https://developer.volvocars.com/apis/connected-vehicle/v2/overview/)) | Aplicațiile publicate ajung doar la mașinile din EMEA; aprobare manuală 14–21 de zile; Extended Vehicle API închis la 31.12.2025 ([Volvo Developer](https://www.developer.volvocars.com/apis/)) | neverificat |
| Hyundai, Kia, Genesis | Sisteme proprii | Vehicle Data API (EU Data Act), acces pe bază de cerere ([Hyundai – data rights](https://connected-mobility.hyundai.com/data-rights-en); [Kia – pachet informativ, RO](https://eu-connect.kia.com/content/dam/kia-uvo/global/assets/data-act-11-09-2025/DataAct_Information%20package_RO.pdf)) | Cerere aprobată | neverificat |
| BYD | DiLink (Android), magazin propriu | Nicio interfață oficială pentru terți găsită în documentația publică. Surse comunitare (nu oficiale) arată că versiunile europene permit aplicații doar din magazinul BYD, cu verificare în cloud ([BYDTalk](https://bydtalk.com/l/en/d/109-appu-adb); [NEVPedia](https://nevpedia.com/en/byd/all-models/byd-eu-2-0-obd-third-party-apps)) | Doar prin acordul BYD; instalarea neoficială este exclusă | neverificat |
| Chery | — | Necercetat încă | — | neverificat |
| Polestar | Google built-in | Necercetat încă (nu se presupune că API-ul Volvo se aplică) | — | neverificat |
| Altele | — | Prin OBD-II generic, dacă mașina are port compatibil; acoperirea pe ani și tipuri de combustibil se confirmă din sursa oficială în CDMAT | — | neverificat |

Cadrul legal: Regulamentul (UE) 2023/2854 (Data Act) se aplică din 12.09.2025; obligațiile de design din articolul 3(1) se aplică produselor introduse pe piață după 12.09.2026. Data Act privește accesul la date, nu controlul funcțiilor mașinii ([Comisia Europeană – Data Act](https://digital-strategy.ec.europa.eu/en/factpages/data-act-explained); [EUR-Lex – 2023/2854](https://eur-lex.europa.eu/eli/reg/2023/2854/oj/eng); [ghidul pentru vehicule](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX:52025XC05026)).

## 5. Datele vizate și sursa posibilă
| Dată | OBD-II generic | API OEM | AAOS CarInfo | Observații |
|---|---|---|---|---|
| Temperatura motorului | Da (de obicei) | După producător | Nu | |
| Tensiunea | Da (de obicei, tensiunea modulului de control) | După producător | Nu | |
| Kilometrajul | Nu în mod generic | Adesea | Nu pentru aplicațiile din Google Play | Introdus manual rămâne sursa de bază |
| Consum și autonomie | Calculat, aproximativ | Adesea | Autonomie: da | |
| Coduri DTC | Da, coduri generice | Uneori | Nu | Codurile specifice producătorului doar din surse licențiate (BIN-53) |
| Parametri în timp real | Da, după mașină | Rar | Viteză | Doar în citire |
| Baterie EV | Rar generic | Adesea | Nivelul energiei | |
| Avertizări de întreținere | Nu | Adesea | Nu | |
| Voce | — | — | — | BIN-49, în aplicație |
| Sincronizarea istoricului | — | — | — | BIN-50, cu cont |

## 6. Matricea de testare (de completat în CDMAT)
Fiecare rând se completează doar după test real:

| Marcă | Model | An | Regiune | Sistem multimedia + versiune | Versiune software | Cale (OBD Classic / BLE / API) | Adaptor | Date citite | Data testului | Rezultat |
|---|---|---|---|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — | — | — | — | neverificat |

## 7. Interfața pentru ecrane auto (AUTOUI)
- **Mod staționar:** toate funcțiile, cu text mare.
- **Mod de deplasare:** doar avertizări și comenzi vocale scurte; fără text lung, fără introducere de text, fără imagini care distrag atenția.
- Pe telefon, modul se alege manual sau automat (detectarea deplasării, cu permisiune). Pe platformele auto, doar după confirmarea eligibilității (AAUTO).
