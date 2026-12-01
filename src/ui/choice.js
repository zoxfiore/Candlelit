// A choice in a room: the story stops, a question appears, and the two (or more) things you can do
// are shown IN the room, on the objects themselves.
//
//   - each option has a target: a point in the 3D room (the jar, the telephone, the door...).
//     Every frame we project that point onto the screen and put a small numbered marker on it.
//   - wide screens: the option's button floats right next to its marker
//   - phones (narrow screens): the buttons are docked at the bottom, big enough for a thumb,
//     and the numbers link them to the markers in the room
//
//   const choice = createChoice({ camera, onChoose: (i) => ... })
//   choice.show(node) / choice.show(null)
//   choice.update()          every frame (the camera keeps moving a little: the markers follow)

import * as THREE from "three";
import { viewport } from "../core/viewport.js";

const NARROW = 700; // below this width, the buttons are docked at the bottom

export function createChoice({ camera, onChoose }) {
  const root = document.createElement("div");
  root.id = "choice";
  root.innerHTML = '<p class="ch-question"></p><div class="ch-options"></div>';
  document.body.append(root);
  const question = root.querySelector(".ch-question");
  const list = root.querySelector(".ch-options");

  let options = []; // { option, button, marker }
  let open = false;
  const p = new THREE.Vector3();

  function show(node) {
    for (const o of options) o.marker.remove();
    list.innerHTML = "";
    options = [];
    open = !!node;
    root.classList.toggle("open", open);
    document.body.classList.toggle("choosing", open);
    if (!node) return;
    question.innerHTML = node.choice.question.replace(/\*(.+?)\*/g, "<em>$1</em>");
    options = node.choice.options.map((option, i) => {
      const button = document.createElement("button");
      button.className = "ch-option";
      button.innerHTML = `<span class="ch-num">${i + 1}</span><span class="ch-label">${option.label}</span>`;
      button.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!open) return;
        open = false;
        root.classList.add("chosen");
        button.classList.add("picked");
        // let the tap register visually, then hand over
        setTimeout(() => {
          root.classList.remove("chosen");
          onChoose(i);
        }, 380);
      });
      list.append(button);
      const marker = document.createElement("div");
      marker.className = "ch-marker";
      marker.textContent = i + 1;
      document.body.append(marker);
      return { option, button, marker };
    });
  }

  function update() {
    if (!options.length) return;
    const narrow = viewport.width < NARROW;
    root.classList.toggle("docked", narrow);
    const placed = [];
    for (const { option, button, marker } of options) {
      let visible = false, x = 0, y = 0;
      if (option.target) {
        p.set(...option.target).project(camera);
        visible = p.z < 1 && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.05;
        x = (p.x * 0.5 + 0.5) * viewport.width;
        y = (-p.y * 0.5 + 0.5) * viewport.height;
      }
      // a marker just past the edge is pulled back inside, so it can always be seen
      marker.style.transform = `translate(${Math.min(Math.max(x, 22), viewport.width - 22)}px, ${Math.min(Math.max(y, 22), viewport.height - 22)}px)`;
      marker.classList.toggle("visible", visible && open);
      if (narrow || !visible) {
        button.style.transform = "";
        button.classList.remove("floating");
        continue;
      }
      // wide screens: the button sits next to its marker, kept inside the screen, never on another one
      button.classList.add("floating");
      const w = button.offsetWidth, h = button.offsetHeight;
      let bx = Math.min(Math.max(x + 22, 16), viewport.width - w - 16);
      let by = Math.min(Math.max(y - h / 2, 90), window.innerHeight - h - 120);
      for (const r of placed) if (Math.abs(by - r.y) < h + 10 && Math.abs(bx - r.x) < w + 10) by = r.y + h + 12;
      placed.push({ x: bx, y: by });
      button.style.transform = `translate(${bx}px, ${by}px)`;
    }
  }

  return {
    show,
    update,
    get open() {
      return open;
    },
  };
}
