// Chapter 10 — California, 1997: Harvey offers the brain to Einstein's granddaughter, Evelyn. She refuses.
// Her living room, and the dining room next to it.
//
// (If the Buick turned toward the Delaware in chapter 9, this chapter is replaced by "The River".)
//
// YOUR TURN (first person, candle):
//   1. THE DNA TEST: a rumour said Evelyn might be Einstein's daughter. On the light box in the dining
//      room, click the gel to develop it: her lane is sharp... the brain's lane is a smear. Formalin
//      destroyed the DNA. Nothing can be proved.
//   2. THE CHOICE, at the box: give her a piece anyway, or close the box, as she asked.
//   3. Read the note she left in the bedroom: the chapter ends.
// ECHOES: reporters' flashes at the windows if Levy published (chapter 7); Harvey's diary on the
//   coffee table if you found it (she reads a page).

import * as THREE from "three";
import { createSet } from "../../../src/world/set.js";
import { placeModel, placeWindow } from "../../../src/world/models.js";
import { placeCharacter } from "../../../src/characters/cast.js";
import { createCandle } from "../../../src/lights/candle.js";
import { createAmbient, createSpot } from "../../../src/lights/lamps.js";
import { createLayout } from "../../../src/world/layout.js";
import { furnishRoom } from "../../../src/world/furnish.js";
import { createRug, createStandingLamp } from "../../../src/world/props.js";
import { clueObject } from "../../../src/world/evidence.js";
import { flashNote, setTask } from "../../../src/ui/task.js";
import { askChoice } from "../../../src/ui/choice.js";
import { story } from "../../../src/story/state.js";
import { chime, tick } from "../../../src/audio/synth.js";
import { std, box as cube, label, clickBox } from "../../../src/world/kit.js";

export const EVELYN_LINES = [
  "The road ends in Berkeley, at the home of *Evelyn Einstein*, Albert's granddaughter.",
  "Harvey has come all this way to meet her.",
  "He shows her the box with her grandfather's brain.",
  "She looks at it for a long moment...",
  "*She doesn't want it.*",
  "A rumour said Evelyn might be Einstein's daughter, not his granddaughter.",
  "A DNA test could have told her. The samples were too damaged.",
];

/** a DNA gel on a light box: two lanes, drawn as they develop (0..1) */
function drawGel(canvas, k) {
  const c = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  c.fillStyle = "#0a1a2a";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#cfe6ff";
  c.font = '18px "Special Elite", monospace';
  c.fillText("EVELYN", 40, 34);
  c.fillText("BRAIN, 1955", 200, 34);
  const bands = [70, 96, 140, 170, 205, 250, 280, 320];
  for (const y of bands) {
    c.fillStyle = `rgba(120,220,255,${0.85 * Math.min(1, k * 2)})`;
    c.fillRect(40, y, 100, 8);
  }
  // the brain's lane: a smear where bands should be
  const g = c.createLinearGradient(0, 60, 0, 340);
  g.addColorStop(0, `rgba(120,220,255,${0.05 * k})`);
  g.addColorStop(0.5, `rgba(120,220,255,${0.45 * k})`);
  g.addColorStop(1, `rgba(120,220,255,${0.15 * k})`);
  c.fillStyle = g;
  c.fillRect(205, 60, 100, 280);
}

export function buildEvelyn() {
  const set = createSet({ background: "#060505" });
  createLayout(set, {
    rooms: [
      { x0: -3.5, x1: 3.5, z0: -2.5, z1: 5, wallColor: "#76586a", floorColor: "#6a4632", lampIntensity: 1.2 },
      { x0: 3.5, x1: 7, z0: -2.5, z1: 1.5, wallColor: "#8a8a70", floor: "tiles", floorColor: "#a0a090", theme: "kitchen", furnish: furnishRoom },
      { x0: 3.5, x1: 9, z0: 1.5, z1: 5, wallColor: "#7a6a5a", floorColor: "#6a4632", theme: "dining", furnish: furnishRoom },
      { x0: -7, x1: -3.5, z0: -2.5, z1: 1.5, wallColor: "#6a6a7a", floorColor: "#6a4632", theme: "bedroom", furnish: furnishRoom },
    ],
    doors: [{ x: 3.5, z: -0.5 }, { x: 4.5, z: 1.5 }, { x: -3.5, z: -0.5 }],
    windows: [{ x: -2.4, z: -2.5 }, { x: 9, z: 3.2 }, { x: -7, z: -0.5 }],
    sky: "#c89a60",
  });

  placeModel(set, "sofa", 0.4, -2.0);
  placeModel(set, "bookshelf", 2.6, -2.25, { scale: 0.85 });
  placeModel(set, "coffee-table", 0.1, -0.9);
  const rug = createRug(3, 2.2, { base: "#4a3a5a", border: "#c8a870" });
  rug.position.set(0.1, 0, -0.7);
  set.add(rug);
  const lamp = createStandingLamp({ intensity: 1.8 });
  lamp.position.set(-2.8, 0, -2.0);
  lamp.userData.light.castShadow = false;
  set.add(lamp);

  placeCharacter(set, "evelyn", 1.1, -1.2);
  placeCharacter(set, "harvey-1997-box", -0.8, -1.0);
  placeCharacter(set, "paterniti", -2.0, -1.6);

  // the plastic box with the pieces of brain, open on the coffee table
  const box = new THREE.Group();
  const plastic = new THREE.MeshStandardMaterial({ color: "#e8eef0", transparent: true, opacity: 0.75, roughness: 0.3 });
  const tub = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.18), plastic);
  tub.position.y = 0.05;
  const lidHinge = new THREE.Group();
  lidHinge.position.set(0, 0.1, -0.09);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.015, 0.19), new THREE.MeshStandardMaterial({ color: "#5a8ad0", roughness: 0.4 }));
  lid.position.z = 0.095;
  lidHinge.add(lid);
  lidHinge.rotation.x = -1.9; // open
  const pieces = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.12), new THREE.MeshStandardMaterial({ color: "#d8b0a0", roughness: 0.9 }));
  pieces.position.y = 0.04;
  box.add(tub, pieces, lidHinge, new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.3, 0.4), new THREE.MeshBasicMaterial({ visible: false })));
  box.position.set(0.45, 0.45, -0.85);
  box.traverse((o) => o.isMesh && (o.castShadow = true));
  set.add(box);
  let closed = false, gelDone = false, decided = false;
  box.userData.interact = async () => {
    if (decided) return;
    if (!gelDone) return flashNote("Evelyn: \u201cBefore anything... I want to know who I am. The test, in the dining room.\u201d");
    decided = true;
    const i = await askChoice("Evelyn, very quietly: \u201cI asked him not to bring it.\u201d *The box is still open.*", ["Give her a piece anyway, for a better test one day", "Close the box, as she asked"]);
    if (i === 0) {
      story.set("gaveSample");
      story.add("science", 1);
      flashNote("A sliver of tissue, in an envelope. She does not open it.");
    } else {
      story.set("closedBox");
      story.add("respect", 1);
      flashNote("Click. She shakes her head: \u201cI don't want it.\u201d");
    }
    closed = true;
    setTask("Find the note she left \u2014 try the bedroom");
  };

  // ---- the DNA test, on a light box in the dining room ----
  const gelCanvas = document.createElement("canvas");
  gelCanvas.width = 340;
  gelCanvas.height = 360;
  drawGel(gelCanvas, 0);
  const gelTex = new THREE.CanvasTexture(gelCanvas);
  gelTex.colorSpace = THREE.SRGBColorSpace;
  const lightbox = new THREE.Group();
  lightbox.add(cube(0.8, 0.85, 0.06, std("#d8dcd8")));
  const gel = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.74), new THREE.MeshBasicMaterial({ map: gelTex, toneMapped: false }));
  gel.position.z = 0.032;
  lightbox.add(gel, clickBox(0.9, 0.95, 0.2));
  lightbox.position.set(8.9, 1.5, 2.2); // on the east wall of the dining room, beside the window
  lightbox.rotation.y = -Math.PI / 2;
  set.add(lightbox);
  let developing = 0;
  lightbox.userData.interact = () => {
    if (developing) return;
    developing = 0.001;
    tick(0.05);
    flashNote("The gel lights up, slowly...");
  };

  // ---- ECHOES: the diary on the coffee table, the reporters outside ----
  const diary = new THREE.Group();
  diary.add(cube(0.16, 0.03, 0.22, std("#3a1a14", { roughness: 0.7 })));
  const dl = label("T.S.H.", { w: 0.08, h: 0.04, size: 34 });
  dl.rotation.x = -Math.PI / 2;
  dl.position.y = 0.016;
  diary.add(dl, clickBox(0.22, 0.06, 0.28));
  diary.position.set(-0.25, 0.46, -0.8);
  diary.rotation.y = 0.4;
  set.add(diary);
  diary.userData.interact = () => flashNote("Evelyn reads a page of Harvey's diary aloud: \u201cI only meant to study it.\u201d She closes it.");
  const press = new THREE.PointLight("#ffffff", 0, 9, 1.6);
  press.position.set(-2.4, 1.6, -3.2);
  set.add(press);
  let flash = 0, nextFlash = 0;

  set.add(createAmbient(0.34));
  const candle = set.add(createCandle({ intensity: 2.5 }));
  candle.position.set(0.3, 0.45, -0.85);
  set.add(createSpot({ from: [0.2, 2.9, 0.8], to: [0.2, 0.9, -1.2], intensity: 18, angle: 0.7 }));
  set.scene.userData.noWalk.push({ minX: -0.6, maxX: 0.8, minZ: -1.4, maxZ: -0.4 }, { minX: -0.8, maxX: 1.6, minZ: -2.6, maxZ: -1.5 });

  let note = null;
  set.onUpdate((time, delta) => {
    lidHinge.rotation.x += ((closed && story.has("closedBox") ? 0 : -1.9) - lidHinge.rotation.x) * Math.min(1, delta * 5);
    if (developing && developing < 1) {
      developing = Math.min(1, developing + delta / 3);
      drawGel(gelCanvas, developing);
      gelTex.needsUpdate = true;
      if (developing >= 1) {
        gelDone = true;
        chime();
        flashNote("Her lane is sharp. The brain's lane is a smear: formalin destroyed the DNA. Nothing can be proved.");
        setTask("Back to the box, in the living room");
      }
    }
    diary.visible = story.has("diary");
    if (story.has("published") && time > nextFlash) {
      flash = 1;
      nextFlash = time + 2 + Math.random() * 3;
    }
    flash = Math.max(0, flash - delta * 6);
    press.intensity = flash * 30;
    note ??= clueObject(set.scene, "evelyn");
    if (note) note.visible = closed;
  });
  return set;
}
