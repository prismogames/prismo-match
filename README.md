# Prismo Match – aplicația Android

Joc 3D de potrivire: alegi câte 3 obiecte magice identice din grămadă.

- `tools/prototip.html` – jocul, așa cum e în artifact (Claude)
- `tools/make_app.py` + `tools/native.js` – îl transformă în `www/index.html` (reclame AdMob, butonul Înapoi, sunet oprit în fundal)
- La fiecare push pe `main`, GitHub Actions construiește automat `.aab` (Google Play) și `.apk` (test pe telefon) la **Releases**.

Perioada de testare: reclame de test Google (`TESTING:true` în `tools/native.js`).
