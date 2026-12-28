---
name: teknesyum-core
description: Use Teknesyum Core's job ledger, handoff, file coordination and verification workflow when the user invokes Teknesyum Core or a project already uses its shared .claude ledgers.
---

# Teknesyum Core

Read [Core rules](../../hooks/rules.md) for the workflow. Use the project's existing `.claude/` ledger and handoff paths so other hosts see the same state. For progress, use `node <plugin>/core/scripts/progress.js` from the project root, where `<plugin>` is this skill's plugin root. Run the project's own tests to establish verification evidence.
