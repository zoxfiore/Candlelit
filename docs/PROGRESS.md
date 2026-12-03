# Progress on `clear-mobile`

What is done, in progress and still to do on the branch we are going with (see CLAUDE.md).
Update this file when something moves from one list to another.

Last update: 2026-12-03

## Done (pushed)

| What | Where |
|---|---|
| Copy of Ahmed's latest (`perf/faster-start`): branching story, 3 hidden chapters, 8 endings, investigation board, fast start | whole repo |
| Progressive hints (nudge → how → solution) for every first-person task | `stories/einstein/hints.js`, `src/ui/hints.js`, `src/styles/help.css` |
| Mission card when the candle is handed over (goal + controls of YOUR device), 💡 Hint button that glows after 30 s | `src/ui/hints.js` |
| Touch controls: joystick, drag to look, tap to use, hold for the microtome | `src/ui/touchControls.js` |
| Phone basics: low quality, stable scroll on phones, `fitFov`, touch-friendly microscope | `core/viewport.js`, `core/quality.js` |
| Adaptive resolution (by measured fps), bloom at half size on phones | `createAdaptiveResolution` in `core/quality.js` |
| Documents, microscope and ending board fit a phone screen; the 3D letter backs off on narrow screens | `help.css`, `letter3d.js` |
| Desktop: ← → turn while walking; "Start" on the mission card locks the mouse | `firstPerson.js`, `ui/hints.js` |
| Voice: one mp3 per chapter cut into lines by the game, subtitle per line | `ui/narrator.js` (`cutIntoLines`) |
| Recorded voices: hidden chapters `chapter-06b`, `chapter-10b`, `chapter-11b` | `public/audio/voice/` |

## In progress

### Shadow scheduler (`src/core/shadows.js`, called from `core/post.js`)

**Problem.** A shadow map is the room drawn again *from the light*. Every frame, every shadow-casting
object was drawn into it again (and once more by the ambient-occlusion pass), and a point light (the
candle) needs 6 of them. Rooms have 300-740 objects, most of them casting shadows. On the integrated GPU
of a normal laptop (AMD Radeon 840M) chapter 1 ran at 44 fps and the adaptive resolution had already
fallen to its minimum: the picture got blurry.

**Fix.** A shadow is redrawn only when the picture would change: the light moved (the candle in your
hand, the swinging lamp), or an object that casts a shadow moved, appeared or disappeared (a person, a
door, the poles flying past the car). Checking that costs almost nothing: each caster's position matrix
is compared with last frame's. Otherwise the old shadow is kept (with a refresh every 6 frames, just in
case). And at most ONE redraw per frame, even with the extra passes.

A first version only refreshed still lights every 6 frames; the test below caught it: in chapter 9 the
poles' shadows lagged behind (0.13 % of pixels wrong). The "did a caster move" check fixed it.

**How it was tested.** For each chapter, the same frame is drawn twice: once with the scheduler's
shadows, once with every shadow redrawn fresh, and the pixels are compared. Result: **0.00 % different in
all 15 chapters** (and the test does catch a stale shadow: moving the lights without redrawing gives
3.6 % different pixels). Shadows were also looked at in the film and in first person with the candle.

**Measured** (Radeon 840M, built-in browser, 2026-12-03). "Room alone" = ms per frame for the room only,
before → after. "Real fps" = the whole game (post-processing included) on a 144 Hz screen, so 142 is the
maximum; resolution stayed at its maximum (1.0 = every pixel) everywhere.

| Chapter | Room alone (ms) | Real fps | | Chapter | Room alone (ms) | Real fps |
|---|---|---|---|---|---|---|
| 1 The Last Wish | 25 → 10.8 | 75 (was 44) | | 7 The Cider Box | 12.7 → 8 | 93 |
| 2 The Autopsy | 6 → 4.4 | 141 (114 in first person) | | 8 Counting Cells | 9.9 → 7.5 | 122 |
| 3 Permission, Too Late | 5.5 → 5 | 142 | | 9 Driving Mr. Albert | 3.8 → 2.7 | 142 |
| 4 The Eyes | 7.1 → 6 | 126 | | 10 She Didn't Want It | 8.2 → 7 | 140 |
| 5 240 Pieces | 9.7 → 6.2 | 142 | | 11 Back to Princeton | 7 → 6.3 | 142 |
| 6 Fired | 5.5 → 4.6 | 141 | | 12 Still Arguing | 10 → 8.3 | 142 |
| 6b The Court | | 142 | | 10b The River | | 142 |
| 11b The Vault, Again | | 138 | | Phone size, `?quality=low`, ch1 | | 142 (resolution rising) |

(The "room alone" numbers are from the first version of the scheduler.) In most rooms something moves
every frame (Einstein, the cut-out characters turning to the camera, the candle flame swaying on
purpose), so the shadows ARE redrawn every frame there: the big win is "once per frame instead of once
per pass", and still rooms get the rest. If a chapter ever gets heavy again: tiny objects (books,
papers) could stop casting shadows, or static props could be merged into one mesh.

- [ ] Commit + push to `clear-mobile`, then check on the Vercel preview and a real phone.

## To do

- [ ] Real-phone tests on the Vercel preview of `clear-mobile` (checklist: `docs/VERIFY.md`).
- [ ] Record the remaining voices (`docs/VOICE-SCRIPT.md`): chapters 1-12.
- [ ] When everything passes and Ahmed agrees: merge `clear-mobile` into `main` (= production).
- Not planned: hints for the secrets (they are meant to be found alone).
