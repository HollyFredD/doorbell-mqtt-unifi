# Configuration Reference

**English** | [Français](configuration.fr.md)

Configuration is loaded from `/config/config.json`. Environment variables override JSON values
for supported settings. Configuration is read on startup — restart the container after changes.
`presets` cannot be set via environment variables.

## Full example `config.json`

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
  },
  "presets": [
    { "name": "Christmas", "directory": "christmas" },
    { "name": "New Years", "directory": "new_years" }
  ],
  "sfx": {
    "presets": [],
    "defaultVolume": 100
  }
}
```

## MQTT section

| Key | Env | Default | Description |
|---|---|---|---|
| `mqtt.host` | `MQTT_HOST` | `localhost` | Broker hostname/IP. `localhost` is the container itself; use a LAN IP or Docker service name such as `mqtt`. |
| `mqtt.port` | `MQTT_PORT` | `1883` | Broker port (`1883` plain, `8883` TLS). |
| `mqtt.username` | `MQTT_USERNAME` | empty | Broker username. |
| `mqtt.password` | `MQTT_PASSWORD` | empty | Broker password (prefer env variable). |
| `mqtt.qos` | `MQTT_QOS` | `1` | QoS for published/subscribed messages (0–2). |
| `mqtt.keepalive` | `MQTT_KEEPALIVE` | `30` | Keepalive interval in seconds. |
| `mqtt.clean_session` | `MQTT_CLEAN_SESSION` | `1` | `1` clean session, `0` persistent session. |
| `mqtt.retained_online` | `MQTT_RETAINED_ONLINE` | `1` | Publish availability as retained so HA sees state after restart. |
| `mqtt.tls_enabled` | `MQTT_TLS_ENABLED` | `0` | Enable TLS (`ssl://` vs `tcp://`). |
| `mqtt.cafile` | `MQTT_CAFILE` | empty | CA certificate path (required when TLS enabled). |
| `mqtt.certfile` | `MQTT_CERTFILE` | empty | Client certificate path (mTLS). |
| `mqtt.keyfile` | `MQTT_KEYFILE` | empty | Client private key path (mTLS, unencrypted PEM). |
| `mqtt.keypass` | `MQTT_KEYPASS` | empty | Private key passphrase (warned/not supported by rustls). |
| `mqtt.prefix` | `MQTT_PREFIX` | `chrishansentech` | Base prefix for all MQTT topics. |
| `mqtt.instance` | `MQTT_INSTANCE` | `default` | Instance name (topics, client ID, HA device/unique IDs). |

Topic base structure:

```
<prefix>/doorbell-mqtt/<instance>/...
```

### Multi-doorbell (`mqtt.instance`)

Run one container per doorbell with different instances:

```
MQTT_INSTANCE=front_door
MQTT_INSTANCE=back_door
```

Each instance appears as a separate device in Home Assistant. The display name is generated
from the instance (`front_door` → `Front Door`), e.g. `Unifi G4 Doorbell manager (Front Door)`.
Changing `mqtt.instance` after initial setup creates a new HA device.

## SSH section

| Key | Env | Default | Description |
|---|---|---|---|
| `ssh.host` | `SSH_HOST` | `localhost` | Doorbell IP/hostname. |
| `ssh.port` | `SSH_PORT` | `22` | Doorbell SSH port. |
| `ssh.username` | `SSH_USERNAME` | `ubnt` | Doorbell SSH user. |
| `ssh.password_env` | — | `UNIFI_PROTECT_RECOVERY_CODE` | **Name** of the env variable holding the password. |

The SSH password is the doorbell's **UniFi Protect Recovery Code**: UniFi Protect → select the
G4 Doorbell Pro → Settings → **Manual Recovery** (or Settings → System → Advanced depending on
the Protect version). It can be entered in the web UI (**⚙ Settings → Recovery code**), which
stores it in `/config/secrets.env` (mode `0600`), or via environment:

```bash
-e UNIFI_PROTECT_RECOVERY_CODE="your_recovery_code"
```

## UniFi section

### `unifi.apply_method`

Env: `UNIF_APPLY_METHOD`  
Values: `ipc` (recommended, default on new installs) or `legacy`.

| Method | How it works | Typical time |
|---|---|---|
| `ipc` | Uploads assets and IPC JSON payloads (`ChangeLcmGuiSettings`, `ChangeSoundLedSettings`) via `ubnt_ipc_cli`; no process restart. | < 2 s |
| `legacy` | Downloads `.conf` files, patches them, uploads and restarts `ubnt_lcm_gui` / `ubnt_sounds_leds`. | ~30 s |

If upgrading from a version before v0.2.0 with no `unifi` section, the service defaults to
`legacy` to preserve old behavior. `UNIF_APPLY_METHOD` always overrides it.

## Presets section

Presets are legacy service-side shortcuts mapping a display name to a profile directory:

```json
{ "name": "Christmas", "directory": "christmas" }
```

- `presets[].name` (required): display name, normalized case/space-insensitively and unique.
- `presets[].directory` (required): profile folder under `/profiles/`.

The Home Assistant selector now lists **all profiles** directly; presets remain only for
compatibility and for referencing profile folders in the config. Profiles referenced by a
preset cannot be renamed/deleted from the web UI until removed from the config.

## SFX section (legacy)

Ad-hoc sound playback (`playSound.sh`) can still be configured through `sfx.presets`:

```json
{
  "sfx": {
    "presets": [
      { "name": "Hello", "file": "hello.ogg", "volume": 100 },
      { "name": "Chime", "file": "chime.wav" }
    ],
    "defaultVolume": 75
  }
}
```

- `file`: filename under `/sounds` (`.ogg` or `.wav` only).
- `volume`: optional override (0–100); otherwise `defaultVolume` is used.
- `defaultVolume`: 0–100, default 100.

SFX entities are no longer exposed in Home Assistant; the backend endpoint
`POST /api/actions/sfx` remains available for troubleshooting.

## Web interface

Embedded web interface served on port **8080** by default (no authentication — keep it on a
trusted network, do not expose it publicly).

| Variable | Default | Description |
|---|---|---|
| `DOORBELL_WEB_ENABLED` | `1` | Set to `0` to disable the web interface. |
| `DOORBELL_WEB_BIND` | `0.0.0.0` | Address to bind (`127.0.0.1` for localhost only). |
| `DOORBELL_WEB_PORT` | `8080` | TCP port for the interface. |

The interface provides:

- **Profile bar**: select, create `+`, **Read doorbell** (new profile from live IPC state),
  rename, delete, import/export `.carillon` packages, sync status badge.
- **Image card**: animated preview, upload PNG sprite (240×N px), **Prepare an image** tool
  (image/video → 240×240 frames, auto frame count/size reduction under 1 MiB, max 60 frames),
  display duration slider.
- **Ringtone card**: browser preview, upload OGG/WAV, global volume slider.
- **Save** (local) and **Sync with doorbell** (save + apply).
- **⚙ Settings**: essential MQTT settings, doorbell address/SSH, recovery code (stored in
  `/config/secrets.env`), apply method. Restart container to apply.
- **5 languages**: French, English, German, Dutch, Japanese (flag selector top right,
  remembered in browser).

## Quick “what must I set?” checklist

- `mqtt.host` (or `MQTT_HOST`)
- `ssh.host` (or `SSH_HOST`)
- `UNIFI_PROTECT_RECOVERY_CODE`
- nothing else for a standard single-doorbell setup
