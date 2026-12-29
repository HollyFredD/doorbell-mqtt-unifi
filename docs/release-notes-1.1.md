# Release notes — v1.1.0

**English** | [Français](release-notes-1.1.fr.md)

Released 2026-12-29. This release focuses on usability, media preparation and
Home Assistant simplification.

## Highlights

### App renamed & multilingual web UI
- The app is now **Unifi G4 Doorbell manager** (web UI, Home Assistant device, docs).
- Web interface available in **5 languages**: 🇫🇷 Français, 🇬🇧 English, 🇩🇪 Deutsch,
  🇳🇱 Nederlands, 🇯🇵 日本語 — flag selector top right, browser language auto-detected,
  choice remembered.
- Discreet version + GitHub link bottom-left.

### Simplified, profile-centric web UI
- Single page: profile selector, sync status badge, **Screen image** card, **Ringtone**
  card, **Save** / **Sync with doorbell**, settings modal.
- Create, **rename** and **delete** any profile; the legacy **preset** system has been
  removed entirely (no more preset protection on rename/delete).
- **Read doorbell** button: pulls the doorbell's live image/sound via IPC into a new
  profile.
- **Import / export** profiles as a single `.carillon` package (settings + image + sound).
- Sync status badge (**Synced** / **Not synced**) comparing local profile to live state.

### Intelligent image preparation tool
- Automatically applies UniFi G4 Doorbell Pro constraints: horizontal PNG sprite,
  **240 × 240 px per frame**, **≤ 1 MiB**, **≤ 60 frames**.
- Sources: single image, multiple images (one frame each), **MP4/WebM/MOV video** frame
  extraction, **animated GIF** decoding.
- Automatic frame-count suggestion from video length; automatic reduction of frames
  (uniformly spaced) when the PNG exceeds 1 MiB.
- **Adaptive indexed-palette PNG encoder** in the browser: much smaller files, keeps far
  more frames (example: 20 frames ≈ 75 KB instead of dropping to 5 frames).
- Preview with **drag-to-pan + zoom (1×–3×) + recenter**.
- Choices: fit (whole image + margins vs fill/crop), margin color, total duration.

### Audio preparation tool (new)
- Upload MP3, WAV, OGG, M4A/AAC or FLAC and automatically convert to a doorbell-ready
  **mono 16-bit WAV ≤ 1 MiB**.
- Automatic sample-rate selection (48/44.1/32/24/22.05/16/11.025/8 kHz) and trim/fade if
  needed to fit under 1 MiB.
- **Peak normalization** (95%) enabled by default, browser preview.
- Same constrained size limits and compliance badge as the image tool.

### Home Assistant simplification
- Only **two entities** are published via MQTT Discovery:
  - **Profil** (`select`): lists **all profiles** available in the web UI, selecting one
    applies it to the doorbell immediately. Options are republished automatically when
    profiles are created, renamed, deleted or imported.
  - **Volume sonnerie** (`number`, 0–100): **global** ringtone volume independent of
    profiles, applied immediately and editable from web UI too.
- All legacy entities (status, last error, validation, test, download, sync, SFX, custom
  directory, presets) are removed; their retained discovery topics are cleared on connect
  so Home Assistant drops them.

### Code quality & maintenance
- Removed dead/legacy code: `/api/actions/*`, `/api/sounds*`, SFX configuration and
  `/sounds` volume, legacy validation/hash compare (and `sha2` dependency), unused
  helpers and fixtures.
- Web assets split into `web/style.css` and `web/app.js` (served embedded by the binary).
- Backend API errors localized through translation keys (FR/EN/DE/NL/JA).
- **38 tests** including new HTTP integration tests (static assets, profile CRUD,
  metadata, export/import, rename/delete, localized conflict errors).
- CI now runs `cargo fmt --check` and `cargo clippy --all-targets -- -D warnings`.
- Documentation fully bilingual (EN/FR) with refreshed screenshots; UniFi recovery code
  retrieval explained.

## Upgrade notes from 1.0.0

1. Rebuild/recreate the container (image `doorbell-mqtt-unifi:web` locally or the GitHub
   image). Existing profiles in `/profiles` remain compatible.
2. The `/sounds` volume is no longer used and can be removed from your compose file.
3. Legacy `presets` / `sfx` keys in `config.json` are ignored and stripped on next save.
4. Home Assistant automatically removes the obsolete entities on reconnect; only
   **Profil** and **Volume sonnerie** remain.
5. The web UI still has no authentication: keep it on a trusted LAN / do not expose it
   publicly.

## Known limitations

- Animated GIF decoding relies on the browser `ImageDecoder` API (recent Chromium/Chrome;
  falls back to a static first frame otherwise).
- PCM WAV conversion is mono 16-bit; long recordings may be trimmed after lowering the
  sample rate to fit under 1 MiB.
- The web interface remains unauthenticated by design (not changed in this release).
