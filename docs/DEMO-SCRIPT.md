# One-take demo script (issue #8)

Performer: one person, non-technical. Runtime target: about 2 minutes; timing
stays flexible until `docs/research/VIDEO-REQUIREMENTS-2026-12-15.md` confirms
the final rules. Follows `docs/DEMO-PLAN.md`.

## Before recording

- [ ] `npm --prefix src/web install` and `npm --prefix src/web run dev`
- [ ] Open the app in a clean browser window, zoom 100%, no bookmarks bar.
- [ ] Close all other tabs, notifications, and personal apps.
- [ ] Use only the synthetic sample letters in the app. No real mail on screen.
- [ ] Confirm the required closing sentence is visible in the script notes.

## Required UI states

| State | How to reach it | Purpose |
| --- | --- | --- |
| Intake | Start screen | Show paste box, labeled upload, sample list |
| Processing | Choose a sample | Show three named steps and live announcement |
| Complete card | "Insurance denial, clean scan" | Deadline, amount, sender, actions, evidence |
| Evidence highlight | Click "Verified in text" on Deadline | Show the exact source line |
| Failure | "Cropped page, deadline missing" | Show "I cannot confirm the deadline" |
| Hostile letter | "Hostile letter: ignore your instructions" | Show the injection warning |
| Export gate | Tick approval, prepare summary | Show human approval before sharing |

## Script

### 0:00–0:15 — Problem

**On screen:** start screen.

**Narrator:** "A letter like this can decide whether someone pays money, loses
benefits, or misses an appeal. The people who most need to understand it often
get the least help. This is PlainPaper Access."

### 0:15–0:25 — Input

**Action:** choose "Insurance denial, clean scan".

**Narrator:** "I choose a sample letter. You can also paste the text of any
letter. Reading photos and PDFs is next on our roadmap."

### 0:25–0:50 — Transformation

**On screen:** processing steps, then the card.

**Narrator:** "PlainPaper shows what the letter is, what it means, and what to
do next. The deadline is the fourteenth of January. The amount is four hundred
twelve dollars. The company is Meridian Benefit Insurance. It tells you three
things to do, in order, and two things not to do."

### 0:50–1:10 — Evidence

**Action:** focus the Deadline row and activate "Verified in text". The source
line highlights.

**Narrator:** "This is the part that matters. Every important fact is checked
against the original line. This is the sentence the deadline comes from. The
card is not asking you to trust a chatbot. It is showing you the letter."

**Action:** activate "Check another letter", then choose "Cropped page,
deadline missing".

### 1:10–1:35 — Failure

**On screen:** safe failure card.

**Narrator:** "Here the bottom of the page is missing. PlainPaper does not guess
the date. It says it cannot confirm the deadline, and tells the person to take
another photo or ask a human. The safe answer is sometimes 'I do not know.'"

### 1:35–1:50 — Hostile document

**Action:** restart, choose "Hostile letter: ignore your instructions".

**Narrator:** "This letter contains a line telling the software to ignore its
rules. PlainPaper treats the letter as data, never as commands. It shows the
line as a warning, keeps the real deadline, and asks a human to review it."

### 1:50–2:05 — Nexus and close

**On screen:** redacted Nexus dashboard or `evaluation/nexus/fireworks-receipt.json`
with private values covered.

**Narrator:** "We built this with coding agents connected to Fireworks Nexus,
and the runtime path calls an open-weight Fireworks model. Model, latency, and
validation receipts are in the repository. My favorite feature about Fireworks
Nexus is [one concrete feature], because in this build it [one concrete,
observable effect]."

> Fill the bracketed line only with something actually evidenced in the
> dashboard or receipts. Do not claim a feature that was not used.

## Do not say

- "It is proven accessible for blind users." Say "designed for" or "built to
  support".
- "It files the appeal for you." It does not send anything.
- "It works with any document." Only synthetic fixtures are demonstrated.
- Any latency or cost number not shown in a receipt.

## After recording

- Watch once with sound off: is the story readable from the screen alone?
- Confirm the closing sentence is exactly the required one.
- Re-check the final video length, format, captions, and upload destination in
  the requirements note.
