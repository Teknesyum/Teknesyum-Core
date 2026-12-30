#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod dil;
#[path = "../teknesyum-ui/rust/temalar.rs"]
mod temalar;

use gpui::{
    App, Bounds, ClickEvent, Context, FocusHandle, KeyBinding, Role, SharedString, Stateful,
    TitlebarOptions, Window, WindowBounds, WindowOptions, actions, div, prelude::*, px, size,
};
use temalar::{TEMALAR, Tema, tema_baslat, tema_sec};

rust_i18n::i18n!("locales", fallback = "en");

actions!(uygulama, [Sonraki, Onceki]);

const AD: &str = "__AD__";

struct Ana {
    odak: FocusHandle,
    sayi: usize,
}

fn dugme(
    id: impl Into<SharedString>,
    yazi: String,
    tema: &Tema,
    basinca: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
) -> Stateful<gpui::Div> {
    let odak = tema.renk("role", "text");
    div()
        .id(id.into())
        .role(Role::Button)
        .aria_label(yazi.clone())
        .tab_index(0)
        .px(tema.olcu("space", "3"))
        .py(tema.olcu("space", "2"))
        .rounded(tema.olcu("shape", "r"))
        .border_2()
        .border_color(tema.renk("brand", "renk-1"))
        .focus_visible(move |s| s.border_color(odak))
        .bg(tema.renk("brand", "renk-1"))
        .text_color(tema.renk("on", "renk-1"))
        .cursor_pointer()
        .child(yazi)
        .on_click(basinca)
}

impl Render for Ana {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let ekle = cx.listener(|ana, _: &ClickEvent, _, cx| {
            ana.sayi += 1;
            cx.notify();
        });
        let tema = cx.global::<Tema>();
        div()
            .track_focus(&self.odak)
            .on_action(|_: &Sonraki, window, cx| window.focus_next(cx))
            .on_action(|_: &Onceki, window, cx| window.focus_prev(cx))
            .size_full()
            .flex()
            .flex_col()
            .items_start()
            .gap(tema.olcu("space", "3"))
            .p(tema.olcu("space", "5"))
            .bg(tema.renk("brand", "surface"))
            .text_color(tema.renk("role", "text"))
            .text_size(tema.olcu("size", "fs-2"))
            .font_family(tema.yazi_tipi.clone())
            .child(
                div()
                    .text_size(tema.olcu("size", "fs-4"))
                    .child(dil::metin("ana.selam", &[("ad", AD)])),
            )
            .child(dil::cogul("ana.dosya", self.sayi))
            .child(dil::metin("ana.tasima", &[("kaynak", "A"), ("hedef", "B")]))
            .child(dugme("ekle", dil::metin("ana.ekle", &[]), tema, ekle))
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(tema.olcu("space", "2"))
                    .child(dil::metin("dil.sec", &[]))
                    .children(dil::diller().into_iter().map(|d| {
                        let yazi = dil::dil_adi(&d);
                        dugme(d.clone(), yazi, tema, move |_, _, cx| {
                            rust_i18n::set_locale(&d);
                            cx.refresh_windows();
                        })
                    })),
            )
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(tema.olcu("space", "2"))
                    .child(dil::metin("tema.sec", &[]))
                    .children(TEMALAR.iter().map(|t| {
                        dugme(format!("tema-{}", t.kimlik), t.ad.into(), tema, |_, _, cx| {
                            tema_sec(t.kimlik, cx);
                        })
                    })),
            )
    }
}

fn main() {
    dil::baslat();
    gpui_platform::application().run(|cx: &mut App| {
        tema_baslat(cx);
        cx.bind_keys([
            KeyBinding::new("tab", Sonraki, None),
            KeyBinding::new("shift-tab", Onceki, None),
        ]);
        cx.on_window_closed(|cx, _| {
            if cx.windows().is_empty() {
                cx.quit();
            }
        })
        .detach();
        let sinir = Bounds::centered(None, size(px(720.), px(480.)), cx);
        let secenek = WindowOptions {
            window_bounds: Some(WindowBounds::Windowed(sinir)),
            titlebar: Some(TitlebarOptions {
                title: Some(AD.into()),
                ..Default::default()
            }),
            ..Default::default()
        };
        cx.open_window(secenek, |window, cx| {
            let odak = cx.focus_handle();
            window.focus(&odak, cx);
            cx.new(|_| Ana { odak, sayi: 1 })
        })
            .detach_and_log_err(cx);
        cx.activate(true);
    });
}
