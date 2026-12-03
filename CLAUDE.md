# Candlelit: notes for any new session

A school WebGL project (ENSAM): a 3D story about Einstein's stolen brain that you move through **by scrolling**.
Built from scratch with **three.js + Vite** (plain JavaScript modules, no framework). 3 students:

| Student | Part (same split as the README's Team table and the 3 guides in docs/) |
|---|---|
| 1 · **Zohair** (owner of this repo, @zoxfiore) | **World**: assets loading, rooms, models, the sets |
| 2 · **Ahmed Ahrabar** (@ahmedahrabar-hub) | **Characters & Light**: cut-outs, hover cards, lights, shadows, GLSL flame |
| 3 · **Nezar** (@nezarelhatimi) | **Story & UI**: render loop, scroll, chapters, camera, subtitles, audio |

## Where we're going: read these first

- **[docs/STORY-TREE.md](docs/STORY-TREE.md)**: the vision. **SYNAPSE** turns the linear story into a **fully
  branching tree** shaped like a neural network: you are the keeper of the brain, every choice is an action in a
  room, 8 endings, and a final reveal of your path through the brain. Theme: *who owns you after you die?*
  (consent then, our data now).
- **[docs/MOBILE.md](docs/MOBILE.md)**: **the audience will test it on their phones.** Every feature must work
  with one thumb, in portrait, on a mid-range phone. Known blocking problems are listed there.

## Hard rules

- **The scroll stays the core mechanic.** Everything else can change.
- **Mobile first** (see docs/MOBILE.md): no keyboard-only or hover-only interactions.
- **No AI attribution** in commits or PRs (no `Co-Authored-By: Claude`, no "Generated with"). The owner asked for
  this and the history was cleaned once already.
- The story mixes **real facts (★)** and **imagined branches (✦)**; the game must always say which is which.
  Facts and sources: `docs/STORY.md` and `docs/STORY-TREE.md` §8.
- Code style: short files, plain functions (`createX()` factories returning an object), generous comments that
  explain *why*. Match the surrounding code.

## Branches and deployment (as of 2026-12-02)

| Branch | What it is |
|---|---|
| **`main`** | **Production on Vercel** (https://candlelit-black.vercel.app). Since 2026-12-03 (PR #4) it is `clear-mobile`. |
| **`clear-mobile`** | The version we went with, merged into `main`. A COPY of Ahmed's latest (`perf/faster-start`), unchanged gameplay, plus: clear instructions and 💡 hints for every puzzle, touch controls for phones, the phone basics (low quality, stable scroll). Ahmed's branches are never edited. |
| `perf/faster-start` | Ahmed's latest: `main` + WebP pictures and scenes built on demand (fast start). |
| `feature/branching-story` / `feature/interactive-story` | Ahmed's earlier steps. |
| `synapse` | Zohair's own branching experiment (neural-network map, 7 choices). Kept, not the chosen version. |
| `old-version` | The version before any interactivity. |

### Workflow: preview first, then production
1. Work and push on **`clear-mobile`**. Vercel builds every push and gives a **preview URL**
   (Deployments tab, or `candlelit-git-clear-mobile-<account>.vercel.app`).
2. **Test the preview on real phones** (see docs/MOBILE.md) and on desktop.
3. When it's good (and Ahmed agrees): merge into **`main`** and push. Vercel deploys `main` to **production**.

Never push unfinished work to `main`: every push there goes live.

### What `clear-mobile` adds to Ahmed's game
- `stories/einstein/hints.js`: 2-3 progressive hints per first-person task (nudge → how → solution), matched by
  chapter title + the start of the task text (`setTask(...)` now announces each task: `candlelit:task` event).
- `src/ui/hints.js`: the **mission card** when the candle is handed over (goal + controls of YOUR device) and the
  **💡 Hint** button next to the task (glows after 30 s on the same task). `src/styles/help.css`.
- `src/ui/touchControls.js`: phones get a joystick (left thumb, lower screen), drag to look, tap an object to use
  it (aims where the finger is), keep the finger on it to hold (microtome). `firstPerson.look()` / `setMove()`;
  `input.js` ignores raw touches in first person (the taps come from touchControls).
- Voice: `docs/VOICE-SCRIPT.md` (136 lines). Preferred: ONE mp3 per chapter in `public/audio/voice/chapter-XX.mp3`
  (lines read in order, alt lines last); the narrator cuts it into lines (`cutIntoLines` in `ui/narrator.js`:
  pauses + expected line length from the text) and plays each line with its subtitle. Also possible: one mp3 per
  line in `public/audio/lines/`. Otherwise the old chapter mp3 / the browser's voice.
  Recorded so far (2026-12-03): the 3 hidden chapters, `chapter-06b.mp3`, `chapter-10b.mp3`, `chapter-11b.mp3`.
- Desktop: ← → turn while walking (laptops often switch the touchpad off while a key is held); "Start" on the
  mission card locks the mouse.
- Phones: adaptive resolution (`createAdaptiveResolution` in `core/quality.js`: 0.65-2 by measured fps), bloom at
  half size, documents / microscope / ending board fit the screen (`help.css`), the 3D letter backs off on
  narrow screens (`letter3d.js`).
- Phone basics from `synapse`: `core/viewport.js`, `core/quality.js` (+ `lightenScene` in the director's
  `buildSet`), `cameraRig.fitFov`, touch-friendly microscope.

## How the engine works (short)

`src/main.js` runs the render loop (`requestAnimationFrame`, `delta` capped at 0.1 s) → `src/story/scroll.js`
turns `scrollY / innerHeight` into a smoothed position in "screens" (and blocks at unsolved gates) →
`src/story/director.js` finds the chapter and `t` (0→1 inside it), notifies listeners on chapter change, moves the
camera (`src/story/cameraRig.js`: key shots blended with smoothstep, damped follow), fades between chapters and
renders only the current scene. Chapters are **data** in `stories/einstein/story.js`.

(The SYNAPSE experiment lives on the `synapse` branch; see its CLAUDE.md.)

**Testing safely:** the owner's laptop (NVIDIA + AMD) hard-froze once while the 3D page ran at full quality in the
built-in browser pane with fast jumps between rooms. Test in `?quality=low`, keep checks short, close the tab and stop
the dev server right after.

Still to do: real-phone tests on the Vercel preview; hints for the secrets are deliberately not given.
