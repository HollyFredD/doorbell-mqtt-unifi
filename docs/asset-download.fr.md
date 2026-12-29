# Lecture depuis le carillon & instantanés d’assets

[English](asset-download.md) | **Français**

## Lire la configuration actuelle du carillon dans un nouveau profil

Dans l’interface web, le **bouton ⬇️** (à côté de `+`) lit la configuration **live** du
UniFi G4 Doorbell Pro et crée un **nouveau profil** contenant celle-ci.

Fonctionnement :

1. La configuration live est lue via IPC (`ubnt_ipc_cli`) — la même source que le badge de
   statut, pas les fichiers `.conf` persistants.
2. L’animation `WELCOME` et le son `RING_BUTTON_PRESSED` actifs sont mappés dans un profil.
3. Les fichiers référencés sont téléchargés en SSH :
   - animation : `/etc/persistent/lcm/animation/<fichier>.anim` → `<profil>/<fichier>`
   - son : `/etc/persistent/sounds/<fichier>` → `<profil>/<fichier>`
4. `profile.json` et les assets sont écrits dans le dossier du nouveau profil.

Le nouveau profil apparaît dans le sélecteur avec le badge **Synchronisé** puisqu’il
correspond au carillon. La méthode d’application IPC est requise ; en mode legacy la fonction
est indisponible.

## Comment UniFi Protect stocke les médias envoyés

Quand un média est configuré dans l’application UniFi Protect :

- les animations JPEG/PNG/GIF sont converties en interne en **planche PNG** (sprite sheet)
- les MP3 ou audios enregistrés sont convertis en **fichier OGG**

Le carillon ne stocke que les versions converties par le firmware ; le service télécharge
celles-ci.

## Paquets de profil (`.carillon`)

Le bouton **📦 Importer / exporter** permet de :

- **Exporter** le profil sélectionné dans un seul fichier `<profil>.carillon` (JSON contenant
  les réglages de `profile.json` + l’image et le son encodés en base64).
- **Importer** un fichier `.carillon` comme **nouveau profil** (nom choisi à l’import). Le
  format, les noms de fichiers, la taille (≤ 1 Mio par asset), les magic bytes et la
  cohérence profil/assets sont validés.

C’est le moyen le plus simple de sauvegarder ou partager un profil complet (image + sonnerie
+ réglages de volume et d’animation).

## Ancien endpoint de téléchargement d’assets

L’ancienne action d’instantané (téléchargement dans `/profiles/downloads/YYYYMMDD_HHMMSS`,
ou `/profiles/partial/...` en cas d’échec, avec les fichiers `.conf` de référence) reste
disponible via `POST /api/actions/download` pour le dépannage. En usage normal, préférez
**Lire le carillon** (crée un profil prêt à l’emploi) ou **Exporter** (paquet `.carillon`).
