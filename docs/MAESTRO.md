# BINGO AI 0.7.7 · Garaj, jurnal și medalii

## Pornește de pe telefon

Deschide `BINGO-AI-0.7.7.html` în Chrome. Fișierul include interfața, fotografiile din catalog, clipurile și OCR în română. Nu necesită instalare.

Dacă folosești deja o versiune pe telefon, exportă datele JSON din Setări înainte să schimbi fișierul. Android poate izola stocarea celor două fișiere. Dacă profilul nu reapare în versiunea nouă, importă copia JSON din Setări. Fotografia personală se alege din nou din galerie dacă ai schimbat spațiul de stocare.

## Profilul auto

Completează marca, modelul, anul și kilometrajul. Dacă știi generația și culoarea, completează-le înainte de salvare. Câmpurile text se transformă automat în majuscule. La anii de tranziție între generații, specifică generația. Pentru Passat, scrie generația în Model sau în Generație. Pentru break, alege caroseria din detaliile suplimentare.

Catalogul conține 30 de fotografii de referință din Wikimedia Commons. Acoperă variante Volvo XC60 și Volkswagen Passat B7, B8 și B9, inclusiv negru, alb și gri pentru fiecare dintre cele trei generații Passat. Fotografiile păstrează proporțiile originale. Fundalul, echiparea și nuanța pot diferi de mașina ta. Apasă pe autor pentru pagina sursă sau pe licență pentru condiții. Atribuirile sunt și în `app/fotografii.js`.

Dacă lipsește o potrivire, la salvare aplicația poate căuta o sugestie pe Wikimedia Commons. Verifică fotografia sugerată. Poți dezactiva căutarea din profil. Ultima miniatură descărcată cu succes poate fi păstrată pentru următoarea deschidere. Butonul **Google Imagini** deschide o căutare completată automat. Poți adăuga fotografia ta chiar în profil. În Garaj, **Fotografia mea** oferă camera și galeria.

Marca, modelul și anul identifică jurnalul local și termenele. Mașinile cu aceeași combinație au același jurnal. Schimbarea culorii sau a majusculelor păstrează progresul. La schimbarea profilului verifică termenele și notificările și actualizează orice calendar exportat.

## Cum se obțin punctele

Apasă **Lucrare** în Garaj sau **Înregistrează o lucrare** la Revizii. Completează data, kilometrajul și, dacă dorești, costul. Scanează facturile de service la Revizii și confirmă datele înainte de a le salva. O factură confirmată este înregistrată ca revizie sau schimb de ulei. Verifică jurnalul înainte de a introduce manual aceleași lucrări.

| Intervenție | XP | Bonus |
| --- | ---: | --- |
| Piesă montată | 25 | — |
| Modificare | 20 | — |
| Schimb de ulei | 40 | 20 XP dacă ai avansat față de ultimul schimb, în intervalul configurat |
| Revizie | 40 | 20 XP la respectarea datei anterioare, o dată pentru acel termen |

Programarea unei revizii, chatul, vizionările și editarea kilometrajului nu aduc puncte. Punctajul anterior din joc rămâne în copia de date, separat de clasamentul lucrărilor. **Jurnal** afișează intervențiile, iar **Săptămâna mea** compară activitatea pe zile. Un jurnal păstrează cel mult 1.000 de lucrări. Verifică datele înainte de confirmare.

## Medalii și acces Plus

Apasă pe medalie în colțul de sus al Garajului. Fiecare 100 XP aduce o insignă nouă până la nivelul 10. Poți continua să aduni puncte pentru dueluri și după acest nivel. Din avatar poți alege trei insigne pentru mesajele viitoare din Club.

| Nivel | Prag XP | Medalie | Perioadă de probă la intrarea în treaptă |
| --- | ---: | --- | --- |
| 1 | 0 | Bronz | — |
| 2–3 | 100 | Argint | 24 de ore |
| 4–6 | 300 | Aur | 7 zile |
| 7–9 | 600 | Platină | 14 zile |
| 10 | 900 | Diamant | 30 de zile |

Activează perioada din **Medaliile mele**. În Jurnal apar analiza cheltuielilor pe categorii și exportul CSV. Perioadele se pot cumula și se folosesc o singură dată pe treaptă pentru profilul respectiv. Accesul este un test local, fără plăți, cont de abonat sau prelungirea vreunui abonament din Google Play. Înainte de monetizare, acordarea accesului și validarea punctajelor trebuie mutate pe server.

## Duel și clipuri

- **Duel** generează un cod care include doar XP și numărul lucrărilor. Copiază codul și schimbă-l cu un prieten. Introdu codul lui pentru comparația offline. Aceste coduri sunt declarative și nu pot acorda XP.
- **Club** oferă un duel online cu invitație pe același model. Fiecare trimite voluntar scorul actualizat. Scorurile se înlocuiesc la retrimitere. Duelul expiră la șapte zile de la creare. Clubul necesită server configurat, nu este disponibil în fișierul HTML local și rămâne dezactivat implicit pe Worker.
- **Clipuri** deschide un flux vertical cu zece lecții. [Atelierul 3D](ATELIER.md) adaugă lecția de 40 de secunde despre un injector cu solenoid la cele nouă animații scurte. Glisează în sus sau apasă săgeata. Aprecierile, vizionările complete și comenzile „Mai rar” ajustează ordinea pe dispozitiv. Legăturile YouTube necesită internet. Animațiile sunt explicații de principiu. Verifică instrucțiunile de montaj ale producătorului pentru piesa ta.

## Verificări tehnice

Din rădăcina proiectului, cu Node 22.19 sau mai recent, Python 3, Playwright, Chromium și Pillow instalate, rulează comenzile de mai jos.

```bash
(cd worker && npm ci && npm test && npm run test:integrare)
python3 teste/test_club.py
(cd teste && python3 test_app.py && python3 test_telefon.py && python3 buget_performanta.py)
python3 teste/test_maestro.py
python3 teste/test_atelier.py
python3 teste/test_fotografii.py
(cd mobil && npm ci && npm test && npm run pregateste && python3 ../teste/test_android_bridge.py)
```

Motorul OCR se construiește prin `scripts/ocr.mjs` din dependențele fixate în proiect. Scripturile `scripts/clipuri.py` și `scripts/lectie.py` folosesc Chromium și FFmpeg pentru lecțiile scurte și filmul 3D. Denumirile fișierelor video sunt păstrate pentru compatibilitate. Scriptul `scripts/telefon.py` generează un fișier autonom în afara aplicației și a arhivei.
