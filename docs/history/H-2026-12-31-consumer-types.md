---
id: H-2026-12-31-consumer-types
title: The sources compile in a consumer with noUncheckedIndexedAccess
status: open
adrs: [ADR-0001]
skills: [r-plan, r-develop, r-review, r-record, r-node]
roadmap: []
proposals: []
---

# The sources compile in a consumer with noUncheckedIndexedAccess

## Plan

size: small. The page of rbe/emailtodisk moves to `Shell` and `Sidebar` of this package. That project compiles with `noUncheckedIndexedAccess`, and `Tabs.tsx` and `focusTrap.ts` do not compile there. Out of scope: a new component or a change of the look.

security: no listener, no secret. privacy: no personal data. ux-ui-design: no visible change. api-design: no name changes. observability: no message. performance: no effect.

## Develop

`r-node`. The two files test the item that they read. `tsconfig.consumer.json` sets the option for `src/`, and `make build` runs it. Version 0.1.1.
Decided: the tests keep the options of `tsconfig.json`, because no consumer compiles them. If wrong: add `test/` to `tsconfig.consumer.json`.

## Review

plan: met. regression: the existing tests of `Tabs` and `Modal` prove the keys and the focus. No new test: the compiler run is the check.
