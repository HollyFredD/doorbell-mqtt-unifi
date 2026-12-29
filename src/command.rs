//! Handlers for the Home Assistant command topics. Each one reports progress on
//! `status` and ends in "idle", errors go to `last_error`.

use crate::config::{ApplyMethod, Config};
use crate::errors::*;
use crate::ha::Ha;
use crate::profile;
use crate::remote;
use crate::repo::ProfilesRepo;
use crate::ssh::SshSession;
use crate::state;
use crate::utils;

use std::path::{Path, PathBuf};

pub struct Ctx {
    pub cfg: Config,
    pub ha: Ha,
    pub repo: ProfilesRepo,
    pub state_dir: PathBuf,
    pub sounds_dir: PathBuf,
}

pub type Handler = fn(&Ctx, &str);

fn connect(ctx: &Ctx) -> Option<SshSession> {
    let session = SshSession::connect(&ctx.cfg.ssh);
    if session.is_none() {
        ctx.ha
            .err(ERROR_SSH_CONNECTION_FAILED, "Failed to create SSH session");
    }
    session
}

/// Upload + apply + persist last_applied.json. Errors are reported; true on success.
fn apply_profile(
    ctx: &Ctx,
    profile_dir: &Path,
    load_error: &str,
    state_name: &str,
) -> bool {
    let Some(mut p) = profile::load_from_dir(profile_dir) else {
        ctx.ha.set_error(ERROR_PROFILE_INVALID, load_error);
        return false;
    };

    // A global ringtone volume overrides every profile's stored volume.
    if let Some(volume) = state::load_ring_volume(&ctx.state_dir) {
        let volume = volume.clamp(0, 100);
        if p.ring_button.volume != volume {
            p.ring_button.volume = volume;
            let profile_json = utils::build_path(profile_dir, "profile.json");
            if !profile::write_to_file(&profile_json, &p) {
                log_warn!(
                    "Failed to persist global volume into '{}'",
                    profile_json.display()
                );
            }
        }
    }

    let Some(session) = connect(ctx) else {
        return false;
    };
    let method = ctx.cfg.apply_method;

    let ipc_raw = match remote::profile_upload_and_apply(&session, profile_dir, &p, method) {
        Ok(raw) => raw,
        Err(e) => {
            ctx.ha.app_err(&e);
            return false;
        }
    };

    let mut profile_state = state::ProfileState::default();
    if method == ApplyMethod::Ipc {
        match ipc_raw.as_ref().and_then(profile::parse_apply_response) {
            Some(s) => profile_state = s,
            None => {
                ctx.ha.err(
                    ERROR_STATE_PARSE_FAILED,
                    "Failed to parse IPC state response. State will not survive restart of service",
                );
                return false;
            }
        }
    }

    if let Err(e) = state::save(
        &mut profile_state,
        state_name,
        method,
        &ctx.state_dir,
    ) {
        ctx.ha.set_error(
            e.code,
            &format!("Failed to persist last_applied.json (profile={state_name}). State will not survive restart of service."),
        );
    } else {
        ctx.ha.clear_error();
    }

    true
}

/// Applies an explicit profile directory (used by the embedded web UI).
pub fn apply_profile_dir(ctx: &Ctx, dir: &Path, dir_label: &str) {
    ctx.ha.set_state("uploading");

    if !utils::directory_exists(dir) {
        ctx.ha.set_error(
            ERROR_PROFILE_NOT_FOUND,
            &format!("Profile '{dir_label}' not found"),
        );
        ctx.ha.set_state("idle");
        return;
    }

    if apply_profile(
        ctx,
        dir,
        &format!("Error loading profile.json for '{dir_label}'"),
        dir_label,
    ) {
        ctx.ha.set_last_applied_profile(dir_label);
        ctx.ha.set_profile_selected(dir_label);
    }

    ctx.ha.set_state("idle");
}

/// Resolves a profile by its directory name under `/profiles`.
fn resolve_profile_dir(ctx: &Ctx, raw: &str) -> Option<(String, PathBuf)> {
    let raw = raw.trim();
    if raw.is_empty() {
        return None;
    }
    ctx.repo
        .list_profile_dirs()
        .into_iter()
        .find(|(name, _)| name.eq_ignore_ascii_case(raw))
}

/// Effective global ringtone volume: stored override, else last applied profile volume, else 100.
pub fn global_ring_volume(ctx: &Ctx) -> i32 {
    if let Some(v) = state::load_ring_volume(&ctx.state_dir) {
        return v;
    }
    if let Ok(last) = state::load(&ctx.state_dir) {
        let dir = resolve_profile_dir(ctx, &last.profile_name)
            .map(|(_, d)| d)
            .filter(|d| utils::directory_exists(d));
        if let Some(dir) = dir {
            if let Some(p) = profile::load_from_dir(&dir) {
                return p.ring_button.volume.clamp(0, 100);
            }
        }
    }
    100
}

/// Home Assistant select "Profil": resolves and applies any available profile immediately.
pub fn set_profile(ctx: &Ctx, payload: &str) {
    if payload.trim().is_empty() {
        return;
    }

    ctx.ha.set_state("uploading");

    let ok = match resolve_profile_dir(ctx, payload) {
        Some((dir_name, dir)) => apply_profile(
            ctx,
            &dir,
            &format!("Error loading profile.json for '{dir_name}'"),
            &dir_name,
        ),
        None => {
            ctx.ha.set_error(
                ERROR_PROFILE_NOT_FOUND,
                &format!("Profile '{payload}' not found"),
            );
            false
        }
    };

    if ok {
        if let Some((dir_name, _)) = resolve_profile_dir(ctx, payload) {
            ctx.ha.set_profile_selected(&dir_name);
            ctx.ha.set_last_applied_profile(&dir_name);
        }
    }

    ctx.ha.set_state("idle");
}

/// Home Assistant number "Volume sonnerie": persists the global volume and
/// re-applies the current profile immediately so the doorbell reflects it.
pub fn set_ring_volume(ctx: &Ctx, payload: &str) {
    let Ok(value) = payload.trim().parse::<f32>() else {
        ctx.ha
            .err(ERROR_INVALID_PARAMETERS, "Volume must be a number between 0 and 100");
        return;
    };
    let volume = (value.round() as i32).clamp(0, 100);
    if !state::save_ring_volume(&ctx.state_dir, volume) {
        ctx.ha.err(
            ERROR_STATE_FILE_WRITE_FAILED,
            "Failed to persist the ringtone volume",
        );
        return;
    }

    ctx.ha.set_ring_volume_state(volume);

    if let Ok(last) = state::load(&ctx.state_dir) {
        if let Some((dir_name, dir)) = resolve_profile_dir(ctx, &last.profile_name) {
            if utils::directory_exists(&dir) {
                ctx.ha.set_state("uploading");
                if apply_profile(
                    ctx,
                    &dir,
                    &format!("Error loading profile.json for '{dir_name}'"),
                    &dir_name,
                ) {
                    ctx.ha.set_last_applied_profile(&dir_name);
                    ctx.ha.set_profile_selected(&dir_name);
                }
                ctx.ha.set_state("idle");
            }
        }
    }
}

/// Plays an ad-hoc sound file from the sounds directory (used by the embedded web UI).
pub fn play_sound_file(ctx: &Ctx, file: &str, volume: i32) {
    ctx.ha.set_state("uploading");

    let sfx = crate::config::SfxRequest {
        name: file.to_string(),
        key_name: file.to_string(),
        file: file.to_string(),
        volume,
    };

    if let Some(session) = connect(ctx) {
        match remote::sfx_upload_and_play(&session, &sfx, &ctx.sounds_dir) {
            Ok(()) => ctx.ha.clear_error(),
            Err(e) => ctx.ha.app_err(&e),
        }
    }

    ctx.ha.set_state("idle");
}

pub fn test_config(ctx: &Ctx, payload: &str) {
    if payload.is_empty() {
        return;
    }

    ctx.ha.set_state("uploading");

    if apply_profile(
        ctx,
        Path::new("./test-profile"),
        "Error loading profile.json for test",
        "test-config",
    ) {
        ctx.ha.set_last_applied_profile("test-config");
        ctx.ha.set_profile_selected("test-config");
    }

    ctx.ha.set_state("idle");
}

pub fn download_assets(ctx: &Ctx, payload: &str) {
    if payload.is_empty() {
        return;
    }

    ctx.ha.set_state("downloading");

    let now = chrono::Utc::now();

    let Some(temp_dir) = ctx.repo.create_temp_profile_dir() else {
        ctx.ha
            .err(ERROR_PROFILE_DOWNLOAD_FAILED, "Failed to create temp path");
        ctx.ha.set_state("idle");
        return;
    };

    let downloaded = (|| {
        let session = connect(ctx)?;

        let Some(p) = remote::profile_download_and_load(&session, &temp_dir) else {
            ctx.ha.err(
                ERROR_PROFILE_DOWNLOAD_FAILED,
                "Failed to download profile assets",
            );
            return None;
        };

        let profile_json = utils::build_path(&temp_dir, "profile.json");
        if !profile::write_to_file(&profile_json, &p) {
            ctx.ha.set_error(
                ERROR_PROFILE_DOWNLOAD_FAILED,
                &format!("Failed to write {}", profile_json.display()),
            );
            return None;
        }

        Some(())
    })()
    .is_some();

    match ctx
        .repo
        .rename_temp_profile_dir(&temp_dir, &now, !downloaded)
    {
        Some((final_dir, final_path)) => {
            if downloaded {
                ctx.ha.clear_error();
            }
            ctx.ha.set_last_download(
                &final_dir,
                &final_path.to_string_lossy(),
                &utils::iso_timestamp(&now),
            );
        }
        None => ctx.ha.err(
            ERROR_PROFILE_DOWNLOAD_FAILED,
            "Failed to rename download temp path",
        ),
    }

    ctx.ha.set_state("idle");
}

pub fn validate_profile(ctx: &Ctx, _payload: &str) {
    ctx.ha.set_state("validating");

    let ts = utils::iso_timestamp(&chrono::Utc::now());

    if ctx.cfg.apply_method == ApplyMethod::Legacy {
        ctx.ha.set_state("idle");
        ctx.ha.set_validate_profile("unsupported", "", "", "", &ts);
        return;
    }

    if let Some(session) = connect(ctx) {
        match remote::fetch_state(&session) {
            Err(e) => {
                ctx.ha.err(e.code, "Failed to fetch active IPC state");
                ctx.ha.set_validate_profile("unknown", "", "", "", &ts);
            }
            Ok(raw) => match profile::parse_validate_response(&raw) {
                None => ctx
                    .ha
                    .err(ERROR_STATE_PARSE_FAILED, "Failed to parse IPC response"),
                Some(mut active) => match state::compare(&mut active, &ctx.state_dir) {
                    Ok(c) => {
                        let expected = c.applied.hash.as_deref().unwrap_or("");
                        let result = if c.matches { "match" } else { "mismatch" };
                        ctx.ha.set_validate_profile(
                            result,
                            &c.applied.profile_name,
                            expected,
                            &c.active_hash,
                            &ts,
                        );
                    }
                    Err(_) => ctx.ha.set_validate_profile("unknown", "", "", "", &ts),
                },
            },
        }
    }

    ctx.ha.set_state("idle");
}

pub fn reapply_last_profile(ctx: &Ctx, _payload: &str) {
    ctx.ha.set_state("uploading");

    let last = match state::load(&ctx.state_dir) {
        Ok(last) => last,
        Err(e) => {
            ctx.ha.err(e.code, "Failed to load last_applied.json");
            ctx.ha.set_state("idle");
            return;
        }
    };

    match resolve_profile_dir(ctx, &last.profile_name) {
        Some((dir_name, dir)) => {
            if apply_profile(
                ctx,
                &dir,
                &format!("Error loading profile.json for '{dir_name}'"),
                &dir_name,
            ) {
                ctx.ha.set_last_applied_profile(&dir_name);
                ctx.ha.set_profile_selected(&dir_name);
            }
        }
        None => ctx.ha.set_error(
            ERROR_PROFILE_NOT_FOUND,
            &format!("Profile '{}' not found", last.profile_name),
        ),
    }

    ctx.ha.set_state("idle");
}

/// Directory of the last applied profile, when it still exists locally.
fn resolve_last_applied_dir(ctx: &Ctx) -> Option<(PathBuf, String)> {
    let last = state::load(&ctx.state_dir).ok()?;
    resolve_profile_dir(ctx, &last.profile_name).map(|(name, dir)| (dir, name))
}

/// Home Assistant "Sync from doorbell" button: pulls the doorbell's live state
/// into the last applied profile.
pub fn sync_profile(ctx: &Ctx, _payload: &str) {
    ctx.ha.set_state("syncing");

    match resolve_last_applied_dir(ctx) {
        Some((dir, name)) => sync_profile_dir(ctx, &dir, &name),
        None => {
            ctx.ha.set_error(
                ERROR_PROFILE_NOT_FOUND,
                "No previously applied profile to sync into",
            );
            ctx.ha.set_state("idle");
        }
    }
}

/// Pulls the doorbell's current profile (live config + assets) into the given
/// named profile directory. IPC only, like validation.
pub fn sync_profile_dir(ctx: &Ctx, dir: &Path, label: &str) {
    ctx.ha.set_state("syncing");

    if ctx.cfg.apply_method == ApplyMethod::Legacy {
        ctx.ha.set_error(
            ERROR_PROFILE_SYNC_UNAVAILABLE,
            "Syncing from the doorbell requires the IPC apply method",
        );
        ctx.ha.set_state("idle");
        return;
    }

    if !utils::directory_exists(dir) {
        ctx.ha.set_error(
            ERROR_PROFILE_NOT_FOUND,
            &format!("Profile '{label}' not found"),
        );
        ctx.ha.set_state("idle");
        return;
    }

    let Some(session) = connect(ctx) else {
        ctx.ha.set_state("idle");
        return;
    };

    match remote::sync_pull(&session, dir, ctx.cfg.apply_method) {
        Ok(p) => {
            log_info!(
                "Profile '{}' synced from the doorbell (image='{}', sound='{}')",
                label,
                p.welcome.file,
                p.ring_button.file
            );
            ctx.ha.clear_error();
        }
        Err(e) => ctx.ha.app_err(&e),
    }

    ctx.ha.set_state("idle");
}

/// Compares each named local profile against the doorbell's live IPC state.
/// Returns the live state hash and, per profile, whether it matches.
/// Err when the live state cannot be read (SSH, parsing).
pub fn sync_statuses(ctx: &Ctx) -> AppResult<(String, Vec<(String, String)>)> {
    let session = connect(ctx).ok_or_else(|| AppError::from_code(ERROR_SSH_CONNECTION_FAILED))?;

    let mut live = remote::fetch_profile_state(&session)?;
    live.sort();
    let live_hash = live.compute_hash();

    let mut out = Vec::new();
    for (name, dir) in ctx.repo.list_profile_dirs() {
        let Some(p) = profile::load_from_dir(&dir) else {
            continue;
        };
        let status = if profile::state_matches_local(&live, &p) {
            "identical"
        } else {
            "different"
        };
        out.push((name, status.to_string()));
    }

    Ok((live_hash, out))
}
