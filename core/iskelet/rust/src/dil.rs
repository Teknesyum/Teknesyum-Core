use rust_i18n::t;

pub fn baslat() {
    let sistem = sys_locale::get_locale().unwrap_or_default();
    let kisa = sistem.split('-').next().unwrap_or_default();
    let diller = diller();
    let secilen = [sistem.as_str(), kisa]
        .into_iter()
        .find(|d| diller.iter().any(|v| v == d))
        .unwrap_or("en");
    rust_i18n::set_locale(secilen);
}

pub fn diller() -> Vec<String> {
    let mut diller: Vec<String> = rust_i18n::available_locales!()
        .into_iter()
        .map(|d| d.to_string())
        .collect();
    diller.sort();
    diller
}

pub fn dil_adi(dil: &str) -> String {
    t!("dil.ad", locale = dil).to_string()
}

pub fn metin(anahtar: &str, degerler: &[(&str, &str)]) -> String {
    doldur(&t!(anahtar), degerler)
}

pub fn cogul(anahtar: &str, sayi: usize) -> String {
    let ek = if sayi == 1 { "one" } else { "other" };
    metin(&format!("{anahtar}.{ek}"), &[("sayi", &sayi.to_string())])
}

fn doldur(kalip: &str, degerler: &[(&str, &str)]) -> String {
    degerler
        .iter()
        .fold(kalip.to_string(), |m, (ad, deger)| m.replace(&format!("{{{ad}}}"), deger))
}
