// Chapter 11 — Princeton Hospital, 1998: after 43 years Harvey gives the brain back, to Dr. Elliot Krauss.
// A hospital office, and the records room next to it.
//
// (If you found Einstein's eyes AND Abrams' letter, this chapter is replaced by "The Vault, Again".)
//
// YOUR TURN (first person, candle):
//   1. WEIGH WHAT IS LEFT (maths): the pieces on a balance scale, brass weights on the tray. Is it
//      still 1,230 g? Pieces are missing if the brain was damaged on the gurney (ch. 2, -40 g), if a
//      jar went back to the hospital (ch. 6, -170 g), if Evelyn got a sample (ch. 10, -12 g).
//   2. THE PEN, in the records room. THE CHOICE as you sign: give everything back, or keep one jar.
//   3. Read the receipt: the chapter ends.
// ECHO OF CHAPTER 6: the jar that went back in 1960 is already on the shelf, labelled RETURNED.

import * as THREE from "three";
import { createSet } from "../../../src/world/set.js";
import { placeModel, placeWindow } from "../../../src/world/models.js";
import { placeCharacter } from "../../../src/characters/cast.js";
import { createAmbient, createMoonlight, createSpot } from "../../../src/lights/lamps.js";
import { createLayout } from "../../../src/world/layout.js";
import { furnishRoom } from "../../../src/world/furnish.js";
import { createJar, createFilingCabinet } from "../../../src/world/props2.js";
import { createPapers } from "../../../src/world/props.js";
import { clueObject } from "../../../src/world/evidence.js";
import { rustle } from "../../../src/audio/synth.js";
import { flashNote, setTask } from "../../../src/ui/task.js";
import { askChoice } from "../../../src/ui/choice.js";
import { story } from "../../../src/story/state.js";
import { tick, chime } from "../../../src/audio/synth.js";
import { std, box, label, clickBox, createScale, createWeight } from "../../../src/world/kit.js";

const WEIGHTS = [1000, 200, 100, 50, 20, 20, 10, 5, 2, 1];
/** what is left of the brain, after everything you did */
const remaining = () => 1230 - (story.has("triedToReturn") ? 40 : 0) - (story.has("gaveJar") ? 170 : 0) - (story.has("gaveSample") ? 12 : 0);

export function buildReturn() {
  const set = createSet({ background: "#060606" });
  createLayout(set, {
    rooms: [
      { x0: -3.5, x1: 3.5, z0: -2.5, z1: 5, floor: "tiles", floorColor: "#94948a", wallColor: "#989888", lampIntensity: 1.4 },
      { x0: 3.5, x1: 7, z0: -2.5, z1: 5, floor: "tiles", floorColor: "#8a8a80", wallColor: "#8a8a7a", theme: "storage", furnish: furnishRoom },
      { x0: -6, x1: -3.5, z0: -2.5, z1: 5, floor: "tiles", floorColor: "#80807a", wallColor: "#9a9a8a", theme: "hall", furnish: furnishRoom },
    ],
    doors: [{ x: 3.5, z: 1.0 }, { x: -3.5, z: 1.0 }],
    windows: [{ x: -1.8, z: -2.5 }, { x: 7, z: 3.0 }],
    sky: "#8aa0c0",
  });

  placeModel(set, "wall-shelf", 1.6, -2.3, { y: 1.5 });
  for (const x of [1.3, 1.9]) {
    const jar = createJar({ glow: 0.12 });
    jar.scale.setScalar(0.8);
    jar.position.set(x, 1.54, -2.2);
    set.add(jar);
  }
  placeModel(set, "desk", 1.6, -1.6);
  const files = createFilingCabinet("#6a7068");
  files.position.set(-2.9, 0, -1.6);
  files.rotation.y = Math.PI / 2;
  set.add(files);
  const papers = createPapers(5, { seed: 111 });
  papers.position.set(1.9, 0.786, -1.75);
  set.add(papers);

  placeCharacter(set, "harvey-1997-jar", -0.6, -1.0);
  placeCharacter(set, "krauss", 0.7, -1.1);

  // the pen, on the desk (it shimmers)
  const pen = new THREE.Group();
  const penMat = new THREE.MeshStandardMaterial({ color: "#1a1a2a", metalness: 0.5, roughness: 0.3, emissive: "#ffd080", emissiveIntensity: 0.2 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 8), penMat);
  body.rotation.z = Math.PI / 2;
  pen.add(body, new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.12), new THREE.MeshBasicMaterial({ visible: false })));
  pen.position.set(6.45, 0.87, -2.05); // on the chest of drawers, in the records room
  pen.rotation.y = 0.6;
  set.add(pen);
  let hasPen = false, signed = false; // (decided: see the receipt)
  pen.userData.interact = () => {
    hasPen = true;
    pen.visible = false;
    flashNote("A fountain pen.");
    setTask(weighed ? "Sign the receipt" : "Weigh what is left, on the scale");
  };

  set.add(createAmbient(0.45, "#d0c8b8"));
  set.add(createMoonlight({ from: [-3, 4, -6], to: [0, 0, 0], intensity: 0.4 }));
  set.add(createSpot({ from: [0, 2.9, 1], to: [0, 1, -1], intensity: 10, angle: 0.7, shadows: false }));
  set.scene.userData.noWalk.push({ minX: 0.8, maxX: 2.4, minZ: -2.3, maxZ: -1.0 }, { minX: -2.0, maxX: -0.8, minZ: -2.4, maxZ: -1.6 }); // desk, scale table

  // ---- WEIGH WHAT IS LEFT ----
  const steel = std("#9aa0a4", { metalness: 0.8, roughness: 0.35 });
  set.add(box(1.1, 0.04, 0.6, steel, -1.4, 0.88, -2.0));
  for (const [x, z] of [[-1.9, -2.25], [-0.9, -2.25], [-1.9, -1.75], [-0.9, -1.75]]) set.add(box(0.04, 0.86, 0.04, steel, x, 0.43, z));
  const scale = createScale();
  scale.position.set(-1.55, 0.9, -2.05);
  set.add(scale);
  const dish = new THREE.Group(); // the pieces, in a glass dish, on the left pan
  dish.add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.03, 20), new THREE.MeshStandardMaterial({ color: "#d8f0f0", transparent: true, opacity: 0.45, roughness: 0.05 })));
  for (let i = 0; i < 26; i++) {
    const p = box(0.018, 0.018, 0.018, std("#d8b0a0", { roughness: 0.8 }));
    p.position.set(Math.sin(i * 2.4) * 0.05 * ((i % 4) / 4 + 0.3), 0.02 + (i % 3) * 0.012, Math.cos(i * 2.4) * 0.05 * ((i % 4) / 4 + 0.3));
    p.rotation.set(i, i * 2, 0);
    dish.add(p);
  }
  set.add(dish);
  set.add(box(0.36, 0.015, 0.22, std("#5a3a22"), -1.12, 0.9075, -1.86));
  const weights = WEIGHTS.map((grams, i) => {
    const w = createWeight(grams);
    w.userData.home = new THREE.Vector3(-1.26 + (i % 5) * 0.07, 0.915, -1.92 + Math.floor(i / 5) * 0.11);
    w.position.copy(w.userData.home);
    set.add(w);
    return w;
  });
  let onPan = 0, weighed = false;
  const stack = () => {
    let y = 0.009;
    for (const w of weights.filter((x) => x.userData.onPan).sort((a, b) => b.userData.grams - a.userData.grams)) {
      w.userData.stackY = y;
      y += w.userData.height;
    }
  };
  for (const w of weights) {
    w.userData.interact = () => {
      if (weighed) return;
      w.userData.onPan = !w.userData.onPan;
      onPan += w.userData.onPan ? w.userData.grams : -w.userData.grams;
      stack();
      tick(0.05);
      if (onPan === remaining()) {
        weighed = true;
        chime();
        const missing = 1230 - onPan;
        flashNote(missing ? `${onPan.toLocaleString("en")} grams. ${missing} grams are missing since 1955.` : "1,230 grams. Nothing is missing. Not one gram.");
        setTask(hasPen ? "Sign the receipt" : "Find a pen \u2014 try the records room");
      }
    };
  }
  // ECHO: the jar that went back in 1960
  const returnedTag = label("RETURNED 1960", { w: 0.14, h: 0.04, size: 30 });
  returnedTag.position.set(1.3, 1.62, -2.08);
  returnedTag.visible = false;
  set.add(returnedTag);

  let receipt = null;
  let decided = false;
  const left = new THREE.Vector3(), right = new THREE.Vector3();
  set.onUpdate((time, delta) => {
    returnedTag.visible = story.has("gaveJar");
    // the scale: the heavier side goes down (the weights hang from the beam's +x end)
    scale.userData.target = -THREE.MathUtils.clamp((onPan - remaining()) / 500, -1, 1) * 0.22;
    scale.userData.step(delta);
    scale.userData.pans[0].pan.getWorldPosition(left);
    scale.userData.pans[1].pan.getWorldPosition(right);
    dish.position.set(left.x, left.y + 0.012, left.z);
    for (const w of weights) {
      const goal = w.userData.onPan ? new THREE.Vector3(right.x, right.y + 0.009 + w.userData.stackY, right.z) : w.userData.home;
      w.position.lerp(goal, 1 - Math.exp(-14 * delta));
    }
    penMat.emissiveIntensity = hasPen ? 0 : 0.15 + 0.15 * Math.sin(time * 3);
    receipt ??= clueObject(set.scene, "return");
    if (!receipt || signed) return;
    // before the pen: "you need a pen". With it: the click signs (then the next click reads it)
    receipt.userData.interact = async () => {
      if (!weighed) return flashNote("Krauss: \u201cFirst, we weigh what is left. The scale, by the wall.\u201d");
      if (!hasPen) return flashNote("You need something to sign with.");
      if (decided) return;
      decided = true;
      const i = await askChoice("The pen above the line. Krauss is looking at the jars, not at you. *Two jars on the shelf.*", ["Sign. Give everything back.", "Slip one jar into your bag. Then sign."]);
      if (i === 0) {
        story.set("returnedAll");
        story.add("respect", 1);
        flashNote("Signed. After 43 years, the brain is back.");
      } else {
        story.set("keptJar");
        story.add("secret", 2);
        flashNote("The jar is cold against your side. Signed. No one counts the jars.");
      }
      signed = true;
      rustle();
      setTask("Read the receipt");
      delete receipt.userData.interact;
    };
  });
  return set;
}
