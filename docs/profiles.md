# Profiles

Profiles define the animation and sound assets that are uploaded to the UniFi G4 Doorbell Pro.

Each profile is a directory containing a `profile.json` file and the associated media assets.

Profiles live under:

```
/profiles/<profile-directory>/
```

The `<profile-directory>` must match the `directory` value configured in `config.json` under the `presets` section.

# Required Files

Each profile directory must contain:

- `profile.json`    
- One animation file (`.png`)
- One sound file (`.ogg` or `.wav`)

The filenames referenced in `profile.json` must exactly match the files present in the profile directory.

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

# Schema

## schemaVersion

Current version: `1`

Used to support future profile format changes. Profiles must match the supported schema version.

# Welcome Animation

Controls the animation shown on the doorbell display.

## welcome.enabled

- `true` → Upload and activate the custom animation.
- `false` → Remove the custom animation entry from the doorbell configuration.

When disabled, the doorbell falls back to its firmware default behavior.

## welcome.file

Name of the animation file in the profile directory.

Must be a `.png` file.

The PNG must be formatted correctly for the doorbell: a **horizontal sprite sheet**
(one row) where each frame is **240×240 px**, so the image is
`(240 × frame_count) × 240 px`. The file size must be **1,048,576 bytes (1 MiB) or
less** (doorbell `whitelist.cfg` / upload limit).

## welcome.count

Number of frames in the animation.

This must match the number of frames encoded in the PNG sprite sheet.

Incorrect values may result in playback glitches. The web image tool caps at
60 frames and automatically reduces the number of frames (uniformly dropping extra
frames) when the generated PNG would exceed 1 MiB.

## welcome.durationMs

Total animation duration in milliseconds (not per-frame).

The device distributes this time evenly across all frames.

Example:

- `3240` with 57 frames ≈ 17.6 FPS  
- `1900` with 57 frames ≈ 30 FPS  

To calculate a target frame rate:

totalDurationMs = (frameCount ÷ targetFPS) × 1000

Lower values increase animation speed.

## welcome.loop

- `true` → Animation loops continuously.    
- `false` → Animation plays once.

## welcome.guiId

GUI identifier used internally by the doorbell firmware.

This needs to be `WELCOME`

# Ring Button Sound

Controls the sound played when the doorbell button is pressed.

## ringButton.enabled

- `true` → Upload and activate custom ring sound.
- `false` → No sound configuration is modified.

Important:  
Disabling this does **not** restore a firmware default sound. The previously configured sound remains active.

UniFi Protect does not expose a true firmware default ring sound state.

## ringButton.file

Name of the audio file in the profile directory.

Supported formats:

- `.ogg` (recommended)    
- `.wav`

## ringButton.repeatTimes

Number of times the sound should repeat when triggered.

Example:

- `1` = play once    
- `2` = play twice

## ringButton.volume

Playback volume percentage.

Range:

- `1–100`
    
Actual perceived volume depends on doorbell hardware and firmware behavior.

## ringButton.soundStateName

Internal firmware state name for the sound trigger.

Must be set to `RING_BUTTON_PRESSED`

# Validation Rules

- `profile.json` must exist.
- All referenced files must exist in the same profile directory.
- Duplicate preset names are not allowed (enforced at config level).
- Missing required fields may cause profile load or upload failure.

# Synchronisation (Récupérer depuis la sonnette)

Applying a profile is a one-way **push** (local → doorbell). Since this release, the
service also supports the reverse direction: **pulling** the profile that is currently
configured on the doorbell back into a local profile directory, so both sides can be
kept in sync.

## How a pull works

When a pull runs for a named profile (e.g. `halloween`):

1. The doorbell's **live** configuration is read over IPC
   (`customAnimations` + `customSounds`), the same source used by *Validate profile* —
   not the persistent `.conf` files.
2. The `WELCOME` animation and `RING_BUTTON_PRESSED` sound are mapped into a local
   `Profile`.
3. The referenced asset files are downloaded:
   - animation → `/etc/persistent/lcm/animation/<file>.anim` → `<profile>/<file>`
   - sound → `/etc/persistent/sounds/<file>` → `<profile>/<file>`
4. `profile.json` is rewritten and the assets are placed in the profile directory.

Before being overwritten, the previous `profile.json` is kept as `profile.json.bak`
in the same directory as a safety net.

## Where a pull is available

- **Web interface (Profils)** — each profile card shows a sync status badge and a
  **Récupérer** button that pulls the doorbell's current state into that profile.
- **Web interface (Accueil)** — **Synchroniser** pulls into the last applied profile.
- **Home Assistant** — the **Sync from doorbell** button (`cmd/sync_profile`) pulls
  into the last applied profile.

## Status badges

After a pull/apply, the web interface compares each local profile against the
doorbell's live state and shows one of:

| Badge          | Meaning                                                    |
|----------------|------------------------------------------------------------|
| **En sync**    | The local profile matches the doorbell's live state.       |
| **Différences**| The doorbell differs — use **Récupérer** or **Appliquer** to align them. |

## Limitations

- **IPC apply method only.** Like *Validate profile*, the pull and the status
  comparison depend on `ubnt_ipc_cli` and are unavailable when `apply_method` is
  `legacy`. Legacy users can still capture a snapshot with the **Télécharger**
  action (see `asset-download.md`).
- The live configuration is read as-is: a profile slot disabled on the doorbell
  will come back disabled (with no file), and vice-versa.
- Old asset files that are no longer referenced by the pulled profile are left in
  place; they are harmless and can be removed manually.

# Design Philosophy

Profiles are intentionally:

- Self-contained
- Portable
- Versioned

You can copy a profile directory between systems without modifying the main configuration.
