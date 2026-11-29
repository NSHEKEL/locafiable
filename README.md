# LocaFiable V2

Application Android (WebView natif + interface HTML/CSS/JS hors ligne, sans dépendance) pour louer, acheter, trouver un terrain ou une colocation en Côte d'Ivoire.

## Structure
- `web/` : interface (`styles.css`, `js/1-data.js` … `js/5-actions.js`). `python3 web/build.py` produit `web/dist/index.html` (fichier unique) et le copie dans `android/app/src/main/assets/www/`.
- `android/` : coque Android en Java (minSdk 24, targetSdk 34). Bouton retour, appels, WhatsApp, partage, sélecteur de photos, vibration, couleurs des barres système.

## Compiler l'APK
```bash
python3 web/build.py
cd android && ANDROID_HOME=<sdk> ./gradlew assembleRelease
# android/app/build/outputs/apk/release/app-release.apk
```

Données de démonstration stockées sur l'appareil (localStorage). Aucun serveur.
