---
id: H-2026-12-31-automatic-version-tags
title: CI tags a new version after the merge
adrs: []
skills: [r-plan, r-develop, r-review]
roadmap: []
proposals: []
---

# CI tags a new version after the merge

## Plan

After a merge that raises the version in `package.json`, CI creates the tag `vX.Y.Z`. Out of scope: a new version, a publish, and the pins of other repositories.

The owner chose on 2026-12-31 that every subsystem of OrgMe is pinned by a tag and that the tags are automatic.

- size: small, because one Makefile setting and its description change.

## Develop

`TAG_VERSION_FILE = package.json` stands in the `Makefile` before the include of `sdlc.mk`. `docs/pipeline-rules.md` says how a tag is made. `package.json` and `package-lock.json` said 0.1.1, but the newest tag is v0.1.2, so both files and the install line of the README now say 0.1.2. The newest tag equals the version now, so the merge of this change creates no tag. The tag starts no workflow and publishes nothing.

Decided: nothing without the owner.

## Review

Not invoked yet.
