# Termene și notificări în versiunea de test 0.7.4

## Ce poate testa șoferul

- În Garaj, atinge o atenționare pentru a deschide câmpul corespunzător.
- În Acte, completează data de expirare pentru RCA, ITP și rovinietă.
- În Revizii, completează kilometrii de la ultimul schimb, intervalul și kilometrajul actual. La 1.000 km rămași sau mai puțin, Garajul afișează atenționarea. BINGO citește kilometrajul introdus manual.
- Pentru o revizie programată, completează și data următoarei revizii. Modificarea acestui câmp funcționează și offline.
- Deschide „Notificări și calendar” din Acte, Revizii sau Setări.

| Termen | Momentele de atenționare |
|---|---|
| RCA | 90, 60, 30, 7 și 1 zi înainte, apoi în ziua expirării |
| ITP, rovinietă, revizie | 30, 7 și 1 zi înainte, apoi în ziua termenului |
| Schimb de ulei după kilometri | În Garaj, la actualizarea kilometrajului |

Ora aleasă pentru alertele după dată este 09:00 în fusul telefonului la sincronizare. La schimbarea fusului, redeschide aplicația cu internet pentru recalculare. Dacă ora 09:00 a trecut, termenul de astăzi rămâne vizibil în Garaj. Aplicația nu caută oferte RCA și nu cumpără asigurări.

## Fișierul de test pentru telefon

Rulează din rădăcina proiectului `python3 scripts/telefon.py BINGO-AI-0.7.4.html`. Rezultatul include interfața, imaginile, pagina de confidențialitate și exporturile. Deschide fișierul în browser, cu JavaScript activ. Dacă browserul blochează stocarea locală, exportă datele în JSON înainte să închizi fișierul. O altă adresă web sau o copie descărcată separat poate avea spațiu de stocare diferit. Transferul se poate face prin export și import JSON. Păstrează fișierul de rezervă privat.

Fișierul HTML autonom folosește calendarul pentru mementouri în afara aplicației. Importă fișierul ICS într-un calendar compatibil și verifică permisiunile și alertele acestuia. Exportul include evenimente distincte pentru fiecare termen și zi de atenționare. Șterge evenimentele vechi după reînnoire. Ora și trimiterea efectivă depind de calendarul ales.

## Web Push pe un server de test

Această cale este opțională și rămâne inactivă până la configurare. Necesită versiunea web pe HTTPS, serviciul de notificări al browserului, permisiunea utilizatorului și acces la serverul BINGO de pe aceeași origine. Nu se activează prin importul unui profil.

- Punctul de intrare `worker/src/worker.js` exportă numai handlerul și cele două clase pentru mediul Cloudflare. Cheile și codurile private nu se includ în client sau GitHub.
- Configurația serverului folosește `ACCES_TOKEN`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` și `VAPID_SUBJECT`. Ultimul conține un contact de tip mailto al operatorului. Cheile VAPID sunt în format base64url fără padding. Schimbarea lor poate necesita reabonarea. Activarea codului de acces va proteja și chatul.
- `GET /api/alerte/config` oferă doar cheia publică. `POST /api/alerte` cere codul, originea proprie, abonamentul browserului și momentele viitoare. O listă goală șterge programarea. Aplicația permite un program per abonament și grupează termenele unei zile într-o notificare discretă. Atingerea ei deschide Garajul.
- O alarmă Durable Object păstrează următoarea oră de trimitere. Pentru o eroare temporară există o reîncercare după 15 minute. După ultima alarmă, anulare confirmată ori răspuns 404 sau 410 de la serviciul push, programul este șters. Nu se stochează numele actelor sau profilul pe server. Din ore se pot deduce datele unor termene.
- Dacă dispozitivul este offline, schimbările se sincronizează la reconectare cât timp aplicația rulează sau la redeschidere. Până la confirmare poate rămâne activ programul anterior. Oprirea notificărilor înainte de ștergerea datelor browserului permite eliminarea programării de pe server.
- Programarea acceptă termene până la aproximativ patru ani. Furnizorii de push acceptați sunt limitați în cod. Comportamentul pe un dispozitiv fizic și livrarea cu aplicația închisă necesită verificare după configurarea autorizată. Momentul livrării poate varia cu rețeaua și economisirea bateriei.

## Verificare fără publicare

Din directorul worker, `npm ci`, `npm test` și `npm run test:integrare` verifică serverul. Ultima comandă compilează cu opțiunea dry-run și lansează pachetul local în workerd. Testul creează chei temporare și interceptează livrarea, fără a apela serviciile de push. Din directorul teste, `python3 test_app.py`, `python3 test_telefon.py` și `python3 buget_performanta.py` verifică aplicația și fișierul autonom.
