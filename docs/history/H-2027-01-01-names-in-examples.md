---
id: H-2027-01-01-names-in-examples
title: The examples name Bookmarks and Foodie
adrs: [ADR-0001]
skills: [r-plan, r-develop, r-node, r-review, r-release, r-record]
roadmap: []
proposals: []
---

# The examples name Bookmarks and Foodie

## Plan

The owner asked on 2027-01-01 to clean up the old repository names. The demo page, its test, and the reason of rule 8 in [ADR-0001](../adr/ADR-0001.md) name `bookmarks` and `foodie`. Out of scope: a new version, because no file that a consumer uses changes.

- size: small, because only names in examples and in one reason change.
- rule change: [ADR-0001](../adr/ADR-0001.md): "Fix for board files and JSON files. Clean up old repository names.", 2027-01-01.

## Develop

`r-node` was used. The demo page shows the group "Bookmarks", and the test expects it.

## Review

All six gates passed on this machine with `TOOLS=host` after the last edit, and no test was skipped.

- security: no input, secret, or listener changes.
- privacy: no personal data is added.
- ux-ui-design: one title on the demo page changes.
- api-design: no route and no body changes.
- observability: no message changes.
- performance: no data path changes.
- r-reviewer: not run for three names.
- regression: none, no code was wrong.
- plan: proven: no file has an old repository name, a search in all files for `dashboard` and `ernaehrung`.
