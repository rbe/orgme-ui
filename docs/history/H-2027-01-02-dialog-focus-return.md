---
id: H-2027-01-02-dialog-focus-return
title: A dialog returns the focus in the same step in which it closes
adrs: [ADR-0001]
skills: [r-plan, r-develop, r-node, r-review, r-security, r-privacy, r-ux-ui-design, r-api-design, r-observability, r-performance]
roadmap: [W-2027-01-02-7sg]
proposals: []
---

# A dialog returns the focus in the same step in which it closes

## Plan

`Modal` gives the focus back to the control that opened it in the same step in which the dialog leaves the page. Out of scope: the other components, the look, and the pages of the consumers.

- size: normal, because the version stands in 3 files beside the code and the test.
- boundary: `Modal` owns the focus while the dialog is open and gives it back to the opener. A consumer moves the focus after a close only when the opener is gone. The pattern is the present effect, with a microtask that runs its cleanup earlier when React delays it.
- Cause: `Modal` returned the focus in the cleanup of `useEffect`. React runs that cleanup at once only when the close comes directly from a click or a key. Since v0.3.0 a page with a form waits for `mayLeave` before it closes the dialog. React then removes the dialog first and runs the cleanup some time later. Between the two, the focus is on `body`.
- Evidence: the test "opens a task in a dialog that shows a change and returns the focus" of `rbe/orgme` failed once in the CI of its default branch, run 53282793232. A temporary observer in that test saw the focus on `body` at the moment when the dialog left the page. The test passes when the cleanup runs before its next line, and fails when it runs after it.
- Declined: a longer wait in the test of `rbe/orgme`, because it hides the gap.
- security: no listener, no secret, no input.
- privacy: no personal data.
- ux-ui-design: the person closes a dialog with the button, with Escape, or with a click beside it. The focus goes back to the control that opened the dialog. No visible text, date, or number.
- api-design: the properties of `Modal` do not change.
- observability: no message, no log line.
- performance: no data is read, and no gain is claimed.

## Develop

`src/components/Modal.tsx` keeps its effect, and the function that returns the focus now runs once. The cleanup of a layout effect queues it as a microtask. This microtask runs right after the step that removes the dialog, before the next key or click. When React runs the plain cleanup at once, that cleanup comes first, and the order is the same as before.

- Failed: `useLayoutEffect` alone, because its cleanup runs before the other changes of the step. The focus was lost when the same step enables the opener, when two nested dialogs close together, and after a click on the backdrop inside a page that can take the focus.
- Failed: `useLayoutEffect` with a second cleanup for a focus on `body`, because React restores the focus of the page after a click on the backdrop, and the focus is then not on `body`.

The version is 0.3.1, a PATCH, in `package.json`, `package-lock.json`, and `README.md`.

- r-node: the language skill for the TypeScript files.
- Decided: nothing without the owner.
- Missed check: the test "moves focus in, wraps Tab, closes on Escape, and returns focus", because it closes the dialog directly from a key. In that case React runs the cleanup at once. The new test closes the dialog after a wait, as a form with `mayLeave` does.

`make coverage`, `make test-changed`, `make format`, and `make lint` passed. `r-review` runs the gates.

## Review

`make gates` passed: `editorconfig`, `format`, `lint`, `test`, `integration`, and `coverage`. `test` skipped 0 tests. `integration` says unknown, because the repository has no integration test.

- security: does not apply, because the diff has no listener, no secret, no input, and no command.
- privacy: does not apply, because the diff has no personal data.
- ux-ui-design: `r-reviewer` ran these checks. The focus stays in the dialog, the keyboard closes it, and the focus returns to the opener.
- api-design: the properties and the exports are unchanged.
- observability: does not apply, because the diff prints nothing and has no new error case.
- performance: does not apply, because the diff reads no data and claims no gain.
- Finding, fixed: the first two versions of this change lost the focus in four cases in which the old code returned it. `r-reviewer` found them with probe tests. The lines `Failed:` name three of them, and the fourth is a second dialog that replaces the first. The final version keeps the order of the old code, and a test covers each of the three. The fourth has no test, because no consumer replaces a dialog whose opener is disabled.
- Finding, fixed: the line `boundary:` said that no consumer moves the focus after a close. Three places do so as a fallback, in `rbe/orgme` and `rbe/foodie`.
- Left alone: when a child of a dialog has `autoFocus`, the focus does not return to the opener. This is older than the change, and `r-reviewer` found no such child in `rbe/orgme`.
- plan: proven: the focus is back in the same step in which the dialog leaves the page, test "returns the focus in the step that removes the dialog, also when the close waits".
- plan: proven: the properties of `Modal` do not change, `make lint` with the typecheck passed, and the older tests of `Modal` pass unchanged.
- regression: "returns the focus in the step that removes the dialog, also when the close waits" failed on the old code, with the focus on `body`.
