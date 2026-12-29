//! The local profiles directory and profile listing.

use crate::utils;

use std::fs;
use std::path::{Path, PathBuf};

pub struct ProfilesRepo {
    dir: PathBuf,
}

impl ProfilesRepo {
    pub fn init(base_dir: &Path) -> Option<ProfilesRepo> {
        if !utils::directory_exists(base_dir) {
            log_error!("'{}' not found or not a directory.", base_dir.display());
            return None;
        }

        log_info!(
            "Profile repository initialized with base directory '{}'.",
            base_dir.display()
        );
        Some(ProfilesRepo {
            dir: base_dir.to_path_buf(),
        })
    }

    /// The profile base directory.
    pub fn base_dir(&self) -> &Path {
        &self.dir
    }

    /// Top-level profile directories (name, path), excluding hidden entries and
    /// the service-owned `tmp`, `downloads` and `partial` folders.
    pub fn list_profile_dirs(&self) -> Vec<(String, PathBuf)> {
        const SYSTEM: &[&str] = &["tmp", "downloads", "partial"];

        let mut out = Vec::new();
        let Ok(entries) = fs::read_dir(&self.dir) else {
            return out;
        };

        for entry in entries.flatten() {
            let path = entry.path();
            if !path.is_dir() {
                continue;
            }
            let Ok(name) = entry.file_name().into_string() else {
                continue;
            };
            if name.starts_with('.') || SYSTEM.contains(&name.as_str()) {
                continue;
            }
            out.push((name, path));
        }

        out.sort_by(|a, b| a.0.cmp(&b.0));
        out
    }

}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn init_fails_for_missing_dir() {
        assert!(ProfilesRepo::init(Path::new("/no/such/dir")).is_none());
    }
}
