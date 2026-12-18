# Arhitectura BINGO AI (0.7 → 3.0)

Ultima actualizare: 18 decembrie 2026. Document de planificare: descrie arhitectura țintă și deciziile, nu funcții deja implementate.

## 1. Principii
- **Fără rescriere.** Aplicația web din `app/` rămâne baza unică: același design, aceeași mascotă, aceleași animații, aceeași cheie `bingo06`.
- **GitHub** pentru cod (lucru pe `development-v07`, `main` doar pentru versiuni aprobate).
- **Cloudflare Workers** pentru găzduirea aplicației web și API (`worker/`), **Cloudflare Workers AI** pentru inteligența artificială. Rămân direcția principală.
- **Capacitor** este direcția preferată pentru Android, **sub rezerva validării practice în BIN-37**. TWA (BIN-17) rămâne varianta de rezervă.
- **Strat modular nativ**: capacitățile care nu există în web (widgeturi, Wear OS, Android Auto, Bluetooth Classic în WebView) sunt module Kotlin separate, chemate prin stratul de platformă BIN-61. În browser rămân implementările web.

## 2. Straturile
| Strat | Conținut | Unde rulează |
|---|---|---|
| Interfață | `app/index.html` (HTML/CSS/JS, fără framework) | Browser, TWA (Chrome) sau WebView (Capacitor) |
| Date locale | `localStorage` `bingo06` (+ `bingo06_backup`, `bingo06_corupt`); model v2 cu migrare (BIN-22) | Dispozitiv |
| Stratul de platformă (BIN-61) | Interfață unică: notificări, fișiere, cameră, Bluetooth, biometrie, widgeturi; implementare web sau nativă | Dispozitiv |
| Module native (Kotlin) | Widgeturi Glance, plugin Bluetooth Classic, Wear OS, eventual modul auto | Doar aplicația Android |
| API | Cloudflare Worker `/api/*`: rutare AI, limite, monitorizare | Cloudflare |
| AI | Cloudflare Workers AI, rutare multi-model (BIN-20) | Cloudflare |
| Administrare | Business Center (BC1 … BC3), acces doar pentru proprietar, cu MFA | Cloudflare |

## 3. Chrome, TWA, Android WebView și Capacitor: diferențele reale
Cele trei tehnologii nu sunt echivalente. TWA **este** Chrome (afișat pe tot ecranul, fără bara de adrese); Android WebView este o componentă separată, încorporată în aplicație; Capacitor folosește WebView.

| Capacitate | Chrome (browser / PWA) | TWA | Android WebView | Capacitor (WebView + plugin-uri native) |
|---|---|---|---|---|
| Motor | Chrome instalat | Chrome instalat (același profil și aceeași stocare ca browserul) | WebView de sistem | WebView de sistem |
| Unde stă codul aplicației | Pe server (găzduire publică necesară) | Pe server (găzduire publică necesară + Digital Asset Links) | În aplicație sau pe server | În aplicație (funcționează fără găzduire) |
| Unde stau datele | Stocarea Chrome a site-ului | Stocarea Chrome a site-ului | Stocarea aplicației | Stocarea aplicației, accesibilă și codului nativ |
| Web Bluetooth (doar BLE) | Da ([Chrome for Developers](https://developer.chrome.com/docs/capabilities/bluetooth)) | Da | **Nu** ([web.dev – Web on Android](https://web.dev/articles/web-on-android)) | Doar prin plugin nativ |
| Bluetooth Classic RFCOMM (ELM327 SPP) | **Da, prin Web Serial, din Chrome 138 pe Android** ([Chrome Platform Status](https://chromestatus.com/feature/5139978918821888); [Chrome 138](https://developer.chrome.com/release-notes/138)) | Da (este Chrome) | **Nu** (Web Serial nu există în WebView) | Doar prin plugin nativ |
| Web Push | Da | Da | Nu | Notificări locale native ([Capacitor Local Notifications](https://capacitorjs.com/docs/apis/local-notifications)) |
| Widgeturi pe ecranul principal | Nu | Doar cu cod nativ adăugat, care nu poate citi direct datele din stocarea Chrome | — | Da, cod nativ care citește stocarea aplicației |
| Wear OS, Android Auto / AAOS | Nu | Doar module native separate | — | Module native în același proiect |
| Abonamente Play | Nu | Digital Goods API ([Chrome for Developers](https://developer.chrome.com/docs/android/trusted-web-activity/play-billing)) | — | Plugin nativ cu Play Billing Library ([Android Developers](https://developer.android.com/google/play/billing/deprecation-faq)) |
| Ținta API 36 pentru Play | Nu se aplică | Da | — | Da, Capacitor 8 ([Capacitor](https://next.capacitorjs.com/docs/v8/android/setting-target-sdk)) |
| Actualizări | Imediate | Imediate (conținut web) | — | Prin versiune nouă în Play |

### Corectură față de documentele din 18.12.2026 (dimineață)
`docs/PLAN_2.0.md` și `PROGRES.md` afirmau că TWA nu poate accesa adaptoarele OBD-II Bluetooth Classic. **Afirmația era greșită.** Din Chrome 138, Web Serial funcționează pe Android prin Bluetooth RFCOMM, deci TWA (care este Chrome) poate comunica cu ELM327 Classic. WebView-ul, deci și Capacitor fără plugin, **nu** poate. Documentele au fost corectate.

### De ce rămâne Capacitor direcția preferată
Recomandarea rămâne aceeași, dar justificarea se schimbă:
1. **Widgeturile, Wear OS și eventualele module auto au nevoie de cod nativ care citește datele aplicației.** În Capacitor, datele sunt în stocarea aplicației; de exemplu, plugin-ul Preferences folosește `SharedPreferences` pe Android ([Capacitor Preferences](https://capacitorjs.com/docs/apis/preferences)), pe care un widget Kotlin le poate citi. În TWA, datele sunt în stocarea Chrome, inaccesibilă codului nativ al aplicației. Aceasta este o deducție din arhitectură și se verifică practic în BIN-37.
2. **Notificări locale fără server.** TWA are nevoie de server pentru Web Push.
3. **Funcționare fără găzduire publică.** Codul este inclus în aplicație.
4. **Costul de schimbare crește în timp.** Trecerea ulterioară TWA → Capacitor ar muta datele utilizatorilor între stocări diferite.

Ce pierde Capacitor față de TWA: Web Bluetooth și Web Serial. Accesul la OBD-II (BIN-56) necesită deci un plugin nativ, inclusiv pentru BLE. Costul este inclus în estimarea BIN-56.

Decizia finală se ia în **BIN-37**, cu ambele variante construite și testate pe telefon real.

## 4. Widgeturi native (WID1, WID2)
- **Tehnologie:** Kotlin + Jetpack Glance (widgeturi scrise în stil Compose), în modulul `android/` generat de Capacitor. AppWidget clasic (RemoteViews) rămâne alternativa dacă Glance nu acoperă un caz.
- **Date:** stratul de platformă (BIN-61) scrie la fiecare salvare un rezumat minim (fără VIN, fără număr de înmatriculare în modul privat) într-o stocare nativă, apoi cere actualizarea widgetului.
- **Frecvență:** actualizare la modificarea datelor și periodic. Perioada minimă pentru `updatePeriodMillis` este 30 de minute ([Glance – create widget](https://developer.android.com/develop/ui/compose/glance/create-app-widget)). WorkManager permite programări de minimum 15 minute, iar Google recomandă cel mult o actualizare pe oră pentru economisirea bateriei ([Android Developers – advanced widgets](https://developer.android.com/develop/ui/views/appwidgets/advanced)). Termenele (RCA, ITP, rovinietă) se recalculează local, deci o actualizare zilnică plus actualizările la modificare sunt suficiente.
- **Teme:** luminoasă și întunecată, după sistem.
- **Confidențialitate:** mod privat implicit pentru sume și numărul de înmatriculare; nimic care să permită identificarea proprietarului.
- **Ultima actualizare:** fiecare widget afișează ora ultimei actualizări.
- **Acțiuni:** acces rapid la AI și la scanare (deschid ecranul corespunzător din aplicație), selectarea mașinii active.
- **OBD-II (WID2):** afișează doar ultima citire salvată, cu ora ei; fără conexiune Bluetooth permanentă din fundal.

## 5. Module native viitoare
| Modul | Tehnologie | Versiune | Clasă |
|---|---|---|---|
| Plugin Bluetooth Classic + BLE pentru OBD-II | Kotlin, plugin Capacitor ([ghid plugin-uri Android](https://capacitorjs.com/docs/plugins/android)) | 2.0 | O |
| Biometrie | Plugin Capacitor | 1.1 | O |
| Wear OS (tile + complicație) | Kotlin, Jetpack Tiles/ProtoLayout ([Wear OS Tiles](https://developer.android.com/training/wearables/tiles)) | 3.0 | E |
| Android Auto / AAOS | Car App Library, doar dacă devine eligibil | 3.0 | D |

## 6. Build și testare în cloud (dezvoltare de pe telefon)
Dezvoltarea se administrează de pe dispozitive Android, fără calculator personal. Soluția: build complet în **GitHub Actions**.
- Runnerele standard GitHub sunt gratuite și nelimitate pentru repository-uri publice ([GitHub Docs – facturare Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions)); `ubuntu-latest` are 4 procesoare și 16 GB RAM ([GitHub Docs – runnere](https://docs.github.com/en/actions/how-tos/write-workflows/choose-where-workflows-run/choose-the-runner-for-a-job)).
- **CIAND (v0.9):** la fiecare push pe `development-v07`, workflow-ul rulează testele, construiește APK-ul de test și îl publică ca artefact descărcabil din aplicația GitHub sau din browserul telefonului.
- **Semnare:** APK-ul de test folosește cheie de depanare. Cheia de lansare se creează doar cu aprobarea proprietarului și se păstrează ca secret GitHub și copie offline a proprietarului, niciodată în repository.
- **Testare pe telefon real:** telefonul proprietarului instalează APK-ul și rulează lista de verificare. Rezultatele din emulare (CDP, emulator) sunt marcate „emulat” și nu înlocuiesc testul real.
- **Atenție:** repository-ul este public, deci artefactele și jurnalele sunt publice. Nu se pun date personale în teste.

## 7. Disponibilitate
- Obiectiv: **SLO 99,99%** pentru API (cel mult ~4,3 minute de indisponibilitate pe lună). Este un obiectiv intern, măsurat, nu o garanție.
- Planul gratuit Cloudflare nu are SLA. SLA-ul de 99,99% pentru Workers este oferit abonamentelor Enterprise, cu credite de serviciu ([Cloudflare Workers SLA](https://www.cloudflare.com/workers-service-level-agreement/)). Planul Business (200 USD/lună la plata anuală) are un SLA de 100% pentru CDN, nu pentru Workers ([Cloudflare Business SLA](https://www.cloudflare.com/business-sla/); [Cloudflare Plans](https://www.cloudflare.com/plans/)).
- Aplicația rămâne utilizabilă offline pentru toate funcțiile locale. Indisponibilitatea serverului afectează doar AI-ul și sincronizarea; în acest caz, aplicația afișează un mesaj onest, fără răspunsuri simulate.
