---
id: H-2026-11-27-design-package
title: Design package from the corpus UI mock
status: closed
adrs: [ADR-0001]
skills: [r-plan, r-develop, r-review, r-record, r-node, r-ux-ui-design]
roadmap: []
proposals: []
---

# Design package from the corpus UI mock

## Plan

W-28 of rbe/finanzdesk, slice 1 of its proposal P-4. The owner created this repository on 2026-11-27. [ADR-0001](../adr/ADR-0001.md) holds its rules. Declined: a `dist/` build, because every consumer builds with Vite. Declined: GitHub Packages, because the Actions quota blocks CI.

## Develop

`r-node`. Tokens of the mock in light and dark (`--warn` and `--side-b` darker for 4.5:1), Inter and JetBrains Mono as files, plain element styles, 18 components, demo page, RalfSkills v0.8.1, Makefile, workflow.

## Review

21 of 21 tests, `tsc`, ESLint, Prettier, editorconfig-checker, `vite build`, `make old-board`, `ids`, `links-check`, `check-docs` passed with npm. Not run: `make toon` and diff-cover, because the container has no Podman. CI failed on the Actions storage quota.

## Release

The owner merged PR 1 on 2026-11-27.
