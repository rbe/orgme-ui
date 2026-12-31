---
id: H-2026-12-31-shared-settings
title: Use the shared text and the shared dev server of RalfSkills
status: in_progress
adrs: [ADR-0001]
skills: [r-plan, r-develop, r-review, r-record, r-node]
roadmap: []
proposals: []
---

# Use the shared text and the shared dev server of RalfSkills

## Plan

orgme-ui gets the changes that the other projects got while it had no automatic update. Out of scope: the version of RalfSkills, the tags, and the code of the package.

- size: normal, because it changes a Make target and four documents.
- boundary: `node.mk` of `r-node` owns `make dev`. The `Makefile` of the project sets only `DEV_SERVER` and `DEV_PORT`.
- `CLAUDE.md` loses the text that the imported `rules.md` of RalfSkills v0.50.0 states. The next version of RalfSkills rejects that copy, so the update would fail.
- `docs/history/` loses its old file, because a closed task keeps no history file.
- `docs/glossary.md` is new. `r-record` asks each project for one.
- The links to ADR-0026 of rbe/finanzdesk name the new path of that file.

## Develop

`r-node`. The project recipe of `make dev` is gone. The shared recipe adds `--strictPort`, so a used port is an error. Decided: nothing without the owner.

## Review

`make gates` passed after the last edit. The session read the whole diff: each deleted sentence of `CLAUDE.md` stands in `rules.md`, in `docs/skill-index.toon`, or in an installed skill.

- security: the dev server still listens on 127.0.0.1 of the host only, because the shared recipe publishes the port there.
- privacy, ux-ui-design, api-design, observability, performance: do not apply, because no code of the package changed.
- plan: proven: `make dev` serves the demo page, by a run that answered HTTP 200 on port 5176.
- plan: proven: `CLAUDE.md` passes the check of the next RalfSkills version, by a run of its `check_docs.py`.
- plan: proven: the glossary and the links are in order, by `make links-check`.

regression: none, this change fixes no fault.
