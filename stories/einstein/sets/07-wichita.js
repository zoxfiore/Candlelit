// Chapter 4 ("The Cider Box") — Wichita, Kansas, 1978. Harvey's office and its back room.
//
// INTERACTION 1, gate "box": click under the beer cooler -> it slides away, the cider box comes out
//   and a pale light from inside lights Harvey and Levy from below.
// YOUR TURN (first person, candle):
//   1. OPEN IT: the box is taped shut -> find the letter opener (back room) and cut the tape.
//      ECHO OF CHAPTER 6: if you hid the jars, there is no cider box: they are under a loose
//      floorboard by the cooler. Find the crowbar instead, and pry the board up.
//   2. THE HEADLINE (choice): at Levy's typewriter. Publish "I FOUND EINSTEIN'S BRAIN" (the world
//      finds out: reporters in chapters 8 and 10), or tear up the notes (silence).
//   3. Look at the jars: the chapter ends.
// HIDDEN: Harvey's diary, under the false bottom of one drawer of the chest in the office
//   (a different drawer every game).
// ECHOES: if the slides were labelled "EINSTEIN" in chapter 5, the walls are covered with newspaper
//   clippings and fan letters; if one jar went back to the hospital in chapter 6, only one is left.

import * as THREE from "three";
import { createSet } from "../../../src/world/set.js";
import { placeModel, placeWindow } from "../../../src/world/models.js";
import { placeCharacter } from "../../../src/characters/cast.js";
import { createAmbient, createSpot, createMoonlight } from "../../../src/lights/lamps.js";
import { createLayout } from "../../../src/world/layout.js";
import { furnishRoom } from "../../../src/world/furnish.js";
import { canvasTexture } from "../../../src/world/procedural.js";
import { createDrawers, createPapers, createFrame, createRug, createBooks } from "../../../src/world/props.js";
import { createFilingCabinet, createTypewriter, createWallClock } from "../../../src/world/props2.js";
import { flashNote, setTask } from "../../../src/ui/task.js";
import { askChoice } from "../../../src/ui/choice.js";
import { story } from "../../../src/story/state.js";
import { tick, chime, rustle } from "../../../src/audio/synth.js";
import { std, box as cube, label, clickBox } from "../../../src/world/kit.js";

export const WICHITA_LINES = [
  "For twenty years, the world forgets about Einstein's brain.",
  "Then, in 1978, a young journalist named *Steven Levy* decides to find it.",
  "He tracks Harvey down to an office in Wichita, Kansas.",
  "Harvey is embarrassed. At first, he doesn't want to say a word.",
  "Then he walks to a corner of the room, and pulls out a cardboard box marked *Costa Cider*, hidden under a beer cooler.",
  "Inside, floating in two glass jars: what is left of *Einstein's brain*.",
  "Levy's article makes the brain famous all over again.",
  "Letters start to arrive: scientists who want a piece.",
];
const LINE_FLOOR = "Then he kneels by the beer cooler, and lifts *a loose floorboard*.";
const LINES_TORN = ["Levy looks at the jars for a long time. Then he tears up his notes.", "No article. No letters. The brain stays a secret, a little longer."];

/** a newspaper clipping / a fan letter pinned on the wall */
function clipping(i) {
  const headlines = ["EINSTEIN'S BRAIN FOUND", "THE GENIUS IN A JAR", "DOCTOR KEEPS EINSTEIN", "WHERE IS HIS BRAIN?", "Dear Dr. Harvey,", "A PIECE OF GENIUS"];
  const map = canvasTexture(200, 150, (c, w, h) => {
    c.fillStyle = i % 3 ? "#ece4d0" : "#f4f0e4";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#1a1410";
    c.font = i % 6 === 4 ? "italic 18px Georgia" : "bold 17px Georgia";
    c.fillText(headlines[i % 6], 10, 30);
    c.fillStyle = "rgba(30,20,10,0.5)";
    for (let y = 50; y < h - 10; y += 12) c.fillRect(10, y, w - 20 - (y % 30), 4);
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.2), new THREE.MeshStandardMaterial({ map, roughness: 0.9, side: THREE.DoubleSide }));
}

/** a 1978 wall calendar */
function calendar() {
  return canvasTexture(240, 320, (c, w, h) => {
    c.fillStyle = "#f2ece0";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#b8452a";
    c.fillRect(0, 0, w, 70);
    c.fillStyle = "#fff";
    c.font = "bold 30px Georgia";
    c.fillText("MAY 1978", 40, 46);
    c.fillStyle = "#3a2a1c";
    c.font = "16px Georgia";
    for (let d = 1; d <= 31; d++) c.fillText(String(d), 18 + ((d + 1) % 7) * 31, 100 + Math.floor((d + 1) / 7) * 40);
  });
}

/** a framed diploma */
function diploma() {
  return canvasTexture(300, 220, (c, w, h) => {
    c.fillStyle = "#efe6cc";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#8a6a3a";
    c.lineWidth = 6;
    c.strokeRect(12, 12, w - 24, h - 24);
    c.fillStyle = "#2a1e14";
    c.textAlign = "center";
    c.font = "italic 20px Georgia";
    c.fillText("Doctor of Medicine", w / 2, 80);
    c.font = "16px Georgia";
    c.fillText("Thomas Stoltz Harvey", w / 2, 120);
    c.fillText("Yale University", w / 2, 150);
  });
}

export function buildWichita() {
  const set = createSet({ background: "#070605" });
  const scene = set.scene;

  // ---- the floor plan: the office, a back room, a big garage-storeroom, a kitchenette ----
  createLayout(set, {
    rooms: [
      { x0: -3.5, x1: 3.5, z0: -2.5, z1: 4.8, wallColor: "#9a8a68", floorColor: "#7c5e44", trim: "#4a3624", lamp: false },
      { x0: 3.5, x1: 7.5, z0: -2.5, z1: 1.2, wallColor: "#7e7258", floorColor: "#6a5038", theme: "office", furnish: furnishRoom, lampIntensity: 1.5 },
      { x0: 3.5, x1: 10, z0: 1.2, z1: 6, wallColor: "#6e6a5e", floor: "tiles", floorColor: "#6a6a62", theme: "storage", furnish: furnishRoom, lampIntensity: 2 },
      { x0: -6.5, x1: -3.5, z0: 1.5, z1: 4.8, wallColor: "#8a8a70", floor: "tiles", floorColor: "#9a9a8a", theme: "kitchen", furnish: furnishRoom, lampIntensity: 1.5 },
    ],
    doors: [{ x: 3.5, z: 0.2 }, { x: 3.5, z: 3.0 }, { x: -3.5, z: 3.7 }, { x: 5.5, z: 1.2 }],
    windows: [{ x: -1.5, z: -2.5 }, { x: 10, z: 3.5 }],
    sky: "#c08850",
  });

  // ---- the office ----
  placeModel(set, "desk", -0.4, -1.4);
  placeModel(set, "chair", -0.5, -2.0);
  const typewriter = createTypewriter();
  typewriter.position.set(-0.7, 0.785, -1.3);
  set.add(typewriter);
  placeModel(set, "telephone", 0.1, -1.45, { y: 0.785 });
  const deskPapers = createPapers(8, { seed: 51, spread: 0.18 });
  deskPapers.position.set(-0.05, 0.786, -1.2);
  set.add(deskPapers);
  const cooler = placeModel(set, "beer-cooler", 1.6, -1.4, { info: "cooler" });
  const box = placeModel(set, "cider-box", 1.6, -1.4, { info: "ciderBox" }); // hidden UNDER the cooler
  for (const [x, z] of [[-2.9, -2.1], [-2.9, -1.45]]) {
    const f = createFilingCabinet("#5e5a48");
    f.position.set(x, 0, z);
    f.rotation.y = Math.PI / 2;
    set.add(f);
  }
  const cal = createFrame(0.3, 0.4, calendar());
  cal.position.set(0.5, 1.75, -2.42);
  set.add(cal);
  for (const [z, i] of [[0.4, 0], [1.3, 1]]) {
    const d = createFrame(0.42, 0.3, diploma());
    d.position.set(-3.42, 1.75 + i * 0.05, z);
    d.rotation.y = Math.PI / 2;
    set.add(d);
  }
  const clock = createWallClock(3, 40);
  clock.position.set(3.42, 2.2, -1.2);
  clock.rotation.y = -Math.PI / 2;
  set.add(clock);
  const rug = createRug(2.6, 1.8, { base: "#5a3a22", border: "#c89a50" });
  rug.position.set(0, 0, 0.4);
  set.add(rug);
  const cabinet = createDrawers({ rows: 3 });
  cabinet.position.set(-3.15, 0, 2.4);
  cabinet.rotation.y = Math.PI / 2;
  set.add(cabinet);

  // ---- the back room: boxes, shelves ----
  placeModel(set, "moving-boxes", 5.6, -1.8);
  placeModel(set, "moving-boxes", 6.0, 3.6, { rotationY: 0.5 });
  placeModel(set, "bookshelf", 4.9, 5.75, { rotationY: Math.PI });
  const shelfBooks = createBooks(0.9, { seed: 60 });
  shelfBooks.position.set(4.9, 1.4, 5.6);
  set.add(shelfBooks);

  // ---- the people ----
  const harvey = placeCharacter(set, "harvey-1978", 0.7, -1.2);
  const levy = placeCharacter(set, "levy", -1.4, -0.5);

  // ---- the puzzle: tape on the box, and a letter opener in a drawer ----
  box.updateMatrixWorld(true);
  const size = new THREE.Box3().setFromObject(box).getSize(new THREE.Vector3());
  const cardboard = new THREE.MeshStandardMaterial({ color: "#b8925e", roughness: 0.9 });
  const flaps = [-1, 1].map((side) => {
    const hinge = new THREE.Group();
    hinge.position.set(side * size.x * 0.5, size.y + 0.002, 0);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(size.x * 0.5, 0.006, size.z * 0.96), cardboard);
    flap.position.x = -side * size.x * 0.25;
    flap.castShadow = true;
    hinge.add(flap);
    box.add(hinge);
    return { hinge, side };
  });
  const tape = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.004, size.z * 1.02), new THREE.MeshStandardMaterial({ color: "#c8b890", roughness: 0.4, transparent: true, opacity: 0.85 }));
  tape.position.set(0, size.y + 0.007, 0);
  box.add(tape);
  // two jars inside (visible when the flaps open)
  const jarMat = new THREE.MeshStandardMaterial({ color: "#d8f0e0", transparent: true, opacity: 0.35, roughness: 0.05, emissive: "#a0d080", emissiveIntensity: 0.3 });
  const boxJars = [-0.08, 0.08].map((x) => {
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, size.y * 0.8, 16), jarMat);
    jar.position.set(x * (size.x / 0.3), size.y * 0.45, 0);
    box.add(jar);
    return jar;
  });
  let hasOpener = false, opened = false, decided = false;
  let boxOpen = 0, boxTarget = 0;
  const opener = new THREE.Group();
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.004, 0.022), new THREE.MeshStandardMaterial({ color: "#c8ccd0", metalness: 1, roughness: 0.2, emissive: "#ffd080" }));
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.012, 0.026), new THREE.MeshStandardMaterial({ color: "#4a2a18", roughness: 0.4 }));
  handle.position.x = -0.14;
  opener.add(blade, handle, clickBox(0.34, 0.08, 0.14));
  opener.position.set(5.8, 0.79, -1.5); // on the desk of the back room
  opener.rotation.y = 0.4;
  set.add(opener);
  const crowbar = new THREE.Group();
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.7, 8), new THREE.MeshStandardMaterial({ color: "#8a2018", metalness: 0.7, roughness: 0.4, emissive: "#ffd080" }));
  bar.rotation.z = Math.PI / 2;
  crowbar.add(bar, clickBox(0.8, 0.1, 0.16));
  crowbar.position.set(8.6, 0.03, 4.8); // on the floor of the garage
  crowbar.rotation.y = 0.5;
  set.add(crowbar);
  opener.userData.update = (time) => {
    const tool = story.has("hidJars") ? bar : blade;
    tool.material.emissiveIntensity = hasOpener ? 0 : 0.15 + 0.15 * Math.sin(time * 3);
  };
  const takeTool = (what) => {
    if (hasOpener) return;
    hasOpener = true;
    (what === "bar" ? crowbar : opener).visible = false;
    flashNote(what === "bar" ? "A crowbar. Heavy, cold." : "A letter opener. Sharp enough.");
    setTask(what === "bar" ? "Lift the loose floorboard" : "Open the cider box");
  };
  opener.userData.interact = () => (story.has("hidJars") ? flashNote("A letter opener. No use against a floorboard.") : takeTool("opener"));
  crowbar.userData.interact = () => (story.has("hidJars") ? takeTool("bar") : flashNote("A crowbar. Nothing here needs prying open."));
  box.userData.interact = () => {
    if (opened) return levyWaits();
    if (!hasOpener) {
      flashNote("Taped shut. You need something sharp.");
      setTask("Find something to cut the tape");
      return;
    }
    opened = true;
    boxTarget = 1;
    flashNote("The tape splits. The smell of formaldehyde.");
    setTask("Levy is at his typewriter");
  };
  const levyWaits = () => flashNote("Levy is waiting at his typewriter. He needs a headline.");

  // the loose floorboard (only when the jars were hidden in chapter 6)
  const board = new THREE.Group();
  const plank = cube(0.9, 0.025, 0.16, std("#6a4a30", { roughness: 0.8 }), 0.45, 0, 0);
  board.add(plank, clickBox(1, 0.1, 0.3));
  board.position.set(1.15, 0.012, -0.95);
  set.add(board);
  const hole = cube(0.88, 0.01, 0.15, std("#0a0705"), 1.6, 0.003, -0.95);
  set.add(hole);
  const floorJars = new THREE.Group();
  for (const x of [-0.18, 0.18]) {
    const j = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 16), new THREE.MeshStandardMaterial({ color: "#d8f0e0", transparent: true, opacity: 0.4, emissive: "#a0d080", emissiveIntensity: 0.4 }));
    j.position.set(x, 0.0, 0);
    j.rotation.z = Math.PI / 2;
    floorJars.add(j);
  }
  floorJars.position.set(1.6, 0.03, -0.95);
  floorJars.add(clickBox(0.7, 0.2, 0.25));
  set.add(floorJars);
  let boardOpen = 0;
  board.userData.interact = () => {
    if (opened) return levyWaits();
    if (!hasOpener) return flashNote("A loose board. It will not come up with bare hands. Something to pry it...");
    opened = true;
    tick(0.12);
    flashNote("The nails screech. Under the floor, wrapped in a coat: the jars.");
    setTask("Levy is at his typewriter");
  };
  floorJars.userData.interact = () => {
    if (!decided) return levyWaits();
    const item = box.userData.evidence;
    if (item) window.dispatchEvent(new CustomEvent("candlelit:found", { detail: item }));
  };

  // ---- the typewriter: Levy's headline ----
  // Levy's page: the typewriter's own sheet of paper, with a canvas we type on
  const sheetCanvas = document.createElement("canvas");
  sheetCanvas.width = 256;
  sheetCanvas.height = 244; // the same shape as the sheet (0.21 x 0.2 m)
  const sheetTex = new THREE.CanvasTexture(sheetCanvas);
  sheetTex.colorSpace = THREE.SRGBColorSpace;
  const sheet = typewriter.children.find((c) => c.geometry?.parameters?.width === 0.21);
  sheet.material = new THREE.MeshStandardMaterial({ map: sheetTex, roughness: 0.9, side: THREE.DoubleSide });
  const drawSheet = (text) => {
    const c = sheetCanvas.getContext("2d");
    c.fillStyle = "#f4efe2";
    c.fillRect(0, 0, 256, 244);
    c.fillStyle = "#1a1410";
    c.font = 'bold 19px "Courier New", monospace';
    text.split("\n").forEach((l, i) => c.fillText(l, 16, 40 + i * 26));
    sheetTex.needsUpdate = true;
  };
  drawSheet("by Steven Levy\n\n");
  let typing = null;
  typewriter.add(clickBox(0.5, 0.3, 0.4, 0.1));
  typewriter.userData.interact = async () => {
    if (!opened) return flashNote("A typewriter, a blank page. Levy has nothing to write yet.");
    if (decided) return;
    decided = true;
    const i = await askChoice("Levy rolls a fresh page into the typewriter: \u201cIf I publish this, the whole world will want a piece. *Do I?*\u201d", ["\u201cPublish it: I FOUND EINSTEIN'S BRAIN.\u201d", "\u201cTear up the notes. Leave him in peace.\u201d"]);
    if (i === 0) {
      story.set("published");
      story.add("science", 1);
      typing = { text: "by Steven Levy\n\nI FOUND\nEINSTEIN'S\nBRAIN\n\nWichita, Kansas -", n: 14 };
      flashNote("Clack, clack, clack. By next month, the whole country will know.");
    } else {
      story.set("toreNotes");
      story.add("respect", 1);
      story.add("secret", 1);
      WICHITA_LINES.splice(6, 2, ...LINES_TORN);
      rustle();
      sheet.visible = false;
      flashNote("He tears the page in two, then in four. The secret holds.");
    }
    setTask("Look at the jars");
  };

  // ---- HIDDEN: Harvey's diary under a false drawer bottom ----
  const drawerParts = cabinet.children.filter((c) => c.userData.interact);
  const dd = drawerParts[story.pick("ch7.diaryDrawer", [0, 1, 2])];
  const falseBottom = new THREE.Group();
  falseBottom.add(cube(0.68, 0.008, 0.36, std("#4a2c1a", { roughness: 0.6 })), clickBox(0.7, 0.04, 0.38));
  falseBottom.position.set(0, -0.06, 0);
  dd.add(falseBottom);
  const diary = new THREE.Group();
  diary.add(cube(0.16, 0.03, 0.22, std("#3a1a14", { roughness: 0.7 })));
  const dl = label("T.S.H.\n1955-", { w: 0.09, h: 0.06, size: 30 });
  dl.rotation.x = -Math.PI / 2;
  dl.position.y = 0.016;
  diary.add(dl, clickBox(0.2, 0.05, 0.26));
  diary.position.set(-0.2, -0.1, 0);
  diary.visible = false;
  dd.add(diary);
  let lifted = 0;
  falseBottom.userData.interact = () => {
    if (lifted) return;
    lifted = 0.001;
    tick(0.05);
    diary.visible = true;
    flashNote("The bottom of the drawer moves. It is not the bottom.");
  };
  diary.userData.interact = () => {
    if (story.has("diary")) return flashNote("Harvey's diary. \u201cI only meant to study it.\u201d");
    story.set("diary");
    story.add("secret", 1);
    flashNote("Harvey's diary. The last line: \u201cI only meant to study it. I never meant to keep it.\u201d");
  };

  // ---- ECHO: newspaper clippings all over the walls ----
  const clippings = new THREE.Group();
  for (let i = 0; i < 16; i++) {
    const c = clipping(i);
    const onNorth = i < 9;
    c.position.set(onNorth ? -2.9 + (i % 9) * 0.42 + Math.sin(i) * 0.06 : 3.41, 1.3 + ((i * 7) % 5) * 0.2, onNorth ? -2.41 : -0.2 + (i - 9) * 0.45);
    if (!onNorth) c.rotation.y = -Math.PI / 2;
    c.rotation.z = Math.sin(i * 3.1) * 0.12;
    clippings.add(c);
  }
  clippings.visible = false;
  set.add(clippings);

  // a pale greenish light INSIDE the box: off until the box is found
  const glow = new THREE.PointLight("#c8ffb0", 0, 3, 2);
  glow.position.set(1.6, 0.35, -1.25);
  glow.castShadow = true;
  glow.shadow.mapSize.set(512, 512);
  set.add(glow);

  // ---- light: warm late afternoon ----
  set.add(createAmbient(0.42, "#d0b890"));
  set.add(createSpot({ from: [0.5, 2.9, 0.5], to: [0.6, 0.4, -1.3], intensity: 22, angle: 0.65 }));
  set.add(createSpot({ from: [5, 2.9, 1], to: [5, 0, 0.5], intensity: 8, angle: 0.9, shadows: false, beam: false }));
  set.add(createMoonlight({ from: [-3, 3, -6], to: [0.5, 0, -0.5], intensity: 0.8, color: "#ffc080" }));

  // ---- first person: where you can walk ----
  scene.userData.noWalk.push({ minX: -1.3, maxX: 0.5, minZ: -2.4, maxZ: -0.9 }, { minX: -3.5, maxX: -2.5, minZ: -2.5, maxZ: -1.0 });

  // INTERACTION 1, gate "box": click the cooler (or the box) -> the cooler slides away,
  // the box rises and its glow lights Harvey and Levy from below.
  const ray = new THREE.Raycaster();
  let open = 0;
  set.onUpdate((time, delta, t, ctx) => {
    if (ctx.gate === "box" && ctx.input.clicked) {
      ray.setFromCamera(ctx.input.pointer, ctx.camera);
      if (ray.intersectObjects([cooler, box], true).length) ctx.resolve("box");
    }
    if (ctx.done("box")) open = Math.min(1, open + delta / 1.8);
    const k = open * open * (3 - 2 * open);
    cooler.position.x = 1.6 + 0.9 * k;
    cooler.rotation.y = -0.35 * k;
    box.position.z = -1.4 + 0.35 * k;
    box.position.y = Math.sin(Math.min(1, open * 1.5) * Math.PI) * 0.06;
    glow.position.z = box.position.z + 0.15;
    // ECHOES (they can change until the chapter starts)
    const hid = story.has("hidJars");
    box.visible = !hid;
    board.visible = hid;
    hole.visible = hid && opened;
    floorJars.visible = hid && opened;
    crowbar.visible = hid && !hasOpener;
    opener.visible = !hid && !hasOpener;
    WICHITA_LINES[4] = hid ? LINE_FLOOR : "Then he walks to a corner of the room, and pulls out a cardboard box marked *Costa Cider*, hidden under a beer cooler.";
    clippings.visible = story.has("labelledEinstein");
    boxJars[1].visible = !story.has("gaveJar");
    if (hid && opened) boardOpen = Math.min(1, boardOpen + delta * 2);
    board.rotation.z = boardOpen * 1.2;
    if (lifted) {
      lifted = Math.min(1, lifted + delta * 2);
      // the false bottom slides aside: the diary appears beneath it
      falseBottom.position.set(lifted * 0.32, -0.06 + lifted * 0.02, 0);
      falseBottom.rotation.z = lifted * 0.08;
    }
    // Levy's headline types itself
    if (typing && typing.n < typing.text.length) {
      typing.n = Math.min(typing.text.length, typing.n + delta * 9);
      drawSheet(typing.text.slice(0, Math.floor(typing.n)));
      if (Math.random() < delta * 12) tick(0.03);
    }
    // the box can only be "looked at" (the clue) once the headline is decided
    if (opened && !decided) box.userData.interact ??= levyWaits;
    if (decided) delete box.userData.interact;
    // the flaps open (first-person puzzle): the tape disappears, the light inside gets stronger
    boxOpen += (boxTarget - boxOpen) * Math.min(1, delta * 2);
    for (const { hinge, side } of flaps) hinge.rotation.z = -side * boxOpen * 2.2;
    tape.visible = boxOpen < 0.05;
    glow.intensity = k * (1.3 + Math.sin(time * 3) * 0.15) * (1 + boxOpen * 0.8);
    // both men flinch when the box comes out
    const jolt = Math.max(0, Math.sin(open * Math.PI)) * 0.6;
    harvey.userData.act = levy.userData.act = { jolt };
  });
  return set;
}
