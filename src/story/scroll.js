// Scroll -> story position.
// The page has a tall empty div (#scroll-space). We read window.scrollY and convert it to
// "screens": 0 = top of the page, 1 = scrolled one screen height, etc.
// The value is smoothed (it follows the real scroll a bit late) so the camera moves smoothly.
//
//   limit   how far the viewer may go (an interaction or a choice stops the scroll there)
//   floor   how far back the viewer may go (a choice that has been made cannot be scrolled back over)
//   setTotal(n)   the story got longer (a branching story adds the chosen path after each choice)
//
// One "screen" is the STABLE screen height of core/viewport.js, not window.innerHeight: on phones
// innerHeight changes while the address bar slides in and out, and the story would jump.

import { viewport, onViewportChange } from "../core/viewport.js";

export function createScroll(totalScreens) {
  const space = document.getElementById("scroll-space");
  const H = () => viewport.height;
  // +1 because at the very bottom, one screen is still visible
  const resize = () => (space.style.height = `${Math.ceil((totalScreens + 1) * H())}px`);
  resize();

  let smooth = 0;
  // after a rotation the same scrollY means another position: keep the story where it was
  onViewportChange(() => {
    resize();
    window.scrollTo(0, smooth * H());
  });
  // autoplay: the story plays on by itself (after a task), until the viewer scrolls again
  let auto = null; // { from, to, t, duration }
  const cancelAuto = () => (auto = null);
  window.addEventListener("wheel", cancelAuto, { passive: true });
  window.addEventListener("touchstart", cancelAuto, { passive: true });
  window.addEventListener("keydown", (e) => ["ArrowUp", "ArrowDown", "PageUp", "PageDown", " "].includes(e.key) && cancelAuto());

  return {
    /** where the story is now (smoothed), in screens */
    get current() {
      return smooth;
    },
    /** the story's length changed (a branching story grows after each choice) */
    setTotal(screens) {
      totalScreens = screens;
      resize();
    },
    /** call every frame: returns the smoothed position in screens */
    update(delta, limit = totalScreens, floor = 0) {
      const height = H();
      if (auto) {
        // move the page itself, smoothly (ease in-out), so the scrollbar and the story stay in sync
        auto.t = Math.min(1, auto.t + delta / auto.duration);
        const k = auto.t * auto.t * (3 - 2 * auto.t);
        window.scrollTo(0, (auto.from + (auto.to - auto.from) * k) * height);
        if (auto.t >= 1) auto = null;
      }
      let target = window.scrollY / height;
      if (target > limit + 0.02) {
        window.scrollTo(0, limit * height); // push the page back to the gate
        target = limit;
      } else if (target < floor - 0.02) {
        window.scrollTo(0, floor * height); // a choice was made here: no going back before it
        target = floor;
      }
      target = Math.min(Math.max(target, floor), limit);
      // move 'smooth' a part of the way to 'target' each frame (simple easing, called "lerp")
      // a low rate = more inertia: the story glides on after the wheel stops, like a film
      smooth += (target - smooth) * Math.min(1, delta * 3.2);
      if (!Number.isFinite(smooth)) smooth = floor; // never stay stuck on a bad value
      return Math.min(smooth, totalScreens - 0.0001);
    },
    /** play the story on by itself up to `screens` (in `duration` seconds); any scroll by the viewer takes over */
    autoplay(screens, duration = 4) {
      auto = { from: window.scrollY / H(), to: Math.min(screens, totalScreens), t: 0, duration };
    },
    /** jump to a position in screens immediately (no smoothing) */
    jumpTo(screens) {
      auto = null;
      window.scrollTo(0, screens * H());
      smooth = screens;
    },
    /** glide to a position (used by the chapter rail) */
    goTo(screens) {
      auto = null;
      window.scrollTo({ top: screens * H(), behavior: "instant" });
      smooth = screens;
    },
  };
}
