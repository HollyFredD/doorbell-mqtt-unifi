# Unifi G4 Doorbell manager

**English** · [Français](README.fr.md)

![CI](https://github.com/HollyFredD/doorbell-mqtt-unifi/actions/workflows/ci.yml/badge.svg?branch=main)

A lightweight Rust service (single Docker container) that lets you manage the **UniFi G4 Doorbell Pro** welcome screen and ringtone from a simple web UI or Home Assistant, fully locally over MQTT.

No cloud, no polling, no agent on the doorbell.

![Web interface](docs/images/ui-en.png)

## What it does

- **Profiles**: create, rename, delete, import/export (`.carillon` package) and store a welcome image + ringtone + settings.
- **Image tool**: pick an image, several images, an animated GIF or a MP4/WebM video → automatic resize to **240×240 per frame**, drag-to-pan/zoom crop preview, adaptive palette PNG compression and automatic frame-count reduction to stay within UniFi limits (horizontal PNG sprite, **≤ 1 MiB**, ≤ 60 frames).
- **Ringtone**: upload OGG/WAV or use **Prepare a sound** (MP3/WAV/OGG/M4A/FLAC → mono 16-bit WAV, auto sample-rate/trim under 1 MiB, peak normalization), listen in the browser, set a **global volume** shared by all profiles.
- **GIF library (Giphy)**: search or browse trending GIFs and load one directly into the image preparation tool (requires a free Giphy API key, set in ⚙ Settings or `GIPHY_API_KEY`).
- **Sound library (Freesound)**: search CC0 sound effects, preview them in the browser and load one into **Prepare a sound** (requires a free Freesound API key, set in ⚙ Settings or `FREESOUND_API_KEY`).
- **Read from doorbell**: pull the doorbell’s current live image/sound into a new profile.
- **Sync status**: shows whether a profile matches what is currently on the doorbell.
- **5 languages**: French, English, German, Dutch, Japanese (flags selector, top right).
- **Home Assistant**: only two entities — a **Profile** select (applies immediately) and a **Ringtone volume** number.
- **Multi-doorbell**: one container per doorbell, differentiated with `MQTT_INSTANCE`.

![Image preparation tool](docs/images/image-tool.png)

![Sound preparation tool](docs/images/sound-tool.png)

## How it works

```
Web UI (browser) ─┐
                  ├─► doorbell container ──SSH──► UniFi G4 Doorbell Pro
Home Assistant ───┘          │
      (MQTT)                 └── MQTT ──► broker
```

1. You build a profile locally in `/profiles/<name>/` (image, sound, `profile.json`).
2. When applied, the container uploads the assets to the doorbell over SSH and activates them (fast in-memory IPC by default).
3. Home Assistant discovers the device through MQTT and receives the two controls.

## Quick start (Docker)

Requirements: a UniFi G4 Doorbell Pro, its **UniFi Protect recovery code**, and an MQTT broker (e.g. Mosquitto).

```yaml
services:
  doorbell:
    image: ghcr.io/hollyfredd/doorbell-mqtt-unifi:latest
    container_name: doorbell-mqtt-unifi
    restart: unless-stopped
    ports:
      - "8080:8080"          # web interface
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

Start with `docker compose up -d`, then open **`http://<docker-host>:8080`**.

Configuration can also be done interactively in the container (MQTT broker, doorbell IP, recovery code, apply method):

```bash
docker exec -it doorbell-mqtt-unifi config
```

Optional environment variables: `MQTT_PORT` (1883), `MQTT_PREFIX` (`chrishansentech`), `MQTT_INSTANCE`, `SSH_HOST`, `SSH_PORT`, `UNIF_APPLY_METHOD` (`ipc`/`legacy`). Full reference: [docs/configuration.md](docs/configuration.md).

### Where to find the UniFi recovery code

The SSH password of the doorbell (`ubnt` user) is the doorbell's **UniFi Protect Recovery Code** — not your Ubiquiti account password.

1. Open **UniFi Protect** (web or mobile) and select your **G4 Doorbell Pro**.
2. Open the doorbell's **Settings** (⚙).
3. Go to **Manual Recovery** (some Protect versions: **Settings → System → Advanced**).
4. Copy the **Recovery Code**.

Provide it via the web UI (**⚙ Settings → Recovery code**), the interactive setup (`docker exec -it doorbell-mqtt-unifi config`), or the `UNIFI_PROTECT_RECOVERY_CODE` environment variable. The web UI/setup wizard saves it in `/config/secrets.env`.

Local build (instead of the published image):

```bash
docker build -t doorbell-mqtt-unifi:web .
```

## Home Assistant

The service uses **MQTT Discovery**. With the MQTT integration enabled in HA, a device **Unifi G4 Doorbell manager** appears automatically with only two controls:

| Entity | Type | Use |
|---|---|---|
| **Profil** | `select` | Lists every profile available in the web UI; selecting one applies it to the doorbell immediately |
| **Volume sonnerie** | `number` (0–100) | Global ringtone volume, applied immediately and kept across profile changes |

Example: switch profile automatically from a calendar/automation:

```yaml
actions:
  - action: select.select_option
    target:
      entity_id: select.doorbell_mqtt_unifi_doorbell_profile   # check your entity ID in HA
    data:
      option: "christmas"
```

Adjust the volume:

```yaml
actions:
  - action: number.set_value
    target:
      entity_id: number.doorbell_mqtt_unifi_doorbell_ring_volume
    data:
      value: 70
```

The profile list in HA is refreshed automatically when profiles are added, renamed, deleted or imported. See [docs/home-assistant.md](docs/home-assistant.md).

## Profiles and packages

A profile is a directory under `/profiles/<name>/`:

- `profile.json` — settings (display duration, frames, volume, loop, enabled…)
- a PNG sprite sheet (`240×240` per frame, horizontal, ≤ 1 MiB)
- an OGG or WAV ringtone (≤ 1 MiB)

Use **📦 Import / export** in the web UI to download the current profile as a single **`.carillon`** file or import one as a new profile. Details: [docs/profiles.md](docs/profiles.md).

![Import / export](docs/images/package.png)

## More

- [Configuration reference](docs/configuration.md)
- [Profiles & image constraints](docs/profiles.md)
- [Home Assistant integration](docs/home-assistant.md)
- [Getting started / troubleshooting](docs/getting-started.md)
- [Reading from doorbell & packages](docs/asset-download.md)
- [Release notes 1.1](docs/release-notes-1.1.md)

## License

MIT — see [LICENSE](LICENSE). This is a fork of ChrisHansenTech's Doorbell MQTT UniFi project, now maintained as **Unifi G4 Doorbell manager** (v1.1.2).
