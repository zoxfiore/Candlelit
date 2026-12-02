// Chapter 8 — Berkeley, 1985: Marian Diamond counts the cells in Einstein's samples.
// Her lab, and the office next to it.
//
// YOUR TURN (first person, candle):
//   1. THE SAMPLES: three glowing samples in three rooms; click each one (it turns gold).
//   2. THE COUNT (maths): the field of the microscope is projected on the wall: purple triangles are
//      neurons, small gold dots are glial cells. Count them, and choose the right ratio
//      (12 glia / 8 neurons = 1.5; in a normal brain, about 1).
//   3. THE CHOICE: what does Diamond publish? "Einstein's brain was different!" or "One brain proves
//      nothing." Then her board can be read: the chapter ends.
// ECHOES: reporters' flashes at the windows if Levy published his article in chapter 7 (silence if he
//   tore it up); if you kept slide 241 in chapter 5, it is the slide she counts.

import * as THREE from "three";
import { createSet } from "../../../src/world/set.js";
import { placeModel, placeWindow } from "../../../src/world/models.js";
import { placeCharacter } from "../../../src/characters/cast.js";
import { placePicture } from "../../../src/characters/pictures.js";
import { createAmbient, createSpot, createMoonlight } from "../../../src/lights/lamps.js";
import { createLayout } from "../../../src/world/layout.js";
import { furnishRoom } from "../../../src/world/furnish.js";
import { createMicroscope, createSink } from "../../../src/world/props2.js";
import { createPapers, createBooks } from "../../../src/world/props.js";
import { clueObject } from "../../../src/world/evidence.js";
import { tick } from "../../../src/audio/synth.js";
import { flashNote, setTask } from "../../../src/ui/task.js";
import { askChoice } from "../../../src/ui/choice.js";
import { story } from "../../../src/story/state.js";
import { chime } from "../../../src/audio/synth.js";
import { canvasTexture } from "../../../src/world/procedural.js";
import { clickBox } from "../../../src/world/kit.js";

export const DIAMOND_LINES = [
  "Levy's story makes headlines, and Harvey starts mailing pieces of the brain to scientists.",
  "In Berkeley, California, neuroscientist *Marian Diamond* receives four tiny blocks.",
  "She counts the cells under her microscope, one by one.",
  "In 1985, she announces her result: Einstein's brain has more *glial cells*, the cells that feed and protect the neurons, than the brains of eleven other men.",
  "Was this the secret of his genius?",
  "Many scientists are not convinced. *One brain*, they say, *proves nothing*.",
  "It is the first study of Einstein's brain ever published.",
  "Its title promises answers. The debate only begins.",
];
const LINE_QUIET = "No one has written about the brain in thirty years. Quietly, Harvey mails a few pieces to scientists.";

/** the microscope field, projected: 8 neurons (purple triangles) and 12 glial cells (gold dots) */
function cellField(title) {
  return canvasTexture(640, 480, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 330);
    g.addColorStop(0, "#f4eadc");
    g.addColorStop(1, "#b8a890");
    c.fillStyle = "#141010";
    c.fillRect(0, 0, w, h);
    c.fillStyle = g;
    c.beginPath();
    c.arc(w / 2, h / 2 + 10, 215, 0, 7);
    c.fill();
    const neurons = [[250, 160], [400, 150], [190, 270], [320, 250], [450, 280], [260, 370], [390, 370], [330, 140]];
    for (const [x, y] of neurons) {
      c.strokeStyle = "rgba(90,40,120,0.6)";
      c.lineWidth = 2;
      for (let k = 0; k < 3; k++) {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + Math.cos(k * 2.1 + x) * 34, y + Math.sin(k * 2.1 + y) * 34);
        c.stroke();
      }
      c.fillStyle = "#7a3aa0";
      c.beginPath();
      c.moveTo(x, y - 14);
      c.lineTo(x + 12, y + 9);
      c.lineTo(x - 12, y + 9);
      c.fill();
    }
    const glia = [[220, 200], [290, 190], [360, 200], [430, 220], [240, 320], [300, 300], [370, 310], [440, 340], [210, 230], [350, 400], [280, 410], [420, 180]];
    for (const [x, y] of glia) {
      c.fillStyle = "#d89a20";
      c.beginPath();
      c.arc(x, y, 6, 0, 7);
      c.fill();
    }
    c.fillStyle = "#efe2c4";
    c.font = '18px "Special Elite", monospace';
    c.fillText(title, 20, 30);
    c.font = '15px "Special Elite", monospace';
    c.fillText("purple = neurons   gold = glial cells", 20, h - 20);
  });
}

export function buildDiamond() {
  const set = createSet({ background: "#060606" });
  createLayout(set, {
    rooms: [
      { x0: -3.5, x1: 3.5, z0: -2.5, z1: 5, wallColor: "#76807a", floorColor: "#6a5844", lampIntensity: 1.4 },
      { x0: -6.5, x1: -3.5, z0: -2.5, z1: 5, wallColor: "#6e7872", floor: "tiles", floorColor: "#8a8a80", theme: "lab", furnish: furnishRoom },
      { x0: 3.5, x1: 6.5, z0: -2.5, z1: 1.5, wallColor: "#7a7a6a", floorColor: "#5a4a3a", theme: "office", furnish: furnishRoom },
      { x0: 3.5, x1: 8, z0: 1.5, z1: 5, wallColor: "#6a7068", floorColor: "#5a4a3a", theme: "dining", furnish: furnishRoom },
    ],
    doors: [{ x: -3.5, z: 3.5 }, { x: 3.5, z: -0.5 }, { x: 4.5, z: 1.5 }],
    windows: [{ x: -2.0, z: -2.5 }, { x: -6.5, z: 1.0 }, { x: 8, z: 3.2 }],
  });

  placeModel(set, "bookshelf", 2.5, -2.25, { scale: 0.9 });
  placeModel(set, "table", 0.9, -0.6, { scale: 0.85 });
  placeModel(set, "lab-bench", -2.85, 1.4, { rotationY: Math.PI / 2 });
  const board = placePicture(set, "glial-board", 0.7, 1.0, -2.36, { height: 1.2, info: "glia", glow: 0.25 });
  const ms = createMicroscope();
  ms.scale.setScalar(1.5);
  ms.position.set(1.05, 0.66, -0.6);
  set.add(ms);
  const sink = createSink();
  sink.position.set(-2.72, 0, -1.5);
  sink.rotation.y = Math.PI / 2;
  set.add(sink);
  const p = createPapers(7, { seed: 81, spread: 0.2 });
  p.position.set(0.6, 0.665, -0.5);
  set.add(p);
  const books = createBooks(0.5, { seed: 83 });
  books.position.set(-2.85, 0.9, 1.0);
  books.rotation.y = Math.PI / 2;
  set.add(books);

  placeCharacter(set, "diamond", -0.6, -1.4);

  set.add(createAmbient(0.38, "#c8c0b0"));
  set.add(createSpot({ from: [0.2, 2.9, 0.6], to: [0.3, 1.2, -2.2], intensity: 20, angle: 0.6 }));
  set.add(createMoonlight({ from: [-3, 4, -6], to: [0, 0, 0], intensity: 0.4 }));
  set.scene.userData.noWalk.push({ minX: 0.2, maxX: 1.6, minZ: -1.2, maxZ: 0.0 }, { minX: -3.5, maxX: -2.3, minZ: 0.3, maxZ: 2.5 });

  // three glowing cells in front of the board
  let counted = 0;
  // three samples to count, in three different rooms: the lab bay, the office, the seminar room
  const cells = [[-5, 0.905, -1.5], [5.3, 0.79, -1.5], [5.75, 0.78, 3.25]].map(([x, y, z]) => {
    const mat = new THREE.MeshStandardMaterial({ color: "#c060ff", emissive: "#a040ff", emissiveIntensity: 0.8 });
    const cell = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), mat);
    cell.position.set(x, y + 0.03, z);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.015, 24, 1, true), new THREE.MeshStandardMaterial({ color: "#d8f0f0", transparent: true, opacity: 0.4, roughness: 0.05 }));
    dish.position.y = -0.022;
    cell.add(dish);
    cell.add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 4), new THREE.MeshBasicMaterial({ visible: false }))); // easy to click
    cell.userData.interact = () => {
      if (cell.userData.done) return;
      cell.userData.done = true;
      mat.color.set("#ffc060");
      mat.emissive.set("#ffa020");
      counted++;
      tick(0.06);
      setTask(counted < 3 ? `Collect the samples: ${counted} / 3` : "Count the cells on the wall");
      if (counted === 3) flashNote("Three samples. The microscope projects the first one on the wall.");
    };
    set.add(cell);
    return cell;
  });

  // ---- the projected field (appears when the three samples are counted) ----
  const hasSlide241 = () => story.has("slide241");
  const fieldMat = new THREE.MeshBasicMaterial({ map: cellField("EINSTEIN \u2014 area 39 \u2014 field 1"), toneMapped: false });
  const field = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.9), fieldMat);
  field.position.set(3.37, 1.55, 0.75); // on the east wall, clear of the doorway
  field.rotation.y = -Math.PI / 2;
  field.add(clickBox(1.3, 1.0, 0.1));
  field.visible = false;
  set.add(field);
  let ratioOk = false, claimed = false;
  field.userData.interact = async () => {
    if (claimed) return;
    if (!ratioOk) {
      const i = await askChoice("Diamond: \u201cCount them. *How many glial cells for each neuron?*\u201d", ["1.0", "1.5", "2.0", "0.5"]);
      if (i !== 1) return flashNote("Diamond shakes her head: \u201cCount again. Purple triangles are neurons, gold dots are glia.\u201d");
      ratioOk = true;
      chime();
      flashNote("12 glial cells, 8 neurons: 1.5 for each neuron. In a normal brain, about 1.");
    }
    const j = await askChoice("Diamond looks at the number for a long time. \u201c*What do we write?*\u201d", ["\u201cEinstein's brain was different!\u201d", "\u201cIt is one brain. It proves nothing.\u201d"]);
    claimed = true;
    if (j === 0) {
      story.set("claimGenius");
      story.add("science", 1);
      flashNote("The title promises an answer. Newspapers will love it.");
    } else {
      story.set("claimDoubt");
      story.add("respect", 1);
      flashNote("A careful sentence. Fewer headlines. More truth.");
    }
    setTask("Read Marian Diamond's board");
  };

  // ---- ECHO: reporters' flashes at the windows ----
  const press = new THREE.PointLight("#ffffff", 0, 9, 1.6);
  press.position.set(-2.0, 1.6, -3.2);
  set.add(press);
  let flash = 0, nextFlash = 0, announced = false;

  let clue = null;
  set.onUpdate((time, delta) => {
    cells.forEach((c, i) => {
      if (!c.userData.done) c.material.emissiveIntensity = 0.6 + 0.4 * Math.sin(time * 4 + i * 2);
    });
    field.visible = counted >= 3;
    // ECHOES
    DIAMOND_LINES[0] = story.has("toreNotes") ? LINE_QUIET : "Levy's story makes headlines, and Harvey starts mailing pieces of the brain to scientists.";
    if (story.has("published") && time > nextFlash) {
      flash = 1;
      nextFlash = time + 1.5 + Math.random() * 3;
    }
    flash = Math.max(0, flash - delta * 6);
    press.intensity = flash * 30;
    if (!announced && document.body.classList.contains("first-person")) {
      announced = true;
      if (hasSlide241()) {
        fieldMat.map = cellField("SLIDE 241 \u2014 the one that should not exist");
        flashNote("You hand Diamond slide 241. She frowns at the number... and slides it under the lens.");
      } else if (story.has("published")) flashNote("Flashes at the window. Since Levy's article, everyone wants to see Einstein's brain.");
    }
    // the board can only be read once the cells are counted and the result decided
    clue ??= clueObject(set.scene, "glia");
    if (clue) {
      if (!claimed) clue.userData.interact ??= () => flashNote(counted < 3 ? "Collect the three samples first." : "Count the cells on the wall first.");
      else delete clue.userData.interact;
    }
  });
  board.userData.info = "glia";
  return set;
}
