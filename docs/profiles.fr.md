# Profils

[English](profiles.md) | **Français**

Un **profil** est un ensemble autonome : une animation d’accueil, une sonnerie et leurs
réglages (durée d’affichage, nombre de frames, volume, boucle). Les profils sont stockés dans
`/profiles/<nom>/` et gérés depuis l’interface web.

# Contenu du dossier

```
/profiles/<nom>/
  profile.json
  <animation>.png
  <sonnerie>.ogg | .wav
```

Les noms de fichiers référencés dans `profile.json` doivent correspondre exactement aux
fichiers présents dans le dossier.

# Exemple de `profile.json`

```json
{
  "schemaVersion": 1,
  "welcome": {
    "enabled": true,
    "file": "christmas.png",
    "count": 57,
    "durationMs": 3240,
    "loop": true,
    "guiId": "WELCOME"
  },
  "ringButton": {
    "enabled": true,
    "file": "christmas.ogg",
    "repeatTimes": 1,
    "volume": 100,
    "soundStateName": "RING_BUTTON_PRESSED"
  }
}
```

# Animation d’accueil

Contrôle l’animation affichée sur l’écran du carillon.

## Contraintes (UniFi G4 Doorbell Pro)

- **Planche PNG horizontale** (une seule ligne) : chaque frame fait **240 × 240 px**, donc
  l’image fait `(240 × nombre_de_frames) × 240 px`.
- **Taille ≤ 1 048 576 octets (1 Mio)** (limite `whitelist.cfg` du firmware).
- `welcome.count` doit correspondre au nombre de frames encodées dans l’image.
- `welcome.durationMs` est la durée **totale** (répartie uniformément entre les frames).
- `welcome.loop` : `true` boucle en continu, `false` joue une seule fois.
- `welcome.guiId` doit valoir `WELCOME`.

L’outil web **Préparer une image** applique tout cela automatiquement : redimensionnement /
recadrage en 240×240 par frame (recadrage déplaçable/zoomable), extraction de frames depuis une
vidéo ou un GIF animé, compression PNG par palette adaptative, aperçu, et réduction automatique
du nombre de frames (suppression uniforme des frames en trop) pour rester sous 1 Mio (max 60
frames).

# Sonnerie

Contrôle le son joué à l’appui sur le bouton du carillon.

- `ringButton.file` : `.ogg` (recommandé) ou `.wav`, ≤ 1 Mio.
- `ringButton.enabled` : `true` envoie et active le son ; `false` ne modifie pas le son du
  carillon (cela **ne restaure pas** de son par défaut firmware ; UniFi Protect n’en expose
  pas).
- `ringButton.repeatTimes` : nombre de répétitions (`1` = une fois, `2` = deux fois…).
- `ringButton.volume` : 1–100 (le **volume global** du service le remplace lorsqu’il est
  défini).
- `ringButton.soundStateName` doit valoir `RING_BUTTON_PRESSED`.

# Gestion des profils dans l’interface web

- **`+`** : créer un profil (nom choisi librement).
- **⬇️ Lire les infos du carillon** : récupère l’image et la sonnerie live du carillon dans un
  **nouveau profil** (mode IPC uniquement). Le service lit l’état live via `ubnt_ipc_cli`, pas
  les fichiers `.conf`.
- **✏️ Renommer** : renomme le dossier du profil et son nom affiché.
- **🗑️ Supprimer** : supprime le profil et ses fichiers (le carillon n’est pas modifié).
- **📦 Importer / exporter** : exporte le profil sélectionné dans un seul fichier `.carillon`
  (JSON avec réglages + image/son en base64) et l’importe comme nouveau profil.
- **Banque GIF** : dans *Préparer une image*, le panneau **Banque GIF** recherche/parcourt
  les GIF tendances via Giphy (rating `g`) et charge le GIF choisi dans le même pipeline.
- **Banque de sons** : dans *Préparer un son*, le panneau **Banque de sons** recherche sur
  Freesound (CC0 par défaut, durées 0,1–20 s), écoute les sons et charge l’aperçu choisi dans
  le pipeline de conversion WAV.
- **Badge de statut** : compare le profil sélectionné à l’état live du carillon
  (**Synchronisé** / **Non synchronisé**). Le statut dépend de l’IPC ; en mode legacy il est
  indisponible. Le badge se rafraîchit silencieusement au retour sur l’onglet et toutes les
  30 secondes.
- **Sélecteur de profil** : choisir un profil l’applique immédiatement au carillon (comme
  l’entité select de Home Assistant) et propose **Annuler** dans le toast ; les modifications
  locales non enregistrées du profil quitté sont d’abord sauvegardées. Le navigateur mémorise
  la sélection, mais au rechargement le dernier profil appliqué au carillon est affiché en
  priorité.
- **Enregistrer** sauvegarde le profil courant localement ; **Synchroniser avec le carillon**
  sauvegarde et envoie les modifications au carillon.

Limites de la lecture depuis le carillon : méthode d’application IPC uniquement ; la
configuration live est lue telle quelle (un emplacement désactivé revient désactivé sans
fichier) ; les anciens fichiers d’assets non référencés restent en place.

# Règles de validation

- `profile.json` doit exister et être un JSON valide.
- Les fichiers référencés doivent exister dans le même dossier et passer les contrôles de
  format/taille.
- Les noms de profils en double ne sont pas autorisés (les dossiers sont slugifiés).
