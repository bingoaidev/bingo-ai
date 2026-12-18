# Registrul riscurilor, dependențelor și costurilor BINGO AI (0.7 → 3.0)

Ultima actualizare: 18 decembrie 2026. Completează secțiunile „Costuri” și „Riscuri” din `docs/PLAN_2.0.md`, care rămân valabile. Costurile sunt **estimări**, nu oferte; tot ce nu are sursă este marcat „neverificat”. Niciun serviciu cu plată nu se activează fără aprobarea proprietarului.

## 1. Dependențe externe
| Dependență | Pentru | Tip | Stare la 18.12.2026 |
|---|---|---|---|
| Aprobarea proprietarului pentru BIN-16 (publicare Worker) | Test AI real, găzduire publică, OBS, ABUZ, LOAD, BC1 | Aprobare internă | În așteptare |
| Aprobarea proprietarului pentru BIN-11 | Accesibilitate, audit 1.0 | Aprobare internă | În așteptare |
| Telefoane Android reale (slab 3–4 GB RAM + mediu + ecran 90/120 Hz) | BIN-15, BIN-60, ADAPT, WID1 | Echipament | De stabilit cu proprietarul |
| Cont Google Play Developer (25 USD taxă unică) | BIN-40 … BIN-43 | Plată + aprobare | Neactivat |
| 12 testeri × 14 zile | BIN-43 | Persoane | Neînceput |
| Adaptoare OBD-II (Classic și BLE) | BIN-56, CDMAT | Echipament | De ales; preț de stabilit, fără estimare din memorie |
| Mașini de test (mărci diferite) | CDMAT | Acces | De stabilit |
| Portaluri OEM (EU Data Act) | OEMAPI, RECALL (faza D) | Aprobare + contract | Necerute |
| Furnizori de date licențiate (piese, istoric, valoare) | BIN-53, SURSE, BUYER, MARKET | Contract | Necerute; prețuri neverificate |
| Google (categorii Android for Cars) | AAUTO | Eligibilitate | Neeligibil în prezent |
| Apple (iOS + entitlement CarPlay) | CarPlay, după 3.0 | Eligibilitate + cont | Neînceput; cost neverificat |

## 2. Costuri estimate
### Infrastructură recurentă (lunar, după numărul de utilizatori activi)
Din `docs/PLAN_2.0.md`, secțiunea 7: **~0 / ~14 / ~122 / ~1.200 USD pe lună** pentru 100 / 1.000 / 10.000 / 100.000 de utilizatori activi, calculat cu prețurile oficiale Workers AI și Workers Paid ([Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/); [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)). Modulele multimodale (MULTI) și diagnoza interactivă (DIAGINT) cresc consumul per utilizator; costul se recalculează în sarcinile respective, după măsurători reale.

### Costuri noi introduse de planul 3.0
| Element | Cost | Sursă |
|---|---|---|
| Build și teste în GitHub Actions | 0 USD (runnere standard gratuite pentru repository public) | [GitHub Docs](https://docs.github.com/en/billing/concepts/product-billing/github-actions) |
| Widgeturi, ADAPT, BIO, TWIN, PASS, SEARCH, MEM (local) | 0 USD infrastructură; doar timp de dezvoltare | — |
| SLA contractual 99,99% Workers | Doar abonament Enterprise; preț la cerere, nepublic | [Cloudflare Workers SLA](https://www.cloudflare.com/workers-service-level-agreement/) |
| Plan Business Cloudflare | 200 USD/lună (plata anuală); SLA 100% pentru CDN, nu pentru Workers | [Cloudflare Plans](https://www.cloudflare.com/plans/); [Business SLA](https://www.cloudflare.com/business-sla/) |
| Tesla Fleet API | Plată pe utilizare (ex. 1 USD / 500 cereri de date, 1 USD / 150.000 semnale streaming, 1 USD / 50 treziri); reducere lunară 10 USD | [Tesla – billing](https://developer.tesla.com/docs/fleet-api/billing-and-limits) |
| BMW CarData | Înregistrare gratuită; furnizorul plătește datele; tarif nepublic | [BMW CarData](https://bmw-cardata.bmwgroup.com/thirdparty/public/) |
| Smartcar (agregator) | Free: 1 vehicul; Build: de la 1,99 USD / vehicul / lună | [Smartcar Pricing](https://smartcar.com/pricing) |
| Mercedes-Benz, VW Group, Hyundai/Kia, Volvo | Condiții contractuale; prețuri neverificate | Vezi `docs/COMPATIBILITATE_AUTO.md` |
| Furnizori de istoric, valoare de piață, cataloage OEM | Neverificat; nu se estimează fără ofertă | — |
| Adaptoare OBD-II și telefoane de test | De stabilit cu proprietarul | — |
| Apple Developer Program (pentru CarPlay) | Neverificat | — |

Concluzie: până la v2.0 inclusiv, costurile rămân cele din planul 2.0. Costurile noi semnificative apar doar la modulele de clasă D (OEM, date licențiate) și la un eventual SLA contractual. Toate necesită aprobare separată.

## 3. Fezabilitatea obiectivelor de 99,99%
| Obiectiv | Ce înseamnă | Fezabilitate | Cost |
|---|---|---|---|
| 99,99% sesiuni fără blocaje (aplicație) | Cel mult 1 sesiune cu blocare sau ANR la 10.000 | Fezabil ca țintă; **demonstrabil statistic doar cu minimum ~30.000 de sesiuni măsurate** (vezi metodologia din `docs/STANDARD_CALITATE.md`) | 0 USD (Android vitals + jurnal propriu, cu consimțământ) |
| 99,99% disponibilitate backend | Cel mult ~4,3 minute de indisponibilitate pe lună | Fezabil ca **SLO intern** pe Cloudflare; **fără garanție contractuală** în planurile Free/Paid | Garanție contractuală doar cu Enterprise (preț la cerere) |

## 4. Registrul riscurilor (nou în 3.0)
Scala: impact și probabilitate Mic / Mediu / Mare.

| # | Risc | Impact | Probabilitate | Măsuri | Responsabil / sarcină |
|---|---|---|---|---|---|
| R1 | Recomandare AI greșită într-o situație critică (frâne, ulei, temperatură) | Mare | Mediu | AISIG: reguli deterministe, nivel de risc, incertitudine afișată, recomandare de oprire în siguranță | AISIG, BIN-33 |
| R2 | Comenzi OBD-II care modifică mașina | Mare | Mic | OBDSAFE: listă albă de citire, blocarea ștergerii codurilor și a scrierii ECU | OBDSAFE |
| R3 | Presupunerea eligibilității Android Auto / AAOS | Mediu | Mare (dacă nu se verifică) | Verificat: neeligibil în prezent; AAUTO doar clasă D | AAUTO |
| R4 | Confuzia Bluetooth multimedia vs date tehnice | Mediu | Mare | Mesaj explicit în aplicație și în documentație | BIN-56, CDMAT |
| R5 | Afirmații de compatibilitate auto netestate | Mare | Mediu | Matrice „neverificat” până la test real | CDMAT |
| R6 | Date sensibile vizibile în widgeturi | Mediu | Mediu | Mod privat implicit, fără VIN și număr de înmatriculare | WID1 |
| R7 | Panoul de administrare compromis | Mare | Mic | MFA, acces minim, jurnal de audit, fără date personale | BC1 |
| R8 | Costuri AI scăpate de sub control | Mare | Mediu | Plafoane per utilizator și globale, alerte, oprire controlată | ABUZ, BC1 |
| R9 | Rezultate din emulare prezentate ca rezultate reale | Mediu | Mediu | Marcaj obligatoriu „emulat” / „telefon real” în toate rapoartele | STANDARD_CALITATE |
| R10 | Obiectivul 99,99% raportat fără date suficiente | Mediu | Mediu | Raportare doar după pragul statistic | OBS, BIN-62 |
| R11 | Schimbări ale API-urilor OEM (ex. închiderea Volvo Extended Vehicle API la 31.12.2025) | Mediu | Mare | Strat de adaptare per producător; nicio funcție de bază dependentă de OEM | OEMAPI |
| R12 | Memoria AI păstrează date fără acord | Mare | Mic | Dezactivată implicit, vizibilă, editabilă, ștearsă la cerere | MEM, BIN-21 |
| R13 | Animații sacadate pe ecrane 90/120 Hz în WebView | Mic | Mediu | Animații după timp; ADAPT; măsurare pe telefon real | ADAPT, BIN-60 |
| R14 | Cheia de semnare Android pierdută sau expusă | Mare | Mic | Secret GitHub + copie offline a proprietarului; Play App Signing | CIAND, BIN-40 |
| R15 | Extinderea planului întârzie lansarea 1.0 | Mediu | Mediu | Modulele E și D nu blochează porțile; v1.0 primește doar sarcini O de siguranță și control al costurilor | Porțile BIN-69, GATE25, GATE30 |
| R16 | Pierderea copiei de siguranță BIN-3 | Mare | Mic | Copie descărcabilă păstrată de proprietar, în afara spațiului de lucru, cu sume SHA-256 | BIN-3 |
