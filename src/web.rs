//! Embedded web interface and REST API for configuring the doorbell.
//!
//! Runs an axum HTTP server on its own tokio runtime in a dedicated thread.
//! It reuses the exact same doorbell action code as the MQTT router and
//! publishes progress to Home Assistant, so the two control planes stay in sync.
//! A mutex serializes doorbell operations triggered from the web UI.

use crate::command::{self, Ctx};
use crate::config::ApplyMethod;
use crate::profile;
use crate::state;
use crate::utils;

use axum::body::Body;
use axum::extract::{DefaultBodyLimit, Multipart, Path as AxPath, Query, State};
use axum::http::{StatusCode, header};
use axum::response::{Html, IntoResponse, Response};
use axum::routing::{delete, get, post, put};
use axum::{Json, Router};

use serde_json::{Value, json};
use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};

/// The single-page interface, embedded at compile time.
pub const HTML: &str = include_str!("../web/index.html");

/// Directories owned by the service inside the profiles folder.
const SYSTEM_DIRS: [&str; 3] = ["tmp", "downloads", "partial"];

#[derive(Clone)]
struct WebState {
    ctx: Arc<Ctx>,
    config_path: PathBuf,
    profiles_dir: PathBuf,
    action_lock: Arc<Mutex<()>>,
}

fn json_ok(v: Value) -> Response {
    (Json(v)).into_response()
}

fn web_err_key(msg: &str) -> Option<&'static str> {
    if msg.starts_with("Clé API Freesound non configurée") {
        return Some("web.err.freesoundNoKey");
    }
    if msg.starts_with("Erreur API Freesound")
        || msg.starts_with("Impossible de contacter Freesound")
    {
        return Some("web.err.freesoundApi");
    }
    if msg.starts_with("Identifiant son invalide") {
        return Some("web.err.freesoundId");
    }
    if msg.starts_with("Réponse Freesound invalide") || msg.starts_with("Son trop volumineux") {
        return Some("web.err.freesoundMedia");
    }
    if msg.starts_with("Clé API Giphy non configurée") {
        return Some("web.err.giphyNoKey");
    }
    if msg.starts_with("Erreur API Giphy") || msg.starts_with("Impossible de contacter Giphy") {
        return Some("web.err.giphyApi");
    }
    if msg.starts_with("Identifiant GIF invalide") {
        return Some("web.err.giphyId");
    }
    if msg.starts_with("Réponse Giphy invalide") || msg.starts_with("GIF trop volumineux") {
        return Some("web.err.giphyMedia");
    }
    if msg.starts_with("« unifi.apply_method » invalide") {
        return Some("web.err.configMethodInvalid");
    }
    if msg.starts_with("nom de variable de secret invalide") {
        return Some("web.err.secretName");
    }
    if msg.starts_with("écriture de secrets.env impossible") {
        return Some("web.err.secretsWrite");
    }
    if msg.starts_with("Écriture impossible") {
        return Some("web.err.writeImpossible");
    }
    if msg.starts_with("Configuration enregistrée mais") {
        return Some("web.err.configSavedSecretFailed");
    }
    if msg.starts_with("Suppression impossible") {
        return Some("web.err.deleteFailed");
    }
    if msg.starts_with("Renommage impossible") {
        return Some("web.err.renameFailed");
    }
    if msg.starts_with("Type de fichier invalide") {
        return Some("web.err.pkgFileTypeInvalid");
    }
    if msg.starts_with("Fichier '")
        || msg.starts_with("Données invalides pour")
        || msg.starts_with("Écriture de '")
    {
        return Some("web.err.pkgFileError");
    }
    if msg.starts_with("Nom d'image invalide") {
        return Some("web.err.pkgImageName");
    }
    if msg.starts_with("Image '") {
        return Some("web.err.pkgImageMissing");
    }
    if msg.starts_with("Nom de sonnerie invalide") {
        return Some("web.err.pkgSoundName");
    }
    if msg.starts_with("Sonnerie '") {
        return Some("web.err.pkgSoundMissing");
    }
    if msg.starts_with("Création du profil impossible") {
        return Some("web.err.createProfileFailed");
    }
    if msg.starts_with("Tâche interrompue") {
        return Some("web.err.taskInterrupted");
    }
    Some(match msg {
        "La configuration doit être un objet JSON" => "web.err.configObject",
        "Section « mqtt » manquante ou invalide" => "web.err.configMqtt",
        "« mqtt.host » doit être une chaîne de caractères" => "web.err.configMqttHost",
        "Section « ssh » manquante ou invalide" => "web.err.configSsh",
        "« ssh.host » doit être une chaîne de caractères" => "web.err.configSshHost",
        "« unifi » doit être un objet" => "web.err.configUnifi",
        "« unifi.apply_method » doit être une chaîne" => "web.err.configMethodString",
        "Nom de dossier invalide" => "web.err.invalidFolder",
        "Ce nom est réservé" => "web.err.reservedName",
        "Le nom du profil est requis" => "web.err.nameRequired",
        "Le nom doit contenir au moins une lettre ou un chiffre" => "web.err.nameChars",
        "Un profil avec ce nom existe déjà" => "web.err.profileExists",
        "Création du dossier impossible" => "web.err.createFolder",
        "Nom de profil invalide" => "web.err.invalidProfileName",
        "Profil introuvable" => "web.err.profileNotFound",
        "Profile.json illisible" | "profile.json illisible" => "web.err.profileJsonInvalid",
        "Format de paquet invalide" => "web.err.pkgFormat",
        "Version de paquet non supportée" => "web.err.pkgVersion",
        "Profile.json manquant dans le paquet" | "profile.json manquant dans le paquet" => {
            "web.err.pkgProfileMissing"
        }
        "Liste des fichiers manquante" => "web.err.pkgAssetsMissing",
        "Fichier de paquet invalide" => "web.err.pkgFileInvalid",
        "Nom de fichier manquant" => "web.err.pkgFileName",
        "Type de fichier manquant" => "web.err.pkgFileTypeMissing",
        "Données de fichier manquantes" => "web.err.pkgFileDataMissing",
        "Image activée mais aucun fichier indiqué" => "web.err.pkgImageMissing",
        "Sonnerie activée mais aucun fichier indiqué" => "web.err.pkgSoundMissing",
        "Écriture du profil impossible" => "web.err.profileWriteFailed",
        "Upload mal formé" => "web.err.uploadMalformed",
        "Fichier trop volumineux" => "web.err.fileTooLarge",
        "Fichier manquant" => "web.err.fileMissing",
        "Champ « kind » invalide (image|sound)" => "web.err.kindInvalid",
        "Ce nom de fichier est réservé" => "web.err.reservedFilename",
        "Écriture du fichier impossible" => "web.err.fileWriteFailed",
        "Déplacement du fichier impossible" => "web.err.fileMoveFailed",
        "Mise à jour du profil impossible" => "web.err.profileUpdateFailed",
        "Fichier introuvable" => "web.err.fileNotFound",
        "Aucune image configurée" => "web.err.noImage",
        "Aucune sonnerie configurée" => "web.err.noSound",
        "Action en échec" => "web.err.actionFailed",
        _ => return None,
    })
}

fn json_err(status: StatusCode, msg: impl Into<String>) -> Response {
    let msg: String = msg.into();
    let key = web_err_key(&msg);
    let mut body = json!({ "error": msg });
    if let Some(key) = key {
        body["key"] = json!(key);
    }
    (status, Json(body)).into_response()
}

fn is_system_dir(name: &str) -> bool {
    SYSTEM_DIRS.contains(&name)
}

fn list_files(dir: &Path) -> Vec<String> {
    let mut out = Vec::new();
    if let Ok(entries) = std::fs::read_dir(dir) {
        for entry in entries.flatten() {
            if entry.path().is_file()
                && let Ok(name) = entry.file_name().into_string()
            {
                out.push(name);
            }
        }
    }
    out
}

fn profile_to_value(name: &str, p: &profile::Profile, files: Vec<String>) -> Value {
    let has_image = !p.welcome.file.is_empty() && files.contains(&p.welcome.file);
    let has_sound = !p.ring_button.file.is_empty() && files.contains(&p.ring_button.file);

    json!({
        "name": name,
        "files": files,
        "hasImage": has_image,
        "hasSound": has_sound,
        "welcome": {
            "enabled": p.welcome.enabled,
            "file": p.welcome.file,
            "count": p.welcome.count,
            "durationMs": p.welcome.duration_ms,
            "loop": p.welcome.loop_,
        },
        "ringButton": {
            "enabled": p.ring_button.enabled,
            "file": p.ring_button.file,
            "repeatTimes": p.ring_button.repeat_times,
            "volume": p.ring_button.volume,
        },
    })
}

fn list_profiles(root: &Path) -> Vec<Value> {
    let mut out = Vec::new();
    let Ok(entries) = std::fs::read_dir(root) else {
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
        if is_system_dir(&name) {
            continue;
        }
        if let Some(p) = profile::load_from_dir(&path) {
            let files = list_files(&path);
            out.push(profile_to_value(&name, &p, files));
        }
    }

    out.sort_by(|a, b| a["name"].as_str().cmp(&b["name"].as_str()));
    out
}

fn slugify(s: &str) -> String {
    let mut out = String::new();
    for c in s.to_lowercase().chars() {
        if c.is_ascii_alphanumeric() {
            out.push(c);
        } else if !out.ends_with('_') {
            out.push('_');
        }
    }
    out.trim_matches('_').to_string()
}

const B64_ALPHABET: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

fn b64_encode(data: &[u8]) -> String {
    let mut out = String::with_capacity(data.len().div_ceil(3) * 4);
    for chunk in data.chunks(3) {
        let b0 = chunk[0] as u32;
        let b1 = chunk.get(1).copied().unwrap_or(0) as u32;
        let b2 = chunk.get(2).copied().unwrap_or(0) as u32;
        let n = (b0 << 16) | (b1 << 8) | b2;
        out.push(B64_ALPHABET[((n >> 18) & 63) as usize] as char);
        out.push(B64_ALPHABET[((n >> 12) & 63) as usize] as char);
        if chunk.len() > 1 {
            out.push(B64_ALPHABET[((n >> 6) & 63) as usize] as char);
        } else {
            out.push('=');
        }
        if chunk.len() > 2 {
            out.push(B64_ALPHABET[(n & 63) as usize] as char);
        } else {
            out.push('=');
        }
    }
    out
}

fn b64_decode(text: &str) -> Option<Vec<u8>> {
    let mut vals: Vec<u8> = Vec::new();
    for b in text.bytes() {
        if b.is_ascii_whitespace() {
            continue;
        }
        let v = match b {
            b'=' => 64,
            b'A'..=b'Z' => b - b'A',
            b'a'..=b'z' => b - b'a' + 26,
            b'0'..=b'9' => b - b'0' + 52,
            b'+' => 62,
            b'/' => 63,
            _ => return None,
        };
        vals.push(v);
    }
    if vals.len() % 4 != 0 {
        return None;
    }
    let mut out = Vec::new();
    let chunk_count = vals.len() / 4;
    for (ci, chunk) in vals.chunks(4).enumerate() {
        let last = ci + 1 == chunk_count;
        let (a, b, c, d) = (chunk[0], chunk[1], chunk[2], chunk[3]);
        if a >= 64 || b >= 64 {
            return None;
        }
        if c == 64 && d != 64 {
            return None;
        }
        if (c == 64 || d == 64) && !last {
            return None;
        }
        out.push((a << 2) | (b >> 4));
        if c != 64 {
            out.push((b << 4) | (c >> 2));
            if d != 64 {
                out.push((c << 6) | d);
            }
        }
    }
    Some(out)
}

fn default_profile() -> profile::Profile {
    profile::Profile {
        schema_version: 1,
        welcome: profile::Welcome {
            enabled: false,
            file: String::new(),
            count: 1,
            duration_ms: 0,
            loop_: false,
            gui_id: "WELCOME".to_string(),
        },
        ring_button: profile::RingButton {
            enabled: false,
            file: String::new(),
            repeat_times: 1,
            volume: 100,
            sound_state_name: "RING_BUTTON_PRESSED".to_string(),
        },
    }
}

/// Runs a doorbell action on a blocking thread, serialized by `action_lock`.
/// Returns success iff the action left no error on `Ha`.
async fn run_action(state: WebState, f: impl FnOnce(&Ctx) + Send + 'static) -> Response {
    let lock = state.action_lock.clone();
    let ctx = state.ctx.clone();

    let handle = tokio::task::spawn_blocking(move || {
        let _guard = lock.lock().unwrap_or_else(|e| e.into_inner());
        f(&ctx);
        ctx.ha.last_error()
    });

    match handle.await {
        Ok((0, _)) => json_ok(json!({ "ok": true })),
        Ok((code, msg)) => {
            let message = if msg.is_empty() {
                "Action en échec".to_string()
            } else {
                msg
            };
            (
                StatusCode::CONFLICT,
                Json(json!({ "error": message, "code": code })),
            )
                .into_response()
        }
        Err(e) => json_err(
            StatusCode::INTERNAL_SERVER_ERROR,
            format!("Tâche interrompue : {e}"),
        ),
    }
}

// ---- Static ----

async fn index() -> Html<&'static str> {
    Html(HTML)
}

async fn stylesheet() -> Response {
    (
        [
            (header::CONTENT_TYPE, "text/css; charset=utf-8"),
            (header::CACHE_CONTROL, "no-cache"),
        ],
        include_str!("../web/style.css"),
    )
        .into_response()
}

async fn javascript() -> Response {
    (
        [
            (
                header::CONTENT_TYPE,
                "application/javascript; charset=utf-8",
            ),
            (header::CACHE_CONTROL, "no-cache"),
        ],
        include_str!("../web/app.js"),
    )
        .into_response()
}

// ---- Bootstrap ----

/// Drops secret values before sending the configuration to the browser.
fn sanitize_config_for_client(raw: Option<Value>) -> Value {
    let Some(mut cfg) = raw else {
        return Value::Null;
    };
    if let Some(obj) = cfg.as_object_mut() {
        if let Some(mqtt) = obj.get_mut("mqtt").and_then(Value::as_object_mut) {
            mqtt.remove("password");
            mqtt.remove("keypass");
        }
        if let Some(ssh) = obj.get_mut("ssh").and_then(Value::as_object_mut) {
            ssh.remove("password");
        }
    }
    cfg
}

async fn bootstrap(State(st): State<WebState>) -> Response {
    let ctx = &st.ctx;
    let raw_config = sanitize_config_for_client(utils::read_json_file(&st.config_path));

    let last_applied = state::load(&ctx.state_dir)
        .ok()
        .map(|a| json!({ "profileName": a.profile_name }));

    let method = if ctx.cfg.apply_method == ApplyMethod::Ipc {
        "ipc"
    } else {
        "legacy"
    };

    json_ok(json!({
        "app": {
            "version": crate::APP_VERSION,
            "applyMethod": method,
        },
        "config": raw_config,
        "status": last_applied,
        "profiles": list_profiles(&st.profiles_dir),
        "ringVolume": command::global_ring_volume(ctx),
        "giphyEnabled": giphy_api_key(&st.config_path).is_some(),
        "freesoundEnabled": freesound_api_key(&st.config_path).is_some(),
    }))
}

// ---- Config ----

fn validate_config_value(v: &Value) -> Option<String> {
    let obj = match v.as_object() {
        Some(o) => o,
        None => return Some("La configuration doit être un objet JSON".into()),
    };

    let mqtt = match obj.get("mqtt") {
        Some(Value::Object(m)) => m,
        _ => return Some("Section « mqtt » manquante ou invalide".into()),
    };
    if !mqtt.get("host").is_some_and(Value::is_string) {
        return Some("« mqtt.host » doit être une chaîne de caractères".into());
    }

    let ssh = match obj.get("ssh") {
        Some(Value::Object(s)) => s,
        _ => return Some("Section « ssh » manquante ou invalide".into()),
    };
    if !ssh.get("host").is_some_and(Value::is_string) {
        return Some("« ssh.host » doit être une chaîne de caractères".into());
    }

    if let Some(u) = obj.get("unifi") {
        let u = match u.as_object() {
            Some(o) => o,
            None => return Some("« unifi » doit être un objet".into()),
        };
        if let Some(m) = u.get("apply_method") {
            let m = match m.as_str() {
                Some(x) => x,
                None => return Some("« unifi.apply_method » doit être une chaîne".into()),
            };
            if !m.eq_ignore_ascii_case("ipc") && !m.eq_ignore_ascii_case("legacy") {
                return Some(format!("« unifi.apply_method » invalide : {m}"));
            }
        }
    }

    None
}

/// Writes `ENV_NAME=value` into `secrets.env` next to config.json (0600),
/// preserving other entries. The entrypoint exports this variable on start.
fn write_secret(config_path: &Path, env_name: &str, value: &str) -> Result<(), String> {
    let mut chars = env_name.chars();
    let valid = matches!(chars.next(), Some(c) if c.is_ascii_alphabetic() || c == '_')
        && chars.all(|c| c.is_ascii_alphanumeric() || c == '_');
    if !valid {
        return Err(format!("nom de variable de secret invalide « {env_name} »"));
    }

    let dir = config_path.parent().unwrap_or_else(|| Path::new("."));
    let secrets_path = dir.join("secrets.env");
    let existing = std::fs::read_to_string(&secrets_path).unwrap_or_default();
    let prefix = format!("{env_name}=");
    let mut lines: Vec<String> = existing
        .lines()
        .filter(|l| !l.starts_with(&prefix))
        .map(String::from)
        .collect();
    lines.push(format!("{env_name}={value}"));
    let content = format!("{}\n", lines.join("\n"));

    std::fs::write(&secrets_path, content)
        .map_err(|e| format!("écriture de secrets.env impossible : {e}"))?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let _ = std::fs::set_permissions(&secrets_path, std::fs::Permissions::from_mode(0o600));
    }
    Ok(())
}

async fn update_config(State(st): State<WebState>, Json(mut body): Json<Value>) -> Response {
    let recovery_code = body
        .get("_recovery_code")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(String::from);
    let mqtt_password = body
        .pointer("/mqtt/password")
        .and_then(Value::as_str)
        .filter(|s| !s.is_empty())
        .map(String::from);
    let giphy_key = body
        .get("_giphy_api_key")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(String::from);
    let freesound_key = body
        .get("_freesound_api_key")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(String::from);
    let freesound_client_id = body
        .get("_freesound_client_id")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(String::from);

    let existing = utils::read_json_file(&st.config_path).unwrap_or_else(|| json!({}));

    // Preserve keypass, which the UI never edits and never receives.
    if let Some(existing_keypass) = existing
        .pointer("/mqtt/keypass")
        .and_then(Value::as_str)
        .filter(|s| !s.is_empty())
    {
        let incoming_empty = body
            .pointer("/mqtt/keypass")
            .and_then(Value::as_str)
            .is_none_or(|s| s.is_empty());
        if incoming_empty && let Some(mqtt) = body.get_mut("mqtt").and_then(Value::as_object_mut) {
            mqtt.insert("keypass".to_string(), json!(existing_keypass));
        }
    }

    if let Some(obj) = body.as_object_mut() {
        obj.remove("_recovery_code");
        obj.remove("_giphy_api_key");
        obj.remove("_freesound_api_key");
        obj.remove("_freesound_client_id");
        obj.remove("presets");
        obj.remove("sfx");
        if let Some(ssh) = obj.get_mut("ssh").and_then(Value::as_object_mut) {
            ssh.remove("password");
        }
        if let Some(mqtt) = obj.get_mut("mqtt").and_then(Value::as_object_mut) {
            mqtt.remove("password");
        }
    }

    if let Some(msg) = validate_config_value(&body) {
        return json_err(StatusCode::BAD_REQUEST, msg);
    }

    let recovery_env = body
        .pointer("/ssh/password_env")
        .and_then(Value::as_str)
        .filter(|s| !s.is_empty())
        .unwrap_or("UNIFI_PROTECT_RECOVERY_CODE");

    let mut secret_writes: Vec<(&str, String)> = Vec::new();
    if let Some(code) = recovery_code {
        secret_writes.push((recovery_env, code));
    } else if let Some(code) = existing
        .pointer("/ssh/password")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        && read_secret_file(&st.config_path, recovery_env).is_none()
    {
        secret_writes.push((recovery_env, code.to_string()));
    }

    if let Some(pw) = mqtt_password {
        secret_writes.push(("MQTT_PASSWORD", pw));
    } else if let Some(pw) = existing
        .pointer("/mqtt/password")
        .and_then(Value::as_str)
        .filter(|s| !s.is_empty())
        && read_secret_file(&st.config_path, "MQTT_PASSWORD").is_none()
    {
        secret_writes.push(("MQTT_PASSWORD", pw.to_string()));
    }

    if let Some(key) = giphy_key {
        secret_writes.push(("GIPHY_API_KEY", key));
    }
    if let Some(key) = freesound_key {
        secret_writes.push(("FREESOUND_API_KEY", key));
    }
    if let Some(cid) = freesound_client_id {
        secret_writes.push(("FREESOUND_CLIENT_ID", cid));
    }

    for (env_name, value) in secret_writes {
        if let Err(e) = write_secret(&st.config_path, env_name, &value) {
            return json_err(StatusCode::INTERNAL_SERVER_ERROR, e);
        }
    }

    let text = serde_json::to_string_pretty(&body).unwrap_or_default();
    if let Err(e) = std::fs::write(&st.config_path, text) {
        return json_err(
            StatusCode::INTERNAL_SERVER_ERROR,
            format!("Écriture impossible : {e}"),
        );
    }

    json_ok(json!({ "ok": true }))
}

// ---- Profiles ----

async fn create_profile(State(st): State<WebState>, Json(body): Json<Value>) -> Response {
    let name = body
        .get("name")
        .and_then(Value::as_str)
        .map(str::trim)
        .unwrap_or("");
    if name.is_empty() {
        return json_err(StatusCode::BAD_REQUEST, "Le nom du profil est requis");
    }

    let dir = slugify(name);
    if dir.is_empty() {
        return json_err(
            StatusCode::BAD_REQUEST,
            "Le nom doit contenir au moins une lettre ou un chiffre",
        );
    }
    if !utils::is_valid_directory_name(&dir) {
        return json_err(StatusCode::BAD_REQUEST, "Nom de dossier invalide");
    }
    if is_system_dir(&dir) {
        return json_err(StatusCode::BAD_REQUEST, "Ce nom est réservé");
    }

    let path = utils::build_path(&st.profiles_dir, &dir);
    if path.exists() {
        return json_err(StatusCode::CONFLICT, "Un profil avec ce nom existe déjà");
    }

    if !utils::create_directory(&path) {
        return json_err(
            StatusCode::INTERNAL_SERVER_ERROR,
            "Création du dossier impossible",
        );
    }

    if !profile::write_to_file(
        &utils::build_path(&path, "profile.json"),
        &default_profile(),
    ) {
        return json_err(
            StatusCode::INTERNAL_SERVER_ERROR,
            "Écriture du profil impossible",
        );
    }

    crate::ha::republish_discovery(&st.ctx);
    let p = profile::load_from_dir(&path).unwrap_or_else(default_profile);
    json_ok(profile_to_value(&dir, &p, list_files(&path)))
}

async fn delete_profile(State(st): State<WebState>, AxPath(name): AxPath<String>) -> Response {
    if !utils::is_valid_directory_name(&name) || is_system_dir(&name) {
        return json_err(StatusCode::BAD_REQUEST, "Nom de profil invalide");
    }

    let path = utils::build_path(&st.profiles_dir, &name);
    if !path.is_dir() {
        return json_err(StatusCode::NOT_FOUND, "Profil introuvable");
    }

    match std::fs::remove_dir_all(&path) {
        Ok(()) => {
            crate::ha::republish_discovery(&st.ctx);
            json_ok(json!({ "ok": true }))
        }
        Err(e) => json_err(
            StatusCode::INTERNAL_SERVER_ERROR,
            format!("Suppression impossible : {e}"),
        ),
    }
}

/// Renames a profile directory and keeps last_applied.json in sync when the
/// renamed profile was the last applied one.
async fn rename_profile(
    State(st): State<WebState>,
    AxPath(name): AxPath<String>,
    Json(body): Json<Value>,
) -> Response {
    if !utils::is_valid_directory_name(&name) || is_system_dir(&name) {
        return json_err(StatusCode::BAD_REQUEST, "Nom de profil invalide");
    }
    let old_path = utils::build_path(&st.profiles_dir, &name);
    if !old_path.is_dir() {
        return json_err(StatusCode::NOT_FOUND, "Profil introuvable");
    }

    let new_name = body
        .get("name")
        .and_then(Value::as_str)
        .map(str::trim)
        .unwrap_or("");
    if new_name.is_empty() {
        return json_err(StatusCode::BAD_REQUEST, "Le nom du profil est requis");
    }
    let new_dir = slugify(new_name);
    if new_dir.is_empty() {
        return json_err(
            StatusCode::BAD_REQUEST,
            "Le nom doit contenir au moins une lettre ou un chiffre",
        );
    }
    if !utils::is_valid_directory_name(&new_dir) || is_system_dir(&new_dir) {
        return json_err(StatusCode::BAD_REQUEST, "Nom de dossier invalide");
    }

    if new_dir != name {
        let new_path = utils::build_path(&st.profiles_dir, &new_dir);
        if new_path.exists() {
            return json_err(StatusCode::CONFLICT, "Un profil avec ce nom existe déjà");
        }
        if let Err(e) = std::fs::rename(&old_path, &new_path) {
            return json_err(
                StatusCode::INTERNAL_SERVER_ERROR,
                format!("Renommage impossible : {e}"),
            );
        }

        let state_path = utils::build_path(&st.ctx.state_dir, "last_applied.json");
        if let Some(mut root) = utils::read_json_file(&state_path)
            && root.get("profileName").and_then(Value::as_str) == Some(name.as_str())
        {
            if let Some(obj) = root.as_object_mut() {
                obj.insert("profileName".to_string(), json!(new_dir.clone()));
            }
            if let Ok(text) = serde_json::to_string_pretty(&root) {
                let _ = std::fs::write(&state_path, text);
            }
        }
    }

    crate::ha::republish_discovery(&st.ctx);
    let dir = utils::build_path(&st.profiles_dir, &new_dir);
    let p = profile::load_from_dir(&dir).unwrap_or_else(default_profile);
    json_ok(profile_to_value(&new_dir, &p, list_files(&dir)))
}

/// Exports a profile as a single JSON package (.carillon): profile.json plus
/// base64-encoded image and sound assets.
async fn export_profile(State(st): State<WebState>, AxPath(name): AxPath<String>) -> Response {
    if !utils::is_valid_directory_name(&name) || is_system_dir(&name) {
        return json_err(StatusCode::BAD_REQUEST, "Nom de profil invalide");
    }
    let dir = utils::build_path(&st.profiles_dir, &name);
    if !dir.is_dir() {
        return json_err(StatusCode::NOT_FOUND, "Profil introuvable");
    }
    let Some(profile_json) = utils::read_json_file(&build_path_json(&dir)) else {
        return json_err(StatusCode::NOT_FOUND, "profile.json introuvable");
    };

    let Some(p) = profile::load_from_dir(&dir) else {
        return json_err(StatusCode::NOT_FOUND, "Profile.json illisible");
    };

    let mut assets: Vec<Value> = Vec::new();
    if !p.welcome.file.is_empty()
        && utils::is_valid_filename(&p.welcome.file, utils::FileClass::Animation).is_ok()
        && let Ok(bytes) = std::fs::read(utils::build_path(&dir, &p.welcome.file))
    {
        assets.push(json!({
            "file": p.welcome.file,
            "kind": "image",
            "data": b64_encode(&bytes),
        }));
    }
    if !p.ring_button.file.is_empty()
        && utils::is_valid_filename(&p.ring_button.file, utils::FileClass::Sound).is_ok()
        && let Ok(bytes) = std::fs::read(utils::build_path(&dir, &p.ring_button.file))
    {
        assets.push(json!({
            "file": p.ring_button.file,
            "kind": "sound",
            "data": b64_encode(&bytes),
        }));
    }

    json_ok(json!({
        "format": "doorbell-mqtt-unifi-profile",
        "version": 1,
        "name": name,
        "exportedAt": chrono::Utc::now().timestamp(),
        "profile": profile_json,
        "assets": assets,
    }))
}

fn build_path_json(dir: &Path) -> PathBuf {
    utils::build_path(dir, "profile.json")
}

fn import_profile_package(
    st: &WebState,
    raw_name: &str,
    pkg: &Value,
) -> Result<Value, (StatusCode, String)> {
    let name = raw_name.trim();
    if name.is_empty() {
        return Err((
            StatusCode::BAD_REQUEST,
            "Le nom du profil est requis".into(),
        ));
    }
    let dir_name = slugify(name);
    if dir_name.is_empty() {
        return Err((
            StatusCode::BAD_REQUEST,
            "Le nom doit contenir au moins une lettre ou un chiffre".into(),
        ));
    }
    if !utils::is_valid_directory_name(&dir_name) || is_system_dir(&dir_name) {
        return Err((StatusCode::BAD_REQUEST, "Nom de dossier invalide".into()));
    }
    let dest = utils::build_path(&st.profiles_dir, &dir_name);
    if dest.exists() {
        return Err((
            StatusCode::CONFLICT,
            "Un profil avec ce nom existe déjà".into(),
        ));
    }

    if pkg.get("format").and_then(Value::as_str) != Some("doorbell-mqtt-unifi-profile") {
        return Err((StatusCode::BAD_REQUEST, "Format de paquet invalide".into()));
    }
    if pkg.get("version").and_then(Value::as_i64) != Some(1) {
        return Err((
            StatusCode::BAD_REQUEST,
            "Version de paquet non supportée".into(),
        ));
    }
    let Some(profile_json) = pkg.get("profile").filter(|v| v.is_object()) else {
        return Err((
            StatusCode::BAD_REQUEST,
            "Profile.json manquant dans le paquet".into(),
        ));
    };
    let Some(assets) = pkg.get("assets").and_then(Value::as_array) else {
        return Err((
            StatusCode::BAD_REQUEST,
            "Liste des fichiers manquante".into(),
        ));
    };

    let tmp_root = utils::build_path(&st.profiles_dir, "tmp");
    if !utils::create_directory(&tmp_root) {
        return Err((
            StatusCode::INTERNAL_SERVER_ERROR,
            "Création du dossier temporaire impossible".into(),
        ));
    }
    let stamp = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(0);
    let staging = utils::build_path(&tmp_root, &format!("import_{stamp}"));
    if !utils::create_directory(&staging) {
        return Err((
            StatusCode::INTERNAL_SERVER_ERROR,
            "Création du dossier temporaire impossible".into(),
        ));
    }

    let result = (|| -> Result<Value, (StatusCode, String)> {
        let text = serde_json::to_string_pretty(profile_json).map_err(|e| {
            (
                StatusCode::BAD_REQUEST,
                format!("profile.json invalide : {e}"),
            )
        })?;
        std::fs::write(build_path_json(&staging), text).map_err(|e| {
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                format!("Écriture du profil impossible : {e}"),
            )
        })?;

        for item in assets {
            let obj = item.as_object().ok_or((
                StatusCode::BAD_REQUEST,
                "Fichier de paquet invalide".to_string(),
            ))?;
            let file = obj.get("file").and_then(Value::as_str).ok_or((
                StatusCode::BAD_REQUEST,
                "Nom de fichier manquant".to_string(),
            ))?;
            let kind = obj.get("kind").and_then(Value::as_str).ok_or((
                StatusCode::BAD_REQUEST,
                "Type de fichier manquant".to_string(),
            ))?;
            let data = obj.get("data").and_then(Value::as_str).ok_or((
                StatusCode::BAD_REQUEST,
                "Données de fichier manquantes".to_string(),
            ))?;
            let cls = match kind {
                "image" => utils::FileClass::Animation,
                "sound" => utils::FileClass::Sound,
                _ => {
                    return Err((
                        StatusCode::BAD_REQUEST,
                        format!("Type de fichier invalide : {kind}"),
                    ));
                }
            };
            if let Err(e) = utils::is_valid_filename(file, cls) {
                return Err((
                    StatusCode::BAD_REQUEST,
                    format!("Fichier '{file}' : {}", e.message),
                ));
            }
            let bytes = b64_decode(data).ok_or((
                StatusCode::BAD_REQUEST,
                format!("Données invalides pour '{file}'"),
            ))?;
            if bytes.is_empty() {
                return Err((StatusCode::BAD_REQUEST, format!("Fichier '{file}' vide")));
            }
            if bytes.len() > 1_048_576 {
                return Err((
                    StatusCode::BAD_REQUEST,
                    format!("Fichier '{file}' trop volumineux (max 1 Mo)"),
                ));
            }
            let path = utils::build_path(&staging, file);
            std::fs::write(&path, bytes).map_err(|e| {
                (
                    StatusCode::INTERNAL_SERVER_ERROR,
                    format!("Écriture de '{file}' impossible : {e}"),
                )
            })?;
            if let Err(e) = utils::is_valid_file(&path, cls) {
                return Err((
                    StatusCode::BAD_REQUEST,
                    format!("Fichier '{file}' invalide : {}", e.message),
                ));
            }
        }

        let p = profile::load_from_dir(&staging).ok_or((
            StatusCode::BAD_REQUEST,
            "profile.json illisible".to_string(),
        ))?;

        if !p.welcome.file.is_empty() {
            if let Err(e) = utils::is_valid_filename(&p.welcome.file, utils::FileClass::Animation) {
                return Err((
                    StatusCode::BAD_REQUEST,
                    format!("Nom d'image invalide : {}", e.message),
                ));
            }
            if !utils::build_path(&staging, &p.welcome.file).is_file() {
                return Err((
                    StatusCode::BAD_REQUEST,
                    format!("Image '{}' absente du paquet", p.welcome.file),
                ));
            }
        } else if p.welcome.enabled {
            return Err((
                StatusCode::BAD_REQUEST,
                "Image activée mais aucun fichier indiqué".into(),
            ));
        }
        if !p.ring_button.file.is_empty() {
            if let Err(e) = utils::is_valid_filename(&p.ring_button.file, utils::FileClass::Sound) {
                return Err((
                    StatusCode::BAD_REQUEST,
                    format!("Nom de sonnerie invalide : {}", e.message),
                ));
            }
            if !utils::build_path(&staging, &p.ring_button.file).is_file() {
                return Err((
                    StatusCode::BAD_REQUEST,
                    format!("Sonnerie '{}' absente du paquet", p.ring_button.file),
                ));
            }
        } else if p.ring_button.enabled {
            return Err((
                StatusCode::BAD_REQUEST,
                "Sonnerie activée mais aucun fichier indiqué".into(),
            ));
        }

        std::fs::rename(&staging, &dest).map_err(|e| {
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                format!("Création du profil impossible : {e}"),
            )
        })?;

        let p = profile::load_from_dir(&dest).unwrap_or_else(default_profile);
        Ok(profile_to_value(&dir_name, &p, list_files(&dest)))
    })();

    if result.is_err() {
        let _ = std::fs::remove_dir_all(&staging);
    }
    result
}

async fn import_profile(State(st): State<WebState>, Json(body): Json<Value>) -> Response {
    let name = body
        .get("name")
        .and_then(Value::as_str)
        .map(str::trim)
        .unwrap_or("");
    let Some(pkg) = body.get("package") else {
        return json_err(StatusCode::BAD_REQUEST, "Paquet manquant");
    };
    match import_profile_package(&st, name, pkg) {
        Ok(v) => {
            crate::ha::republish_discovery(&st.ctx);
            json_ok(v)
        }
        Err((status, msg)) => json_err(status, msg),
    }
}

async fn update_metadata(
    State(st): State<WebState>,
    AxPath(name): AxPath<String>,
    Json(body): Json<Value>,
) -> Response {
    if !utils::is_valid_directory_name(&name) || is_system_dir(&name) {
        return json_err(StatusCode::BAD_REQUEST, "Nom de profil invalide");
    }
    let dir = utils::build_path(&st.profiles_dir, &name);
    if !dir.is_dir() {
        return json_err(StatusCode::NOT_FOUND, "Profil introuvable");
    }

    let mut p = match profile::load_from_dir(&dir) {
        Some(p) => p,
        None => return json_err(StatusCode::NOT_FOUND, "profile.json introuvable"),
    };

    let apply_fields = |target: &mut String, value: Option<&Value>| {
        if let Some(v) = value.and_then(Value::as_str) {
            *target = v.to_string();
        }
    };

    if let Some(w) = body.get("welcome").and_then(Value::as_object) {
        if let Some(v) = w.get("enabled") {
            p.welcome.enabled = v.as_bool().unwrap_or(p.welcome.enabled);
        }
        if let Some(v) = w.get("loop") {
            p.welcome.loop_ = v.as_bool().unwrap_or(p.welcome.loop_);
        }
        if let Some(v) = w.get("count") {
            p.welcome.count = v.as_f64().map(|f| f as i32).unwrap_or(p.welcome.count);
        }
        if let Some(v) = w.get("durationMs") {
            p.welcome.duration_ms = v
                .as_f64()
                .map(|f| f as i32)
                .unwrap_or(p.welcome.duration_ms);
        }
        apply_fields(&mut p.welcome.file, w.get("file"));
    }

    let mut new_volume: Option<i32> = None;
    if let Some(r) = body.get("ringButton").and_then(Value::as_object) {
        if let Some(v) = r.get("enabled") {
            p.ring_button.enabled = v.as_bool().unwrap_or(p.ring_button.enabled);
        }
        if let Some(v) = r.get("repeatTimes") {
            p.ring_button.repeat_times = v
                .as_f64()
                .map(|f| f as i32)
                .unwrap_or(p.ring_button.repeat_times);
        }
        if let Some(v) = r.get("volume") {
            let volume = v
                .as_f64()
                .map(|f| (f as i32).clamp(0, 100))
                .unwrap_or(p.ring_button.volume);
            p.ring_button.volume = volume;
            new_volume = Some(volume);
        }
        apply_fields(&mut p.ring_button.file, r.get("file"));
    }

    if !profile::write_to_file(&utils::build_path(&dir, "profile.json"), &p) {
        return json_err(
            StatusCode::INTERNAL_SERVER_ERROR,
            "Écriture du profil impossible",
        );
    }

    if let Some(volume) = new_volume {
        state::save_ring_volume(&st.ctx.state_dir, volume);
        st.ctx.ha.set_ring_volume_state(volume);
    }

    json_ok(profile_to_value(&name, &p, list_files(&dir)))
}

/// Saves an uploaded asset into a profile, validates it and updates profile.json.
async fn upload_asset(
    State(st): State<WebState>,
    AxPath(name): AxPath<String>,
    mut mp: Multipart,
) -> Response {
    if !utils::is_valid_directory_name(&name) || is_system_dir(&name) {
        return json_err(StatusCode::BAD_REQUEST, "Nom de profil invalide");
    }
    let dir = utils::build_path(&st.profiles_dir, &name);
    if !dir.is_dir() {
        return json_err(StatusCode::NOT_FOUND, "Profil introuvable");
    }

    let mut kind: Option<String> = None;
    let mut filename: Option<String> = None;
    let mut bytes: Option<Vec<u8>> = None;

    loop {
        let field = match mp.next_field().await {
            Ok(Some(f)) => f,
            Ok(None) => break,
            Err(_) => return json_err(StatusCode::BAD_REQUEST, "Upload mal formé"),
        };
        match field.name() {
            Some("kind") => kind = field.text().await.ok().map(|s| s.trim().to_string()),
            Some("file") => {
                filename = field.file_name().map(String::from);
                match field.bytes().await {
                    Ok(b) => bytes = Some(b.to_vec()),
                    Err(_) => {
                        return json_err(StatusCode::PAYLOAD_TOO_LARGE, "Fichier trop volumineux");
                    }
                }
            }
            _ => {}
        }
    }

    let kind = kind.unwrap_or_default();
    let fname = filename.unwrap_or_default();
    let data = match bytes {
        Some(b) if !b.is_empty() => b,
        _ => return json_err(StatusCode::BAD_REQUEST, "Fichier manquant"),
    };

    let (cls, section) = match kind.as_str() {
        "image" => (utils::FileClass::Animation, "welcome"),
        "sound" => (utils::FileClass::Sound, "ringButton"),
        _ => {
            return json_err(
                StatusCode::BAD_REQUEST,
                "Champ « kind » invalide (image|sound)",
            );
        }
    };

    if fname.eq_ignore_ascii_case("profile.json") {
        return json_err(StatusCode::BAD_REQUEST, "Ce nom de fichier est réservé");
    }
    if let Err(e) = utils::is_valid_filename(&fname, cls) {
        return json_err(StatusCode::BAD_REQUEST, e.message);
    }

    let target = utils::build_path(&dir, &fname);
    let suffix = format!(
        "{:x}",
        std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|d| d.as_nanos())
            .unwrap_or(0)
    );
    let tmp = utils::build_path(&dir, &format!(".{suffix}.{fname}"));

    if std::fs::write(&tmp, &data).is_err() {
        let _ = std::fs::remove_file(&tmp);
        return json_err(
            StatusCode::INTERNAL_SERVER_ERROR,
            "Écriture du fichier impossible",
        );
    }

    if let Err(e) = utils::is_valid_file(&tmp, cls) {
        let _ = std::fs::remove_file(&tmp);
        return json_err(StatusCode::BAD_REQUEST, e.message);
    }

    if std::fs::rename(&tmp, &target).is_err() {
        let _ = std::fs::remove_file(&tmp);
        return json_err(
            StatusCode::INTERNAL_SERVER_ERROR,
            "Déplacement du fichier impossible",
        );
    }

    let mut p = profile::load_from_dir(&dir).unwrap_or_else(default_profile);
    if section == "welcome" {
        p.welcome.file = fname.clone();
        p.welcome.enabled = true;
    } else {
        p.ring_button.file = fname.clone();
        p.ring_button.enabled = true;
    }

    if !profile::write_to_file(&utils::build_path(&dir, "profile.json"), &p) {
        let _ = std::fs::remove_file(&target);
        return json_err(
            StatusCode::INTERNAL_SERVER_ERROR,
            "Mise à jour du profil impossible",
        );
    }

    json_ok(profile_to_value(&name, &p, list_files(&dir)))
}

fn resolve_profile(state: &WebState, name: &str) -> Option<(PathBuf, profile::Profile)> {
    if !utils::is_valid_directory_name(name) || is_system_dir(name) {
        return None;
    }
    let dir = utils::build_path(&state.profiles_dir, name);
    if !dir.is_dir() {
        return None;
    }
    let p = profile::load_from_dir(&dir)?;
    Some((dir, p))
}

fn serve_file(path: &Path, mime: &str) -> Response {
    match std::fs::read(path) {
        Ok(bytes) => Response::builder()
            .status(StatusCode::OK)
            .header(header::CONTENT_TYPE, mime)
            .header(header::CACHE_CONTROL, "private, max-age=3600")
            .body(Body::from(bytes))
            .unwrap(),
        Err(_) => json_err(StatusCode::NOT_FOUND, "Fichier introuvable"),
    }
}

async fn profile_image(State(st): State<WebState>, AxPath(name): AxPath<String>) -> Response {
    let Some((dir, p)) = resolve_profile(&st, &name) else {
        return json_err(StatusCode::NOT_FOUND, "Profil introuvable");
    };
    if p.welcome.file.is_empty() {
        return json_err(StatusCode::NOT_FOUND, "Aucune image configurée");
    }
    serve_file(&utils::build_path(&dir, &p.welcome.file), "image/png")
}

async fn profile_sound(State(st): State<WebState>, AxPath(name): AxPath<String>) -> Response {
    let Some((dir, p)) = resolve_profile(&st, &name) else {
        return json_err(StatusCode::NOT_FOUND, "Profil introuvable");
    };
    if p.ring_button.file.is_empty() {
        return json_err(StatusCode::NOT_FOUND, "Aucune sonnerie configurée");
    }
    let mime = if p.ring_button.file.to_ascii_lowercase().ends_with(".wav") {
        "audio/wav"
    } else {
        "audio/ogg"
    };
    serve_file(&utils::build_path(&dir, &p.ring_button.file), mime)
}

async fn apply_profile(State(st): State<WebState>, AxPath(name): AxPath<String>) -> Response {
    if !utils::is_valid_directory_name(&name) || is_system_dir(&name) {
        return json_err(StatusCode::BAD_REQUEST, "Nom de profil invalide");
    }
    let dir = utils::build_path(&st.profiles_dir, &name);
    if !dir.is_dir() {
        return json_err(StatusCode::NOT_FOUND, "Profil introuvable");
    }

    run_action(st, move |ctx| {
        command::apply_profile_dir(ctx, &dir, &name);
    })
    .await
}

/// Pulls the doorbell's live profile into the named profile directory.
async fn pull_profile(State(st): State<WebState>, AxPath(name): AxPath<String>) -> Response {
    if !utils::is_valid_directory_name(&name) || is_system_dir(&name) {
        return json_err(StatusCode::BAD_REQUEST, "Nom de profil invalide");
    }
    let dir = utils::build_path(&st.profiles_dir, &name);
    if !dir.is_dir() {
        return json_err(StatusCode::NOT_FOUND, "Profil introuvable");
    }

    run_action(st, move |ctx| {
        command::sync_profile_dir(ctx, &dir, &name);
    })
    .await
}

// ---- Sync ----

/// Comparison of each local profile against the doorbell's live IPC state.
/// In legacy mode the feature is unsupported (like validation).
async fn sync_status(State(st): State<WebState>) -> Response {
    if st.ctx.cfg.apply_method == ApplyMethod::Legacy {
        return json_ok(json!({
            "supported": false,
            "applyMethod": "legacy",
            "profiles": [],
        }));
    }

    match command::sync_statuses(&st.ctx) {
        Ok(statuses) => {
            let profiles: Vec<Value> = statuses
                .into_iter()
                .map(|(name, status)| json!({ "name": name, "status": status }))
                .collect();
            json_ok(json!({
                "supported": true,
                "applyMethod": "ipc",
                "profiles": profiles,
            }))
        }
        Err(e) => (
            StatusCode::SERVICE_UNAVAILABLE,
            Json(json!({ "error": e.message, "code": e.code })),
        )
            .into_response(),
    }
}

// ---- Freesound sound library ----

const FREESOUND_MAX_BYTES: usize = 10 * 1024 * 1024;

fn freesound_api_key(config_path: &Path) -> Option<String> {
    std::env::var("FREESOUND_API_KEY")
        .ok()
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .or_else(|| read_secret_file(config_path, "FREESOUND_API_KEY"))
}

fn parse_freesound_results(body: &Value) -> Vec<Value> {
    let Some(items) = body.get("results").and_then(Value::as_array) else {
        return Vec::new();
    };
    items
        .iter()
        .filter_map(|snd| {
            let id = snd.get("id").and_then(Value::as_i64)?;
            let name = snd.get("name").and_then(Value::as_str).unwrap_or("");
            let duration = snd.get("duration").and_then(Value::as_f64).unwrap_or(0.0);
            let username = snd.get("username").and_then(Value::as_str).unwrap_or("");
            let license = snd.get("license").and_then(Value::as_str).unwrap_or("");
            let preview = snd
                .get("previews")
                .and_then(|p| p.get("preview-hq-ogg"))
                .and_then(Value::as_str)
                .filter(|u| !u.is_empty())?;
            let license_short = if license.contains("publicdomain/zero") {
                "CC0"
            } else if license.contains("by/") {
                "CC-BY"
            } else if license.contains("by-nc") {
                "CC-BY-NC"
            } else {
                license
            };
            Some(json!({
                "id": id,
                "name": name,
                "duration": duration,
                "username": username,
                "license": license_short,
                "preview": preview,
            }))
        })
        .collect()
}

async fn freesound_search(
    State(st): State<WebState>,
    Query(params): Query<HashMap<String, String>>,
) -> Response {
    let Some(key) = freesound_api_key(&st.config_path) else {
        return json_err(
            StatusCode::SERVICE_UNAVAILABLE,
            "Clé API Freesound non configurée",
        );
    };
    let query = params.get("q").map(|s| s.trim()).unwrap_or("").to_string();
    if query.is_empty() {
        return json_ok(json!({ "provider": "freesound", "results": [] }));
    }
    let cc0 = params.get("cc0").map(|v| v != "0").unwrap_or(true);
    let filter = if cc0 {
        "license:\"Creative Commons 0\" duration:[0.1 TO 20]"
    } else {
        "duration:[0.1 TO 20]"
    };
    let mut url = reqwest::Url::parse("https://freesound.org/apiv2/search/text/")
        .expect("static freesound search url");
    url.query_pairs_mut()
        .append_pair("query", &query)
        .append_pair("token", &key)
        .append_pair("fields", "id,name,duration,username,license,previews")
        .append_pair("page_size", "24")
        .append_pair("sort", "score")
        .append_pair("filter", filter);

    let client = giphy_client();
    let resp = match client.get(url).send().await {
        Ok(r) => r,
        Err(_) => {
            return json_err(StatusCode::BAD_GATEWAY, "Impossible de contacter Freesound");
        }
    };
    if !resp.status().is_success() {
        return json_err(StatusCode::BAD_GATEWAY, "Erreur API Freesound");
    }
    let body: Value = match resp.json().await {
        Ok(v) => v,
        Err(_) => return json_err(StatusCode::BAD_GATEWAY, "Réponse Freesound invalide"),
    };
    let results = parse_freesound_results(&body);
    json_ok(json!({ "provider": "freesound", "results": results }))
}

async fn freesound_download(State(st): State<WebState>, AxPath(id): AxPath<String>) -> Response {
    if id.is_empty() || id.len() > 12 || !id.chars().all(|c| c.is_ascii_digit()) {
        return json_err(StatusCode::BAD_REQUEST, "Identifiant son invalide");
    }
    let Some(key) = freesound_api_key(&st.config_path) else {
        return json_err(
            StatusCode::SERVICE_UNAVAILABLE,
            "Clé API Freesound non configurée",
        );
    };
    let mut api_url = reqwest::Url::parse(&format!("https://freesound.org/apiv2/sounds/{id}/"))
        .expect("valid freesound sound url");
    api_url
        .query_pairs_mut()
        .append_pair("token", &key)
        .append_pair("fields", "id,name,previews");

    let client = giphy_client();
    let resp = match client.get(api_url).send().await {
        Ok(r) => r,
        Err(_) => {
            return json_err(StatusCode::BAD_GATEWAY, "Impossible de contacter Freesound");
        }
    };
    if !resp.status().is_success() {
        return json_err(StatusCode::BAD_GATEWAY, "Erreur API Freesound");
    }
    let body: Value = match resp.json().await {
        Ok(v) => v,
        Err(_) => return json_err(StatusCode::BAD_GATEWAY, "Réponse Freesound invalide"),
    };
    let previews = match body.get("previews") {
        Some(p) => p,
        None => return json_err(StatusCode::BAD_GATEWAY, "Réponse Freesound invalide"),
    };
    let Some(media_url) = previews
        .get("preview-hq-ogg")
        .and_then(Value::as_str)
        .filter(|u| !u.is_empty())
        .or_else(|| {
            previews
                .get("preview-hq-mp3")
                .and_then(Value::as_str)
                .filter(|u| !u.is_empty())
        })
    else {
        return json_err(StatusCode::BAD_GATEWAY, "Réponse Freesound invalide");
    };
    let parsed_host = media_url
        .strip_prefix("https://")
        .and_then(|rest| rest.split('/').next())
        .unwrap_or("");
    if parsed_host != "freesound.org" && !parsed_host.ends_with(".freesound.org") {
        return json_err(StatusCode::BAD_GATEWAY, "Réponse Freesound invalide");
    }
    let media = match client.get(media_url).send().await {
        Ok(r) => r,
        Err(_) => {
            return json_err(StatusCode::BAD_GATEWAY, "Impossible de contacter Freesound");
        }
    };
    if !media.status().is_success() {
        return json_err(StatusCode::BAD_GATEWAY, "Erreur API Freesound");
    }
    if let Some(len) = media.content_length()
        && len > FREESOUND_MAX_BYTES as u64
    {
        return json_err(StatusCode::PAYLOAD_TOO_LARGE, "Son trop volumineux");
    }
    let bytes = match media.bytes().await {
        Ok(b) => b,
        Err(_) => return json_err(StatusCode::BAD_GATEWAY, "Erreur API Freesound"),
    };
    if bytes.len() > FREESOUND_MAX_BYTES {
        return json_err(StatusCode::PAYLOAD_TOO_LARGE, "Son trop volumineux");
    }
    if bytes.len() < 4 {
        return json_err(StatusCode::BAD_GATEWAY, "Réponse Freesound invalide");
    }
    let mime = if bytes.starts_with(b"OggS") {
        "audio/ogg"
    } else if bytes.starts_with(b"ID3") || (bytes[0] == 0xFF && (bytes[1] & 0xE0) == 0xE0) {
        "audio/mpeg"
    } else if bytes.starts_with(b"RIFF") {
        "audio/wav"
    } else {
        return json_err(StatusCode::BAD_GATEWAY, "Réponse Freesound invalide");
    };

    Response::builder()
        .status(StatusCode::OK)
        .header(header::CONTENT_TYPE, mime)
        .header(header::CACHE_CONTROL, "private, max-age=3600")
        .body(Body::from(bytes.to_vec()))
        .unwrap()
}

// ---- Giphy GIF library ----

const GIPHY_MAX_BYTES: usize = 15 * 1024 * 1024;

fn read_secret_file(config_path: &Path, env_name: &str) -> Option<String> {
    let dir = config_path.parent().unwrap_or_else(|| Path::new("."));
    let content = std::fs::read_to_string(dir.join("secrets.env")).ok()?;
    for line in content.lines() {
        let line = line.trim();
        if let Some((k, v)) = line.split_once('=')
            && k.trim() == env_name
        {
            let v = v.trim().trim_matches('"').trim_matches('\'');
            if !v.is_empty() {
                return Some(v.to_string());
            }
        }
    }
    None
}

fn giphy_api_key(config_path: &Path) -> Option<String> {
    std::env::var("GIPHY_API_KEY")
        .ok()
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .or_else(|| read_secret_file(config_path, "GIPHY_API_KEY"))
}

fn url_encode_component(s: &str) -> String {
    let mut out = String::new();
    for b in s.bytes() {
        if b.is_ascii_alphanumeric() || matches!(b, b'-' | b'_' | b'.' | b'~') {
            out.push(b as char);
        } else {
            out.push_str(&format!("%{b:02X}"));
        }
    }
    out
}

fn giphy_lang(raw: Option<&String>) -> &'static str {
    match raw.map(String::as_str) {
        Some("fr") => "fr",
        Some("de") => "de",
        Some("nl") => "nl",
        Some("ja") => "ja",
        _ => "en",
    }
}

fn giphy_image_url(images: &Value, keys: &[&str]) -> Option<String> {
    for key in keys {
        if let Some(url) = images
            .get(*key)
            .and_then(|v| v.get("url"))
            .and_then(Value::as_str)
            .filter(|s| !s.is_empty())
        {
            return Some(url.to_string());
        }
    }
    None
}

fn giphy_dimension(images: &Value, key: &str, field: &str) -> u32 {
    let Some(v) = images.get(key).and_then(|o| o.get(field)) else {
        return 0;
    };
    if let Some(n) = v.as_u64() {
        return n as u32;
    }
    if let Some(s) = v.as_str() {
        return s.parse::<u32>().unwrap_or(0);
    }
    0
}

fn parse_giphy_results(body: &Value) -> Vec<Value> {
    let Some(items) = body.get("data").and_then(Value::as_array) else {
        return Vec::new();
    };
    items
        .iter()
        .filter_map(|gif| {
            let id = gif.get("id").and_then(Value::as_str)?;
            let images = gif.get("images")?;
            let preview = giphy_image_url(
                images,
                &[
                    "fixed_width_still",
                    "fixed_width",
                    "downsized_still",
                    "downsized_medium",
                ],
            )?;
            let title = gif.get("title").and_then(Value::as_str).unwrap_or("");
            Some(json!({
                "id": id,
                "title": title,
                "preview": preview,
                "width": giphy_dimension(images, "original", "width"),
                "height": giphy_dimension(images, "original", "height"),
            }))
        })
        .collect()
}

fn giphy_client() -> reqwest::Client {
    reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(12))
        .user_agent("Unifi-G4-Doorbell-manager/1.1")
        .build()
        .unwrap_or_default()
}

async fn giphy_search(
    State(st): State<WebState>,
    Query(params): Query<HashMap<String, String>>,
) -> Response {
    let Some(key) = giphy_api_key(&st.config_path) else {
        return json_err(
            StatusCode::SERVICE_UNAVAILABLE,
            "Clé API Giphy non configurée",
        );
    };
    let query = params.get("q").map(|s| s.trim()).unwrap_or("").to_string();
    let lang = giphy_lang(params.get("lang"));
    let encoded_key = url_encode_component(&key);
    let url = if query.is_empty() {
        format!(
            "https://api.giphy.com/v1/gifs/trending?api_key={encoded_key}&limit=24&rating=g&lang={lang}"
        )
    } else {
        format!(
            "https://api.giphy.com/v1/gifs/search?api_key={encoded_key}&q={}&limit=24&rating=g&lang={lang}",
            url_encode_component(&query)
        )
    };

    let client = giphy_client();
    let resp = match client.get(&url).send().await {
        Ok(r) => r,
        Err(_) => {
            return json_err(StatusCode::BAD_GATEWAY, "Impossible de contacter Giphy");
        }
    };
    if !resp.status().is_success() {
        return json_err(StatusCode::BAD_GATEWAY, "Erreur API Giphy");
    }
    let body: Value = match resp.json().await {
        Ok(v) => v,
        Err(_) => return json_err(StatusCode::BAD_GATEWAY, "Réponse Giphy invalide"),
    };
    let results = parse_giphy_results(&body);
    json_ok(json!({ "provider": "giphy", "results": results }))
}

async fn giphy_download(State(st): State<WebState>, AxPath(id): AxPath<String>) -> Response {
    if id.is_empty()
        || id.len() > 64
        || !id
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-')
    {
        return json_err(StatusCode::BAD_REQUEST, "Identifiant GIF invalide");
    }
    let Some(key) = giphy_api_key(&st.config_path) else {
        return json_err(
            StatusCode::SERVICE_UNAVAILABLE,
            "Clé API Giphy non configurée",
        );
    };

    let client = giphy_client();
    let api_url = format!(
        "https://api.giphy.com/v1/gifs/{}?api_key={}",
        url_encode_component(&id),
        url_encode_component(&key)
    );
    let resp = match client.get(&api_url).send().await {
        Ok(r) => r,
        Err(_) => {
            return json_err(StatusCode::BAD_GATEWAY, "Impossible de contacter Giphy");
        }
    };
    if !resp.status().is_success() {
        return json_err(StatusCode::BAD_GATEWAY, "Erreur API Giphy");
    }
    let body: Value = match resp.json().await {
        Ok(v) => v,
        Err(_) => return json_err(StatusCode::BAD_GATEWAY, "Réponse Giphy invalide"),
    };
    let Some(images) = body.pointer("/data/images") else {
        return json_err(StatusCode::BAD_GATEWAY, "Réponse Giphy invalide");
    };
    let Some(media_url) = giphy_image_url(
        images,
        &[
            "original",
            "downsized_large",
            "downsized_medium",
            "downsized",
        ],
    ) else {
        return json_err(StatusCode::BAD_GATEWAY, "Réponse Giphy invalide");
    };
    let parsed_host = media_url
        .strip_prefix("https://")
        .and_then(|rest| rest.split('/').next())
        .unwrap_or("");
    if parsed_host != "giphy.com" && !parsed_host.ends_with(".giphy.com") {
        return json_err(StatusCode::BAD_GATEWAY, "Réponse Giphy invalide");
    }

    let media = match client.get(&media_url).send().await {
        Ok(r) => r,
        Err(_) => {
            return json_err(StatusCode::BAD_GATEWAY, "Impossible de contacter Giphy");
        }
    };
    if !media.status().is_success() {
        return json_err(StatusCode::BAD_GATEWAY, "Erreur API Giphy");
    }
    if let Some(len) = media.content_length()
        && len > GIPHY_MAX_BYTES as u64
    {
        return json_err(StatusCode::PAYLOAD_TOO_LARGE, "GIF trop volumineux");
    }
    let bytes = match media.bytes().await {
        Ok(b) => b,
        Err(_) => return json_err(StatusCode::BAD_GATEWAY, "Erreur API Giphy"),
    };
    if bytes.len() > GIPHY_MAX_BYTES {
        return json_err(StatusCode::PAYLOAD_TOO_LARGE, "GIF trop volumineux");
    }
    if bytes.len() < 6 || (&bytes[..6] != b"GIF87a" && &bytes[..6] != b"GIF89a") {
        return json_err(StatusCode::BAD_GATEWAY, "Réponse Giphy invalide");
    }

    Response::builder()
        .status(StatusCode::OK)
        .header(header::CONTENT_TYPE, "image/gif")
        .header(header::CACHE_CONTROL, "private, max-age=3600")
        .body(Body::from(bytes.to_vec()))
        .unwrap()
}

// ---- Server ----

fn build_router(ctx: Arc<Ctx>, config_path: PathBuf, profiles_dir: PathBuf) -> Router {
    let state = WebState {
        ctx,
        config_path,
        profiles_dir,
        action_lock: Arc::new(Mutex::new(())),
    };

    Router::new()
        .route("/", get(index))
        .route("/style.css", get(stylesheet))
        .route("/app.js", get(javascript))
        .route("/api/bootstrap", get(bootstrap))
        .route("/api/config", put(update_config))
        .route("/api/profiles", post(create_profile))
        .route("/api/profiles/import", post(import_profile))
        .route("/api/profiles/{name}", delete(delete_profile))
        .route("/api/profiles/{name}/rename", put(rename_profile))
        .route("/api/profiles/{name}/export", get(export_profile))
        .route("/api/profiles/{name}/metadata", put(update_metadata))
        .route("/api/profiles/{name}/upload", post(upload_asset))
        .route("/api/profiles/{name}/image", get(profile_image))
        .route("/api/profiles/{name}/sound", get(profile_sound))
        .route("/api/profiles/{name}/apply", post(apply_profile))
        .route("/api/profiles/{name}/sync", post(pull_profile))
        .route("/api/sync/status", get(sync_status))
        .route("/api/gifs/search", get(giphy_search))
        .route("/api/gifs/{id}/download", get(giphy_download))
        .route("/api/fsounds/search", get(freesound_search))
        .route("/api/fsounds/{id}/download", get(freesound_download))
        .with_state(state)
        .layer(DefaultBodyLimit::max(12 * 1024 * 1024))
}

/// Builds the router and blocks on the tokio runtime (intended for a thread).
pub fn run(ctx: Arc<Ctx>, config_path: PathBuf, profiles_dir: PathBuf, bind: &str, port: u16) {
    let app = build_router(ctx, config_path, profiles_dir);

    let rt = tokio::runtime::Builder::new_multi_thread()
        .worker_threads(2)
        .thread_name("web-ui")
        .enable_all()
        .build()
        .expect("tokio runtime for web UI");

    let addr = format!("{bind}:{port}");
    rt.block_on(async move {
        match tokio::net::TcpListener::bind(&addr).await {
            Ok(listener) => {
                let local = listener
                    .local_addr()
                    .map(|a| a.to_string())
                    .unwrap_or_else(|_| addr.clone());
                log_info!("Web interface listening on http://{local}");
                if let Err(e) = axum::serve(listener, app).await {
                    log_error!("Web server error: {e}");
                }
            }
            Err(e) => {
                log_error!("Failed to bind web interface on {addr}: {e}");
            }
        }
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn test_app() -> (Router, PathBuf) {
        let base = std::env::temp_dir().join(format!(
            "doorbell-web-test-{}-{}",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        let profiles = base.join("profiles");
        let state_dir = base.join("state");
        std::fs::create_dir_all(&profiles).unwrap();
        std::fs::create_dir_all(&state_dir).unwrap();
        let config_path = base.join("config.json");
        std::fs::write(
            &config_path,
            std::fs::read("tests/fixtures/config/config_valid.json").unwrap(),
        )
        .unwrap();

        let cfg = crate::config::load(&config_path).unwrap();
        let opts = rumqttc::MqttOptions::new("web-test", "127.0.0.1", 1883);
        let (client, conn) = rumqttc::Client::new(opts, 16);
        let ha = crate::ha::Ha::new(client.clone(), &cfg.mqtt);
        // Drop must not happen inside the tokio test runtime.
        std::mem::forget(conn);
        std::mem::forget(client);
        let repo = crate::repo::ProfilesRepo::init(&profiles).unwrap();
        let ctx = Arc::new(Ctx {
            cfg,
            ha,
            repo,
            state_dir,
        });
        let app = build_router(ctx, config_path, profiles);
        (app, base)
    }

    async fn send(
        app: &Router,
        method: &str,
        uri: &str,
        body: Option<Value>,
    ) -> (StatusCode, Value) {
        use axum::body::Body;
        use axum::http::Request;
        use tower::ServiceExt;
        let mut builder = Request::builder().method(method).uri(uri);
        let req_body = if let Some(v) = body {
            builder = builder.header("content-type", "application/json");
            Body::from(v.to_string())
        } else {
            Body::empty()
        };
        let resp = app
            .clone()
            .oneshot(builder.body(req_body).unwrap())
            .await
            .unwrap();
        let status = resp.status();
        let bytes = axum::body::to_bytes(resp.into_body(), usize::MAX)
            .await
            .unwrap();
        let json = serde_json::from_slice(&bytes).unwrap_or(Value::Null);
        (status, json)
    }

    #[test]
    fn parses_giphy_results() {
        let body = json!({
            "data": [{
                "id": "abc123",
                "title": "Test GIF",
                "images": {
                    "fixed_width_still": {"url": "https://media.giphy.com/thumb.gif"},
                    "original": {"url": "https://media.giphy.com/orig.gif", "width": "480", "height": "270"}
                }
            }, {
                "id": "bad",
                "title": "No preview",
                "images": {}
            }]
        });
        let results = parse_giphy_results(&body);
        assert_eq!(results.len(), 1);
        assert_eq!(results[0]["id"], "abc123");
        assert_eq!(results[0]["preview"], "https://media.giphy.com/thumb.gif");
        assert_eq!(results[0]["width"], 480);
        assert_eq!(results[0]["height"], 270);
    }

    #[test]
    fn parses_freesound_results() {
        let body = json!({
            "results": [{
                "id": 461168,
                "name": "Glazed Bell.wav",
                "duration": 2.5,
                "username": "alice",
                "license": "http://creativecommons.org/publicdomain/zero/1.0/",
                "previews": {"preview-hq-ogg": "https://cdn.freesound.org/p.ogg"}
            }, {
                "id": 2,
                "name": "No preview",
                "duration": 1.0,
                "username": "bob",
                "license": "https://creativecommons.org/licenses/by/4.0/",
                "previews": {}
            }]
        });
        let results = parse_freesound_results(&body);
        assert_eq!(results.len(), 1);
        assert_eq!(results[0]["id"], 461168);
        assert_eq!(results[0]["license"], "CC0");
        assert_eq!(results[0]["preview"], "https://cdn.freesound.org/p.ogg");
    }

    #[tokio::test]
    async fn freesound_search_requires_api_key() {
        let (app, base) = test_app();
        let (status, err) = send(&app, "GET", "/api/fsounds/search?q=bell", None).await;
        assert_eq!(status, StatusCode::SERVICE_UNAVAILABLE);
        assert_eq!(err["key"], "web.err.freesoundNoKey");
        let _ = std::fs::remove_dir_all(base);
    }

    #[tokio::test]
    async fn giphy_search_requires_api_key() {
        let (app, base) = test_app();
        let (status, err) = send(&app, "GET", "/api/gifs/search?q=cat", None).await;
        assert_eq!(status, StatusCode::SERVICE_UNAVAILABLE);
        assert_eq!(err["key"], "web.err.giphyNoKey");
        let _ = std::fs::remove_dir_all(base);
    }

    #[tokio::test]
    async fn serves_static_assets() {
        let (app, base) = test_app();
        let (status, _) = send(&app, "GET", "/", None).await;
        assert_eq!(status, StatusCode::OK);
        let (status, _) = send(&app, "GET", "/style.css", None).await;
        assert_eq!(status, StatusCode::OK);
        let (status, _) = send(&app, "GET", "/app.js", None).await;
        assert_eq!(status, StatusCode::OK);
        let _ = std::fs::remove_dir_all(base);
    }

    #[tokio::test]
    async fn profile_crud_export_import() {
        let (app, base) = test_app();
        let (status, created) = send(
            &app,
            "POST",
            "/api/profiles",
            Some(json!({"name": "My Profile"})),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(created["name"], "my_profile");

        let (status, updated) = send(
            &app,
            "PUT",
            "/api/profiles/my_profile/metadata",
            Some(json!({"welcome": {"enabled": false}, "ringButton": {"enabled": false, "volume": 42}})),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(updated["ringButton"]["volume"], 42);

        let (status, pkg) = send(&app, "GET", "/api/profiles/my_profile/export", None).await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(pkg["format"], "doorbell-mqtt-unifi-profile");

        let (status, imported) = send(
            &app,
            "POST",
            "/api/profiles/import",
            Some(json!({"name": "Imported", "package": pkg})),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(imported["name"], "imported");

        let (status, _) = send(
            &app,
            "PUT",
            "/api/profiles/imported/rename",
            Some(json!({"name": "Renamed"})),
        )
        .await;
        assert_eq!(status, StatusCode::OK);

        let (status, _) = send(&app, "DELETE", "/api/profiles/my_profile", None).await;
        assert_eq!(status, StatusCode::OK);

        let (status, boot) = send(&app, "GET", "/api/bootstrap", None).await;
        assert_eq!(status, StatusCode::OK);
        let names: Vec<_> = boot["profiles"]
            .as_array()
            .unwrap()
            .iter()
            .map(|p| p["name"].as_str().unwrap())
            .collect();
        assert_eq!(names, vec!["renamed"]);

        let (status, _) = send(
            &app,
            "POST",
            "/api/profiles",
            Some(json!({"name": "my_profile"})),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        let (status, err) = send(
            &app,
            "POST",
            "/api/profiles",
            Some(json!({"name": "my_profile"})),
        )
        .await;
        assert_eq!(status, StatusCode::CONFLICT);
        assert_eq!(err["key"], "web.err.profileExists");

        let _ = std::fs::remove_dir_all(base);
    }

    #[tokio::test]
    async fn bootstrap_hides_secrets_and_update_migrates_them() {
        let (app, base) = test_app();
        let config_path = base.join("config.json");
        let mut cfg: Value = serde_json::from_str(
            &std::fs::read_to_string("tests/fixtures/config/config_valid.json").unwrap(),
        )
        .unwrap();
        cfg["mqtt"]["password"] = json!("mqtt-secret");
        cfg["mqtt"]["keypass"] = json!("keypass-secret");
        cfg["ssh"]["password"] = json!("ssh-secret");
        std::fs::write(&config_path, serde_json::to_string_pretty(&cfg).unwrap()).unwrap();

        let (status, boot) = send(&app, "GET", "/api/bootstrap", None).await;
        assert_eq!(status, StatusCode::OK);
        let dumped = boot.to_string();
        assert!(!dumped.contains("mqtt-secret"));
        assert!(!dumped.contains("keypass-secret"));
        assert!(!dumped.contains("ssh-secret"));
        assert!(boot["config"]["mqtt"].get("password").is_none());
        assert!(boot["config"]["mqtt"].get("keypass").is_none());
        assert!(boot["config"]["ssh"].get("password").is_none());
        assert_eq!(boot["config"]["mqtt"]["host"], "192.168.1.x");

        let sanitized = boot["config"].clone();
        let (status, _) = send(&app, "PUT", "/api/config", Some(sanitized.clone())).await;
        assert_eq!(status, StatusCode::OK);
        let saved: Value =
            serde_json::from_str(&std::fs::read_to_string(&config_path).unwrap()).unwrap();
        assert!(saved["mqtt"].get("password").is_none());
        assert!(saved["ssh"].get("password").is_none());
        assert_eq!(saved["mqtt"]["keypass"], "keypass-secret");
        let secrets = std::fs::read_to_string(base.join("secrets.env")).unwrap();
        assert!(secrets.contains("MQTT_PASSWORD=mqtt-secret"));
        assert!(secrets.contains("UNIFI_PROTECT_RECOVERY_CODE=ssh-secret"));

        let mut body = sanitized;
        body["mqtt"]["password"] = json!("new-mqtt-secret");
        body["_recovery_code"] = json!("new-recovery");
        let (status, _) = send(&app, "PUT", "/api/config", Some(body)).await;
        assert_eq!(status, StatusCode::OK);
        let saved_text = std::fs::read_to_string(&config_path).unwrap();
        assert!(!saved_text.contains("new-mqtt-secret"));
        assert!(!saved_text.contains("new-recovery"));
        let secrets = std::fs::read_to_string(base.join("secrets.env")).unwrap();
        assert!(secrets.contains("MQTT_PASSWORD=new-mqtt-secret"));
        assert!(secrets.contains("UNIFI_PROTECT_RECOVERY_CODE=new-recovery"));
        assert_eq!(
            serde_json::from_str::<Value>(&saved_text).unwrap()["mqtt"]["keypass"],
            "keypass-secret"
        );

        let _ = std::fs::remove_dir_all(base);
    }

    #[test]
    fn base64_roundtrip() {
        for sample in [b"".as_slice(), b"f", b"fo", b"foo", b"hello world!"] {
            let enc = b64_encode(sample);
            assert_eq!(b64_decode(&enc).as_deref(), Some(sample));
        }
        assert!(b64_decode("!!!").is_none());
    }

    #[test]
    fn validates_good_config() {
        let cfg = json!({
            "mqtt": { "host": "192.168.1.5", "port": 1883 },
            "ssh": { "host": "10.0.0.1" },
            "unifi": { "apply_method": "ipc" },
        });
        assert_eq!(validate_config_value(&cfg), None);
    }

    #[test]
    fn rejects_missing_required_sections() {
        assert!(validate_config_value(&json!({ "mqtt": { "host": "h" } })).is_some());
        assert!(
            validate_config_value(&json!({
                "mqtt": { "host": "h" }, "ssh": {}
            }))
            .is_some()
        );
        assert!(validate_config_value(&json!({})).is_some());
    }

    #[test]
    fn rejects_bad_apply_method() {
        let bad_method = json!({
            "mqtt": { "host": "h" }, "ssh": { "host": "d" },
            "unifi": { "apply_method": "nope" }
        });
        let m = validate_config_value(&bad_method).unwrap();
        assert!(m.contains("apply_method"));
    }

    #[test]
    fn slugify_rules() {
        assert_eq!(slugify("Vacances 2024 !"), "vacances_2024");
        assert_eq!(slugify("Halloween"), "halloween");
        assert_eq!(slugify(" Christmas "), "christmas");
        assert_eq!(slugify("---"), "");
        assert_eq!(slugify("Téléviseur"), "t_l_viseur");
    }
}
