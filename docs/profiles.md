# Profiles

**English** | [Français](profiles.fr.md)

A **profile** is a self-contained bundle: a welcome animation, a ringtone and their settings
(display duration, frame count, volume, loop). Profiles live under `/profiles/<name>/` and
are managed from the web interface.

# Folder contents

```
/profiles/<name>/
  profile.json
  <animation>.png
  <ringtone>.ogg | .wav
```

The filenames referenced in `profile.json` must exactly match the files in the folder.

# Example `profile.json`

```json
{
  "schemaVersion": 1,
  "welcome": {
    "enabled": true,
    "file": "christmas.png",
    "count": 57,
    "durationMs": 3240,
    "loop": true,
    "guiId": "WELCOME"
  },
  "ringButton": {
    "enabled": true,
    "file": "christmas.ogg",
    "repeatTimes": 1,
    "volume": 100,
    "soundStateName": "RING_BUTTON_PRESSED"
  }
}
```

# Welcome animation

Controls the animation shown on the doorbell screen.

## Constraints (UniFi G4 Doorbell Pro)

- **Horizontal PNG sprite sheet** (one row): each frame is **240 × 240 px**, so the image is
  `(240 × frame_count) × 240 px`.
- **File size ≤ 1,048,576 bytes (1 MiB)** (firmware `whitelist.cfg` limit).
- `welcome.count` must match the number of frames encoded in the image.
- `welcome.durationMs` is the **total** duration (distributed evenly across frames).
- `welcome.loop`: `true` loops continuously, `false` plays once.
- `welcome.guiId` must be `WELCOME`.

The web tool **Prepare an image** enforces all of this automatically: rescaling/cropping to
240×240 per frame (with drag/zoom centered crop), frame extraction from video or animated GIF,
adaptive palette PNG compression, preview, and automatic frame reduction (uniformly dropping
extra frames) to stay under 1 MiB (max 60 frames).

# Ringtone

Controls the sound played when the doorbell button is pressed.

- `ringButton.file`: `.ogg` (recommended) or `.wav`, ≤ 1 MiB.
- `ringButton.enabled`: `true` uploads and activates the sound; `false` leaves the doorbell
  sound untouched (it does **not** restore a firmware default; UniFi Protect does not expose
  one).
- `ringButton.repeatTimes`: number of repeats (`1` = once, `2` = twice…).
- `ringButton.volume`: 1–100 (the service's **global** volume overrides it when set).
- `ringButton.soundStateName` must be `RING_BUTTON_PRESSED`.

# Managing profiles in the web UI

- **`+`**: create a profile (name chosen by you).
- **⬇️ Read doorbell settings**: read the doorbell's live image and ringtone into a **new
  profile** (IPC mode only). The service uses `ubnt_ipc_cli` live state, not `.conf` files.
- **✏️ Rename**: rename the profile folder and its displayed name.
- **🗑️ Delete**: remove the profile and its files (the doorbell is not changed).
- **📦 Import / export**: export the selected profile as a single `.carillon` file (JSON with
  settings + base64 image/sound) and import it as a new profile.
- **GIF library**: inside *Prepare an image*, the **GIF library** panel searches/browses
  trending GIFs via Giphy (rating `g`) and loads the chosen GIF into the same pipeline.
- **Sound library**: inside *Prepare a sound*, the **Sound library** panel searches Freesound
  (CC0 by default, durations 0.1–20 s), previews sounds, and loads the chosen preview into
  the WAV conversion pipeline.
- **Sync status badge**: compares the selected profile with the doorbell's live state
  (**Synced** / **Not synced**). Status/Toggle check is IPC-only; in legacy mode the status is
  unavailable. The badge refreshes silently when the tab regains focus and every 30 seconds.
- **Profile selector**: choosing a profile applies it to the doorbell immediately (same as the
  Home Assistant select entity) and offers an **Undo** action in the toast; unsaved local edits
  of the profile being left are saved first. The browser remembers the selection, but on reload
  the doorbell's last applied profile is shown first.
- **Save** stores the current profile locally; **Sync with doorbell** saves and applies edits
  to the doorbell.

Limitations of reading from the doorbell: IPC apply method only; the live configuration is
read as-is (a disabled slot comes back disabled with no file); old unreferenced asset files
are left in place.

# Validation rules

- `profile.json` must exist and be valid JSON.
- Referenced files must exist in the same profile folder and pass format/size checks.
- Duplicate profile names are not allowed (folders are slugified).
