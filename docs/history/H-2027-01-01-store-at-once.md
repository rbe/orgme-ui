---
id: H-2027-01-01-store-at-once
title: Share the code of a form that stores each change at once
adrs: [ADR-2027-01-01-k7d]
skills: [r-plan, r-record, r-develop, r-node, r-review, r-release]
roadmap: [W-2027-01-01-m4s]
proposals: []
---

# Share the code of a form that stores each change at once

## Plan

The package gets the hook and the two components that a form without a save button needs, so that OrgMe and its subsystems use the same code. Out of scope: the forms of the apps, which change in their own repositories.

The owner was asked whether the save buttons on the other OrgMe pages should go too, and wrote on 2027-01-01: "Yes, all "Save"-buttons should go, each action persists".

- `useAutosave`, `SaveState`, and `DoneButtons` come from `rbe/foodie` v2.1.1, where they passed two reviews. The texts come as `labels`, as for `ThemeSwitch`, and the package has the German and the English ones, because five apps need the same words.
- `SaveState` offers "Discard the changes" also for a form that is not valid, because a form that does not close has no other way back.
- Error case: a write that fails shows the text of the app, or "Not saved.".
- size: large, because the interface of a library is expensive to reverse.
- boundary: the hook owns when a form writes, the app owns what it writes and the text of an error, and the package knows no server.
- rule change: [ADR-2027-01-01-k7d](../adr/ADR-2027-01-01-k7d.md): "Yes, all "Save"-buttons should go, each action persists", 2027-01-01.
- security: no listener, no secret.
- privacy: no personal data is stored or logged. The demo text is invented.
- ux: a state line, an alert beside the form, and buttons that work with the keyboard.
- api: new names only, and no name changes. The version is 0.2.0.
- observability: the app gets the error and shows it. No log line.
- performance: one timer for each form.
- plan review: `r-reviewer` read the plan with the first code and found eight points. All are fixed: a change on its way when the window closes now asks first, a discard covers only the discarded state, a change that came during a failed write gets its own try, a change back to the stored value goes out too, an old error does not come back, the comment at `write` names what the app must do, tests cover `mayLeave`, `ref`, and `typed`, and the focus stays in the form when a button goes.

## Develop

- r-node: TypeScript, no new dependency.
- The dialog of the demo page shows a form that stores each change, in place of its "Save" button. The text "fail" shows a failed write.
- Decided: the browser asks before it closes a window with a change that is not stored yet, also in the 600 ms before the write, unless the app gives `leave`. If wrong: a question appears for a moment in which the write would have arrived.

## Review

- security: no secret, no listener, no HTML from text.
- privacy: no log line, and the test data is invented.
- ux-ui: each button has a text, the error is an alert, the state is a status line, and the focus stays in the form.
- api-design: not HTTP. The new exports are the names of rule 7 of [ADR-2027-01-01-k7d](../adr/ADR-2027-01-01-k7d.md). No old export changed.
- observability: a failed write reaches the form with its error. When the form is gone, nobody reads the error. Rule 4 keeps the form open until the change is stored.
- performance: no finding.
- gates: `make gates` passed with `TOOLS=host`. Skipped tests: 0. `integration` has no test in this repository.
- plan: proven: the hook stores each change once, in order, and never an invalid one, `useAutosave.test.tsx`.
- plan: proven: the components name the state, try again, discard, and close, `saveState.test.tsx`.
- plan: proven: the German and the English texts come from `SAVE_LABELS`, `saveState.test.tsx`.
- regression: not a fault.
- Left alone: `rbe/foodie` keeps its own copy until it takes this version.
