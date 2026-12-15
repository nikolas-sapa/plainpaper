# Demo rehearsal plan — card-only (docs/demo-rehearsal)

Status: **rehearsal draft. Recording and submission stay with the owner.**
Owner: Nikolas. Rehearsal owner: docs/demo-rehearsal.
Rules recheck: Dimos owns issue #32; this plan does not duplicate or close it.

This is the recording plan derived from [`DEMO-SCRIPT.md`](DEMO-SCRIPT.md).
It uses only the action card and its evidence panel. The scoped appeal workflow
is **not in the base recording** because issue #28 is still open and has no
owner KEEP decision.

## Decision gates

| Gate | Current state | Effect on recording |
| --- | --- | --- |
| #28 KEEP/CUT | **OPEN, no decision** | No appeal segment. Do not show, promise, or narrate the practice form. |
| #28 KEEP | Not approved | Optional +20–25 s segment after the safe refusal, only after a fresh timed rehearsal. |
| #28 CUT | Not approved | Keep the card-only cut. If CUT changes v1 scope, update `docs/PRODUCT-SPEC.md` in the same PR. |
| #32 official rules | Pending, Dimos owns it | Do not record or publish until Dimos posts the go/no-go. Recheck length, close, captions, format, presenter, and AI rules. |
| Live runtime | Receipt exists; not a recording dependency | Sample playback is the default. A live call is optional and must be labeled; sample playback is never presented as live proof. |

If #28 becomes KEEP, the optional segment must prove the safe stop, not just a
form tour: start the guided draft, approve one verified value, submit the
review, show “PlainPaper stops here”, and say “nothing is sent”. It must not
claim a real insurer, a real submission, or a live portal.

## Timed card-only run (target 1:56)

Times are elapsed video time, not wall-clock rehearsal time.

| Time | Beat | On screen | Narration intent | Hard stop |
| --- | --- | --- | --- | --- |
| 0:00–0:12 | Problem | Intake screen with a synthetic letter sample visible | A letter can cost money or an appeal right; the people who need help most get the least. | No product claims yet. |
| 0:12–0:22 | Input | “Insurance denial, clean scan” selected | Say plainly: this is a synthetic sample; the browser build reads pasted text or `.txt`. Do not claim photo/PDF intake. | No real mail on screen. |
| 0:22–0:50 | Card | Clean action card | What it is, act-now urgency, January 14, $412, sender, three ordered steps, what not to do. | Do not read the whole card. |
| 0:50–1:10 | Evidence | Activate “Show in letter” on Deadline; source line highlights | The deadline is checked against the exact line; the card shows its work instead of asking for trust. | Highlight must be visible before the narration ends. |
| 1:10–1:32 | Safe refusal | “Cropped page, deadline missing” | PlainPaper will not guess. It says it cannot confirm the deadline and asks for a retake or a human. | Show the refusal title and recovery steps. |
| 1:32–1:46 | Build/Nexus proof | Redacted receipt or dashboard, private values covered | Coding agents used Nexus; runtime receipt records routed model, latency, tokens, and cost. | Only cite values visible in the receipt. |
| 1:46–1:56 | Required close | Receipt or clean card, no new UI claim | “My favorite feature about Fireworks Nexus is…” + one concrete, evidenced effect. | Exact sentence; no extra claim after it. |

Budget: 12 + 10 + 28 + 20 + 22 + 14 + 10 = **116 seconds**.

### Optional #28 KEEP segment (+20–25 s)

Insert only after 1:32 and only with a new timing table. Suggested beat:
open guided draft → approve one verified field → “Check my draft” → show the
safe-stop receipt → say “this is a practice form; nothing is sent.” Rehearse it
twice consecutively. If it cannot be performed twice without repair, use CUT.

## Exact fallback rules

The live call is optional. The recording must remain honest when it is slow or
unavailable.

1. **Default:** use the in-app synthetic sample playback. Say “sample playback”
   or show a small on-screen label. It demonstrates the product states; it is
   not evidence that a live model just ran.
2. **Live call succeeds:** label it “live” on screen. Keep the visible wait
   short. Do not cut out a failure and imply success.
3. **Live call is slow:** do not wait on camera. Switch to sample playback and
   say the live receipt is committed in `evaluation/nexus/fireworks-receipt.json`.
4. **Live call is unavailable:** use sample playback. Do not show a spinner as
   proof, do not imply the sample was generated live, and do not cite an
   uncommitted latency or cost number.
5. **Either way:** the Nexus/build proof comes from a committed receipt or
   redacted dashboard, never from an unlabeled sample.

Approved wording for the fallback:

> “This is a sample playback so the recording is repeatable. The live Fireworks
> receipt — routed model, latency, tokens, and cost — is committed in the
> repository.”

## Dry-run setup

Run from the repository root on the recording machine:

```sh
node --version                         # record it in the rehearsal log
npm --prefix src/web ci
npm --prefix src/web run build
node --test tests/
node scripts/evaluate.ts --out /tmp/plainpaper-demo-eval
npm --prefix src/web run dev
```

Expected setup state:

- `npm --prefix src/web run build` exits 0.
- `node --test tests/` exits 0.
- Evaluation reports `Overall: PASS` with 11/11 fixtures.
- The dev server serves the intake screen at the printed localhost URL.
- The sample list includes “Insurance denial, clean scan” and “Cropped page,
  deadline missing”.
- Browser zoom is 100%, notifications are off, and no personal tabs or mail
  are visible.

The dry run is not a substitute for the timed rehearsal. Record the command,
exit code, timestamp, viewport, and any visible deviation in the rehearsal log
below.

## One timed end-to-end rehearsal

Perform in one sitting with a timer visible to the presenter, not in frame.

1. Load the intake screen. Start the timer.
2. Select “Insurance denial, clean scan”. Confirm the complete card appears.
3. Read only the card beats in the timing table.
4. Activate the Deadline “Show in letter” control. Confirm the source line is
   visibly highlighted and the card still shows the same deadline.
5. Select “New letter”, then “Cropped page, deadline missing”. Confirm the safe
   refusal, “cannot confirm the deadline” copy, and recovery steps.
6. Finish with the Nexus receipt and the exact required close.
7. Stop the timer. Record the elapsed time and any beat that ran over budget.
8. Repeat once if the first run is outside 1:46–2:06. Stop after two runs and
   escalate the timing problem to the owner.

Pass condition: one complete run inside 1:46–2:06, with clean card, visible
source highlight, safe refusal, honest fallback language, and the exact close.
No recording is made by the rehearsal owner.

## Recording checklist for the owner

- [ ] Dimos has posted the #32 go/no-go for the recording date.
- [ ] Owner has chosen KEEP or CUT on #28; this plan matches that choice.
- [ ] One timed rehearsal passed; timing table and elapsed time are filled in.
- [ ] Clean card is the synthetic “Insurance denial, clean scan”.
- [ ] Source highlight is visible on screen, not only announced.
- [ ] Safe refusal shows “cannot confirm the deadline” and recovery steps.
- [ ] No photo/PDF intake claim appears in narration or on screen.
- [ ] No appeal/workflow claim appears unless #28 is KEEP and rehearsed.
- [ ] Any live call is labeled live; any sample is labeled sample playback.
- [ ] No uncommitted latency or cost number is spoken.
- [ ] Private keys, emails, account data, and unredacted dashboard values are covered.
- [ ] Required close is verbatim: “My favorite feature about Fireworks Nexus is…”.
- [ ] Owner signs off on final narration before recording.
- [ ] Owner records and uploads; the rehearsal owner does not publish.

## Owner sign-off

- Narration approved by: _pending owner_
- Date/time: _pending_
- #28 decision: _pending_
- #32 go/no-go: _pending Dimos_
- Final recorded length: _pending_
- Final upload destination checked by owner: _pending_

## Stale claims to flag in the submission draft

The submission draft on `origin/docs/submission-readiness` is not part of this
branch. These are review flags for its owner; do not paste the draft into
HackerSquad until they are resolved.

| Draft claim or wording | Why it is stale or unsafe | Required fix |
| --- | --- | --- |
| “Paste a letter” without saying text-only | Browser demo reads pasted text and `.txt`; decision 0003 cuts browser PDF/photo. | State “paste text or upload a `.txt`” and mark PDF/photo as roadmap. |
| “For an insurance appeal, a guided draft…” | #28 is OPEN with no KEEP; the demo cut is card-only. | Remove from the demo description or gate it explicitly on an owner KEEP. |
| “Live reading in the web demo” evidence row | Current main UI uses sample fixtures; the live receipt is a harness result, not a live web-demo recording. | Say “live extraction harness receipt” and keep it separate from sample playback. |
| “Demo video: pending recording” | Still true, but it must not become “recorded” before #32 and owner sign-off. | Leave pending until the owner records and confirms upload. |
| Any claim that photo/PDF/OCR is in the browser demo | Decision 0003 and `ACCESSIBILITY-TEST-NOTES.md` both say no. | Keep local intake as separately proven tooling only. |
| Any cost/latency claim beyond the receipt | The committed receipt is the only evidence. | Quote only the receipt values, with the receipt path. |

## Rehearsal log

_Fill after the dry run and timed run. Do not mark this section complete until
the commands and observed state have been pasted here._
