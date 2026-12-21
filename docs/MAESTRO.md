# BINGO 0.7.5 · ghidul versiunii de test

Apasă pe rangul din dreapta sus a Garajului pentru a vedea progresul. În Joc, același ecran se deschide din butonul cu rangul și punctele tale. Utilitățile auto rămân accesibile de la prima deschidere. Jocul și clipurile sunt pentru momentele în care ești parcat.

## Cele 20 de mecanisme

| Nr. | Funcție | Cum o verifici |
|---|---|---|
| 1 | Ranguri Maestro | La 0, 50, 150, 350 și 700 XP se schimbă titlul, simbolul și accentul vizual. Parcurgi rangurile Recrut, Pilot, Strateg, Arhitect și Maestro. |
| 2 | Arbore de competențe | Urmărește cele cinci ramuri pentru personalizări, runde, clipuri, documente și misiuni comune. Fiecare afișează câte acțiuni mai ai. |
| 3 | Aproape de prag | La 24 din 25 de victorii vezi 96%. Victoria următoare afișează 100%. Procentul reflectă întotdeauna activitatea înregistrată. |
| 4 | Insigne secrete | Descoperă combinații în joc. De exemplu, cinci perechi corecte consecutive în timpul disponibil deblochează o insignă. |
| 5 | Vitrină | În avatar selectezi cel mult trei trofee. Se văd în Maestro și în mesajele noi din Club. |
| 6 | Cufăr surpriză | După o victorie poți primi un cufăr cu tema Gheață, XP sau un bonus la runda următoare. |
| 7 | Multiplicator | După 10, 20 și 40 de minute active în Joc primești ×1,2, ×1,5 și ×2 la XP de bază. Contorul se oprește după 45 de secunde de inactivitate. Ieșirea din joc ori trecerea în fundal îl resetează. |
| 8 | Flash | Activezi o fereastră de 15 minute o dată pe zi. XP de bază se dublează dacă termini înainte de expirare cu maximum două mutări per pereche. |
| 9 | Card de merit | În Săptămâna mea verifică Acte și Revizii și termină o rundă. Revendică 25 XP și un card. Glisează sau apasă pentru dezvăluire. |
| 10 | Schimb de premiu | Poți schimba premiul cardului o singură dată pe săptămână, înainte de a-l accepta. Valoarea poate crește sau scădea. |
| 11 | Următoarea deblocare | Colțul din Garaj arată primul pachet disponibil în curând, apoi tema Neon și următorul prag de victorii. |
| 12 | Cronometru de serie | Ai 12 secunde pentru următoarea pereche. O pereche greșită sau expirarea întrerupe seria. Bonusul deja obținut în runda curentă rămâne. |
| 13 | Capitole | Povestea „Proiectul de noapte” are patru episoade, la 0, 1, 3 și 5 victorii. |
| 14 | Seif | Fiecare rundă încheiată adaugă 5 XP în seif. La fiecare cinci runde poți ridica 25 XP. |
| 15 | Recompensă garantată | Șansa unui cufăr după fiecare victorie fără cufăr evoluează de la 8% la 12%, 16%, 24%, 34%, 50%, 75% și 100%. Revine la 8% după câștig. |
| 16 | Teme și sunete | Alege accente după rang, Cupru, Neon sau Gheață. Sunetele Cristal și Bas se activează opțional. Fundalul jocului reacționează la serii. |
| 17 | Comparație cu ieri | Termină o rundă la aceeași dificultate în două zile consecutive. Vei vedea diferența față de cel mai bun timp de ieri. |
| 18 | Reluarea recordului | În Joc poți revedea ordinea atingerilor în ritm accelerat. Numerele identifică perechile. Se evidențiază perechea cea mai rapidă. Se păstrează o reluare per dificultate, cu maximum 600 de atingeri. |
| 19 | Duo | Doi membri ai aceluiași club folosesc un cod de echipă. Fiecare termină două runde în șapte zile, pornite din „Joacă pentru echipă”. Bara arată minimul celor două scoruri. Necesită serverul de test. |
| 20 | Bilanț | Compară săptămâna curentă cu cea precedentă. Vezi activitatea zilnică, recordurile, bonusurile și verificările când existau alerte. Poți include patru mementouri de luni la ora 09:00 în planul de notificări și în calendar. |

## Utilități

- **Garajul** include șase tipuri de caroserie, culoare și detalii tehnice. Fotografia opțională se păstrează pe dispozitiv. Accesoriile se aplică simulării 2D. Legăturile către OZ și Thule sunt exemple de catalog. Confirmă separat compatibilitatea cu modelul exact.
- **Acte și Revizii** citesc fotografii JPG, PNG și WebP de maximum 12 MB. Compară fiecare propunere OCR cu originalul. Pentru o factură cu schimb de ulei, confirmă explicit operațiunea și kilometrajul. Poți corecta și textul manual. Ultimele 100 de documente confirmate intră în istoric. Reimportă calendarul dacă ai schimbat termenele.
- **Clipurile** cuprind nouă animații originale de câte nouă secunde. Fluxul pornește cu mecanică, personalizare și profil auto. Aprecierile, vizionările complete, trecerile rapide și preferințele schimbă ordinea pe dispozitiv. Alege Preferințe pentru resetare. Pentru prezentări cu persoane reale, legăturile YouTube se deschid separat.
- **Clubul** identifică modelul după marca și modelul declarate. Scrieri precum „XC60” și „xc-60” ajung în același grup. În profil păstrează separat denumirea modelului și motorizarea. Membrii folosesc pseudonime. Identitatea și proprietatea vehiculului nu sunt verificate. Raportarea, ascunderea și ștergerea mesajelor sunt disponibile. Accesul este dezactivat implicit pe server.
- **Fișierul HTML local** include motorul OCR pentru limba română și clipurile. Cluburile și Duo au fost verificate într-un mediu local cu server separat. Chatul AI necesită o adresă HTTPS configurată. Calendarul rămâne disponibil fără notificări push. Hărțile deschid o căutare în Google Maps, iar rezultatele depind de locația disponibilă acolo.

## Verificări tehnice

Din rădăcina proiectului, cu Node 22.19 sau mai recent, Python 3, Playwright, Chromium și Pillow instalate, următoarele comenzi rulează testele fără publicare.

```bash
(cd worker && npm ci && npm test && npm run test:integrare)
python3 teste/test_club.py
(cd teste && python3 test_app.py && python3 test_telefon.py && python3 buget_performanta.py)
python3 teste/test_maestro.py
(cd mobil && npm ci && npm test && npm run pregateste && python3 ../teste/test_android_bridge.py)
```

Motorul Tesseract și datele pentru română provin din pachetele fixate în fișierele lock. Scriptul `scripts/ocr.mjs` generează `app/ocr/engine.js` la instalarea dependențelor Worker sau la pregătirea proiectului mobil. La prima scanare în varianta web, motorul se încarcă de pe aceeași origine. Clipurile web se încarcă la cerere. Fișierele HTML autonome includ aceste resurse. Pentru regenerarea opțională a clipurilor, `scripts/clipuri.py` folosește Chromium și FFmpeg cu VP9.

Progresul jocului este local, iar confirmările victoriilor Duo sunt declarate de client. Această etapă este pentru testare, fără premii în bani sau clasament competitiv verificat. La o eventuală lansare trebuie evaluate separat moderarea, autentificarea, compatibilitatea telefoanelor și datele operatorului din informarea de confidențialitate.
