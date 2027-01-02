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
- boundary: `Modal` owns the focus of the dialog, and no consumer moves the focus after a close. The pattern is one layout effect with its cleanup.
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

`src/components/Modal.tsx` uses `useLayoutEffect` instead of `useEffect` for the focus. React runs the cleanup of a layout effect in the step that removes the dialog. Moving the focus into the dialog uses the same effect, so an open dialog also has the focus at once.

The version is 0.3.1, a PATCH, in `package.json`, `package-lock.json`, and `README.md`.

- r-node: the language skill for the TypeScript files.
- Decided: nothing without the owner.
- Missed check: the test "moves focus in, wraps Tab, closes on Escape, and returns focus", because it closes the dialog directly from a key. In that case React runs the cleanup at once. The new test closes the dialog after a wait, as a form with `mayLeave` does.

`make coverage`, `make test-changed`, `make format`, and `make lint` passed. `r-review` runs the gates.

## Review

Not invoked yet.
