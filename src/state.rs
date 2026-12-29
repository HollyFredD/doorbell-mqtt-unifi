//! last_applied.json: the name of the last applied profile.

use crate::errors::*;
use crate::utils;

use serde_json::json;
use std::fs;
use std::path::Path;

#[derive(Clone, Debug, Default, PartialEq)]
pub struct Animation {
    pub count: i32,
    pub duration_ms: i32,
    pub enable: bool,
    pub file: Option<String>,
    pub gui_id: Option<String>,
    pub loop_: bool,
}

#[derive(Clone, Debug, Default, PartialEq)]
pub struct Sound {
    pub enable: bool,
    pub file: Option<String>,
    pub repeat_times: i32,
    pub sound_state_name: Option<String>,
    pub volume: i32,
}

/// customAnimations / customSounds as reported by the doorbell over IPC.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct ProfileState {
    pub custom_animations: Vec<Animation>,
    pub custom_sounds: Vec<Sound>,
}

#[derive(Clone, Debug, PartialEq)]
pub struct AppliedState {
    pub profile_name: String,
}

fn last_applied_path(state_dir: &Path) -> std::path::PathBuf {
    utils::build_path(state_dir, "last_applied.json")
}

fn ring_volume_path(state_dir: &Path) -> std::path::PathBuf {
    utils::build_path(state_dir, "ring_volume")
}

/// Global ringtone volume override (0..=100), if it has been set.
pub fn load_ring_volume(state_dir: &Path) -> Option<i32> {
    let text = fs::read_to_string(ring_volume_path(state_dir)).ok()?;
    text.trim().parse::<i32>().ok().map(|v| v.clamp(0, 100))
}

pub fn save_ring_volume(state_dir: &Path, volume: i32) -> bool {
    utils::create_directory(state_dir)
        && fs::write(
            ring_volume_path(state_dir),
            volume.clamp(0, 100).to_string(),
        )
        .is_ok()
}

pub fn load(state_dir: &Path) -> AppResult<AppliedState> {
    let path = last_applied_path(state_dir);

    let text = fs::read_to_string(&path).map_err(|e| {
        log_error!("Failed to read the state file: {}: {}", path.display(), e);
        AppError::from_code(ERROR_STATE_FILE_READ_FAILED)
    })?;

    let root = utils::parse_json_lenient(&text).map_err(|e| {
        log_error!("JSON parsing error in {}: {}", path.display(), e);
        AppError::from_code(ERROR_STATE_PARSE_FAILED)
    })?;

    let profile_name = utils::json_str(&root, "profileName")
        .filter(|n| !n.is_empty())
        .ok_or_else(|| AppError::from_code(ERROR_STATE_PARSE_FAILED))?;

    Ok(AppliedState {
        profile_name: profile_name.to_string(),
    })
}

/// Writes last_applied.json.
pub fn save(profile_name: &str, state_dir: &Path) -> AppResult {
    let root = json!({
        "schemaVersion": 1,
        "profileName": profile_name,
    });

    let path = last_applied_path(state_dir);
    let written = utils::create_directory(state_dir)
        && fs::write(
            &path,
            serde_json::to_string_pretty(&root).unwrap_or_default(),
        )
        .map_err(|e| log_error!("Failed to write '{}': {}", path.display(), e))
        .is_ok();

    if !written {
        log_warn!("Failed to write 'last_applied.json'; state will not be restored");
        return Err(AppError::from_code(ERROR_STATE_FILE_WRITE_FAILED));
    }

    Ok(())
}

/// Older versions kept last_applied.json under <profiles>/.state/.
pub fn migrate_last_applied(profiles_dir: &Path, state_dir: &Path) {
    let old_path = utils::build_path(profiles_dir, ".state/last_applied.json");
    let new_path = last_applied_path(state_dir);

    if new_path.exists() || !old_path.exists() {
        return;
    }

    if !utils::create_directory(state_dir) {
        log_error!("Failed to create directory '{}'", state_dir.display());
        return;
    }

    match utils::move_file_cross_fs(&old_path, &new_path) {
        Ok(()) => log_info!(
            "Migrated last_applied state: {} -> {}",
            old_path.display(),
            new_path.display()
        ),
        Err(e) => log_warn!(
            "Failed migrating last_applied state: {} -> {} ({})",
            old_path.display(),
            new_path.display(),
            e
        ),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn save_then_load_round_trip() {
        let dir = std::env::temp_dir().join(format!("doorbell-state-test-{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);

        save("Christmas", &dir).unwrap();

        let applied = load(&dir).unwrap();
        assert_eq!(applied.profile_name, "Christmas");

        let _ = fs::remove_dir_all(&dir);
    }
}
