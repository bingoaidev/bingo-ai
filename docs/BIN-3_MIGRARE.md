# BIN-3 — Dezactivarea GitHub Pages: analiză, copie de siguranță, migrare și revenire

Data: 18 decembrie 2026. Stare: **pregătit, neexecutat**. Nicio modificare nu s-a făcut în GitHub Pages, pe `main` sau în Cloudflare. Execuția se face doar cu aprobarea explicită a proprietarului.

## Arhitectura finală confirmată de proprietar
- **GitHub:** gestionarea codului. `development-v07` este ramura de lucru; `main` primește doar versiuni aprobate.
- **Cloudflare Workers:** găzduirea și execuția aplicației, prin Static Assets din `app/` și API-ul `/api/*` (BIN-5, BIN-6, BIN-16).
- **Cloudflare Workers AI:** infrastructura de inteligență artificială.
- GitHub Pages nu face parte din arhitectură.

## Dependențe verificate (doar citire, 18.12.2026)
| Verificare | Rezultat |
|---|---|
| Configurație Pages (`gh api repos/bingoaidev/bingo-ai/pages`) | `build_type: legacy`, sursa `main` `/`, `public: true`, `https_enforced: true`, fără domeniu propriu (`cname: null`) |
| Ultima construire | `built`, commit `2f176d8`, 17.12.2026 |
| Conținut publicat | `https://bingoaidev.github.io/bingo-ai/` răspunde cu 200 și 2.076 bytes. Este pagina demonstrativă simplă din `main` (`index.html`), SHA-256 `02b3f2ae…`, identică cu `index.html` de pe `development-v07` |
| Aplicația v0.7 (`BINGO_v07_telefon.html`, `app/`) | **Nu** este publicată pe Pages; există doar pe `development-v07` |
| Date ale utilizatorilor pe originea `github.io` | Nu există: pagina demonstrativă nu folosește `localStorage`, cookie-uri sau service worker |
| Referințe la `github.io` în cod, manifest, Worker, README | Niciuna |
| Webhooks | 0 |
| Mediu GitHub | `github-pages` (creat automat de Pages) |
| Protecția ramurii `main` | Lipsește (se rezolvă în BIN-13, cu aprobare) |
| Vizibilitatea repository-ului | Public |

## Riscuri
| Risc | Probabilitate | Impact | Măsură |
|---|---|---|---|
| Cine are linkul `github.io` primește 404 | Mică (pagină demonstrativă, nepromovată) | Mic | Revenire în câteva minute (vezi mai jos) |
| Pierderea conținutului din `main` | Nulă: dezactivarea Pages nu modifică ramura | — | Copie de siguranță completă verificată |
| Lipsa temporară a unei versiuni publice | Sigură până la BIN-16 | Mic (nu există utilizatori reali) | Versiunea publică vine prin Cloudflare Workers, doar cu aprobare |
| Mediul `github-pages` rămâne în repository | Sigură | Neglijabil | Se poate șterge ulterior, separat, cu aprobare |

## Copie de siguranță (făcută, verificată)
Locație: spațiul de lucru Perplexity, `backup_bin3/`. Copia nu este în repository-ul public.

| Fișier | Conținut | SHA-256 |
|---|---|---|
| `bingo-ai-complet.bundle` | Toate ramurile (`main` `2f176d8`, `development-v07` `120e9b8`), verificat cu `git bundle verify` și restaurat de probă | `391b16331bff6005…` |
| `pages_config.json` | Configurația Pages exactă | `947dc8eb33dd74f4…` |
| `site_index.html` | Pagina publicată, descărcată | `02b3f2aeea33d592…` |

Restaurarea de probă din bundle a produs `main` = `2f176d8`, iar `index.html` are același SHA-256 ca pagina publicată.

## Procedura de migrare (doar după aprobare)
1. Confirmarea proprietarului, în scris, pentru dezactivarea Pages.
2. Verificare înainte de pas: `gh api repos/bingoaidev/bingo-ai/pages` arată tot `main` `/`, iar `git rev-parse origin/main` este tot `2f176d8`.
3. Dezactivare: `gh api -X DELETE repos/bingoaidev/bingo-ai/pages` (echivalent: Settings → Pages → Unpublish).
4. Verificare după pas:
   - API-ul Pages răspunde 404;
   - `https://bingoaidev.github.io/bingo-ai/` răspunde 404, după propagare de câteva minute;
   - `main` este tot `2f176d8`;
   - `development-v07` este neschimbată.
5. Actualizarea PROGRES.md și a BIN-3, cu dovezile: ieșirile comenzilor și codurile HTTP.
6. Publicarea pe Cloudflare Workers rămâne un pas separat (BIN-16), tot cu aprobare.

## Procedura de revenire
Dacă apare o problemă, Pages se reactivează cu aceeași configurație:
```
gh api -X POST repos/bingoaidev/bingo-ai/pages -f "source[branch]=main" -f "source[path]=/"
```
Apoi:
- se verifică faptul că API-ul arată sursa `main` `/`;
- după construire, URL-ul răspunde 200, iar SHA-256 al paginii este `02b3f2ae…`, identic cu `site_index.html`.

Dacă ramura `main` ar fi afectată de orice altă cauză, se restaurează din `bingo-ai-complet.bundle` (`git clone -b main bingo-ai-complet.bundle`). Aceasta este o operație separată, doar cu aprobare.

## Reverificare (18.12.2026, extinderea 3.0)
| Verificare | Rezultat |
|---|---|
| Configurația Pages | Neschimbată: `build_type: legacy`, sursa `main` `/`, `status: built` |
| Pagina publicată | 200, SHA-256 `02b3f2ae…`, identică cu `site_index.html` din copie |
| `origin/main` | `2f176d8`, neschimbat |
| Istoricul complet, căutare de secrete | Fără chei API, tokenuri, parole sau chei private; 3 potriviri au fost false pozitive (fragmente dintr-o imagine base64 din CSS). Fără `.dev.vars`, `.env`, chei de semnare sau `node_modules` în istoric |

### Copia de siguranță descărcabilă
Copia nu mai este păstrată doar în spațiul de lucru temporar. Arhiva `BINGO_AI_backup_BIN-3_2026-12-18.zip` a fost livrată proprietarului pentru a fi salvată personal (de exemplu, în stocarea telefonului și într-un serviciu cloud propriu). Conține:
- `bingo-ai-complet.bundle`: toate ramurile, inclusiv `development-v07` cu documentația 3.0, verificat cu `git bundle verify` și restaurat de probă;
- `pages_config.json`: configurația Pages exactă;
- `site_index.html`: pagina publicată;
- `SHA256SUMS`: sumele de control;
- `README_RESTAURARE.md`: pașii de verificare și restaurare, în limba română.

Arhiva nu conține chei API, credențiale sau date personale. Sumele de control ale arhivei sunt consemnate în `PROGRES.md`.

### Există o alternativă funcțională de găzduire?
**Nu, încă nu.** Worker-ul (`worker/`, cu Static Assets din `app/`) este gata ca cod și trece testele locale, dar nu a fost publicat pe Cloudflare (BIN-16, în Backlog, necesită aprobare). Singura găzduire funcțională este cea locală de test (`teste/server_worker.mjs`).

Consecințe:
- GitHub Pages servește doar pagina demonstrativă din `main`, nu aplicația. Dezactivarea nu afectează niciun utilizator al aplicației.
- Dacă proprietarul dorește o adresă publică funcțională înainte de dezactivare, ordinea propusă este: **BIN-16 (cu aprobare) → verificarea adresei `workers.dev` → BIN-3**.
- Dacă nu, BIN-3 se poate executa direct, cu procedura de mai sus, iar adresa `github.io` va răspunde 404 până la BIN-16.
