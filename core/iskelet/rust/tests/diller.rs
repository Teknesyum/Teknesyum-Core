use std::process::Command;

#[test]
fn diller_esit() {
    let cikti = Command::new("node")
        .arg("tests/diller.mjs")
        .current_dir(env!("CARGO_MANIFEST_DIR"))
        .output()
        .expect("node bulunamadı");
    assert!(cikti.status.success(), "{}", String::from_utf8_lossy(&cikti.stderr));
}
