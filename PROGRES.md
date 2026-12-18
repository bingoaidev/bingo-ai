# BINGO AI 0.7 — Punct de reluare

Data: 18 decembrie 2026.

## Confirmat
- Repository: bingoaidev/bingo-ai.
- Ramura main este rezervată versiunii originale; lucrăm exclusiv în development-v07.
- Accesul la scriere a fost confirmat prin crearea ramurii.
- Sursa originală BINGO_v07_telefon.html (889551 bytes) a fost recuperată din biblioteca ChatGPT, dar nu este încă încărcată în GitHub.
- Verificarea sintactică JavaScript cu node --check a trecut.
- Interfața include profil auto, date RCA/ITP/rovinietă, interval ulei, căutare Google, setări AI și export JSON.
- Cheia localStorage bingo06 trebuie păstrată pentru compatibilitate.

## Următorii pași independenți
1. Transferul integral al sursei originale și verificarea integrității.
2. Remedierea erorilor de stocare, validarea datelor, timeout și concurență chat, păstrarea profilului.
3. Backend Cloudflare Workers AI cu POST /api/chat și răspuns JSON reply; validare, limite de consum, control acces, fără chei în browser.
4. PWA cu manifest, icon și service worker; test offline după prima încărcare.
5. Teste automate și test real Android.
6. Verificarea Worker-ului existent și conectarea GitHub la Cloudflare numai după aprobarea publicării.

## Restricții
Nu modifica main, Muse-app sau Cloudflare în această etapă. Nu folosi GitHub Pages. Nu declara AI sau offline funcționale înainte de teste. Documentație și comunicare în română. Nu introduce date personale ori secrete în repository-ul public.

La întrerupere, verifică ultimul commit și reia prima sarcină nefinalizată. Nu recrea ramura.
