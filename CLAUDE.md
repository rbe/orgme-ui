# orgme-ui

orgme-ui is the design package `@rbe/orgme-ui` of OrgMe and its subsystems: colour variables, fonts, styles of plain elements, and basic React components.

`CLAUDE.md` is the only entry file. The skills are under `.claude/skills/`, installed from `rbe/ralfskills` by APM (see `apm.yml`; do not edit them).

Stages, in order: `r-plan`, `r-develop`, `r-review`, `r-release`. A new or vague request starts at `r-plan`. A request that names a source file, a failing test, or a roadmap defect starts at `r-develop`. Other skills: `r-record`, `r-project-report`, `r-project-setup`, `r-migrate-docs`, `r-github-pipeline`, `r-skills-review`, `r-component-upgrade`, `r-onboard`, `r-system-state-report` (say `state report`), `r-board-merge-report`, `r-board-merge`. Language skills: `r-node`, `r-shell`. Subskills `r-plan` asks and `r-review` checks: `r-security`, `r-privacy`, `r-ux-ui-design`, `r-api-design`, `r-observability`, `r-performance`. A project skill is an extra name listed here. If `CLAUDE.md` lists a project skill `<project>-<stage>`, the stage reads it after its own steps. The addendum holds only what is true for that project. There is no project skill.

This project ships as a Git tag `vX.Y.Z`. It publishes no image, no npm package, and no GitHub release.

| Product         | Value                                                      |
| --------------- | ---------------------------------------------------------- |
| Package         | `@rbe/orgme-ui`, installed as `github:rbe/orgme-ui#vX.Y.Z` |
| Demo dev server | http://127.0.0.1:5176 (`make dev`)                         |
| Style sheet     | `@rbe/orgme-ui/styles.css`                                 |
| Source of look  | `docs/mock/corpus-ui-mock.html`                            |
| Default branch  | `main`                                                     |

The rules of the package are [ADR-0026 of rbe/finanzdesk](https://github.com/rbe/finanzdesk/blob/main/docs/adr/0026-shared-design-package-and-ui-packages.md) and [ADR-0001](docs/adr/ADR-0001.md) here. The pipeline facts are in `docs/pipeline-rules.md`.

The general rules, the Agents section, and the communication contract stand once, in `rules.md` of `r-project-setup`. The next line imports that file. Do not copy it here.

@.claude/skills/r-project-setup/rules.md
