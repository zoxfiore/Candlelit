// BRANCH CHAPTER (replaces chapter 6 when Hans Albert said NO in chapter 3) — "The Court".
// Trenton, New Jersey, 1960. It never happened... but it could have: the family takes Harvey to court.
// A wood-panelled courtroom, and the clerk's room where the exhibits are kept.
//
// THE FILM: the family on one side, Harvey (with a jar) on the other, the judge high up against the
//   window, a silhouette. "Who owns a dead man's brain?" Then the court calls a witness: you.
// YOUR TURN (first person, candle):
//   1. THE EXHIBIT: in the clerk's room, three folders on the table. Take ONE to court (click another
//      to swap). The letter to Hans Albert is there only if you found it in chapter 1.
//   2. THE TESTIMONY (choice): at the witness stand, the judge asks if Harvey had the family's
//      permission. Your answer, and the exhibit you bring, decide the verdict.
//   3. Read the verdict on the judge's bench: the chapter ends (history goes on: Harvey has already
//      left Princeton with the jars).

import * as THREE from "three";
import { createSet } from "../../../src/world/set.js";
import { placeModel } from "../../../src/world/models.js";
import { placeCharacter } from "../../../src/characters/cast.js";
import { createCutout } from "../../../src/characters/cutout.js";
import { createAmbient, createSpot, createMoonlight } from "../../../src/lights/lamps.js";
import { createLayout } from "../../../src/world/layout.js";
import { furnishRoom } from "../../../src/world/furnish.js";
import { createBench } from "../../../src/world/props2.js";
import { createPapers } from "../../../src/world/props.js";
import { canvasTexture } from "../../../src/world/procedural.js";
import { getImage } from "../../../src/assets/loader.js";
import { flashNote, setTask } from "../../../src/ui/task.js";
import { askChoice } from "../../../src/ui/choice.js";
import { story } from "../../../src/story/state.js";
import { tick, chime } from "../../../src/audio/synth.js";
import { std, box, label, clickBox, createMotions } from "../../../src/world/kit.js";

export const COURT_LINES = [
  "Hans Albert said no. Harvey kept the brain anyway.",
  "In 1960, the family takes Dr. Thomas Harvey *to court*.",
  "The question is simple, and no law has ever answered it:",
  "*Who owns a dead man's brain?*",
  "Harvey says he kept it for science. The family says he stole it.",
  "Then the court calls one more witness. *You.*",
  "The judge reads the verdict.",
  "But when the officers come for the jars, Harvey's office is empty. He has already left Princeton.",
];
const VERDICT = {
  family: "The verdict: the brain belongs to the family, and must be *returned*.",
  harvey: "The verdict: the brain may be kept, *for science only*.",
};

/** a cardboard folder with a title on it */
function folder(title, color) {
  const g = new THREE.Group();
  g.add(box(0.24, 0.012, 0.31, std(color, { roughness: 0.9 })));
  const l = label(title, { w: 0.2, h: 0.06, size: 22 });
  l.rotation.x = -Math.PI / 2;
  l.position.set(0, 0.007, -0.06);
  g.add(l, clickBox(0.3, 0.08, 0.36));
  return g;
}

/** the verdict: a typed sheet */
function verdictSheet() {
  const map = canvasTexture(420, 560, (c, w) => {
    c.fillStyle = "#efe8d6";
    c.fillRect(0, 0, w, 560);
    c.fillStyle = "#1e1a16";
    c.font = '22px "Special Elite", monospace';
    c.fillText("SUPERIOR COURT", 30, 60);
    c.fillText("OF NEW JERSEY", 30, 90);
    c.fillRect(30, 108, w - 60, 2);
    c.fillText("EINSTEIN v. HARVEY", 30, 160);
    c.fillText("1960", 30, 196);
  });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.28), new THREE.MeshStandardMaterial({ map, roughness: 0.95, side: THREE.DoubleSide }));
  sheet.rotation.x = -Math.PI / 2;
  return sheet;
}

export function buildCourt() {
  const set = createSet({ background: "#050404" });
  const scene = set.scene;
  const H = 4;
  const wood = "#6a4428";
  createLayout(set, {
    height: H,
    rooms: [
      { x0: -4, x1: 4, z0: -3, z1: 5.5, wallColor: "#7a5a3c", floorColor: "#5a3a24", trim: "#3a2414", lamp: false },
      { x0: 4, x1: 7.5, z0: -3, z1: 1, wallColor: "#8a7a62", floorColor: "#4a3626", theme: "office", furnish: furnishRoom, lampIntensity: 1.4 },
    ],
    doors: [{ x: 4, z: -0.6 }],
    windows: [{ x: -4, z: -1.2 }, { x: -4, z: 2.4 }],
    sky: "#c0d0e0",
  });

  // ---- the courtroom ----
  const woodM = std(wood, { roughness: 0.55 });
  const dark = std("#3a2416", { roughness: 0.5 });
  // the judge's bench, raised, and the tall chair behind it
  set.add(box(2.8, 1.2, 0.9, woodM, 0, 0.6, -2.3));
  set.add(box(2.9, 0.06, 1.0, dark, 0, 1.23, -2.3));
  set.add(box(3.4, 0.25, 1.6, dark, 0, 0.125, -2.5)); // the step
  set.add(box(0.7, 1.4, 0.12, std("#4a1a14", { roughness: 0.8 }), 0, 1.95, -2.9)); // the chair back
  const seal = label("IN GOD WE TRUST", { w: 1.2, h: 0.14, size: 28 });
  seal.position.set(0, 3.2, -2.97);
  set.add(seal);
  // the gavel
  const gavel = new THREE.Group();
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 14), dark);
  head.rotation.z = Math.PI / 2;
  const handle = box(0.018, 0.018, 0.22, woodM, 0, 0, 0.1);
  gavel.add(head, handle);
  gavel.position.set(0.7, 1.31, -2.1);
  set.add(gavel);
  // the witness stand
  set.add(box(1.0, 1.05, 0.08, woodM, 2.4, 0.525, -0.95));
  set.add(box(0.08, 1.05, 0.9, woodM, 1.94, 0.525, -1.4));
  set.add(box(1.1, 0.25, 1.0, dark, 2.4, 0.125, -1.45));
  const stand = clickBox(1.2, 1.4, 1.1, 0.7);
  stand.position.set(2.4, 0, -1.4);
  set.add(stand);
  // the two tables, the rail, the benches for the public
  placeModel(set, "table", -1.6, 0.4, { scale: 0.85 });
  placeModel(set, "table", 1.6, 0.4, { scale: 0.85 });
  const p1 = createPapers(4, { seed: 91, spread: 0.12 });
  p1.position.set(-1.6, 0.66, 0.4);
  set.add(p1);
  set.add(box(7.6, 0.9, 0.06, woodM, 0, 0.45, 1.7));
  for (const z of [2.6, 3.6, 4.6]) for (const x of [-2.2, 2.2]) {
    const b = createBench(2.6);
    b.position.set(x, 0, z);
    set.add(b);
  }

  // ---- the people ----
  placeCharacter(set, "hans-albert", -1.6, 1.0);
  placeCharacter(set, "harvey-1960-jar", 1.6, 1.0);
  // the judge: a dark silhouette against the light of the window
  const judge = createCutout(getImage("krauss"), 1.62, { info: null, glow: 0 });
  judge.material.color.set("#0d0a08");
  judge.position.set(0, 1.26, -2.7);
  set.add(judge);

  // ---- YOUR TURN ----
  const motions = createMotions();
  const exhibits = [
    { id: "report", name: "the autopsy report", title: "AUTOPSY REPORT", color: "#c8b088", note: "The autopsy report: “Brain: removed. Retained for study.”" },
    { id: "paper", name: "the morning paper", title: "THE MORNING PAPER", color: "#b8b8a8", note: "The newspaper: the family learned it like everyone else." },
    story.has("letterToSon")
      ? { id: "son", name: "Einstein's letter to Hans Albert", title: "LETTER TO HANS ALBERT", color: "#d8c8a0", note: "Einstein's own words to his son: “When they come to ask, say no.”" }
      : { id: "memo", name: "the hospital memo", title: "HOSPITAL MEMO", color: "#a8b8c0", note: "A hospital memo: “Dr. Harvey is authorised to retain tissue.”" },
  ];
  let carried = null, testified = false, verdictReady = false;
  const folders = exhibits.map((e, i) => {
    const f = folder(e.title, e.color);
    f.userData.home = new THREE.Vector3(5.2 + i * 0.36, 0.8, -2.2);
    f.position.copy(f.userData.home);
    f.rotation.y = (i - 1) * 0.08;
    set.add(f);
    f.userData.interact = () => {
      if (testified) return;
      if (carried === e) return flashNote("You already hold this one.");
      if (carried) {
        const old = folders[exhibits.indexOf(carried)];
        old.visible = true;
        motions.fly(old, old.userData.home, { time: 0.6, arc: 0.2 });
      }
      carried = e;
      f.visible = false;
      tick(0.03);
      flashNote(`${e.note} You take it.`);
      setTask("Go to the witness stand");
    };
    return f;
  });
  stand.userData.interact = async () => {
    if (testified) return;
    if (!carried) return flashNote("The clerk shakes his head: “Bring your exhibit first. The clerk's room, next door.”");
    testified = true;
    const i = await askChoice("The judge leans forward: “*Did Dr. Harvey have the family's permission?*”", ["“No. Hans Albert said no.”", "“He did it for science. Science needed it.”"]);
    const forFamily = i === 0;
    story.set(forFamily ? "testifiedFamily" : "testifiedHarvey");
    story.add(forFamily ? "respect" : "science", 2);
    // the verdict: your testimony decides, unless your own exhibit contradicts it (the memo says
    // Harvey was allowed to keep tissue); Einstein's letter to his son weighs more than anything
    const verdictFamily = forFamily && carried.id !== "memo";
    if (carried.id === "son") story.add("respect", 1);
    COURT_LINES[6] = verdictFamily ? VERDICT.family : VERDICT.harvey;
    flashNote(`You show the court ${carried.name}. A murmur runs through the room.`);
    setTimeout(() => {
      bang = 1;
      tick(0.25);
      setTimeout(() => tick(0.25), 300);
      verdictReady = true;
      setTask("Read the verdict, on the judge's bench");
    }, 2200);
  };
  const verdict = verdictSheet();
  verdict.position.set(-0.4, 1.265, -2.1);
  verdict.userData.info = "verdict"; // the chapter's clue
  verdict.visible = false;
  set.add(verdict);

  // ---- light: daylight through the tall windows, a lamp over the bench ----
  set.add(createAmbient(0.4, "#d8c8b0", "#1a120c"));
  set.add(createMoonlight({ from: [-9, 5, 0.5], to: [0, 0, 0], intensity: 1.2, color: "#e8e0d0" }));
  set.add(createSpot({ from: [0, 3.8, -0.8], to: [0, 1.2, -2.3], intensity: 16, angle: 0.6 }));
  set.add(createSpot({ from: [2.4, 3.8, 0.2], to: [2.4, 1, -1.4], intensity: 10, angle: 0.4, shadows: false }));

  scene.userData.noWalk.push(
    { minX: -1.8, maxX: 1.8, minZ: -3, maxZ: -1.6 }, // the bench
    { minX: 1.85, maxX: 3, minZ: -1.95, maxZ: -0.85 }, // the witness stand
    { minX: -2.4, maxX: -0.8, minZ: 0, maxZ: 0.8 }, { minX: 0.8, maxX: 2.4, minZ: 0, maxZ: 0.8 }, // tables
    { minX: -3.6, maxX: -0.8, minZ: 2.3, maxZ: 4.9 }, { minX: 0.8, maxX: 3.6, minZ: 2.3, maxZ: 4.9 }, // benches
  );

  let bang = 0, seen = false;
  set.onUpdate((time, delta, t) => {
    if (!seen && t > 0.05) {
      seen = true;
      story.set("sawCourt");
    }
    motions.update(delta);
    bang = Math.max(0, bang - delta * 2);
    gavel.rotation.z = -Math.sin(bang * Math.PI * 2) * 0.6;
    gavel.position.y = 1.31 + Math.max(0, Math.sin(bang * Math.PI * 2)) * 0.08;
    // the film: the gavel falls at "the judge reads the verdict"
    if (!testified && t > 0.76 && t < 0.78 && bang === 0) bang = 1;
    verdict.visible = verdictReady;
  });
  return set;
}
