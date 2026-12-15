# Demo rehearsal plan — card-only, live-first

Status: **rehearsal draft. Recording and submission stay with the owner.**
Owner: Nikolas. Rehearsal owner: docs/demo-rehearsal.
Rules recheck: Dimos owns issue #32. Do not duplicate or close it.

This plan derives the one-take demo in [`DEMO-SCRIPT.md`](DEMO-SCRIPT.md) into
a timed run. It is **card-only**: no appeal workflow, no form tour. It is
**live-first**: the clean card should be a pasted synthetic letter with the
“Live AI reading” badge. Sample playback is the honest fallback, not proof of a
live model call.

## Decision gates

| Gate | Current state | Effect on recording |
| --- | --- | --- |
| #28 KEEP/CUT | **OPEN, no decision** | No appeal segment. Do not show, promise, or narrate the practice form. |
| #28 KEEP | Not approved | Optional +20–25 s segment after the safe refusal, only after a fresh timed rehearsal. |
| #28 CUT | Not approved | Keep the card-only cut. If an owner keep/cut decision changes v1 scope, update `docs/PRODUCT-SPEC.md` in the same PR. |
| #32 official rules | Dimos owns it | Dimos’s second-pass note says “Go” to rehearse, but **No-go** to final recording until length/caption rules are posted or an organizer answers. Recheck length, close, captions, format, presenter, and AI rules. |
| Live runtime | Local proxy can call Fireworks; receipt exists | Use a live call for the clean card when available. If slow/unavailable, switch to sample playback and label it. |
| Committed receipt | First live receipt has `accepted: false` | Do not present that receipt as proof of a successful extraction. Use a refreshed successful receipt/redacted dashboard, or narrate it only as evidence that the validator rejected an unsupported sender span. |

If #28 becomes KEEP, the optional segment must prove the safe stop, not just a
form tour: start the guided draft, approve one verified value, submit the
review, show “PlainPaper stops here”, and say “nothing is sent”. It must not
claim a real insurer, a real submission, or a live portal.

## Timed card-only run (target 1:56)

Times are elapsed video time, not wall-clock rehearsal time. The badge must
show where each result came from.

| Time | Beat | On screen | Narration intent | Hard stop |
| --- | --- | --- | --- | --- |
| 0:00–0:12 | Problem | Intake screen with synthetic sample visible; “Live reading on” visible if proxy is on | A letter can cost money or an appeal right; the people who need help most get the least help. | No product claims yet. |
| 0:12–0:22 | Input | Paste a synthetic demo copy and submit it | Say plainly: synthetic letter; browser v1 reads pasted text or `.txt`; live reading sends text once to Fireworks. Do not claim photo/PDF intake. | “Live reading on” badge must be visible if using live; otherwise switch to fallback. |
| 0:22–0:50 | Card | Live AI action card | What it is, act-now urgency, January 14, $412, sender, ordered steps, what not to do. Show “Live AI reading · model · seconds · cost” and “Verified · x/x facts” without inventing numbers. | Do not read the whole card. |
| 0:50–1:10 | Evidence | Activate “Show in letter” on Deadline; source line highlights | The deadline is checked against the exact line; the card shows its work instead of asking for trust. | Highlight and matching line visible before the narration ends. |
| 1:10–1:32 | Safe refusal | “Cropped page, deadline missing” sample; “Sample playback · no AI call” | PlainPaper will not guess. It says it cannot confirm the deadline and asks for a retake or a human. | Show refusal title, “cannot confirm the deadline”, and recovery steps. |
| 1:32–1:46 | Build/Nexus proof | Redacted dashboard or refreshed successful receipt; private values covered | Coding agents used Nexus; runtime receipt records routed model, latency, tokens, and cost. | Only cite values visible in the evidence. If showing the first receipt, say the validator rejected a bad sender span. |
| 1:46–1:56 | Required close | Receipt/dashboard or clean card, no new UI claim | “My favorite feature about Fireworks Nexus is…” + one concrete, evidenced effect. | Exact sentence; no extra claim after it. |

Budget: 12 + 10 + 28 + 20 + 22 + 14 + 10 = **116 seconds**.

### Optional #28 KEEP segment (+20–25 s)

Insert only after 1:32 and only with a new timing table. Suggested beat:
open guided draft → approve one verified field → “Check my draft” → show the
safe-stop receipt → say “this is a practice form; nothing is sent.” Rehearse it
twice consecutively. If it cannot be performed twice without repair, use CUT.

## Exact fallback rules

The live call is preferred but never required to make the video readable. The
recording must stay honest when it is slow or unavailable.

1. **Preferred:** paste a synthetic demo copy of the clean letter and use the
   local live proxy. Say “live reading” and leave the “Live AI reading” badge
   visible. The model can change under `auto`; show only the values on screen.
2. **Live call succeeds:** do not cut out a failure and imply success. If the
   validator says “needs a person to check”, narrate that limitation or rerun.
3. **Live call is slow:** do not wait on camera. Switch to the clean sample and
   say “sample playback”; continue with the source highlight.
4. **Live call is unavailable:** use the clean sample and label it “Sample
   playback · no AI call”. Never imply the sample was generated live, and do
   not cite an uncommitted latency or cost number.
5. **Either way:** Nexus/build proof comes from a committed receipt or redacted
   dashboard, never from an unlabeled sample.

Approved fallback wording:

> “This is a sample playback so the recording is repeatable. The committed live
> receipt shows the runtime call and the validator’s evidence check; it is not a
> recording of this sample.”

Approved wording if showing the current first receipt:

> “This is the first live call. The model answered, and the separate validator
> rejected the sender quote because it did not appear in the letter. That check
> is the point.”

## Dry-run setup

Run from the repository root on the recording machine:

```sh
node --version                         # record it in the rehearsal log
npm --prefix src/web ci
npm --prefix src/web run build
npm test
node scripts/evaluate.ts --out /tmp/plainpaper-demo-eval
npm --prefix src/web run dev           # http://localhost:5188
```

For the live clean card, also run:

```sh
set -a
source ./.env
set +a
node scripts/live-server.ts            # terminal 1, 127.0.0.1:8787
npm --prefix src/web run dev           # terminal 2, proxies /api
```

Expected setup state:

- `npm --prefix src/web run build` exits 0.
- `npm test` exits 0.
- Evaluation reports `Overall: PASS` with 11/11 fixtures.
- The dev server serves the intake screen at the printed localhost URL.
- With the live proxy running, the composer shows “Live reading on”.
- The sample list includes “Insurance denial, clean scan” and “Cropped page,
  deadline missing”.
- Browser zoom is 100%, notifications are off, and no personal tabs or mail are
  visible.

The dry run is not a substitute for the timed rehearsal. Record the command,
exit code, timestamp, viewport, and any visible deviation in the rehearsal log
below.

## One timed end-to-end rehearsal

Perform in one sitting with a timer visible to the presenter, not in frame.

1. Load the intake screen. Start the timer.
2. At 0:12, paste a synthetic demo copy and submit. Confirm the live card
   appears; if it does not, use the fallback.
3. Read only the card beats in the timing table.
4. At 0:50, activate the Deadline “Show in letter” control. Confirm the source
   line is visibly highlighted and the card still shows the same deadline.
5. At 1:10, select “New letter”, then “Cropped page, deadline missing”.
   Confirm the safe refusal, “cannot confirm the deadline” copy, and recovery
   steps.
6. Finish with the Nexus/dashboard proof and the exact required close.
7. Stop the timer. Record the elapsed time and any beat that ran over budget.
8. Repeat once if the first run is outside 1:46–2:06. Stop after two runs and
   escalate the timing problem to the owner.

Pass condition: one complete run inside 1:46–2:06, with clean card, visible
source highlight, safe refusal, honest result labeling, and the exact close.
A cue pass is not a substitute for the owner’s narrated run: the final
narration and close still need owner sign-off. No video recording is made by
the rehearsal owner.

## Recording checklist for the owner

- [ ] Dimos has posted the #32 go/no-go for the recording date.
- [ ] Owner has chosen KEEP or CUT on #28; this plan matches that choice.
- [ ] One narrated timed run passed; timing table and elapsed time are filled in.
- [ ] Clean card is the synthetic pasted copy, labeled “Live AI reading”, or
      the fallback sample, labeled “Sample playback · no AI call”.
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

Review flags for the submission draft on main. Do not paste the draft into
HackerSquad until Nikolas approves it and these are resolved.

| Draft claim or wording | Why it is stale or unsafe | Required fix |
| --- | --- | --- |
| “Paste a letter” without saying text-only | Browser v1 reads pasted text and `.txt`; decision 0003 cuts browser PDF/photo. | State “paste text or upload a `.txt`” and mark PDF/photo as roadmap. |
| “For an insurance appeal, a guided draft…” | #28 is OPEN with no KEEP; the demo cut is card-only. | Remove from the demo description or gate it explicitly on an owner KEEP. |
| Evidence row: “Appeal workflow stops before submit” | The workflow evidence exists, but #28 is undecided and the demo cut is card-only. | Mark it roadmap until #28 KEEP, or remove it from the demo evidence index. |
| Using the first receipt as clean extraction proof | The committed receipt proves a live call, but its stored validation block says `accepted: false` because the sender span did not match. `--replay` now passes it, so the stored block is stale relative to current validators. | Say “first live call; validator rejected an unsupported sender span; current replay passes”, or show a refreshed successful receipt/dashboard. |
| “Live reading in the web demo… pending merge of the #22 PR” | The live-runtime work is already on main via PR #38; `docs/LIVE-RUNTIME.md` and `scripts/live-server.ts` are current. | Point to `docs/LIVE-RUNTIME.md` and the current local proxy evidence; remove the pending-merge note. |
| “Malformed model output rejected / `evaluation/nexus/` negative control” | `evaluation/nexus/fireworks-receipt.json` is now a live receipt, not the negative control. | Cite the `--mock-malformed` command/output or a current negative-control artifact. |
| Any claim that photo/PDF/OCR is in the browser demo | Decision 0003 and `ACCESSIBILITY-TEST-NOTES.md` both say no. | Keep local intake as separately proven tooling only. |
| Any cost/latency claim beyond a receipt | The committed receipt is the only durable evidence. | Quote only receipt values, with the receipt path and access date. |

## Rehearsal log

### Dry run — 2026-12-15, 17:52 Athens

- Machine: macOS, Node `26.14.0`, npm `11.21.3`, Brave/Chromium headless at
  1440×1000.
- Commands and observed results:
  - `npm --prefix src/web ci` → exit 0, 71 packages, 0 vulnerabilities.
  - `npm --prefix src/web run build` → exit 0, Vite 6.4.6 build.
  - `npm test` → exit 0, **44/44 tests pass**.
  - `node scripts/evaluate.ts --out /tmp/plainpaper-demo-eval` → exit 0,
    **Overall: PASS (11/11)**.
  - Live proxy: `node scripts/live-server.ts` → live reading ON, `model=auto`.
  - Dev server: `npm --prefix src/web run dev -- --host 127.0.0.1 --port 5173`.
- No repository receipt was overwritten by this rehearsal.

### Timed cue rehearsal — technical pass; narration pending

This was a **silent cue rehearsal** with the scripted timing table; final human
narration still needs owner sign-off. It used a modified synthetic demo copy so
the clean path would not be intercepted by fixture playback. The browser
session was automated only to click the demo flow and capture screenshots; no
video or submission recording was made. The elapsed time validates the UI cue
cadence, not a human presenter’s pacing. The owner still needs one narrated
run before recording.

| Check | Observed | Result |
| --- | --- | --- |
| Total elapsed | **116.07 s** (target 1:46–2:06) | PASS |
| Submit timing | Submitted at 12.16 s | PASS |
| Live clean card | Live AI reading · `deepseek-v4p1-flash-1017-ultrafast` · 3.4 s · $0.01463; result at 15.73 s; “Verified · 4/4 facts” | PASS |
| Source highlight | Deadline button activated at 50.02 s; visible active mark; exact excerpt: “Any appeal must be received in writing by January 14, 2027.” | PASS |
| Safe refusal | Picked at 72.99 s; title “I can’t read this letter safely”; message starts “I cannot confirm the deadline — the bottom of the page is missing.”; badge “Sample playback · no AI call” | PASS |
| Nexus proof | Visible receipt at 92.02 s; `mode: live`, `routed_model: glm-5p3-flash`, 3173 ms, cost `$0.00024895`, validation `accepted: false` | PASS for validator proof, **not clean-card proof** |
| Required close | Finished at 116.07 s; no narration spoken | Cue pass; narrated close still pending |
| Fallback | Live call was fast; refusal intentionally used sample playback and remained labeled | PASS |

Known copy conflict: the cropped-page fixture still says “Take a new photo”.
Do not narrate that as browser photo intake. Say “get a complete copy of the
page or ask a human” unless the fixture copy is fixed before recording.

Screenshots committed for rehearsal evidence:

- `evaluation/screenshots/demo-rehearsal/00-intake.png`
- `evaluation/screenshots/demo-rehearsal/01-live-clean-card.png`
- `evaluation/screenshots/demo-rehearsal/02-source-highlight.png`
- `evaluation/screenshots/demo-rehearsal/03-safe-refusal.png`
- `evaluation/screenshots/demo-rehearsal/04-nexus-receipt.png`

Do not treat the rehearsal badge as a committed receipt. For the final video,
either refresh the successful receipt or show the redacted dashboard; if
showing the existing first receipt, use the validator-rejection wording above.
