# Candlelit: notes for any new session

A school WebGL project (ENSAM): a 3D story about Einstein's stolen brain that you move through **by scrolling**.
Built from scratch with **three.js + Vite** (plain JavaScript modules, no framework). 3 students:

| Student | Part |
|---|---|
| **Zohair** (owner of this repo) | engine & story: render loop, scroll, director, camera, transitions |
| **Ahmed Ahrabar** | rooms & assets, and most of the recent interactive work |
| Student 3 | effects & interaction |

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

## Branches and deployment (as of 2026-12-01)

| Branch | What it is |
|---|---|
| **`synapse`** | **Where the new version is built.** Starts from Ahmed's `feature/interactive-story` + these docs. All SYNAPSE and mobile work goes here. |
| `feature/interactive-story` | Ahmed's latest work: explorable rooms, first-person candle tasks, dissolve between chapters, live music, a second story (Tutankhamun). |
| `main` | Linear 12-chapter version with scroll gates (`30cb4d8`) + docs. Production branch on Vercel. |
| `old-version` | The version before any interactivity; was promoted to Vercel production on 2026-11-27. |

### Workflow: preview first, then production
1. Work and push on **`synapse`**. Vercel builds every push and gives a **preview URL**
   (Deployments tab, or `candlelit-git-synapse-<account>.vercel.app`).
2. **Test the preview on real phones** (see docs/MOBILE.md) and on desktop.
3. When it's good: merge `synapse` into **`main`** and push. Vercel deploys `main` to **production**.

Never push unfinished work to `main`: every push there goes live.

## How the engine works (short)

`src/main.js` runs the render loop (`requestAnimationFrame`, `delta` capped at 0.1 s) → `src/story/scroll.js`
turns `scrollY / innerHeight` into a smoothed position in "screens" (and blocks at unsolved gates) →
`src/story/director.js` finds the chapter and `t` (0→1 inside it), notifies listeners on chapter change, moves the
camera (`src/story/cameraRig.js`: key shots blended with smoothstep, damped follow), fades between chapters and
renders only the current scene. Chapters are **data** in `stories/einstein/story.js`.

For SYNAPSE, the director must stop computing one fixed timeline at start-up and instead **build the route as
choices are made** (see docs/STORY-TREE.md §9).
