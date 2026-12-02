// BRANCH CHAPTER (replaces chapter 10 when the Buick turned toward the Delaware in chapter 9) —
// "The River". The banks of the Delaware, at dawn: mist on the water, dark trees, a wooden jetty.
// It never happened... but this is where, it is said, Einstein's ashes were scattered in 1955.
//
// THE FILM: the Buick parked on the grass. Harvey holds the Tupperware box. Paterniti waits.
// YOUR TURN (first person, candle):
//   1. Take the box from the hood of the car.
//   2. Walk to the end of the jetty, over the water.
//   3. THE CHOICE: give the last piece back to the river, or keep it. Then read the note Harvey
//      leaves on the jetty post: the chapter ends.

import * as THREE from "three";
import { createSet } from "../../../src/world/set.js";
import { placeModel } from "../../../src/world/models.js";
import { placeCharacter } from "../../../src/characters/cast.js";
import { createAmbient, createMoonlight } from "../../../src/lights/lamps.js";
import { canvasTexture } from "../../../src/world/procedural.js";
import { flashNote, setTask } from "../../../src/ui/task.js";
import { askChoice } from "../../../src/ui/choice.js";
import { story } from "../../../src/story/state.js";
import { tick, chime } from "../../../src/audio/synth.js";
import { std, box, label, clickBox } from "../../../src/world/kit.js";

export const RIVER_LINES = [
  "The Buick does not go to California.",
  "At dawn, it stops on the bank of the *Delaware River*.",
  "Somewhere near here, in 1955, Einstein's ashes were scattered in secret.",
  "Harvey gets out slowly. He is 84. He holds the plastic box against his chest.",
  "“I've carried him for forty-two years,” he says. “I don't know how to put him down.”",
  "The mist lifts off the water.",
  "And for once, the decision is not his.",
];
const LINES_GIVEN = ["The last piece sinks into the grey water, without a sound.", "Harvey watches the ripples for a long time. Then he smiles."];
const LINES_KEPT = ["You close the box. Science may need it, one day.", "Harvey nods. The Buick turns back toward the road."];

/** a dawn sky: a big gradient dome */
function dawnSky() {
  const map = canvasTexture(16, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#2a3450");
    g.addColorStop(0.45, "#8a7a98");
    g.addColorStop(0.7, "#e8a888");
    g.addColorStop(0.85, "#f4caa0");
    g.addColorStop(1, "#c8b0a0");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ map, side: THREE.BackSide, fog: false }));
  return dome;
}

export function buildRiver() {
  const set = createSet({ background: "#9a8aa0", fog: [12, 70], dust: false });
  const scene = set.scene;
  set.add(dawnSky());

  // the bank (grass and mud), and the river beyond it (toward -z)
  const bank = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), std("#3e4a2c", { roughness: 1 }));
  bank.rotation.x = -Math.PI / 2;
  bank.position.set(0, 0, 16);
  bank.receiveShadow = true;
  set.add(bank);
  const mud = new THREE.Mesh(new THREE.PlaneGeometry(80, 3), std("#3a3024", { roughness: 1 }));
  mud.rotation.x = -Math.PI / 2;
  mud.position.set(0, 0.005, -2.6);
  set.add(mud);
  // the water: a gently moving surface (the vertices are moved every frame)
  const waterGeo = new THREE.PlaneGeometry(120, 60, 80, 40);
  const water = new THREE.Mesh(waterGeo, new THREE.MeshStandardMaterial({ color: "#5a6a80", roughness: 0.12, metalness: 0.4, transparent: true, opacity: 0.92 }));
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, -0.15, -34);
  set.add(water);
  const wp = waterGeo.attributes.position;
  const base = Float32Array.from(wp.array);

  // trees along the bank, dark against the dawn
  for (let i = 0; i < 30; i++) {
    const tree = new THREE.Group();
    const h = 4 + ((i * 7) % 5);
    tree.add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 1.4, 6), std("#2a2018")).translateY(0.7));
    tree.add(new THREE.Mesh(new THREE.ConeGeometry(1.4, h, 8), std("#1c2a20", { roughness: 0.9 })).translateY(1.4 + h / 2));
    const side = i % 2 ? 1 : -1;
    tree.position.set(side * (7 + (i % 5) * 2.2), 0, 3 + ((i * 3) % 14));
    set.add(tree);
  }
  // mist over the water: soft transparent layers
  const mistMap = canvasTexture(256, 64, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(255,240,235,0)");
    g.addColorStop(0.5, "rgba(255,240,235,0.55)");
    g.addColorStop(1, "rgba(255,240,235,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  const mists = [0, 1, 2].map((i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 3), new THREE.MeshBasicMaterial({ map: mistMap, transparent: true, depthWrite: false, opacity: 0.5, fog: false }));
    m.position.set(0, 0.8 + i * 0.5, -8 - i * 6);
    m.userData.noHover = true;
    set.add(m);
    return m;
  });

  // the wooden jetty, out over the water
  const plank = std("#5a4430", { roughness: 0.9 });
  const jetty = new THREE.Group();
  jetty.add(box(1.6, 0.08, 8, plank, 0, 0.35, -5.5));
  for (const z of [-2, -4.5, -7, -9.3]) for (const x of [-0.7, 0.7]) jetty.add(box(0.14, 1.2, 0.14, std("#3a2a1c"), x, -0.2, z));
  const post = box(0.16, 1.1, 0.16, std("#3a2a1c"), 0.7, 0.9, -9.3);
  jetty.add(post);
  set.add(jetty);
  // Harvey's note, nailed to the last post (the chapter's clue: appears after the choice)
  const note = label("For Albert.\n— T.H.", { w: 0.26, h: 0.17, size: 30 }); // big enough to click easily
  note.position.set(0.7, 1.1, -9.21);
  note.userData.info = "riverNote";
  note.visible = false;
  set.add(note);

  // the car on the grass, and the two men
  const car = placeModel(set, "buick", -3.5, 6, { rotationY: 0.5 });
  const harveyBox = placeCharacter(set, "harvey-1997-box", -1.2, 1.2); // he holds the box...
  const harveyEmpty = placeCharacter(set, "harvey-1997", -1.2, 1.2); // ...until he gives it to you
  harveyEmpty.visible = false;
  placeCharacter(set, "paterniti", -4.6, 3.6);

  // the box (it appears in his hands in the drawing; this one is used when you put it down)
  const tub = new THREE.Group();
  tub.add(box(0.26, 0.1, 0.18, new THREE.MeshStandardMaterial({ color: "#e8eef0", transparent: true, opacity: 0.8, roughness: 0.3 }), 0, 0.05, 0));
  tub.add(box(0.27, 0.015, 0.19, std("#5a8ad0"), 0, 0.105, 0));
  tub.add(box(0.2, 0.05, 0.12, std("#d8b0a0", { roughness: 0.9 }), 0, 0.04, 0));
  tub.add(clickBox(0.45, 0.3, 0.4, 0.1));
  tub.visible = false;
  set.add(tub);
  const piece = box(0.06, 0.04, 0.05, std("#d8b0a0", { roughness: 0.8, emissive: "#ff9a70", emissiveIntensity: 0.25 }));
  piece.visible = false;
  set.add(piece);

  let carrying = false, decided = false;
  harveyBox.userData.interact = () => {
    if (carrying) return;
    carrying = true;
    harveyBox.visible = false;
    harveyEmpty.visible = true;
    tick(0.04);
    flashNote("Harvey holds out the box. “You do it.” It is lighter than you expected.");
    setTask("Walk to the end of the jetty");
  };

  // ---- light: dawn ----
  set.add(createAmbient(0.75, "#e8c8c0", "#2a2a30"));
  set.add(createMoonlight({ from: [9, 7, -11], to: [0, 0, -2], intensity: 1.4, color: "#ffc8a0" })); // the low sun, across the river
  // first person: the bank and the jetty
  scene.userData.walkBounds = new THREE.Box3(new THREE.Vector3(-6, 0, -9.5), new THREE.Vector3(6, 3, 9));
  scene.userData.noWalk = [
    { minX: -20, maxX: -0.75, minZ: -12, maxZ: -1.6 }, // the water, left of the jetty
    { minX: 0.75, maxX: 20, minZ: -12, maxZ: -1.6 }, // the water, right of the jetty
    { minX: -4.8, maxX: -2.2, minZ: 3.6, maxZ: 8.4 }, // the car
  ];

  let sinking = 0, seen = false;
  set.onUpdate((time, delta, t, ctx) => {
    if (!seen && t > 0.05) {
      seen = true;
      story.set("sawRiver");
    }
    // the water moves
    for (let i = 0; i < wp.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1];
      wp.setZ(i, Math.sin(x * 0.35 + time * 0.8) * 0.05 + Math.sin(y * 0.5 - time * 0.6) * 0.04);
    }
    wp.needsUpdate = true;
    waterGeo.computeVertexNormals();
    mists.forEach((m, i) => (m.position.x = Math.sin(time * 0.05 + i) * 4));
    // at the end of the jetty, with the box: the choice
    if (carrying && !decided && ctx.camera.position.z < -8.2) {
      decided = true;
      askChoice("The end of the jetty. Grey water, mist, the first light. *The box in your hands.*", ["Give the last piece back to the river", "Keep it. Science may need it."]).then((i) => {
        if (i === 0) {
          story.set("gaveToRiver");
          story.add("respect", 3);
          RIVER_LINES.splice(5, 2, ...LINES_GIVEN);
          piece.position.copy(ctx.camera.position).add(new THREE.Vector3(0.1, -0.5, -0.6));
          piece.visible = true;
          sinking = 0.001;
          flashNote("You open the box. The last piece slips from your fingers into the river.");
        } else {
          story.set("keptFromRiver");
          story.add("science", 1);
          RIVER_LINES.splice(5, 2, ...LINES_KEPT);
          flashNote("You close the box. Harvey nods, as if he had known.");
        }
        chime();
        note.visible = true;
        setTask("A note on the last post of the jetty");
      });
    }
    if (sinking) {
      sinking = Math.min(1, sinking + delta / 3);
      piece.position.y -= delta * (sinking < 0.3 ? 0.9 : 0.15);
      piece.rotation.x += delta * 2;
      if (piece.position.y < -0.4) piece.visible = false;
    }
  });
  return set;
}
