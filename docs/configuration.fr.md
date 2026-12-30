# Référence de configuration

[English](configuration.md) | **Français**

La configuration est chargée depuis `/config/config.json`. Les variables d’environnement
surchargent les valeurs JSON pour les réglages pris en charge. La configuration est lue au
démarrage — redémarrez le conteneur après modification. 
## Exemple complet `config.json`

```json
{
  "mqtt": {
    "host": "",
    "port": 1883,
    "username": "",
    "password": "",
    "qos": 1,
    "keepalive": 30,
    "clean_session": 1,
    "retained_online": 1,
    "tls_enabled": 0,
    "cafile": "",
    "certfile": "",
    "keyfile": "",
    "keypass": "",
    "prefix": "chrishansentech",
    "instance": "default"
  },
  "ssh": {
    "host": "",
    "port": 22,
    "username": "ubnt",
    "password_env": "UNIFI_PROTECT_RECOVERY_CODE"
  },
  "unifi": {
    "apply_method": "ipc"
  }
}
```

## Section MQTT

| Clé | Env | Défaut | Description |
|---|---|---|---|
| `mqtt.host` | `MQTT_HOST` | `localhost` | Hôte/IP du broker. `localhost` désigne le conteneur ; utilisez une IP LAN ou un nom de service Docker comme `mqtt`. |
| `mqtt.port` | `MQTT_PORT` | `1883` | Port du broker (`1883` sans TLS, `8883` TLS). |
| `mqtt.username` | `MQTT_USERNAME` | vide | Utilisateur du broker. |
| `mqtt.password` | `MQTT_PASSWORD` | vide | Mot de passe du broker (préférer la variable d’env). |
| `mqtt.qos` | `MQTT_QOS` | `1` | QoS des messages publiés/souscrits (0–2). |
| `mqtt.keepalive` | `MQTT_KEEPALIVE` | `30` | Intervalle keepalive en secondes. |
| `mqtt.clean_session` | `MQTT_CLEAN_SESSION` | `1` | `1` session propre, `0` session persistante. |
| `mqtt.retained_online` | `MQTT_RETAINED_ONLINE` | `1` | Publie la disponibilité en retenu pour que HA voie le bon état après redémarrage. |
| `mqtt.tls_enabled` | `MQTT_TLS_ENABLED` | `0` | Active TLS (`ssl://` au lieu de `tcp://`). |
| `mqtt.cafile` | `MQTT_CAFILE` | vide | Chemin du certificat CA (obligatoire si TLS activé). |
| `mqtt.certfile` | `MQTT_CERTFILE` | vide | Chemin du certificat client (mTLS). |
| `mqtt.keyfile` | `MQTT_KEYFILE` | vide | Chemin de la clé privée client (mTLS, PEM non chiffré). |
| `mqtt.keypass` | `MQTT_KEYPASS` | vide | Passphrase de la clé (non supportée par rustls, avertissement). |
| `mqtt.prefix` | `MQTT_PREFIX` | `chrishansentech` | Préfixe de base des topics MQTT. |
| `mqtt.instance` | `MQTT_INSTANCE` | `default` | Nom d’instance (topics, client ID, appareil/unique IDs HA). |

Structure de base des topics :

```
<prefix>/doorbell-mqtt/<instance>/...
```

### Multi-carillons (`mqtt.instance`)

Lancez un conteneur par carillon avec des instances différentes :

```
MQTT_INSTANCE=front_door
MQTT_INSTANCE=back_door
```

Chaque instance apparaît comme un appareil séparé dans Home Assistant. Le nom affiché est
généré depuis l’instance (`front_door` → `Front Door`), ex. `Unifi G4 Doorbell manager (Front Door)`.
Changer `mqtt.instance` après installation crée un nouvel appareil HA.

## Section SSH

| Clé | Env | Défaut | Description |
|---|---|---|---|
| `ssh.host` | `SSH_HOST` | `localhost` | IP/nom d’hôte du carillon. |
| `ssh.port` | `SSH_PORT` | `22` | Port SSH du carillon. |
| `ssh.username` | `SSH_USERNAME` | `ubnt` | Utilisateur SSH du carillon. |
| `ssh.password_env` | — | `UNIFI_PROTECT_RECOVERY_CODE` | **Nom** de la variable d’env contenant le mot de passe. |

Le mot de passe SSH est le **code de récupération UniFi Protect** du carillon : UniFi Protect →
sélectionner le G4 Doorbell Pro → Settings → **Manual Recovery** (ou Settings → System →
Advanced selon la version). Il peut être saisi dans l’interface web (**⚙ Réglages → Code de
récupération**), qui l’enregistre dans `/config/secrets.env` (droits `0600`), ou par variable
d’environnement :

```bash
-e UNIFI_PROTECT_RECOVERY_CODE="your_recovery_code"
```

## Section UniFi

### `unifi.apply_method`

Env : `UNIF_APPLY_METHOD`  
Valeurs : `ipc` (recommandé, défaut sur les nouvelles installations) ou `legacy`.

| Méthode | Fonctionnement | Temps typique |
|---|---|---|
| `ipc` | Envoie les assets et les messages IPC JSON (`ChangeLcmGuiSettings`, `ChangeSoundLedSettings`) via `ubnt_ipc_cli` ; aucun redémarrage de processus. | < 2 s |
| `legacy` | Télécharge les `.conf`, les modifie, les renvoie et redémarre `ubnt_lcm_gui` / `ubnt_sounds_leds`. | ~30 s |

En cas de mise à jour depuis une version antérieure à v0.2.0 sans section `unifi`, le service
utilise `legacy` pour préserver l’ancien comportement. `UNIF_APPLY_METHOD` force toujours la
valeur.

## Interface web

Interface web intégrée servie sur le port **8080** par défaut (aucune authentification — gardez
la sur un réseau de confiance, ne l’exposez pas publiquement).

| Variable | Défaut | Description |
|---|---|---|
| `DOORBELL_WEB_ENABLED` | `1` | Mettre à `0` pour désactiver l’interface web. |
| `DOORBELL_WEB_BIND` | `0.0.0.0` | Adresse d’écoute (`127.0.0.1` pour localhost seulement). |
| `DOORBELL_WEB_PORT` | `8080` | Port TCP de l’interface. |

L’interface propose :

- **Barre de profil** : sélection (applique immédiatement le profil choisi au carillon),
  création `+`, **Lire le carillon** (nouveau profil depuis l’état live IPC), renommage,
  suppression, import/export de paquets `.carillon`, badge de statut de synchro.
- **Carte Image** : aperçu animé, envoi d’une planche PNG (240×N px), outil **Préparer une
  image** (image/vidéo → frames 240×240, réduction auto du nombre de frames et de la taille
  sous 1 Mio, max 60 frames), slider de durée d’affichage.
- **Carte Sonnerie** : écoute navigateur, envoi OGG/WAV, slider de volume global.
- **Enregistrer** (local) et **Synchroniser avec le carillon** (enregistre les modifications
  + applique).
- **⚙ Réglages** : réglages MQTT essentiels, adresse/SSH du carillon, code de récupération,
  méthode d’application, et la **clé API Giphy** optionnelle utilisée par la banque GIF de
  *Préparer une image* (`GIPHY_API_KEY` ou stockée dans `secrets.env`), et la clé API /
  client ID Freesound utilisés par la banque de sons de *Préparer un son*
  (`FREESOUND_API_KEY` / `FREESOUND_CLIENT_ID` ou stockés dans `secrets.env`). Les secrets
  sont stockés uniquement dans `/config/secrets.env` (mode `0600`) et ne sont jamais renvoyés
  par l’API (`/api/bootstrap` les omet) ; les champs mot de passe restent vides et laisser
  vide conserve le secret existant. Redémarrage du conteneur requis pour appliquer
  MQTT/réseau.
- **5 langues** : français, anglais, allemand, néerlandais, japonais (sélecteur de drapeaux en
  haut à droite, mémorisé dans le navigateur).

## Checklist rapide « que dois-je définir ? »

- `mqtt.host` (ou `MQTT_HOST`)
- `ssh.host` (ou `SSH_HOST`)
- `UNIFI_PROTECT_RECOVERY_CODE`
- rien d’autre pour une installation standard mono-carillon
