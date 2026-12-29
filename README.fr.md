# Unifi G4 Doorbell manager

[English](README.md) · **Français**

![CI](https://github.com/HollyFredD/doorbell-mqtt-unifi/actions/workflows/ci.yml/badge.svg?branch=main)

Un service Rust léger (un seul conteneur Docker) pour gérer l’écran d’accueil et la sonnerie du **UniFi G4 Doorbell Pro** depuis une interface web simple ou Home Assistant, entièrement en local via MQTT.

Pas de cloud, pas de polling, pas d’agent sur la sonnette.

![Interface web](docs/images/ui-fr.png)

## Ce que ça fait

- **Profils** : créer, renommer, supprimer, importer/exporter (fichier `.carillon`) et stocker une image d’accueil + une sonnerie + les réglages.
- **Outil image** : choisir une image, plusieurs images, un GIF animé ou une vidéo MP4/WebM → redimensionnement automatique en **240×240 par frame**, aperçu avec déplacement/zoom, compression PNG par palette adaptative et réduction automatique des frames pour respecter les limites UniFi (planche PNG horizontale, **≤ 1 Mo**, ≤ 60 frames).
- **Sonnerie** : charger un OGG/WAV ou utiliser **Préparer un son** (MP3/WAV/OGG/M4A/FLAC → WAV mono 16 bits, fréquence/troncature auto sous 1 Mo, normalisation du pic), écouter dans le navigateur, régler un **volume global** partagé par tous les profils.
- **Banque GIF (Giphy)** : rechercher ou parcourir les GIF tendances et en charger un directement dans l’outil de préparation d’image (clé API Giphy gratuite à renseigner dans ⚙ Réglages ou `GIPHY_API_KEY`).
- **Banque de sons (Freesound)** : rechercher des effets sonores CC0, les écouter dans le navigateur et en charger un dans **Préparer un son** (clé API Freesound gratuite à renseigner dans ⚙ Réglages ou `FREESOUND_API_KEY`).
- **Lire depuis le carillon** : récupérer l’image/sonnerie live actuelle du carillon dans un nouveau profil.
- **Statut de synchronisation** : indique si le profil correspond à ce qui est actuellement sur le carillon.
- **5 langues** : français, anglais, allemand, néerlandais, japonais (sélecteur de drapeaux en haut à droite).
- **Home Assistant** : seulement deux entités — un **select Profil** (applique immédiatement) et un **number Volume sonnerie**.
- **Multi-carillons** : un conteneur par carillon, différencié par `MQTT_INSTANCE`.

![Outil de préparation d’image](docs/images/image-tool-fr.png)

![Outil de préparation audio](docs/images/sound-tool-fr.png)

## Principe

```
Interface web ────┐
                  ├─► conteneur doorbell ──SSH──► UniFi G4 Doorbell Pro
Home Assistant ───┘          │
     (MQTT)                  └── MQTT ──► broker
```

1. Vous préparez un profil en local dans `/profiles/<nom>/` (image, son, `profile.json`).
2. À l’application, le conteneur envoie les fichiers au carillon en SSH et les active (IPC en mémoire par défaut, rapide).
3. Home Assistant découvre l’appareil via MQTT et reçoit les deux contrôles.

## Installation rapide (Docker)

Prérequis : un UniFi G4 Doorbell Pro, son **code de récupération UniFi Protect**, et un broker MQTT (ex. Mosquitto).

```yaml
services:
  doorbell:
    image: ghcr.io/hollyfredd/doorbell-mqtt-unifi:latest
    container_name: doorbell-mqtt-unifi
    restart: unless-stopped
    ports:
      - "8080:8080"          # interface web
    environment:
      - TZ=Europe/Paris
      - MQTT_HOST=mqtt
      - MQTT_USERNAME=hass
      - MQTT_PASSWORD=change-me
      - MQTT_INSTANCE=doorbell
      - UNIFI_PROTECT_RECOVERY_CODE=your-recovery-code
    volumes:
      - ./config:/config
      - ./profiles:/profiles
```

Lancez avec `docker compose up -d`, puis ouvrez **`http://<hôte-docker>:8080`**.

La configuration peut aussi se faire de manière interactive dans le conteneur (broker MQTT, IP du carillon, code de récupération, méthode d’application) :

```bash
docker exec -it doorbell-mqtt-unifi config
```

Variables d’environnement utiles : `MQTT_PORT` (1883), `MQTT_PREFIX`, `MQTT_INSTANCE`, `SSH_HOST`, `SSH_PORT`, `UNIF_APPLY_METHOD` (`ipc`/`legacy`). Référence complète : [docs/configuration.md](docs/configuration.fr.md).

### Où trouver le code de récupération UniFi

Le mot de passe SSH de la sonnette (utilisateur `ubnt`) est le **code de récupération (Recovery Code)** de la sonnette dans UniFi Protect — pas le mot de passe de votre compte Ubiquiti.

1. Ouvrez **UniFi Protect** (web ou mobile) et sélectionnez votre **G4 Doorbell Pro**.
2. Ouvrez les **Settings** (⚙) de la sonnette.
3. Allez dans **Manual Recovery** (selon la version de Protect : **Settings → System → Advanced**).
4. Copiez le **Recovery Code**.

Renseignez-le dans l’interface web (**⚙ Réglages → Code de récupération**), dans l’assistant (`docker exec -it doorbell-mqtt-unifi config`), ou via la variable d’environnement `UNIFI_PROTECT_RECOVERY_CODE`. L’UI/l’assistant l’enregistre dans `/config/secrets.env`.

Build local (au lieu de l’image publiée) :

```bash
docker build -t doorbell-mqtt-unifi:web .
```

## Home Assistant

Le service utilise **MQTT Discovery**. Avec l’intégration MQTT activée dans HA, un appareil **Unifi G4 Doorbell manager** apparaît automatiquement avec seulement deux contrôles :

| Entité | Type | Utilisation |
|---|---|---|
| **Profil** | `select` | Liste tous les profils disponibles dans l’interface web ; en choisir un l’applique immédiatement au carillon |
| **Volume sonnerie** | `number` (0–100) | Volume global de la sonnerie, appliqué immédiatement et conservé entre les changements de profil |

Exemple : changer de profil automatiquement (calendrier/automatisation) :

```yaml
actions:
  - action: select.select_option
    target:
      entity_id: select.doorbell_mqtt_unifi_doorbell_profile   # vérifiez l'entity ID dans HA
    data:
      option: "christmas"
```

Régler le volume :

```yaml
actions:
  - action: number.set_value
    target:
      entity_id: number.doorbell_mqtt_unifi_doorbell_ring_volume
    data:
      value: 70
```

La liste des profils dans HA est republiée automatiquement quand un profil est créé, renommé, supprimé ou importé. Voir [docs/home-assistant.md](docs/home-assistant.fr.md).

## Profils et paquets

Un profil est un dossier dans `/profiles/<nom>/` :

- `profile.json` — réglages (durée d’affichage, frames, volume, boucle, activé…)
- une planche PNG (`240×240` par frame, horizontale, ≤ 1 Mo)
- une sonnerie OGG ou WAV (≤ 1 Mo)

Utilisez **📦 Importer / exporter** dans l’interface web pour télécharger le profil courant dans un seul fichier **`.carillon`** ou en importer un comme nouveau profil. Détails : [docs/profiles.md](docs/profiles.fr.md).

![Importer / exporter](docs/images/package-fr.png)

## Pour aller plus loin

- [Référence de configuration](docs/configuration.fr.md)
- [Profils et contraintes d’image](docs/profiles.fr.md)
- [Intégration Home Assistant](docs/home-assistant.fr.md)
- [Prise en main / dépannage](docs/getting-started.fr.md)
- [Lecture carillon & paquets](docs/asset-download.fr.md)
- [Notes de version 1.1](docs/release-notes-1.1.fr.md)

## Licence

MIT — voir [LICENSE](LICENSE). Fork du projet Doorbell MQTT UniFi de ChrisHansenTech, maintenu sous le nom **Unifi G4 Doorbell manager** (v1.1.1).
