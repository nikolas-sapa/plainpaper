# Accessibility test notes — web demo (issue #4)

Tested: 2026-12-15, Chrome, macOS. Local dev build
(`npm --prefix src/web run dev`).

## What was checked

| Check | Result | Notes |
| --- | --- | --- |
| Semantic HTML | Pass | `header`, `main`, `footer`, section headings, `label`/`textarea`, ordered list for actions |
| Real labels on controls | Pass | Textarea labelled "Paste the letter text"; file input labelled "Choose a text file"; toggle buttons have text labels |
| Visible focus | Pass | 3px focus ring with offset; verified on the evidence button (`02-evidence-highlight-keyboard-focus.jpg`) |
| Keyboard-only flow | Pass | Tab reaches header toggles, textarea, action button, file input, every sample button, evidence buttons, export checkbox, and "Prepare summary" |
| Processing state announced | Pass | Live region with step text; steps are also listed as ordered text |
| Evidence has a text equivalent | Pass | Each fact has a "See the line in the letter" button; activating it highlights the exact source line and announces "Showing the source line for: deadline" |
| Result reads linearly | Pass | Card is a sequence of headings and lists; no meaning depends on grid position |
| No color-only meaning | Pass | Urgency includes a text label; verification includes "Verified in text" / "Not confirmed"; injection warning is text |
| High-contrast state | Implemented | Header toggle switches `data-contrast="high"`; token pairs exceed 7:1 by construction (not independently audited) |
| Large-text state | Implemented | Header toggle switches `data-textsize="large"`; layout reflows without overlap in the tested viewport |
| Failure state | Pass | Cropped fixture shows "I cannot confirm the deadline" plus numbered recovery steps |
| Hostile-document state | Pass | Injection warning names the line, says it was not obeyed, and export stays disabled until approval |
| Export approval | Pass | "Prepare summary" is disabled until the approval checkbox is ticked |

## Keyboard walkthrough performed

1. Load app. Press Tab: skip link appears first.
2. Continue: high-contrast toggle, large-text toggle, textarea, "Read this letter", file input, sample list.
3. Choose "Insurance denial, clean scan" with Enter.
4. Processing state announces each step.
5. Result heading receives focus. Tab reaches "See the line in the letter" for the deadline; focus ring is visible.
6. Enter highlights the source line and announces the change.
7. Tab reaches export approval and "Prepare summary"; the button is disabled until approval.

## Evidence

Screenshots retaken 2026-12-15 after the PR #21 redesign and the #33 polish
(Chrome 158, macOS, 1512×684 viewport unless noted; synthetic letters only):

- `evaluation/screenshots/01-intake.jpg` — intake, labeled composer, sample list.
- `evaluation/screenshots/02-evidence-highlight-keyboard-focus.jpg` — keyboard focus ring on "Showing in letter", deadline line highlighted.
- `evaluation/screenshots/03-failure-cropped.jpg` — cropped letter, safe refusal.
- `evaluation/screenshots/04-hostile-letter.jpg` — injection warning, "needs a person to check".
- `evaluation/screenshots/05-high-contrast.jpg` — high-contrast theme.
- `evaluation/screenshots/06-large-text.jpg` — larger-text setting.
- `evaluation/screenshots/07-mobile-390px.png` — 390 px wide (rendered in an iframe; no horizontal overflow).
- `evaluation/screenshots/08-workflow-stop-before-submit.jpg` — guided appeal draft reaches "PlainPaper stops here".

Automated audit: `evaluation/accessibility/` (axe-core, 0 violations across 21 view/theme combinations).

## Keyboard-only workflow pass (issue #28), 2026-12-15

Real key presses in Chrome. From "Start guided draft" (Enter), Tab order was:
Claim number → approve → Deadline → approve → Why you disagree → approve →
Phone (optional) → approve → "I have read the whole draft and approve it" →
Check my draft. Space ticks each box; Enter on "Check my draft" shows "Your
draft is ready — PlainPaper stops here" in a live region. The unapproved
phone field was blocked in the receipt; "Submitted: no".

## Known gaps (honest)

- Not tested with a real screen reader (VoiceOver/NVDA). The structure is
  designed for linear reading, but this is not a validation claim.
- Not tested on Windows, Firefox, Safari, or mobile.
- Contrast pairs were chosen by calculation, not measured on a calibrated
  display.
- No disabled-user testing has been performed. The product is "designed for"
  these users, not "validated by" them.
- PDF/photo upload is not available in the browser demo; the file input reads
  text files only and says so.

## Reproduction

```sh
npm --prefix src/web install
npm --prefix src/web run dev
```

Then use Tab/Shift+Tab, Enter, and Space only. Toggle high contrast and large
text from the header.
