# Home Assistant Integration

The service creates a Home Assistant device through **MQTT Discovery** and exposes
only **two controls**, designed for simple automations (for example a calendar-based
profile schedule):

| Entity | Type | Purpose |
|---|---|---|
| **Profil** | `select` | Pick a profile; it is applied to the doorbell **immediately** |
| **Volume sonnerie** | `number` (0–100) | Global ringtone volume, applied immediately to the doorbell |

All other entities from older versions (status, last error, validation, test,
download, sync, SFX, custom directory…) are no longer published, and their retained
discovery topics are cleared automatically on connect so Home Assistant removes them.

Device name: `UniFi Doorbell MQTT Service` (or `UniFi Doorbell MQTT Service (<instance>)`).

# Profil (select)

**Entity:** `select.doorbell_mqtt_unifi_profile` (per instance suffix)  
**State topic:** `<base>/profile/selected`  
**Command topic:** `<base>/cmd/profile_set`

Options list **every profile available in the service** (all profile directories
shown in the web interface, e.g. `standard`, `christmas`, `halloween`…). The list is
republished automatically when profiles are created, renamed, deleted or imported
from the web interface.

Selecting an option uploads and applies that profile to the doorbell immediately,
then publishes the selected profile as state.

Example automation (calendar-driven):

```yaml
action:
  - action: select.select_option
    target:
      entity_id: select.doorbell_mqtt_unifi_profile
    data:
      option: "christmas"
```

# Volume sonnerie (number)

**Entity:** `number.doorbell_mqtt_unifi_ring_volume` (per instance suffix)  
**State topic:** `<base>/ring_volume/state`  
**Command topic:** `<base>/cmd/ring_volume`  
**Range:** 0–100 (step 1)

This volume is **global**: it is stored in `/config/state/ring_volume` and overrides the
volume stored in each profile whenever a profile is applied. Changing it from Home
Assistant also re-applies the current profile immediately so the doorbell reflects the
new volume without waiting for the next profile change.

The web interface shows and edits the same global volume.

# Profile concept and presets

- A **profile** is a local directory under `/profiles/<name>/` containing
  `profile.json`, an optional PNG animation and an optional OGG/WAV ringtone.
- The **doorbell itself has no notion of profiles or presets**: it only receives the
  current animation, ringtone and settings via the service.
- **Presets** are only a service-side shortcut defined in `config.json` (`presets[]`
  mapping a display name to a profile directory). They were previously used for the
  Home Assistant selector. The Home Assistant selector now lists all profiles directly;
  presets remain only for legacy compatibility and for the config example.
