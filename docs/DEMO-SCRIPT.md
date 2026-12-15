# One-take demo script (issue #8) — card-only cut

Performer: one person, non-technical. Target: **1:56**. This is the recording
script; the operational checklist, fallback wording, and rehearsal evidence are
in [`DEMO-REHEARSAL.md`](DEMO-REHEARSAL.md).

The base cut is **card-only**: no appeal workflow. Issue #28 is still OPEN with
no KEEP decision, so do not show or promise the practice form. A #28 KEEP may
add one optional 20–25 s segment after a fresh timed rehearsal. Dimos owns the
official video-rule recheck in issue #32; do not record until that go/no-go is
posted.

The clean card is **live-first**: paste a synthetic demo copy with the local
live proxy running, keep the “Live AI reading” badge visible, and show only the
model/latency/cost values on screen. If the live call is slow or unavailable,
use sample playback and say so. **Sample playback is a fallback, never live
proof.**

## Before recording

- [ ] Read and follow [`DEMO-REHEARSAL.md`](DEMO-REHEARSAL.md).
- [ ] One narrated timed run passed inside 1:46–2:06.
- [ ] Owner signed off on final narration.
- [ ] Dimos posted the #32 go/no-go.
- [ ] Clean browser window, zoom 100%, no bookmarks bar, notifications off.
- [ ] Synthetic documents only; no real mail or personal data on screen.
- [ ] Required closing sentence visible in the script notes.

## Required UI states

| State | How to reach it | Purpose |
| --- | --- | --- |
| Intake | Start screen | Show paste box, `.txt` upload, sample list, live-reading status |
| Processing | Submit the synthetic copy or choose a sample | Show named steps and live announcement |
| Live clean card | Paste synthetic copy with live proxy on | Show “Live AI reading” and verified facts |
| Evidence highlight | Activate “Show in letter” on Deadline | Show the exact source line |
| Safe refusal | “Cropped page, deadline missing” | Show “I cannot confirm the deadline” and recovery steps |
| Nexus/build proof | Redacted dashboard or committed receipt | Show the specific Nexus use without private values |
| Required close | End card/receipt | Say the exact required sentence |

## Script

### 0:00–0:12 — Problem

**On screen:** intake screen.

**Narrator:** “A letter like this can decide whether someone pays money, loses
benefits, or misses an appeal. The people who most need to understand it often
get the least help. This is PlainPaper Access.”

### 0:12–0:22 — Input

**Action:** paste the synthetic demo copy and select “Explain this letter”.

**Narrator:** “I paste a synthetic letter. The browser sends the text once to
Fireworks through a local proxy, and the result is labeled Live AI reading. The
v1 browser reads pasted text or a text file; photo and PDF reading is roadmap.”

> If the live call is slow or unavailable, switch to “Insurance denial, clean
> scan” and say: “This is sample playback so the recording is repeatable. The
> committed live receipt shows the runtime call and the validator’s evidence
> check; it is not a recording of this sample.”

### 0:22–0:50 — Transformation

**On screen:** processing steps, then the live action card. Keep the
“Live AI reading” badge visible.

**Narrator:** “PlainPaper shows what the letter is, what it means, and what to
do next. The deadline is the fourteenth of January. The amount is four hundred
twelve dollars. The company is Meridian Benefit Insurance. It tells me to send a
written appeal and not to send payment.”

> Do not read out a model, latency, or cost number that is not visible on the
> badge or in a committed receipt.

### 0:50–1:10 — Evidence

**Action:** activate “Show in letter” on Deadline. The source line highlights.

**Narrator:** “This is the part that matters. Every important fact is checked
against the original line. This is the sentence the deadline comes from. The
card is not asking you to trust a chatbot. It is showing you the letter.”

**Action:** select “New letter”, then “Cropped page, deadline missing”.

### 1:10–1:32 — Safe refusal

**On screen:** safe refusal card, labeled “Sample playback · no AI call”.

**Narrator:** “Here the bottom of the page is missing. PlainPaper does not guess
the date. It says it cannot confirm the deadline, and tells the person to get a
complete copy of the page or ask a human. The safe answer is sometimes ‘I do
not know.’”

### 1:32–1:46 — Nexus and build proof

**On screen:** redacted Nexus dashboard or committed receipt with private values
covered.

**Narrator:** “We built this with coding agents connected to Fireworks Nexus,
and the runtime path calls an open-weight Fireworks model. The receipt records
the routed model, latency, tokens, and cost.”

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
