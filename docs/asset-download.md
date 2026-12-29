# Reading from the doorbell & asset snapshots

**English** | [Français](asset-download.fr.md)

## Read the doorbell's current setup into a new profile

In the web interface, the **⬇️ button** (next to `+`) reads the **live** configuration from
the UniFi G4 Doorbell Pro and creates a **new profile** containing it.

How it works:

1. The live configuration is read over IPC (`ubnt_ipc_cli`) — the same source used for the
   sync status badge, not the persistent `.conf` files.
2. The active `WELCOME` animation and `RING_BUTTON_PRESSED` sound are mapped into a profile.
3. The referenced assets are downloaded over SSH:
   - animation: `/etc/persistent/lcm/animation/<file>.anim` → `<profile>/<file>`
   - sound: `/etc/persistent/sounds/<file>` → `<profile>/<file>`
4. `profile.json` and assets are written in the new profile folder.

The new profile appears in the selector and its badge shows **Synced** because it matches the
doorbell. IPC apply method is required; in legacy mode the feature is unavailable.

## How UniFi Protect stores uploaded media

When media is configured in the UniFi Protect app:

- JPEG/PNG/GIF animations are converted internally into a **PNG sprite sheet**
- MP3 or recorded audio is converted into an **OGG file**

The doorbell only stores the firmware-converted versions; the service downloads those.

## Profile packages (`.carillon`)

The **📦 Import / export** button lets you:

- **Export** the selected profile as a single `<profile>.carillon` file (JSON containing
  `profile.json` settings + base64-encoded image and sound).
- **Import** a `.carillon` file as a **new profile** (name chosen at import). Format, file
  names, size (≤ 1 MiB per asset), magic bytes and profile/asset consistency are validated.

This is the simplest way to back up or share a complete profile (image + ringtone + volume
and animation settings).

## Legacy asset download endpoint

The old snapshot action (download assets into `/profiles/downloads/YYYYMMDD_HHMMSS`, or
`/profiles/partial/...` on failure, with the `.conf` files for reference) is still available
via `POST /api/actions/download` for troubleshooting. Normal use should prefer **Read from
doorbell** (creates a ready-to-use profile) or **Export** (`.carillon` package).
