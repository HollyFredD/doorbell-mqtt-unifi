# Notes de version — v1.1.0

[English](release-notes-1.1.md) | **Français**

Publiée le 2026-12-29. Cette version met l'accent sur l'ergonomie, la préparation des
médias et la simplification de Home Assistant.

## Points clés

### Application renommée & interface web multilingue
- L'application s'appelle désormais **Unifi G4 Doorbell manager** (interface, appareil
  Home Assistant, documentation).
- Interface web disponible en **5 langues** : 🇫🇷 Français, 🇬🇧 English, 🇩🇪 Deutsch,
  🇳🇱 Nederlands, 🇯🇵 日本語 — sélecteur de drapeaux en haut à droite, langue du navigateur
  détectée automatiquement, choix mémorisé.
- Version et lien GitHub discrets en bas à gauche.

### Interface web simplifiée, centrée sur les profils
- Page unique : sélecteur de profil, badge de synchronisation, carte **Image de l’écran**,
  carte **Sonnerie**, **Enregistrer** / **Synchroniser avec le carillon**, modale de
  réglages.
- Créer, **renommer** et **supprimer** n'importe quel profil ; l'ancien système de
  **presets** a été entièrement supprimé (plus aucune protection sur renommage/suppression).
- Bouton **Lire le carillon** : récupère l'image/sonnerie live du carillon via IPC dans un
  nouveau profil.
- **Import / export** d'un profil en un seul paquet `.carillon` (réglages + image + son).
- Badge de statut (**Synchronisé** / **Non synchronisé**) comparant le profil local à
  l'état live.

### Outil de préparation d'image intelligent
- Applique automatiquement les contraintes UniFi G4 Doorbell Pro : planche PNG
  horizontale, **240 × 240 px par frame**, **≤ 1 Mio**, **≤ 60 frames**.
- Sources : image unique, plusieurs images (une frame chacune), **vidéo MP4/WebM/MOV**
  (extraction de frames), **GIF animé**.
- Nombre de frames suggéré selon la durée de la vidéo ; réduction automatique (frames
  réparties uniformément) si le PNG dépasse 1 Mio.
- **Encodeur PNG à palette indexée adaptative** dans le navigateur : fichiers beaucoup
  plus petits, beaucoup plus de frames conservées (ex. 20 frames ≈ 75 Ko au lieu de
  tomber à 5 frames).
- Aperçu avec **déplacement à la souris + zoom (1×–3×) + recentrage**.
- Options : cadrage (image entière + marges ou remplir/recadrer), couleur des marges,
  durée totale.

### Outil de préparation audio (nouveau)
- Importer MP3, WAV, OGG, M4A/AAC ou FLAC et convertir automatiquement en **WAV mono
  16 bits ≤ 1 Mio** prêt pour le carillon.
- Choix automatique de la fréquence d'échantillonnage (48/44,1/32/24/22,05/16/11,025/8 kHz)
  et troncature avec fondu si nécessaire pour tenir sous 1 Mio.
- **Normalisation du volume** (pic à 95 %) activée par défaut, aperçu navigateur.
- Mêmes limites et même badge de conformité que l'outil image.

### Simplification Home Assistant
- Seulement **deux entités** publiées via MQTT Discovery :
  - **Profil** (`select`) : liste **tous les profils** disponibles dans l'interface web ;
    en choisir un l'applique immédiatement au carillon. La liste est republiée
    automatiquement à chaque création, renommage, suppression ou import de profil.
  - **Volume sonnerie** (`number`, 0–100) : volume **global** indépendant des profils,
    appliqué immédiatement et modifiable aussi depuis l'interface web.
- Toutes les anciennes entités (status, last error, validation, test, download, sync, SFX,
  custom directory, presets) sont supprimées ; leurs topics discovery retenus sont effacés
  à la connexion pour que Home Assistant les retire.

### Qualité de code & maintenance
- Suppression du code mort/legacy : `/api/actions/*`, `/api/sounds*`, configuration SFX et
  volume `/sounds`, validation/hash d'état (et dépendance `sha2`), helpers et fixtures
  inutilisés.
- Assets web séparés en `web/style.css` et `web/app.js` (servis intégrés par le binaire).
- Erreurs API localisées via des clés de traduction (FR/EN/DE/NL/JA).
- **38 tests** dont de nouveaux tests d'intégration HTTP (assets statiques, CRUD profils,
  métadonnées, export/import, renommage/suppression, conflits localisés).
- CI enrichie : `cargo fmt --check` et `cargo clippy --all-targets -- -D warnings`.
- Documentation entièrement bilingue (EN/FR) avec captures rafraîchies ; récupération du
  code de récupération UniFi expliquée.

## Mise à jour depuis la 1.0.0

1. Reconstruire/recréer le conteneur (image locale `doorbell-mqtt-unifi:web` ou image
   GitHub). Les profils existants dans `/profiles` restent compatibles.
2. Le volume `/sounds` n'est plus utilisé et peut être retiré du compose.
3. Les anciennes clés `presets` / `sfx` de `config.json` sont ignorées et retirées à la
   prochaine sauvegarde.
4. Home Assistant retire automatiquement les entités obsolètes à la reconnexion ; seules
   **Profil** et **Volume sonnerie** restent.
5. L'interface web reste sans authentification : à garder sur un réseau de confiance / ne
   pas exposer publiquement.

## Limitations connues

- Le décodage GIF animé dépend de l'API navigateur `ImageDecoder` (Chromium/Chrome récent ;
  repli sur la première image fixe sinon).
- La conversion WAV est en mono 16 bits ; les enregistrements longs peuvent être tronqués
  après baisse de la fréquence pour tenir sous 1 Mio.
- L'interface web reste sans authentification par choix (non modifiée dans cette version).
