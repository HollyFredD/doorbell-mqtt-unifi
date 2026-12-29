# Prise en main

[English](getting-started.md) | **Français**

Ce guide déploie **Unifi G4 Doorbell manager** avec Docker.

## Prérequis

- **UniFi Protect G4 Doorbell Pro**
- Le **code de récupération (Recovery Code)** de la sonnette dans UniFi Protect
- Un broker MQTT (Mosquitto ou équivalent)
- Home Assistant avec l’intégration MQTT (optionnel mais recommandé)

### Où trouver le code de récupération UniFi Protect

Le service se connecte à la sonnette en SSH avec l’utilisateur `ubnt` ; son mot de passe
est le **Recovery Code** de la sonnette (pas le mot de passe de votre compte Ubiquiti).

1. Ouvrez **UniFi Protect** (web ou mobile) et sélectionnez votre **G4 Doorbell Pro**.
2. Ouvrez les **Settings** (⚙) de la sonnette.
3. Allez dans **Manual Recovery** (selon la version de Protect : **Settings → System → Advanced**).
4. Copiez le **Recovery Code**.

---

## Étape 1 : lancer le conteneur

```bash
docker run -d \
  --name doorbell-mqtt-unifi \
  --restart unless-stopped \
  -p 8080:8080 \
  -e UNIFI_PROTECT_RECOVERY_CODE=your_recovery_code \
  -v /path/to/doorbell-mqtt-unifi/config:/config \
  -v /path/to/doorbell-mqtt-unifi/profiles:/profiles \
  ghcr.io/hollyfredd/doorbell-mqtt-unifi:latest
```

Ou utilisez l’exemple `docker-compose.yml` du [README](../README.fr.md#installation-rapide-docker).

---

## Étape 2 : configurer

Tant que `mqtt.host`, `ssh.host` et le code de récupération ne sont pas définis, le conteneur
attend et affiche `Waiting for configuration`.

Au choix :

- lancer l’assistant interactif :

```bash
docker exec -it doorbell-mqtt-unifi config
```

- ou ouvrir l’interface web sur `http://<hôte-docker>:8080`, cliquer sur **⚙ Réglages** et
  renseigner le broker MQTT, l’adresse de la sonnette et le code de récupération.

Le code de récupération est enregistré dans `/config/secrets.env` (droits `0600`), sauf s’il
est fourni par l’environnement du conteneur.

Si le service tournait déjà, redémarrez le conteneur après configuration :

```bash
docker restart doorbell-mqtt-unifi
```

---

## Étape 3 : utiliser l’interface web

1. Ouvrez `http://<hôte-docker>:8080`.
2. Choisissez ou créez un profil (barre du haut, bouton `+`). Sélectionner un profil
   existant l’applique immédiatement au carillon.
3. Choisissez l’image (ou **Préparer une image** depuis une image / vidéo) et la sonnerie,
   ajustez la durée d’affichage et le volume.
4. Cliquez sur **Synchroniser avec le carillon** pour enregistrer et appliquer vos
   modifications.

Le badge indique si le profil est **Synchronisé** avec le carillon.

---

## Étape 4 : vérifier dans Home Assistant

Après redémarrage, l’appareil **Unifi G4 Doorbell manager** apparaît automatiquement via MQTT
Discovery avec deux contrôles :

- **Profil** (`select`) — choisir un profil, appliqué immédiatement
- **Volume sonnerie** (`number`) — volume global de la sonnerie

Voir [Home Assistant](home-assistant.fr.md) pour les détails et des exemples d’automatisation.
