# Getting Started

**English** | [Français](getting-started.fr.md)

This guide deploys **Unifi G4 Doorbell manager** with Docker.

## Requirements

- UniFi Protect **G4 Doorbell Pro**
- The doorbell's **UniFi Protect Recovery Code**
- An MQTT broker (Mosquitto or equivalent)
- Home Assistant with the MQTT integration (optional but recommended)

### Where to find the UniFi Protect Recovery Code

The service connects to the doorbell over SSH as user `ubnt`; its password is the doorbell's
**Recovery Code** (not your Ubiquiti account password).

1. Open **UniFi Protect** (web or mobile) and select your **G4 Doorbell Pro**.
2. Open the doorbell's **Settings** (gear icon).
3. Go to **Manual Recovery** (on some Protect versions: **Settings → System → Advanced**).
4. Copy the **Recovery Code**.

---

## Step 1: Run the container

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

Or use the `docker-compose.yml` example from the [README](../README.md#quick-start-docker).

---

## Step 2: Configure

Until `mqtt.host`, `ssh.host` and the recovery code are set, the container waits and logs
`Waiting for configuration`.

Either:

- run the interactive setup:

```bash
docker exec -it doorbell-mqtt-unifi config
```

- or open the web UI on `http://<docker-host>:8080`, click **⚙ Settings** and fill in the
  MQTT broker, doorbell address and recovery code.

The recovery code is saved in `/config/secrets.env` (mode `0600`), unless it is provided
through the container environment.

If the service was already running, restart the container after configuration:

```bash
docker restart doorbell-mqtt-unifi
```

---

## Step 3: Use the web interface

1. Open `http://<docker-host>:8080`.
2. Pick or create a profile (top bar, `+` button). Selecting an existing profile applies it
   to the doorbell immediately.
3. Choose the image (or **Prepare an image** from an image / video) and the ringtone,
   adjust display time and volume.
4. Click **Sync with doorbell** to save and apply your changes.

The badge shows whether the profile is **Synced** with the doorbell.

---

## Step 4: Verify in Home Assistant

After restart, the device **Unifi G4 Doorbell manager** appears automatically via MQTT
Discovery with two controls:

- **Profil** (`select`) — choose a profile, applied immediately
- **Volume sonnerie** (`number`) — global ringtone volume

See [Home Assistant](home-assistant.md) for details and automation examples.
