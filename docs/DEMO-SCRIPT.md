# One-take demo script (issue #8) — card-only cut

**Provisional — awaiting Terminal 2’s #32 video-rule confirmation and owner
narration sign-off.** One human performer; draft runtime **1:56**. See
[`DEMO-REHEARSAL.md`](DEMO-REHEARSAL.md) for the timed run and fallback steps.

The cut is **card-only**. Add the practice appeal only after Dimos shows
two consecutive clean browser runs and Nikolas posts an explicit
**KEEP** on #28. A recommendation is not approval. If the approved decision
changes v1 scope, update `docs/PRODUCT-SPEC.md` in the same PR.

Use a verified live clean card only if it passes preflight and lands in time.
Otherwise use the rehearsed sample path and keep **“Sample playback · no AI
call”** visible. Sample playback is never live proof.

## Before recording

- [ ] Read and follow [`DEMO-REHEARSAL.md`](DEMO-REHEARSAL.md).
- [ ] One narrated timed run passed inside 1:46–2:06.
- [ ] Owner signed off on final narration.
- [ ] Terminal 2 relayed Dimos’s #32 go/no-go, and the script reflects the
      [confirmed requirements](research/VIDEO-REQUIREMENTS-2026-12-15.md).
- [ ] Clean browser window, zoom 100%, no bookmarks bar, notifications off.
- [ ] Synthetic documents only; no real mail or personal data on screen.
- [ ] Required closing sentence visible in the script notes.

## Required UI states

| State | How to reach it | Purpose |
| --- | --- | --- |
| Intake | Start screen | Show paste box, `.txt` upload, sample list, live-reading status |
| Processing | Submit the synthetic copy or choose a sample | Show named steps and live announcement |
| Clean card | Live synthetic copy after preflight, otherwise “Insurance denial, clean scan” | Keep the actual origin badge and verified facts visible |
| Evidence highlight | Activate “Show in letter” on Deadline | Show the exact source line |
| Safe refusal | “Cropped page, deadline missing” | Show “I cannot confirm the deadline” and recovery steps |
| Restart | Activate “Try another letter” on the refusal | Show the intake and samples again |
| Nexus/build proof | Redacted dashboard or committed receipt | Show the specific Nexus use without private values |
| Required close | End card/receipt | Say the exact required sentence |

## Script

### 0:00–0:12 — Problem

**On screen:** intake screen.

**Narrator:** “A letter like this can decide whether someone pays money, loses
benefits, or misses an appeal. The people who most need to understand it often
get the least help. This is PlainPaper Access.”

### 0:12–0:22 — Input

**Action:** paste the synthetic demo copy and select “Explain this letter”, or
choose “Insurance denial, clean scan” if live reading failed preflight.

**Live narration:** “I’ll paste the text of a fictional insurance letter.”

**Sample narration:** “This is sample playback of a fictional insurance
letter. No AI call is running for this sample.”

> If there’s no verified live card by 0:22, stop that take and restart from
> intake using the sample narration. See the rehearsal notes for exact steps.

### 0:22–0:50 — Transformation

**On screen:** the action card. Keep its actual origin badge visible.

**Narrator:** “PlainPaper shows what the letter is, what it means, and what to
do next. The deadline is January 14, 2027. The insurer denied four hundred
twelve dollars; that is not a bill. Meridian Benefit Insurance says that if I
want to appeal, it must receive the appeal in writing by that date.”

> Do not read out a model, latency, or cost number that is not visible on the
> badge or in a committed receipt.

### 0:50–1:10 — Evidence

**Action:** activate “Show in letter” on Deadline. The source line highlights.

**Narrator:** “This is the part that matters. Every important fact is checked
against the original line. This is the sentence the deadline comes from. The
card is not asking you to trust a chatbot. It is showing you the letter.”

**Action:** select “New letter”, then “Cropped page, deadline missing”.

### 1:10–1:30 — Safe refusal

**On screen:** safe refusal card, labeled “Sample playback · no AI call”.

**Narrator:** “Here the bottom of the page is missing. PlainPaper does not guess
the date. It says it cannot confirm the deadline, and tells the person to get a
complete copy of the page or ask a human. The safe answer is sometimes ‘I do
not know.’”

### 1:30–1:32 — Restart

**Action:** activate “Try another letter”. Show intake again before switching
to the separate Nexus evidence.

### 1:32–1:46 — Nexus and build proof

**On screen:** redacted Nexus dashboard or committed receipt with private values
covered.

**Narrator:** “We built this with coding agents connected to Fireworks Nexus.
This receipt is from a separate, earlier runtime call. It shows which model
answered and what the validator did.”

> If showing the current first receipt, add: “This first receipt also shows the
> validator rejecting a sender quote that did not appear in the letter.” Do not
> present that receipt as proof of a clean accepted extraction.

### 1:46–1:56 — Required close

**Narrator:** “My favorite feature about Fireworks Nexus is [one concrete
feature], because in this build it [one concrete, observable effect].”

> Fill the bracket only with something evidenced in the dashboard or receipts.
> Do not claim a feature that was not used.

## Do not say

- “It is proven accessible for blind users.” Say “designed for” or “built to
  support”.
- “It files the appeal for you.” It does not send anything.
- “It works with any document.” Only synthetic fixtures are demonstrated.
- “It reads photos or PDFs” in the browser demo.
- “This sample is live.” Sample playback is never live proof.
- Any latency or cost number not shown in a receipt.

## After recording

- Watch once with sound off: is the story readable from the screen alone?
- Confirm the closing sentence is exactly the required one.
- Re-check the final video length, format, captions, and upload destination in
  the requirements note.
