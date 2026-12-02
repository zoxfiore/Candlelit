// Chapter 6 — Princeton, 1960: Harvey refuses to give the brain back and loses his job.
// His emptied office, a corridor, an office and a meeting room.
// (If Hans Albert said NO in chapter 3, this chapter is replaced by "The Court": 06b-court.js.)
//
// YOUR TURN (first person, candle):
//   1. THE MOVING BOX (packing puzzle): one box, room for FOUR things. Six things to take: the two
//      jars (one is in the meeting room), the microscope, the diploma, the family photo, the notebooks.
//      Click a thing: it flies into the box. Click the box: the last thing you put in comes back out.
//      The jars must go; what else do you leave behind?
//   2. THE CHOICE: someone knocks. The hospital wants the brain back. Hide the jars where no one will
//      ever find them (in chapter 7 they are under a floorboard, not in the cider box), or give one
//      jar back (in chapter 11 the brain weighs less).
//   3. Read the hospital's letter on the floor: the chapter ends.
// HIDDEN: a wastebasket, in one of three rooms (it changes every game). In it, a carbon copy of the
//   letter, with a pencilled name at the bottom.
// ECHO OF CHAPTER 4: if you photographed Einstein's eyes, the photo is pinned on Harvey's wall.

import * as THREE from "three";
import { createSet } from "../../../src/world/set.js";
import { placeModel } from "../../../src/world/models.js";
import { placeCharacter } from "../../../src/characters/cast.js";
import { createAmbient, createHangingLamp } from "../../../src/lights/lamps.js";
import { createLayout } from "../../../src/world/layout.js";
import { furnishRoom } from "../../../src/world/furnish.js";
import { createJar, createMicroscope } from "../../../src/world/props2.js";
import { createPapers, createFrame, createBooks } from "../../../src/world/props.js";
import { canvasTexture } from "../../../src/world/procedural.js";
import { getImage } from "../../../src/assets/loader.js";
import { clueObject } from "../../../src/world/evidence.js";
import { flashNote, setTask } from "../../../src/ui/task.js";
import { askChoice } from "../../../src/ui/choice.js";
import { story } from "../../../src/story/state.js";
import { tick, chime } from "../../../src/audio/synth.js";
import { std, box, label, clickBox, createMotions } from "../../../src/world/kit.js";

export const FIRED_LINES = [
  "Harvey promises that the best scientists in the world will study the brain.",
  "Months pass. Then years. *No study comes out.*",
  "Princeton Hospital asks for the brain back. Harvey refuses... and *loses his job*.",
  "He packs his office into one cardboard box. There is not room for everything.",
  "He leaves Princeton. He moves to Missouri, then to Kansas.",
  "His marriage ends. His career fades.",
  "But wherever he goes, the jars go with him.",
  "And at home, the jars wait in a cardboard box.",
];

/** a photo of two eyes, for the wall (echo of chapter 4) */
function eyesPhoto() {
  return canvasTexture(320, 220, (c, w, h) => {
    c.fillStyle = "#1a1a1a";
    c.fillRect(0, 0, w, h);
    for (const x of [100, 220]) {
      const g = c.createRadialGradient(x, 110, 4, x, 110, 46);
      g.addColorStop(0, "#111");
      g.addColorStop(0.25, "#5a4a3a");
      g.addColorStop(0.32, "#d8d4c8");
      g.addColorStop(1, "#8a8a82");
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, 110, 46, 0, 7);
      c.fill();
    }
    c.fillStyle = "#e8e0d0";
    c.font = "14px monospace";
    c.fillText("N.Y. 1955", 12, h - 12);
  });
}

/** a metal wastebasket with crumpled paper */
function wastebasket() {
  const g = new THREE.Group();
  const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.34, 20, 1, true), std("#5a5e58", { metalness: 0.6, side: THREE.DoubleSide }));
  bin.position.y = 0.17;
  g.add(bin, new THREE.Mesh(new THREE.CircleGeometry(0.12, 20), std("#4a4e48")).rotateX(-Math.PI / 2).translateZ(0.005));
  for (let i = 0; i < 5; i++) {
    const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 0), std("#e8e0cc", { flatShading: true }));
    ball.position.set(Math.sin(i * 2.1) * 0.06, 0.26 + (i % 2) * 0.04, Math.cos(i * 2.1) * 0.06);
    g.add(ball);
  }
  g.add(clickBox(0.36, 0.45, 0.36, 0.22));
  return g;
}

export function buildFired() {
  const set = createSet({ background: "#050404" });
  createLayout(set, {
    height: 3,
    rooms: [
      { x0: -3, x1: 3, z0: -2.25, z1: 4.5, wall: "bricks", wallColor: "#ffffff", floorColor: "#4a3224", lamp: false },
      { x0: 3, x1: 4.8, z0: -2.25, z1: 4.5, wallColor: "#7a7060", floorColor: "#4a3224", theme: "hall", furnish: furnishRoom },
      { x0: 4.8, x1: 8, z0: -2.25, z1: 1.2, wallColor: "#8a8068", floorColor: "#5a4030", theme: "office", furnish: furnishRoom },
      { x0: 4.8, x1: 8, z0: 1.2, z1: 4.5, wallColor: "#7a6a5a", floorColor: "#5a4030", theme: "dining", furnish: furnishRoom },
    ],
    doors: [{ x: 3, z: 0.5 }, { x: 4.8, z: -0.5 }, { x: 4.8, z: 2.8 }],
    windows: [{ x: 8, z: -0.5 }],
  });

  placeModel(set, "door", 1.6, -2.2); // the door: he is leaving
  const boxes = placeModel(set, "moving-boxes", -1.6, -1.2, { info: "boxes" });
  placeModel(set, "desk", 1.2, 0.9, { rotationY: Math.PI });
  const papers = createPapers(10, { seed: 61, spread: 0.6 });
  papers.position.set(0.4, 0.005, 1.6);
  set.add(papers);
  placeCharacter(set, "harvey-1960-jar", 0.2, -0.9);

  // ---- the things to pack ----
  const motions = createMotions();
  const BOX = new THREE.Vector3(-1.6, 0.95, -1.2);
  const things = [];
  const thing = (name, obj, home, { jar = false } = {}) => {
    obj.position.copy(home);
    obj.add(clickBox(0.36, 0.42, 0.36, 0.15));
    set.add(obj);
    const t = { name, obj, home: home.clone(), jar, packed: false };
    obj.userData.interact = () => pack(t);
    things.push(t);
    return t;
  };
  const jarA = createJar({ glow: 0.18 });
  thing("a jar", jarA, new THREE.Vector3(0.95, 0.785, 0.95), { jar: true });
  const jarB = createJar({ glow: 0.18 });
  thing("the second jar", jarB, new THREE.Vector3(6.4, 0.775, 2.85), { jar: true }); // in the meeting room
  const ms = createMicroscope();
  ms.scale.setScalar(1.3);
  thing("the microscope", ms, new THREE.Vector3(1.6, 0.785, 0.75));
  const diploma = createFrame(0.32, 0.24, canvasTexture(300, 220, (c, w, h) => {
    c.fillStyle = "#efe6cc";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#2a1e14";
    c.textAlign = "center";
    c.font = "italic 20px Georgia";
    c.fillText("Doctor of Medicine", w / 2, 90);
    c.font = "16px Georgia";
    c.fillText("Thomas S. Harvey — Yale", w / 2, 130);
  }));
  diploma.rotation.x = -1.3;
  thing("the diploma", diploma, new THREE.Vector3(0.4, 0.9, 1.05));
  const photo = createFrame(0.22, 0.16, getImage("harvey-1955"));
  photo.rotation.x = -1.3;
  thing("the family photo", photo, new THREE.Vector3(5.6, 0.8, -1.6)); // in the office next door
  const notebooks = createBooks(0.22, { seed: 66, maxHeight: 0.24 });
  thing("the notebooks", notebooks, new THREE.Vector3(-2.6, 0.005, 1.8));

  const CAPACITY = 4;
  let decided = false;
  const inBox = () => things.filter((t) => t.packed);
  function pack(t) {
    if (decided) return;
    if (t.packed) return;
    if (inBox().length >= CAPACITY) return flashNote("The box is full. Click the box to take something out.");
    t.packed = true;
    tick(0.04);
    motions.fly(t.obj, BOX.clone().add(new THREE.Vector3((inBox().length - 2.5) * 0.08, 0, 0)), { time: 0.9, arc: 0.4, then: () => (t.obj.visible = false) });
    afterChange();
  }
  boxes.userData.interact = () => {
    if (decided) return;
    const last = inBox().pop();
    if (!last) return flashNote("An empty box. Room for four things.");
    last.packed = false;
    last.obj.visible = true;
    motions.fly(last.obj, last.home, { time: 0.8, arc: 0.3 });
    flashNote(`You take ${last.name} back out.`);
    afterChange();
  };
  function afterChange() {
    const packed = inBox();
    const jars = packed.filter((t) => t.jar).length;
    setTask(`Pack the box — ${packed.length} / ${CAPACITY}`);
    if (packed.length === CAPACITY && jars < 2) flashNote("The box is full... but a jar is still out. The jars must go.");
    if (packed.length === CAPACITY && jars === 2) {
      decided = true;
      const left = things.filter((t) => !t.packed).map((t) => t.name);
      flashNote(`Packed. Left behind: ${left.join(" and ")}.`);
      setTimeout(knock, 1600);
    }
  }
  async function knock() {
    tick(0.2);
    setTimeout(() => tick(0.2), 260);
    const i = await askChoice("Someone knocks. A letter slides under the door: *the hospital wants the brain back.*", ["Hide the jars. No one will ever find them.", "Give one jar back to the hospital"]);
    if (i === 0) {
      story.set("hidJars");
      story.add("secret", 1);
      flashNote("You wrap the jars in a coat, at the very bottom of the box.");
    } else {
      story.set("gaveJar");
      story.add("respect", 1);
      FIRED_LINES[6] = "But wherever he goes, *one jar* goes with him. The other stays at the hospital.";
      jarB.visible = true;
      motions.fly(jarB, new THREE.Vector3(1.6, 0.785, 1.05), { time: 0.9, arc: 0.4 });
      const tag = label("RETURNED", { w: 0.12, h: 0.04, size: 34 });
      tag.position.set(0, 0.15, 0.13);
      jarB.add(tag);
      things.find((t) => t.obj === jarB).packed = false;
      flashNote("One jar on the desk, labelled RETURNED. The other stays in the box.");
    }
    setTask("Read the letter on the floor");
    letterReady = true;
  }

  // ---- HIDDEN: the wastebasket ----
  const binPlace = story.pick("ch6.bin", [[2.6, 3.9], [7.6, -1.9], [7.6, 4.1]]);
  const bin = wastebasket();
  bin.position.set(binPlace[0], 0, binPlace[1]);
  set.add(bin);
  bin.userData.interact = () => {
    if (story.has("carbonCopy")) return flashNote("Crumpled drafts. Nothing else.");
    story.set("carbonCopy");
    story.add("secret", 1);
    flashNote("Under the drafts, a carbon copy of the hospital's letter. In pencil at the bottom: “At the request of the Einstein estate — O. Nathan.”");
  };

  // ---- ECHO: the photo of the eyes, pinned on the wall ----
  const eyesFrame = createFrame(0.3, 0.2, eyesPhoto());
  eyesFrame.position.set(2.95, 1.6, -0.6);
  eyesFrame.rotation.y = -Math.PI / 2;
  eyesFrame.visible = false;
  set.add(eyesFrame);

  set.add(createAmbient(0.28));
  const lamp = set.add(createHangingLamp({ intensity: 18, angle: 0.9 }));
  lamp.position.set(0, 3, -0.6);
  set.scene.userData.noWalk.push({ minX: 0.3, maxX: 2.1, minZ: 0.4, maxZ: 1.5 }, { minX: -2.3, maxX: -0.9, minZ: -1.9, maxZ: -0.5 });

  let letter = null, letterReady = false;
  set.onUpdate((time, delta) => {
    motions.update(delta);
    eyesFrame.visible = story.has("photoEyes");
    letter ??= clueObject(set.scene, "fired");
    if (letter) letter.visible = letterReady;
    boxes.rotation.y = decided ? Math.sin(time * 20) * 0.002 : 0;
    if (decided && !letterReady && Math.random() < 0.001) chime();
  });
  return set;
}
