---
id: H-2027-01-01-hold-while-typing
title: Keep half typed values and links from losing a change
adrs: [ADR-2027-01-01-k7d]
skills: [r-plan, r-record, r-develop, r-node, r-review, r-release]
roadmap: [W-2027-01-01-8bz]
proposals: []
---

# Keep half typed values and links from losing a change

## Plan

The hook can hold a change while the person types, writes again when nobody knows what is stored, and the package asks before a link leaves a change that cannot be stored. Out of scope: the forms of the apps.

The owner wrote on 2027-01-01: "Yes, all "Save"-buttons should go, each action persists". A review of `rbe/finance` and `rbe/emailtodisk` with the version 0.2.0 found these three faults in the common code.

- A half typed amount is stored, and the server binds bookings to it. The app says with `holdWhileTyping` which form waits for the end of the typing. A choice still goes out at once.
- When the answer to a write got lost, the server can hold the change. A change back to the old value must go out.
- A shell changes its pages without an event of the browser. `SaveState` asks itself, so no app can forget it.
- Error case: the question has a German and an English text in `SAVE_LABELS`.
- size: large, because the interface of a library is expensive to reverse.
- boundary: the hook owns when a form writes, `SaveState` owns the question, and the app owns what it writes.
- security: no listener of the network, no secret.
- privacy: no personal data is stored or logged.
- ux: a state line says that the change goes out when the person leaves the field.
- api: new names only. An app that builds its own `SaveLabels` needs the texts `typing` and `leave`. The version is 0.3.0.
- observability: no change.
- performance: one click listener, only while a change cannot be stored.
- plan review: `r-reviewer` read the two apps and the hook, and named the three faults and these solutions. The question before a link comes from `rbe/orgme`, where a review asked for it.

## Develop

- r-node: TypeScript, no new dependency.
- Decided: the question covers links and not the Back button of the browser, because a router changes the page before anyone can ask. If wrong: Back can still lose a change that cannot be stored.

## Review

- security: no secret, no listener of the network, no HTML from text.
- privacy: no log line, and the test data is invented.
- ux-ui: the state is a status line, and the question is a dialog of the browser.
- api-design: not HTTP. The new export is `useLeaveGuard`, and the new option is `holdWhileTyping`, rule 7 of [ADR-2027-01-01-k7d](../adr/ADR-2027-01-01-k7d.md). No old export changed.
- observability: no finding.
- performance: no finding.
- plan: proven: a half typed value waits until the focus leaves the field, `useAutosave.test.tsx`.
- plan: proven: the old value goes out again after a lost answer, `useAutosave.test.tsx`.
- plan: proven: a link asks only when a change cannot be stored, `useLeaveGuard.test.tsx`.
- regression: not a fault.
- Left alone: the Back button of the browser.
