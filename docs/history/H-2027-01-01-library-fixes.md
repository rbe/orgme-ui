---
id: H-2027-01-01-library-fixes
title: Update js-yaml and ws to the fixed versions
adrs: []
skills: [r-component-upgrade, r-develop, r-review, r-release]
roadmap: []
proposals: []
---

# Update js-yaml and ws to the fixed versions

## Plan

The lock files take the versions that fix the open security alerts of GitHub. Out of scope: each other library, and each range in `package.json`.

- size: normal, because the change updates dependencies.
- boundary: only the lock files change. The lint and the tests use them. The package @rbe/orgme-ui holds none of them.

What the new versions change, read in their release notes and in the advisories:

- js-yaml 4.3.3 limits the length of a text that it builds from an array key (GHSA-2xrw-5p2q-h55j, high).
- ws 8.23.4 and 8.23.2 fix four ways to stop a WebSocket server from outside. Two of them are open alerts here (GHSA-25qv-j4h4-x525 and GHSA-w7p6-25gg-jppr, high).

No release note names a change that breaks a caller. This change replaces #10 and #11 of Dependabot.

## Develop

The lock file holds the new versions with the checksums of the npm registry. `npm ci` accepted them.
The version of the project stays, because nothing that it ships changes.

- Decided: nothing without the owner.

## Review

Gates: `make gates` passed in host mode.

An independent review compared each changed entry with the npm registry (version, address, checksum) and each dependent range. It found no fault in the lock files. It found inexact sentences in this text in some repositories of the task, and they are corrected.

security: the change removes known faults and adds no package, no listener, and no secret.
No other check applies, because no screen, no data, no route, and no message changes.

- plan: proven: js-yaml 4.3.3 in package-lock.json, `make lint` and `make test` passed after `npm ci`.
- plan: proven: ws 8.23.4 in package-lock.json, `make lint` and `make test` passed after `npm ci`.
- regression: none, this change fixes no fault of the project.
