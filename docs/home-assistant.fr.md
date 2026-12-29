# Intégration Home Assistant

[English](home-assistant.md) | **Français**

Le service crée un appareil Home Assistant via **MQTT Discovery** et n’expose que
**deux contrôles**, pensés pour des automatisations simples (par exemple changer de profil
selon un calendrier).

Nom de l’appareil : **Unifi G4 Doorbell manager** (ou **Unifi G4 Doorbell manager (<instance>)**).

| Entité | Type | Utilisation |
|---|---|---|
| **Profil** | `select` | Choisir un profil ; il est appliqué au carillon **immédiatement** |
| **Volume sonnerie** | `number` (0–100) | Volume global de la sonnerie, appliqué immédiatement |

Toutes les autres entités des anciennes versions (status, last error, validation, test,
download, sync, SFX, custom directory…) ne sont plus publiées, et leurs topics discovery
retenus sont effacés automatiquement à la connexion pour que Home Assistant les supprime.

# Profil (select)

**Entité :** `select.doorbell_mqtt_unifi_profile` avec `MQTT_INSTANCE=default`, ou
`select.doorbell_mqtt_unifi_<instance>_profile` sinon.  
**Topic d’état :** `<base>/profile/selected`  
**Topic de commande :** `<base>/cmd/profile_set`

Les options listent **tous les profils disponibles dans le service** (tous les dossiers
affichés dans l’interface web, ex. `standard`, `christmas`, `halloween`…). La liste est
republiée automatiquement quand un profil est créé, renommé, supprimé ou importé depuis
l’interface web.

Choisir une option envoie et applique immédiatement ce profil au carillon, puis publie le
profil sélectionné comme état.

Exemple d’automatisation :

```yaml
action:
  - action: select.select_option
    target:
      entity_id: select.doorbell_mqtt_unifi_doorbell_profile
    data:
      option: "christmas"
```

# Volume sonnerie (number)

**Entité :** `number.doorbell_mqtt_unifi_ring_volume` avec `MQTT_INSTANCE=default`, ou
`number.doorbell_mqtt_unifi_<instance>_ring_volume` sinon.  
**Topic d’état :** `<base>/ring_volume/state`  
**Topic de commande :** `<base>/cmd/ring_volume`  
**Plage :** 0–100 (pas de 1)

Ce volume est **global** : il est stocké dans `/config/state/ring_volume` et surcharge le
volume enregistré dans chaque profil à chaque application. Le modifier depuis Home Assistant
réapplique immédiatement le profil courant pour que le carillon prenne le nouveau volume
sans attendre le prochain changement de profil.

L’interface web affiche et modifie le même volume global.

```yaml
action:
  - action: number.set_value
    target:
      entity_id: number.doorbell_mqtt_unifi_doorbell_ring_volume
    data:
      value: 70
```

# Notion de profil et presets

- Un **profil** est un dossier local dans `/profiles/<nom>/` contenant `profile.json`, une
  animation PNG optionnelle et une sonnerie OGG/WAV optionnelle.
- **Le carillon lui-même ne connaît ni les profils ni les presets** : il reçoit uniquement
  l’animation, la sonnerie et les réglages courants via le service.
- Les **presets** sont uniquement un raccourci côté service défini dans `config.json`
  (`presets[]` associant un nom affiché à un dossier de profil). Ils servaient auparavant au
  sélecteur Home Assistant. Le sélecteur liste désormais directement tous les profils ; les
  presets restent pour la compatibilité et l’exemple de configuration.
