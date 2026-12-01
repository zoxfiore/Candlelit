# Mobile: the audience tests it on their phones

> **Requirement:** most people will open the Vercel link **on a phone**. Every feature must work with **one thumb**,
> in **portrait**, on a mid-range phone, with no keyboard and no mouse. Desktop is the bonus, not the other way around.

## 1. Problems found in the current code (branch `feature/interactive-story`, 2026-12-01)

| # | Problem | Where | Severity |
|---|---|---|---|
| 1 | **First-person walking uses only the keyboard** (W/A/S/D, arrows, Shift). On a phone you can look (drag) but **cannot move**, so the tasks can't be finished. | `src/story/firstPerson.js` (`update`, the `keys.has(...)` lines) | 🔴 blocking |
| 2 | **The scroll-stop mini tasks** (drive with ← →, drag the lamp, hold to cut) play by themselves in the latest version. If they come back as SYNAPSE choices, each needs a touch version. | `stories/einstein/story.js` gates | 🟡 to keep in mind |
| 3 | **Heavy rendering** for phones: soft shadows (`PCFSoftShadowMap`), ambient occlusion (`GTAOPass`), bloom, colour grading, and **two scenes drawn at once** during the dissolve between chapters. | `src/core/renderer.js`, `src/core/post.js` | 🟠 slow, hot phone, battery |
| 4 | **The address bar changes `window.innerHeight`** while scrolling on mobile (iOS Safari, Chrome Android). Scroll position = `scrollY / innerHeight`, so the story position **jumps** when the bar hides or shows, and the `resize` handler resizes the canvas every time. | `src/story/scroll.js`, `src/core/resize.js` | 🟠 jumpy story |
| 5 | **Hover** has no equivalent on touch (no mouse over objects). Anything that relies on hover must also work with a **tap**. | `src/ui/hover.js`, `src/ui/cursor.js` | 🟡 |
| 6 | **Mouse parallax** in the camera does nothing on touch. Use the device tilt (gyroscope) instead, or nothing. | `src/story/cameraRig.js` | 🟡 nice to have |
| 7 | **15 MB of assets** to download before starting, on mobile data. | `public/` | 🟡 slow first load |
| 8 | **Text size and UI**: subtitles, prompts, the chapter rail and the start screen must be readable and tappable at 360 px wide. | `src/styles/*.css` | 🟡 to check |

### Status (2026-12-02, branch `synapse`)
- ✅ #3 heavy rendering: `src/core/quality.js` picks `low` on phones (no AO, simple shadows, no point-light shadows,
  pixel ratio ≤ 1.25); rooms are built only when a path reaches them.
- ✅ #4 address bar: `src/core/viewport.js` uses the large viewport height for the scroll and the canvas.
- ✅ #5 / choices: SYNAPSE choices are big docked buttons on phones, with markers on the objects.
- ✅ portrait framing: the camera lens widens on tall screens (`cameraRig.fitFov`).
- ⏳ #1 first-person walking is still keyboard-only, but SYNAPSE doesn't use first person.
- ⏳ #7 asset loading: still everything up front.

## 2. Rules for everything new (the SYNAPSE branching story)

- **Choices are taps or drags**, never keys. A choice must be doable with one thumb, with big targets
  (at least 44 × 44 px on screen).
- **No hover-only information.** Tap to inspect, tap again or tap outside to close.
- **Portrait first.** Camera shots and the final brain view must be framed for a tall screen (9:16), and still
  look right in landscape and on desktop.
- **Scroll = swipe.** The story still moves with the scroll; on a phone that's a vertical swipe. Don't fight native
  scrolling (no `preventDefault` on `touchmove` except while a task needs the drag).
- **Sound starts on a tap** (browsers require it), and the mute button must be easy to reach.

## 3. Plan

1. **Detect touch / low power once** at start-up (`matchMedia("(pointer: coarse)")`, screen size,
   `navigator.hardwareConcurrency`) and pick a **quality level**: `high` (desktop), `low` (phone).
2. **Low quality on phones:** pixel ratio max 1, basic shadow maps (or shadows only from the main light),
   no ambient occlusion, cheaper bloom, a fade instead of drawing two scenes at once during the dissolve.
3. **Stable scroll height:** measure the screen height **once** (or use `visualViewport` / `100svh`) so the address
   bar doesn't move the story; only resize the canvas when the width or orientation really changes.
4. **Touch walking in first person:** a virtual joystick (left thumb) + drag to look (right thumb), or
   **tap-to-walk** (tap a spot on the floor, the camera walks there). Tap-to-walk is simpler and better for a
   1-minute task.
5. **Tap instead of hover** for inspecting objects and for the choices.
6. **Load less up front:** load the first chapter, start, then load the rest in the background.
7. **Test on real phones** (one iPhone, one Android) through the Vercel **preview** link of each push, before
   promoting to production.
