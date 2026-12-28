use gpui::{App, Global, Pixels, Rgba, SharedString, px};
use serde_json::Value;

pub struct Tema {
    jetonlar: Value,
    pub yazi_tipi: SharedString,
}

impl Global for Tema {}

impl Tema {
    pub fn yukle(cx: &App) -> Self {
        let jetonlar: Value = serde_json::from_str(include_str!("../theme/neon.tokens.json"))
            .expect("theme/neon.tokens.json okunamadı");
        let kurulu = cx.text_system().all_font_names();
        let yazi_tipi = jetonlar["font"]["sans"]["chain"]
            .as_array()
            .into_iter()
            .flatten()
            .filter_map(Value::as_str)
            .find(|ad| kurulu.iter().any(|k| k == ad))
            .unwrap_or(".SystemUIFont")
            .to_string()
            .into();
        Self { jetonlar, yazi_tipi }
    }

    pub fn renk(&self, grup: &str, ad: &str) -> Rgba {
        self.jetonlar[grup][ad]["value"]
            .as_str()
            .and_then(|r| Rgba::try_from(r).ok())
            .unwrap_or_else(|| panic!("tema rengi yok: {grup}.{ad}"))
    }

    pub fn olcu(&self, grup: &str, ad: &str) -> Pixels {
        let deger = self.jetonlar[grup][ad]["value"]
            .as_f64()
            .unwrap_or_else(|| panic!("tema ölçüsü yok: {grup}.{ad}"));
        px(deger as f32)
    }
}
