// Touch controls for the first person, so the whole game can be played on a phone with two thumbs.
// (On a computer nothing changes: keyboard + mouse, see story/firstPerson.js.)
//
//   LEFT thumb, lower part of the screen    a joystick appears under the thumb: push it to walk
//   anywhere else: DRAG                     look around
//   anywhere else: TAP an object            use it (the tap aims exactly where the finger is, so you
//                                           don't have to bring it to the middle of the screen)
//   anywhere else: KEEP the finger on it    hold (the microtome's wheel turns while you hold it)
//
// Only touches that start on the 3D canvas count: the buttons, documents and cards on top of it keep
// working normally. While reading or choosing (body.inspecting), the controls rest.
//
//   const touch = createTouchControls({ input, firstPerson })
//   touch.update()      every frame, BEFORE the director (gives the walk to the first person)
//   touch.ownsPointer   true while a finger aims at something (main.js must not re-centre the aim)
//   touch.endFrame()    every frame, after the clicks were read

import { viewport } from "../core/viewport.js";

export const TOUCH = (window.matchMedia?.("(pointer: coarse)").matches ?? false) || "ontouchstart" in window;

const STICK_RADIUS = 52; // px: how far the knob can go from the centre
const DRAG = 10; // px: a finger that moves more than this is looking, not tapping
const TAP_TIME = 420; // ms
const LOOK_SPEED = 0.0055; // radians per pixel

export function createTouchControls({ input, firstPerson }) {
  if (!TOUCH || !firstPerson) return { enabled: false, ownsPointer: false, update() {}, endFrame() {} };

  // the joystick: a ring and a knob. A faint "ghost" shows where it is before you touch it.
  const stick = document.createElement("div");
  stick.id = "tc-stick";
  stick.innerHTML = '<div class="tc-knob"></div><span class="tc-label">walk</span>';
  document.body.append(stick);
  const knob = stick.querySelector(".tc-knob");
  // the controls reminder at the bottom of the screen speaks touch, not keyboard
  const reminder = document.getElementById("fp-hint");
  if (reminder) reminder.innerHTML = "<span><b>Left thumb</b> walk</span><span><b>Drag</b> look</span><span><b>Tap</b> use</span><span><b>Hold</b> operate</span>";

  let move = { x: 0, y: 0 }; // -1..1 (x right, y forward)
  let stickTouch = null; // { id, x, y }
  let lookTouch = null; // { id, x0, y0, x, y, t0, dragged }
  let tapFrames = 0; // the tap's aim stays for this frame, then the dot aims at the centre again

  const ok = () => {
    const b = document.body.classList;
    return b.contains("first-person") && !b.contains("inspecting");
  };
  const aimAt = (x, y) => input.pointer.set((x / viewport.width) * 2 - 1, -(y / viewport.height) * 2 + 1);

  function placeStick(x, y) {
    stick.style.transform = `translate(${x}px, ${y}px)`;
  }
  function resetStick() {
    stickTouch = null;
    move = { x: 0, y: 0 };
    knob.style.transform = "";
    stick.classList.remove("held");
    stick.style.transform = "";
  }

  window.addEventListener(
    "touchstart",
    (e) => {
      if (!ok()) return;
      let mine = false;
      for (const t of e.changedTouches) {
        if (t.target.tagName !== "CANVAS") continue; // a button, a document, a card: not for us
        mine = true;
        const leftLow = t.clientX < viewport.width * 0.45 && t.clientY > window.innerHeight * 0.4;
        if (leftLow && !stickTouch) {
          stickTouch = { id: t.identifier, x: t.clientX, y: t.clientY };
          placeStick(t.clientX, t.clientY);
          stick.classList.add("held");
        } else if (!lookTouch) {
          lookTouch = { id: t.identifier, x0: t.clientX, y0: t.clientY, x: t.clientX, y: t.clientY, t0: performance.now(), dragged: false };
          aimAt(t.clientX, t.clientY);
          input.down = true; // a finger resting on a machine is holding it
        }
      }
      if (mine && e.cancelable) e.preventDefault(); // no page scroll, no zoom, no fake mouse click
    },
    { passive: false },
  );

  window.addEventListener(
    "touchmove",
    (e) => {
      if (!stickTouch && !lookTouch) return;
      for (const t of e.changedTouches) {
        if (stickTouch && t.identifier === stickTouch.id) {
          let dx = t.clientX - stickTouch.x, dy = t.clientY - stickTouch.y;
          const len = Math.hypot(dx, dy);
          if (len > STICK_RADIUS) (dx *= STICK_RADIUS / len), (dy *= STICK_RADIUS / len);
          knob.style.transform = `translate(${dx}px, ${dy}px)`;
          move = { x: dx / STICK_RADIUS, y: -dy / STICK_RADIUS };
        } else if (lookTouch && t.identifier === lookTouch.id) {
          const dx = t.clientX - lookTouch.x, dy = t.clientY - lookTouch.y;
          lookTouch.x = t.clientX;
          lookTouch.y = t.clientY;
          if (!lookTouch.dragged && Math.hypot(t.clientX - lookTouch.x0, t.clientY - lookTouch.y0) > DRAG) {
            lookTouch.dragged = true; // it's a look, not a tap or a hold
            input.down = false;
          }
          if (lookTouch.dragged) firstPerson.look(dx * LOOK_SPEED, dy * LOOK_SPEED);
          else aimAt(t.clientX, t.clientY);
        }
      }
      if (e.cancelable) e.preventDefault();
    },
    { passive: false },
  );

  const end = (e) => {
    for (const t of e.changedTouches) {
      if (stickTouch && t.identifier === stickTouch.id) resetStick();
      else if (lookTouch && t.identifier === lookTouch.id) {
        const quick = performance.now() - lookTouch.t0 < TAP_TIME;
        if (!lookTouch.dragged && quick && ok()) {
          aimAt(t.clientX, t.clientY);
          input.clicked = true; // a tap = a click, exactly where the finger was
          tapFrames = 2;
        }
        input.down = false;
        lookTouch = null;
      }
    }
  };
  window.addEventListener("touchend", end);
  window.addEventListener("touchcancel", end);

  return {
    enabled: true,
    get ownsPointer() {
      return !!(lookTouch && !lookTouch.dragged) || tapFrames > 0;
    },
    update() {
      const on = ok();
      document.body.classList.toggle("touch-play", on);
      if (!on && (stickTouch || lookTouch)) {
        resetStick();
        lookTouch = null;
        input.down = false;
      }
      firstPerson.setMove(on ? move.x : 0, on ? move.y : 0);
    },
    endFrame() {
      if (tapFrames > 0) tapFrames--;
    },
  };
}
