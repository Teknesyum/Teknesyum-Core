# adapters/antigravity

Antigravity'ye özel tek eklenti (`teknesyum-core-ag`) kaynağı. Orijinal Claude Code `core/` eklentisinden bağımsızdır.

- `RULES.md` — `setup.js --host antigravity` tarafından `~/.gemini/config/plugins/teknesyum-core-ag/rules/AGENTS.md` olarak kurulur; Core iş kapılarını ve Teknesyum yanıt stilini tek dosyada birleştirir.
- Kancalar `core/hooks/host.js antigravity <Event>` üzerinden mevcut Core kapılarını paylaşır; Claude Code davranışına dokunmaz.
