// Chapter 3 ("240 Pieces") — a laboratory at the University of Pennsylvania, Philadelphia, 1955.
// The lab and, through a doorway, its storage room.
//
// INTERACTION 1, gate "cut": hold the mouse button and the brain splits into 240 blocks that fly
//   onto the bench (InstancedMesh: 240 matrices updated every frame, one draw call).
// YOUR TURN (first person, candle):
//   1. THE MICROTOME (operate): aim at its wheel and HOLD the mouse button: the wheel turns, the blade
//      shaves a slice off the block. Two slices = two slides on the tray.
//   2. THE CHOICE: how do you label them? "EINSTEIN" (fame, science) or an anonymous code (respect).
//   3. The microscope: turn the focus until the cells are sharp. The chapter ends.
// HIDDEN: slide No. 241, the one that should not exist (240 blocks...), in the office, the darkroom
//   or the storage room (it changes every game). Nothing shows it, except a faint glow up close.
// ECHO OF CHAPTER 2: if the brain was laid on the gurney, part of it was damaged when Harvey took
//   it back: fewer blocks on the bench, and the narration says so.

import * as THREE from "three";
import { createSet } from "../../../src/world/set.js";
import { placeModel, placeWindow } from "../../../src/world/models.js";
import { createBrainBlocks } from "../../../src/world/brainBlocks.js";
import { placeCharacter } from "../../../src/characters/cast.js";
import { createCandle } from "../../../src/lights/candle.js";
import { createAmbient, createSpot, createMoonlight } from "../../../src/lights/lamps.js";
import { createLayout } from "../../../src/world/layout.js";
import { furnishRoom } from "../../../src/world/furnish.js";
import { canvasTexture } from "../../../src/world/procedural.js";
import { createDrawers, createBooks, createPapers, createFrame } from "../../../src/world/props.js";
import { createJar, createSlide, createMicroscope, createSink, createFilingCabinet } from "../../../src/world/props2.js";
import { openMicroscope } from "../../../src/ui/microscope.js";
import { flashNote, setTask } from "../../../src/ui/task.js";
import { askChoice } from "../../../src/ui/choice.js";
import { story } from "../../../src/story/state.js";
import { tick, chime } from "../../../src/audio/synth.js";
import { std, box, label, clickBox, createHints } from "../../../src/world/kit.js";

export const LAB_LINES = [
  "Harvey takes the brain to a laboratory at the University of Pennsylvania, in Philadelphia.",
  "He weighs it: 1,230 grams. A little *lighter than average*.",
  "He photographs it from every angle.",
  "Then he has it cut into about *240 small blocks*, each one sealed in a hard resin called celloidin.",
  "From the blocks come hundreds of slices, thinner than a hair, mounted on glass slides.",
  "The greatest mind of the century now fits in *two glass jars*.",
  "Each block gets a number. Each slide gets a label.",
  "Some of them Harvey mails to scientists, like souvenirs.",
];
const LINE_CUT = LAB_LINES[3];
const LINE_DAMAGED = "Then he has it cut into blocks. But part of it was crushed when it was taken from the gurney: *only 212 blocks* remain.";

/** a 1950s rotary microtome: a heavy base, a hand wheel, the block holder and the blade */
function createMicrotome() {
  const g = new THREE.Group();
  const iron = std("#3a4448", { metalness: 0.6, roughness: 0.45 });
  const steelM = std("#b8c0c4", { metalness: 0.9, roughness: 0.25 });
  g.add(box(0.34, 0.08, 0.24, iron, 0, 0.04, 0));
  g.add(box(0.12, 0.22, 0.16, iron, -0.05, 0.19, 0));
  g.add(box(0.16, 0.008, 0.05, steelM, 0.08, 0.18, 0.06)); // the blade
  const holder = box(0.04, 0.05, 0.04, iron, 0.08, 0.24, 0);
  holder.add(box(0.03, 0.03, 0.03, std("#e0b8a0", { roughness: 0.8 }), 0, -0.035, 0)); // the block of brain in resin
  g.add(holder);
  const wheel = new THREE.Group();
  wheel.position.set(0.19, 0.17, 0);
  wheel.rotation.z = Math.PI / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 32), steelM);
  rim.rotation.x = Math.PI / 2;
  wheel.add(rim);
  for (let i = 0; i < 4; i++) {
    const spoke = box(0.2, 0.01, 0.01, steelM);
    spoke.rotation.y = (i * Math.PI) / 4;
    wheel.add(spoke);
  }
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 10), std("#2a1a10"));
  knob.position.set(0.09, 0.035, 0);
  wheel.add(knob, clickBox(0.26, 0.12, 0.26));
  g.add(wheel);
  g.userData.wheel = wheel;
  g.userData.holder = holder;
  return g;
}

/** a glass slide with a paper label (the label can be written on later) */
function slideWithLabel(text = "") {
  const sl = new THREE.Group();
  const glass = box(0.075, 0.004, 0.026, new THREE.MeshStandardMaterial({ color: "#e0f4f0", transparent: true, opacity: 0.65, roughness: 0.05 }));
  sl.add(glass, box(0.018, 0.0045, 0.018, std("#b06888")));
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.022, 0.024), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
  tag.rotation.x = -Math.PI / 2;
  tag.position.set(-0.026, 0.0035, 0);
  sl.add(tag);
  sl.userData.glass = glass;
  sl.userData.write = (t) => {
    const c = canvas.getContext("2d");
    c.fillStyle = "#efe6d0";
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#2a1e14";
    c.font = `bold ${t.length > 4 ? 22 : 44}px monospace`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.save();
    c.translate(64, 64);
    c.rotate(-Math.PI / 2);
    c.fillText(t, 0, 0);
    c.restore();
    tex.needsUpdate = true;
  };
  sl.userData.write(text);
  return sl;
}

/** glassware: a few beakers and flasks */
function glassware() {
  const g = new THREE.Group();
  const glass = new THREE.MeshStandardMaterial({ color: "#d8f0f0", transparent: true, opacity: 0.3, roughness: 0.05 });
  const liquid = (c) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: 0.55, emissive: c, emissiveIntensity: 0.15 });
  [["#a0d060", 0], ["#d06080", 0.18], ["#60a0d0", 0.36], ["#d0b060", 0.54]].forEach(([c, x], i) => {
    const h = 0.12 + (i % 2) * 0.08;
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, h, 14, 1, true), glass).translateX(x).translateY(h / 2));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.043, h * 0.55, 14), liquid(c)).translateX(x).translateY(h * 0.28));
  });
  return g;
}

/** a periodic table poster */
function poster() {
  return canvasTexture(420, 260, (c, w, h) => {
    c.fillStyle = "#e8e0c8";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#2a2018";
    c.font = "bold 16px Georgia";
    c.fillText("PERIODIC TABLE OF THE ELEMENTS", 70, 24);
    const colors = ["#c8a070", "#a0b890", "#90a8c0", "#d0c090", "#c09090"];
    for (let r = 0; r < 7; r++) for (let k = 0; k < 18; k++) {
      if (r === 0 && k > 0 && k < 17) continue;
      if ((r === 1 || r === 2) && k > 1 && k < 12) continue;
      c.fillStyle = colors[(r + k) % colors.length];
      c.fillRect(12 + k * 22, 40 + r * 30, 20, 27);
    }
  });
}

export function buildLab() {
  const set = createSet({ background: "#060606" });
  const scene = set.scene;

  // ---- the floor plan: the lab, a storage room, a darkroom (red light), an office ----
  createLayout(set, {
    rooms: [
      { x0: -3.5, x1: 3.5, z0: -2.5, z1: 4.5, wallColor: "#a09684", floor: "tiles", floorColor: "#7a7a72", trim: "#4a463e", lamp: false },
      { x0: 3.5, x1: 6.5, z0: -2.5, z1: 1.0, wallColor: "#8a8070", floor: "tiles", floorColor: "#6a665e", lampIntensity: 1.4 },
      { x0: 3.5, x1: 6.5, z0: 1.0, z1: 4.5, wallColor: "#5a4a48", floorColor: "#3a3030", theme: "darkroom", furnish: furnishRoom, lamp: false },
      { x0: -6.5, x1: -3.5, z0: -2.5, z1: 1.5, wallColor: "#8a8270", floorColor: "#6a4a34", theme: "office", furnish: furnishRoom, lampIntensity: 1.4 },
    ],
    doors: [{ x: 3.5, z: -0.8 }, { x: 3.5, z: 2.8 }, { x: -3.5, z: -0.45, width: 1.0 }],
    windows: [{ x: -2.0, z: -2.5 }, { x: -6.5, z: -0.5 }],
  });

  // ---- the lab ----
  placeModel(set, "lab-bench", 0, -0.8);
  placeModel(set, "lab-bench", -2.85, 1.2, { rotationY: Math.PI / 2 });
  const glass1 = glassware();
  glass1.position.set(-2.85, 0.9, 0.85);
  glass1.rotation.y = Math.PI / 2;
  set.add(glass1);
  placeModel(set, "wall-shelf", 1.4, -2.4, { y: 1.6 });
  for (const x of [0.95, 1.4, 1.85]) {
    const jar = createJar({ glow: 0.08 });
    jar.scale.setScalar(0.85);
    jar.position.set(x, 1.65, -2.3);
    set.add(jar);
  }
  const sink = createSink();
  sink.position.set(2.9, 0, -1.9);
  sink.rotation.y = -Math.PI / 2;
  set.add(sink);
  const periodic = createFrame(0.84, 0.52, poster());
  periodic.position.set(3.42, 1.7, 0.2);
  periodic.rotation.y = -Math.PI / 2;
  set.add(periodic);
  const drawers = createDrawers({ rows: 3 });
  drawers.position.set(-3.15, 0, -1.4);
  drawers.rotation.y = Math.PI / 2;
  set.add(drawers);
  const papers = createPapers(7, { seed: 31, spread: 0.2 });
  papers.position.set(0.55, 0.905, -0.55);
  set.add(papers);

  // the brain on the bench, and the microscope next to it
  const blocks = set.add(createBrainBlocks(240));
  blocks.position.set(-0.3, 0.8, -0.8);
  blocks.userData.info = "blocks";
  const microscope = createMicroscope();
  microscope.scale.setScalar(1.6);
  microscope.position.set(1.0, 0.905, -0.75);
  microscope.rotation.y = -0.5;
  microscope.userData.info = "microscope";
  set.add(microscope);

  placeCharacter(set, "harvey-1955", 0.1, -1.7);

  // ---- the storage room ----
  placeModel(set, "bookshelf", 5.0, -2.25);
  placeModel(set, "moving-boxes", 6.0, 3.6, { rotationY: -0.4 });
  const cabinet = createFilingCabinet("#4a5450");
  cabinet.position.set(6.15, 0, 0.4);
  cabinet.rotation.y = -Math.PI / 2;
  set.add(cabinet);
  const boxes = createBooks(0.9, { seed: 40, maxHeight: 0.3 });
  boxes.position.set(5.0, 1.42, -2.25);
  set.add(boxes);

  // ---- YOUR TURN: the microtome, the labels, the microscope ----
  const microtome = createMicrotome();
  microtome.position.set(-2.85, 0.9, 1.75);
  microtome.rotation.y = Math.PI / 2;
  set.add(microtome);
  set.add(box(0.24, 0.01, 0.12, std("#d8d4c8"), -2.85, 0.905, 1.33)); // the tray for the slides
  let cutting = 0, slices = 0, labelled = false;
  const newSlides = [0, 1].map((i) => {
    const sl = slideWithLabel("");
    sl.position.set(-2.85 + (i - 0.5) * 0.04, 0.913, 1.33);
    sl.rotation.y = Math.PI / 2;
    sl.visible = false;
    set.add(sl);
    return sl;
  });
  microtome.userData.wheel.userData.interact = () => {
    if (slices >= 2) flashNote("Two slices. Enough for the microscope.");
    else flashNote("Hold the button down to turn the wheel.");
  };
  async function chooseLabels() {
    const i = await askChoice("Two slides, still wet. *What do you write on the labels?*", ["\u201cEINSTEIN \u2014 brain, 1955\u201d", "An anonymous code: \u201cCase 1, block 61\u201d"]);
    labelled = true;
    if (i === 0) {
      story.set("labelledEinstein");
      story.add("science", 1);
      flashNote("His name, in ink, on the glass. Everyone will want one.");
    } else {
      story.set("labelledCode");
      story.add("respect", 1);
      flashNote("Just a number. No one will know whose brain it is.");
    }
    for (const sl of newSlides) sl.userData.write(i === 0 ? "EINSTEIN" : "C1-61");
    setTask("Look into the microscope");
  }
  microscope.userData.interact = () => {
    if (slices < 2) return flashNote("No slide under the lens. Cut some on the microtome first.");
    if (!labelled) return flashNote("Label the slides first.");
    openMicroscope(() => {
      const item = microscope.userData.evidence;
      if (item) window.dispatchEvent(new CustomEvent("candlelit:found", { detail: item }));
    });
  };

  // ---- HIDDEN: slide No. 241 ----
  const hints = createHints();
  const spot241 = story.pick("ch5.slide241", [
    [-4.8, 0.79, -1.5], // the office desk
    [5.2, 0.905, 1.35], // the darkroom, under the red light
    [6.05, 1.36, 0.4], // on top of the filing cabinet in the storage room
  ]);
  const slide241 = slideWithLabel("241");
  slide241.add(clickBox(0.14, 0.06, 0.1));
  slide241.position.set(...spot241);
  slide241.rotation.y = 0.7;
  set.add(slide241);
  hints.add(slide241.userData.glass, () => slide241.visible);
  slide241.userData.interact = () => {
    slide241.visible = false;
    story.set("slide241");
    story.add("secret", 1);
    flashNote("A slide numbered 241. There were only 240 blocks... You slip it into your pocket.");
  };

  // ---- light ----
  set.add(createAmbient(0.32));
  const candle = set.add(createCandle({ intensity: 2 }));
  candle.position.set(-1.15, 0.8, -0.6);
  const spotLamp = set.add(createSpot({ from: [-0.3, 2.9, 0.2], to: [-0.3, 0.8, -0.8], intensity: 25, angle: 0.5 }));
  set.add(createSpot({ from: [5, 2.9, 0.8], to: [5.3, 0, -0.5], intensity: 10, angle: 0.8, shadows: false, beam: false }));
  set.add(createMoonlight({ from: [-3, 4, -6], to: [0, 0, 0], intensity: 0.35 }));

  // ---- first person: where you can walk ----
  scene.userData.noWalk.push({ minX: -1.3, maxX: 1.3, minZ: -1.4, maxZ: -0.2 }, { minX: -3.5, maxX: -2.4, minZ: 0.1, maxZ: 2.3 });

  // INTERACTION 1, gate "cut": hold the mouse button and the brain splits into 240 blocks.
  // While you hold, the spot light buzzes brighter and the camera trembles a little.
  const spot = spotLamp.userData.light;
  const spotBase = spot.intensity;
  let cut = 0;
  const ray = new THREE.Raycaster();
  let damaged = null;
  set.onUpdate((time, delta, t, ctx) => {
    // ECHO: a damaged brain (decided once, when the chapter is first shown)
    if (damaged === null) {
      damaged = story.has("triedToReturn");
      const inst = blocks.isInstancedMesh ? blocks : blocks.children?.find((c) => c.isInstancedMesh);
      if (inst) inst.count = damaged ? 212 : 240;
      LAB_LINES[3] = damaged ? LINE_DAMAGED : LINE_CUT;
    }
    hints.update(ctx, delta);
    // the microtome: hold the mouse button while aiming at the wheel
    const fp = document.body.classList.contains("first-person") && !document.body.classList.contains("inspecting");
    if (fp && slices < 2 && ctx.input.down) {
      ray.setFromCamera(ctx.input.pointer, ctx.camera);
      const hit = ray.intersectObject(microtome.userData.wheel, true)[0];
      if (hit && hit.distance < 2.6) {
        cutting += delta / 1.4;
        microtome.userData.wheel.rotation.x += delta * 6;
        microtome.userData.holder.position.y = 0.24 - (cutting % 1) * 0.04;
        if (Math.random() < delta * 8) tick(0.012);
        if (cutting >= slices + 1) {
          newSlides[slices].visible = true;
          slices++;
          chime();
          flashNote(slices < 2 ? "One slice, thinner than a hair, on the glass. One more." : "Two slices on the glass.");
          if (slices === 2) chooseLabels();
          else setTask("Cut a second slice");
        }
      }
    }
    const holding = ctx.gate === "cut" && ctx.input.down;
    if (holding) cut = Math.min(1, cut + delta / 3.5);
    if (ctx.done("cut")) cut = Math.min(1, cut + delta / 2); // finish the animation by itself
    blocks.userData.setProgress(cut);
    if (ctx.gate === "cut") {
      ctx.progress(cut);
      if (cut >= 1) ctx.resolve("cut");
    }
    const shake = holding ? 0.006 : 0;
    ctx.rig.offset.set((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake, 0);
    spot.intensity = spotBase * (holding ? 1.25 + Math.sin(time * 40) * 0.1 : 1);
  });
  return set;
}
