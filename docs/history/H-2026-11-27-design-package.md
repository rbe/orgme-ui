---
id: H-2026-11-27-design-package
title: Design package from the corpus UI mock
status: started
adrs: [ADR-0001]
skills: [r-plan, r-develop, r-review, r-record, r-node, r-ux-ui-design]
roadmap: []
proposals: []
---

# Design package from the corpus UI mock

## Plan

The owner asked to start W-28 of rbe/finanzdesk, slice 1 of its proposal P-4. ADR-0026 of rbe/finanzdesk holds the decisions. The owner created this repository on 2026-11-27 as the home of the package. [ADR-0001](../adr/ADR-0001.md) records the rules of this repository: the mock leads, two mock colours change for contrast, the class prefix `ui-`, the breakpoints 700 px and 900 px, source shipping, and the Git tag as delivery.

Declined: a build step with a `dist/` of the package, because every consumer builds with Vite and React 19.
Declined: a publish to GitHub Packages, because the Actions quota of the owner blocks CI and each consumer would need a token.

## Develop

`r-node` applied. The repository got the skills of RalfSkills v0.8.1 (the pin of rbe/dashboard), the Makefile, the workflow, and the board.

- `src/styles/tokens.css` holds the variables of the mock in light and dark. Dark follows the operating system, and `data-theme` on the root element wins. `--warn` (light) changed from `#a8660b` to `#935a0a`, and `--side-b` (light) from `#b4621a` to `#9c5515`.
- `src/styles/fonts.css` and `src/fonts/` hold Inter (400 to 700) and JetBrains Mono (400, 500), Latin and Latin Extended, as WOFF2 files from Fontsource 5.2.8.
- `src/styles/base.css` styles plain elements. `src/styles/components.css` styles the components.
- `src/components/`: `Shell`, `Sidebar`, `Card`, `PageHead`, `KPI`, `KPIRow`, `Badge`, `Btn`, `ChipGroup`, `Tabs`, `ListDetail`, `ListRow`, `DetailPanel`, `DescriptionList`, `Modal`, `EmptyState`, `ErrorState`, `ThemeSwitch`. `Modal` and `src/lib/focusTrap.ts` are copies of OrgMe.
- `demo/` is the demo page that W-28 names.
- `test/tokens.test.ts` checks 27 text pairs at 4.5:1, the two dark blocks, undefined variables, remote files, font files, and breakpoints. `test/components.test.tsx` checks the components and the demo page.

## Review

Not invoked yet.

## Release

Not invoked yet.
