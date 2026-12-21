# BINGO Test pe Android

Prototip Capacitor pentru o singură mașină. Identificatorul provizoriu `ro.bingoai.garaj.test` este separat de o eventuală ediție de magazin. Android folosește profilul local al aplicației. Importul JSON poate transfera un profil din versiunea web.

## Verificare

- În directorul mobil, rulează `npm ci`, `npm test` și `npm run pregateste` cu Node 22.19 sau mai nou. Comanda generează proiectul Android din resursele aplicației web, înregistrează pluginurile și sincronizează proiectul cu Capacitor.
- După sincronizare, `python3 ../teste/test_android_bridge.py` verifică navigarea, permisiunea, programarea, anularea și exporturile printr-o interfață Android simulată în Chromium. Este necesar Playwright cu Chromium.
- Verificarea compilării folosește JDK 21, Android SDK 36 și Gradle Wrapper din șablonul Capacitor. Din directorul mobil rulează `npm run apk`. Proiectul de test și rezultatele compilării sunt ignorate de Git.
- Nu utiliza identificatorul de test ca decizie de lansare. Nu există date de semnare pentru distribuție sau acces la Google Play în proiect.

## Comportament

- Android folosește alarme locale, pe baza acelorași termene și calcule folosite pentru calendarul web. Nu se face abonare Web Push. Permisiunea se cere numai după alegerea activării în Setări.
- Se generează cel mult o alertă pe zi, cu mesaj generic. Ora este aproximativă. Manifestul solicită eliminarea permisiunilor de alarmă exactă adăugate de biblioteci. Dacă schimbi fusul orar, redeschide aplicația ca să actualizeze programul.
- Exporturile JSON și ICS se scriu în memoria cache privată, apoi se deschide meniul Android de partajare. Utilizatorul alege destinația. Exportul JSON poate conține VIN-ul și conversațiile.
- Chatul necesită adresa HTTPS completă și acceptarea originii aplicației Android de către server. Versiunea de test nu include date de autentificare.
- Verificările pe telefon rămân necesare pentru permisiuni, economie de baterie, primirea după repornire, partajarea efectivă și răspunsul serviciului AI real.

## Ecranele din mașină

Proiectul generează două variante de test. Modulul telefonului declară serviciul de puncte de interes pentru Android Auto. Modulul separat auto-os are punctul de intrare CarAppActivity pentru Android Automotive OS. Ambele folosesc aceeași clasă ServiceAuto. Unitatea multimedia trebuie să ofere o gazdă compatibilă și o aplicație de navigație. Un sistem Android obișnuit din bord nu devine Android Auto prin simpla instalare.

Pe mașină apar căutări pentru service, vulcanizare, benzinărie și încărcare. Serviciul deleagă căutarea navigatorului. Testul de compilare nu certifică acceptarea în magazin sau funcționarea pe o unitate reală. Următoarele verificări cer Desktop Head Unit, emulator Automotive OS și dispozitive fizice.
