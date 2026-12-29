//! Home Assistant side: topics, MQTT discovery and the status entities.

use crate::APP_VERSION;
use crate::command::{self, Ctx, Handler};
use crate::config::{Config, MqttConfig};
use crate::errors::*;
use crate::state;

use rumqttc::{Client, QoS};
use serde_json::{Map, Value, json};
use std::sync::Mutex;

pub fn qos(n: i32) -> QoS {
    match n {
        0 => QoS::AtMostOnce,
        2 => QoS::ExactlyOnce,
        _ => QoS::AtLeastOnce,
    }
}

/// Publishes the service's state under `<prefix>/doorbell-mqtt/<instance>/...`.
pub struct Ha {
    client: Client,
    subscribe_qos: QoS,
    base: String,
    last_error: Mutex<(i32, String)>,
}

impl Ha {
    pub fn new(client: Client, cfg: &MqttConfig) -> Ha {
        Ha {
            client,
            subscribe_qos: qos(cfg.qos),
            base: base_topic(cfg),
            last_error: Mutex::new((0, String::new())),
        }
    }

    pub fn topic(&self, subtopic: &str) -> String {
        format!("{}/{}", self.base, subtopic)
    }

    /// Retained, QoS 1. Never blocks: while the broker is unreachable messages are
    /// queued by the client, and dropped with an error if the queue is full.
    pub fn publish(&self, topic: &str, payload: &str) {
        if let Err(e) =
            self.client
                .try_publish(topic, QoS::AtLeastOnce, true, payload.as_bytes().to_vec())
        {
            log_error!("Publish failed topic={}: {}", topic, e);
            return;
        }

        log_debug!("Publishing {}", payload);

        const MAX_PREVIEW: usize = 56;
        let preview = match payload.char_indices().nth(MAX_PREVIEW) {
            Some((end, _)) => format!("{}...", &payload[..end]),
            None => payload.to_string(),
        };
        log_info!("Published '{}' -> {}", preview, topic);
    }

    pub fn subscribe(&self, topic: &str) {
        match self.client.try_subscribe(topic, self.subscribe_qos) {
            Ok(()) => log_info!("Subscribed: {} (qos={})", topic, self.subscribe_qos as u8),
            Err(e) => log_error!("Subscribe failed topic={}: {}", topic, e),
        }
    }

    fn publish_sub(&self, subtopic: &str, payload: &str) {
        self.publish(&self.topic(subtopic), payload);
    }

    pub fn set_state(&self, state: &str) {
        self.publish_sub("status", state);
    }

    fn publish_error(&self, code: i32, message: &str) {
        let payload = json!({ "code": code, "name": code_name(code), "message": message });
        self.publish_sub("last_error", &payload.to_string());
    }

    /// Records the error, logs it when it differs from the previous one, publishes `last_error`.
    pub fn set_error(&self, code: i32, message: &str) {
        let mut last = self.last_error.lock().unwrap_or_else(|e| e.into_inner());
        if last.0 != code || last.1 != message {
            *last = (code, message.to_string());
            log_error!("code={} name={} msg={}", code, code_name(code), message);
        }
        drop(last);

        self.publish_error(code, message);
    }

    /// "<default message for code>: <detail>"
    pub fn err(&self, code: i32, detail: &str) {
        let base = default_message(code);
        if detail.is_empty() {
            self.set_error(code, base);
        } else {
            self.set_error(code, &format!("{base}: {detail}"));
        }
    }

    pub fn app_err(&self, e: &AppError) {
        self.err(e.code, &e.message);
    }

    pub fn clear_error(&self) {
        *self.last_error.lock().unwrap_or_else(|e| e.into_inner()) = (0, String::new());
        self.publish_error(ERROR_NONE, "");
    }

    /// Last error code and message (0/empty when the last operation succeeded).
    pub fn last_error(&self) -> (i32, String) {
        let g = self.last_error.lock().unwrap_or_else(|e| e.into_inner());
        (g.0, g.1.clone())
    }

    pub fn set_last_applied_profile(&self, profile: &str) {
        self.publish_sub("last_applied_profile", profile);
    }

    pub fn set_preset_selected(&self, preset: &str) {
        self.publish_sub("preset/selected", preset);
    }

    pub fn set_profile_selected(&self, profile: &str) {
        self.publish_sub("profile/selected", profile);
    }

    pub fn set_ring_volume_state(&self, volume: i32) {
        self.publish_sub("ring_volume/state", &volume.clamp(0, 100).to_string());
    }

    pub fn set_sfx_preset_selected(&self, preset: &str) {
        self.publish_sub("sfxpreset/selected", preset);
    }

    pub fn set_custom_directory(&self, directory: &str) {
        self.publish_sub("custom/directory", directory);
    }

    pub fn set_last_download(&self, directory: &str, path: &str, timestamp: &str) {
        self.publish_sub("last_download/time/state", timestamp);
        let attrs = json!({ "directory": directory, "full_path": path });
        self.publish_sub("last_download/time/attributes", &attrs.to_string());
    }

    pub fn set_validate_profile(
        &self,
        state: &str,
        profile: &str,
        expected_hash: &str,
        applied_hash: &str,
        timestamp: &str,
    ) {
        self.publish_sub("profile_validation", state);
        let attrs = json!({
            "profile": profile,
            "expected_hash": expected_hash,
            "applied_hash": applied_hash,
            "last_validated": timestamp,
        });
        self.publish_sub("profile_validation/attributes", &attrs.to_string());
    }

    pub fn set_availability(&self, available: bool) {
        self.publish_sub("availability", if available { "online" } else { "offline" });
    }
}

pub fn base_topic(cfg: &MqttConfig) -> String {
    format!("{}/doorbell-mqtt/{}", cfg.prefix, cfg.instance)
}

pub fn availability_topic(cfg: &MqttConfig) -> String {
    format!("{}/availability", base_topic(cfg))
}

// ---- Entities ----

pub struct Entity {
    pub component: &'static str,
    pub object_id: &'static str,
    pub name: &'static str,
    pub category: Option<&'static str>,
    pub state_topic: Option<&'static str>,
    pub command_topic: Option<&'static str>,
    pub icon: &'static str,
    pub device_class: Option<&'static str>,
    pub value_template: Option<&'static str>,
    pub json_attributes_topic: Option<&'static str>,
    pub options: Option<fn(&Config, &[String]) -> Vec<String>>,
    pub min: Option<i64>,
    pub max: Option<i64>,
    pub step: Option<f64>,
    pub handler: Option<Handler>,
}

const BASE: Entity = Entity {
    component: "sensor",
    object_id: "",
    name: "",
    category: None,
    state_topic: None,
    command_topic: None,
    icon: "",
    device_class: None,
    value_template: None,
    json_attributes_topic: None,
    options: None,
    min: None,
    max: None,
    step: None,
    handler: None,
};

fn profile_options(_cfg: &Config, profiles: &[String]) -> Vec<String> {
    profiles.to_vec()
}

pub const ENTITIES: &[Entity] = &[
    Entity {
        component: "select",
        object_id: "profile",
        name: "Profil",
        category: Some("config"),
        state_topic: Some("profile/selected"),
        command_topic: Some("cmd/profile_set"),
        icon: "mdi:account-switch",
        options: Some(profile_options),
        handler: Some(command::set_profile),
        ..BASE
    },
    Entity {
        component: "number",
        object_id: "ring_volume",
        name: "Volume sonnerie",
        category: Some("config"),
        state_topic: Some("ring_volume/state"),
        command_topic: Some("cmd/ring_volume"),
        icon: "mdi:volume-high",
        min: Some(0),
        max: Some(100),
        step: Some(1.0),
        handler: Some(command::set_ring_volume),
        ..BASE
    },
];

/// Entities published by older versions; their retained discovery topics are cleared on connect.
const OBSOLETE_ENTITIES: &[(&str, &str)] = &[
    ("sensor", "status"),
    ("sensor", "last_error"),
    ("sensor", "last_applied_profile"),
    ("sensor", "profile_validation"),
    ("select", "preset"),
    ("text", "custom_directory"),
    ("button", "test_config"),
    ("button", "download_assets"),
    ("button", "profile_validate"),
    ("button", "reapply_last_profile"),
    ("button", "sync_profile"),
    ("sensor", "last_download"),
    ("select", "sfxpreset"),
];

/// Command topics and their handlers, for the router.
pub fn command_routes(ha: &Ha) -> Vec<(String, Handler)> {
    ENTITIES
        .iter()
        .filter_map(|e| Some((ha.topic(e.command_topic?), e.handler?)))
        .collect()
}

// ---- Discovery ----

const SLUG: &str = "doorbell_mqtt_unifi";
const SERVICE_NAME: &str = "UniFi Doorbell MQTT Service";

fn entity_name(name: &str, instance_human: &str) -> String {
    if instance_human.eq_ignore_ascii_case("default") {
        name.to_string()
    } else {
        format!("{name} ({instance_human})")
    }
}

fn discovery_payload(e: &Entity, cfg: &Config, profiles: &[String]) -> Value {
    let m = &cfg.mqtt;
    let base = base_topic(m);
    let topic = |sub: &str| format!("{base}/{sub}");
    let default_instance = m.instance == "default";

    let mut root = Map::new();
    let mut put = |k: &str, v: Value| {
        root.insert(k.to_string(), v);
    };

    put("name", entity_name(e.name, &m.instance_human).into());
    if let Some(c) = e.category {
        put("entity_category", c.into());
    }
    put("object_id", e.object_id.into());

    let unique_id = if default_instance {
        format!("{SLUG}_{}", e.object_id)
    } else {
        format!("{SLUG}_{}_{}", m.instance, e.object_id)
    };
    put("unique_id", unique_id.into());

    let default_entity_id = if default_instance {
        format!("{}.{SLUG}_{}", e.component, e.object_id)
    } else {
        format!("{}.{SLUG}_{}_{}", e.component, e.object_id, m.instance)
    };
    put("default_entity_id", default_entity_id.into());

    if let Some(t) = e.state_topic {
        put("state_topic", topic(t).into());
    }
    put("availability_topic", topic("availability").into());
    if let Some(t) = e.command_topic {
        put("command_topic", topic(t).into());
    }
    if let Some(options) = e.options {
        put("options", options(cfg, profiles).into());
    }
    if let Some(min) = e.min {
        put("min", min.into());
    }
    if let Some(max) = e.max {
        put("max", max.into());
    }
    if let Some(step) = e.step {
        put("step", step.into());
    }
    put("icon", e.icon.into());
    if let Some(dc) = e.device_class {
        put("device_class", dc.into());
    }
    if let Some(vt) = e.value_template {
        put("value_template", vt.into());
    }
    if let Some(t) = e.json_attributes_topic {
        put("json_attributes_topic", topic(t).into());
    }
    put(
        "device",
        json!({
            "identifiers": format!("{}_doorbell_mqtt_{}", m.prefix, m.instance),
            "manufacturer": "ChrisHansenTech",
            "model": SERVICE_NAME,
            "name": entity_name(SERVICE_NAME, &m.instance_human),
            "sw_version": APP_VERSION,
        }),
    );
    put(
        "origin",
        json!({
            "name": SERVICE_NAME,
            "sw_version": APP_VERSION,
            "url": "https://github.com/ChrisHansenTech/doorbell-mqtt-unifi",
        }),
    );

    Value::Object(root)
}

pub fn profile_names(ctx: &Ctx) -> Vec<String> {
    ctx.repo
        .list_profile_dirs()
        .into_iter()
        .map(|(name, _)| name)
        .collect()
}

pub fn publish_discovery(ha: &Ha, cfg: &Config, profiles: &[String]) {
    // Clear retained discovery topics of entities removed from the integration,
    // so Home Assistant drops the old entities.
    for (component, object_id) in OBSOLETE_ENTITIES {
        let topic = format!(
            "homeassistant/{component}/{}_doorbell_mqtt_{}_{}/config",
            cfg.mqtt.prefix, cfg.mqtt.instance, object_id
        );
        ha.publish(&topic, "");
    }

    for e in ENTITIES {
        let topic = format!(
            "homeassistant/{}/{}_doorbell_mqtt_{}_{}/config",
            e.component, cfg.mqtt.prefix, cfg.mqtt.instance, e.object_id
        );
        ha.publish(&topic, &discovery_payload(e, cfg, profiles).to_string());
    }
}

/// Republish discovery when the set of available profiles changes.
pub fn republish_discovery(ctx: &Ctx) {
    let profiles = profile_names(ctx);
    publish_discovery(&ctx.ha, &ctx.cfg, &profiles);
}

/// On every (re)connect: discovery, command subscriptions, restore the last applied state, online.
pub fn on_connect(ctx: &Ctx) {
    publish_discovery(&ctx.ha, &ctx.cfg, &profile_names(ctx));

    for (topic, _) in command_routes(&ctx.ha) {
        ctx.ha.subscribe(&topic);
    }

    match state::load(&ctx.state_dir) {
        Ok(last) => {
            let state_name = ctx
                .cfg
                .presets
                .iter()
                .find(|p| p.display_name.eq_ignore_ascii_case(&last.profile_name))
                .map(|p| p.directory.clone())
                .unwrap_or_else(|| last.profile_name.clone());
            ctx.ha.set_profile_selected(&state_name);
        }
        Err(_) => log_warn!("Failed to load last_applied.json, state will not be restored"),
    }

    ctx.ha.set_ring_volume_state(command::global_ring_volume(ctx));
    ctx.ha.set_availability(true);
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::path::Path;

    #[test]
    fn discovery_payload_shape() {
        let cfg =
            crate::config::load(Path::new("tests/fixtures/config/config_valid.json")).unwrap();
        let profiles = vec!["christmas".to_string(), "standard".to_string()];

        assert_eq!(ENTITIES.len(), 2);

        let select = discovery_payload(&ENTITIES[0], &cfg, &profiles);
        assert_eq!(select["options"], json!(["christmas", "standard"]));
        assert!(
            select["command_topic"]
                .as_str()
                .unwrap()
                .ends_with("/cmd/profile_set")
        );
        assert!(
            select["state_topic"]
                .as_str()
                .unwrap()
                .ends_with("/profile/selected")
        );

        let volume = discovery_payload(&ENTITIES[1], &cfg, &profiles);
        assert_eq!(volume["min"], json!(0));
        assert_eq!(volume["max"], json!(100));
        assert_eq!(volume["step"], json!(1.0));
        assert!(
            volume["command_topic"]
                .as_str()
                .unwrap()
                .ends_with("/cmd/ring_volume")
        );
        assert!(
            volume["state_topic"]
                .as_str()
                .unwrap()
                .ends_with("/ring_volume/state")
        );

        let keys: Vec<_> = volume
            .as_object()
            .unwrap()
            .keys()
            .cloned()
            .collect();
        assert_eq!(keys.first().map(String::as_str), Some("name"));
        assert_eq!(keys.last().map(String::as_str), Some("origin"));
    }
}
