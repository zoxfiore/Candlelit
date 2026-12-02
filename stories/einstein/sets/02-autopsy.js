// Chapter 2 — Princeton Hospital, the morning of April 18, 1955: the autopsy room, a corridor,
// the morgue and an office.
//
// THE FILM: Harvey begins the autopsy. The wall clock has stopped at 1:15. The X-ray light box
//   flickers on. The surgical lamp swings (a real pendulum) and throws Harvey's shadow across the
//   tiles while he "lifts out the brain" (only shadows, nothing gory). Then the power fails, and
//   Harvey lights a candle and steps out to find the fuses.
// YOUR TURN (first person, a candle in your hand):
//   1. WEIGH THE BRAIN: a balance scale and seven brass weights. Put weights on the pan until it
//      balances (1,230 g = 1000 + 200 + 20 + 10). The beam tips and swings like a real one.
//   2. THE CHOICE: seal the brain in the jar of formalin (history: Harvey keeps it), or carry it to
//      the gurney that takes the body to the crematorium (Einstein's wish: Harvey comes back and
//      takes it anyway, but the story remembers that you tried).
//   3. READ THE REPORT: it appears on the table; reading it ends the chapter.
// HIDDEN: a steel locker with four drawers, in the morgue or by the sink (it changes every game);
//   one drawer has a 3-digit lock. The code is the time on the stopped clock: 1-1-5. Inside: a small
//   jar labelled "Dr. H. Abrams" — Einstein's eyes (his eye doctor really took them).
// CHAPTER 1 ECHOES: if you read his last wish, a line of it comes back at the choice; if you found
//   the letter to his son, Hans Albert waits at the end of the corridor and asks where his father is.

import * as THREE from "three";
import { createSet } from "../../../src/world/set.js";
import { placeModel } from "../../../src/world/models.js";
import { placeCharacter } from "../../../src/characters/cast.js";
import { createAmbient, createHangingLamp } from "../../../src/lights/lamps.js";
import { createCandle } from "../../../src/lights/candle.js";
import { createLayout } from "../../../src/world/layout.js";
import { furnishRoom } from "../../../src/world/furnish.js";
import { canvasTexture } from "../../../src/world/procedural.js";
import { createWallClock, createSink, createLightBox, createFilingCabinet, createJar, createGlassCabinet, createCombinationLock } from "../../../src/world/props2.js";
import { createPapers } from "../../../src/world/props.js";
import { flashNote, setTask } from "../../../src/ui/task.js";
import { askChoice } from "../../../src/ui/choice.js";
import { story } from "../../../src/story/state.js";
import { tick, chime } from "../../../src/audio/synth.js";
import { std, box, label, createBrain, createWeight, createScale, createOpenJar, createEyesJar } from "../../../src/world/kit.js";

// the subtitles of the chapter. The last two lines change with what you did (see "the choice").
export const AUTOPSY_LINES = [
  "A few hours later, at Princeton Hospital, the autopsy begins.",
  "The pathologist on duty is *Thomas Harvey*. He is 42 years old.",
  "On the wall, the clock has stopped at 1:15, the minute Einstein died.",
  "The cause is quickly found: the biggest blood vessel in his body has burst.",
  "But when the autopsy is over, Harvey does something no one asked him to do.",
  "He lifts out Einstein's brain...",
  "...and sets it on the scale. No one is there to stop him.",
  "Then, just before dawn, the power fails. Harvey lights a candle and goes to find the fuses.",
  "The jar is closed and labelled. Harvey *keeps the brain*.",
  "No one stops him. No one even asks.",
];
const LINES_RETURNED = [
  "Harvey comes back, sees the brain on the gurney... and takes it back.",
  "Einstein's body leaves for the fire. *His brain stays.*",
];

const GRAVITY_OVER_LENGTH = 9.81 / 0.9; // g / L : the lamp hangs 0.9 m under the ceiling
const FRICTION = 0.35;
const BRAIN_GRAMS = 1230;
const WEIGHTS = [1000, 500, 200, 100, 20, 10, 5];

/** a steel locker with four small drawers; `locked` (0..3, from the bottom) has a 3-digit lock */
function createLocker(locked) {
  const g = new THREE.Group();
  const steel = std("#9aa0a4", { metalness: 0.75, roughness: 0.4 });
  const W = 0.55, D = 0.45, rows = 4, h = 0.24, H = rows * h + 0.06;
  g.add(box(W, 0.03, D, steel, 0, H, 0));
  for (const x of [-W / 2 + 0.01, W / 2 - 0.01]) g.add(box(0.02, H, D, steel, x, H / 2, 0));
  g.add(box(W, H, 0.02, steel, 0, H / 2, -D / 2 + 0.01));
  const drawers = [];
  for (let i = 0; i < rows; i++) {
    const d = new THREE.Group();
    d.position.set(0, 0.04 + i * h + h / 2, 0);
    d.add(box(W - 0.05, h - 0.02, 0.02, steel, 0, 0, D / 2 - 0.01));
    d.add(box(W - 0.07, 0.012, D - 0.05, steel, 0, -h / 2 + 0.02, 0));
    d.add(box(0.12, 0.018, 0.022, std("#555", { metalness: 1 }), 0, 0.06, D / 2 + 0.01));
    const card = label(`No. ${23 + i}`, { w: 0.07, h: 0.03, size: 34 });
    card.position.set(0.17, 0.06, D / 2 + 0.002);
    d.add(card);
    const state = { d, out: 0, target: 0 };
    if (i === locked) {
      const lock = createCombinationLock("115", () => {
        chime();
        flashNote("Click. 1-1-5: the time on the clock.");
        state.target = 1;
      });
      lock.scale.setScalar(0.55);
      lock.position.set(-0.1, -0.02, D / 2 + 0.012);
      d.add(lock);
      const eyes = createEyesJar();
      eyes.position.set(0, -h / 2 + 0.026, 0.05);
      d.add(eyes);
      let taken = false;
      eyes.userData.interact = () => {
        if (taken) return;
        taken = true;
        story.set("eyesSecret");
        story.add("secret", 1);
        flashNote("“Dr. H. Abrams.” Einstein's eye doctor... These are Einstein's eyes.");
      };
      d.userData.interact = () => {
        if (state.target) return (state.target = 0);
        if (lock.userData.isOpen()) state.target = 1;
        else flashNote("Locked. Three numbers... where have you seen a time today?");
      };
    } else {
      const inside = createPapers(2, { seed: 40 + i, spread: 0.04 });
      inside.position.set(0.05, -h / 2 + 0.03, 0);
      d.add(inside);
      d.userData.interact = () => ((state.target = state.target ? 0 : 1), tick(0.04));
    }
    g.add(d);
    drawers.push(state);
  }
  g.userData.step = (delta) => {
    for (const s of drawers) {
      s.out += (s.target - s.out) * Math.min(1, delta * 6);
      s.d.position.z = s.out * 0.3;
    }
  };
  return g;
}

/** the autopsy report: a typed sheet */
function createReport() {
  const map = canvasTexture(420, 560, (c, w, h) => {
    c.fillStyle = "#efe8d6";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#1e1a16";
    c.font = '20px "Special Elite", "Courier New", monospace';
    c.fillText("PRINCETON HOSPITAL", 30, 50);
    c.fillText("PATHOLOGY - AUTOPSY REPORT", 30, 80);
    c.fillRect(30, 95, w - 60, 2);
    ["EINSTEIN, Albert. Age 76.", "Cause of death: rupture of", "an abdominal aortic aneurysm.", "", "Brain: removed.", "Weight 1,230 g.", "", "T. S. HARVEY, M.D."].forEach((l, i) => c.fillText(l, 30, 140 + i * 34));
  });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.28), new THREE.MeshStandardMaterial({ map, roughness: 0.95, side: THREE.DoubleSide }));
  sheet.rotation.x = -Math.PI / 2;
  sheet.receiveShadow = true;
  return sheet;
}

export function buildAutopsy() {
  const set = createSet({ background: "#040505" });
  const scene = set.scene;
  const H = 3;

  // ---- the hospital floor: autopsy room, a long corridor, the morgue and an office ----
  //   autopsy room (x -3..3) | corridor (x 3..5, full length) | morgue (x 5..9.5, back)
  //                                                           | office (x 5..9.5, front)
  const tiled = { wall: "tiles", floor: "tiles", wallColor: "#a6b0a2", floorColor: "#8a928a", trim: "#5a625a" };
  createLayout(set, {
    height: H,
    rooms: [
      { x0: -3, x1: 3, z0: -2.5, z1: 4.6, ...tiled, lamp: false },
      { x0: 3, x1: 5, z0: -2.5, z1: 4.6, wallColor: "#9aa294", floor: "tiles", floorColor: "#6e746c", lamp: false },
      { x0: 5, x1: 9.5, z0: -2.5, z1: 1.2, ...tiled, theme: "morgue", furnish: furnishRoom, lampColor: "#dff0ff", lampIntensity: 2 },
      { x0: 5, x1: 9.5, z0: 1.2, z1: 4.6, wallColor: "#8a8a78", floorColor: "#6a5a48", theme: "office", furnish: furnishRoom, lampIntensity: 1.8 },
    ],
    doors: [{ x: 3, z: 1.1, door: false }, { x: 5, z: -0.6 }, { x: 5, z: 3.0 }],
    windows: [{ x: 9.5, z: 3.0 }],
  });
  placeModel(set, "door", 4.0, -2.42); // the door at the end of the corridor
  const sign = label("PATHOLOGY");
  sign.scale.setScalar(1.6);
  sign.position.set(4.0, 2.45, -2.42);
  set.add(sign);

  // ---- the autopsy room ----
  placeModel(set, "autopsy-table", -0.4, -0.7, { info: "autopsy" });
  placeModel(set, "metal-cart", -2.0, -1.2, { info: "autopsy" });
  placeModel(set, "instrument-tray", -2.0, -1.2, { y: 0.86 });
  const sink = createSink();
  sink.position.set(-2.72, 0, 1.0);
  sink.rotation.y = Math.PI / 2;
  set.add(sink);
  const clock = createWallClock(1, 15); // stopped at the time of death: also the code of the locker
  clock.position.set(-2.92, 2.25, -0.6);
  clock.rotation.y = Math.PI / 2;
  set.add(clock);
  const xray = createLightBox();
  xray.position.set(-2.93, 1.6, 2.4);
  xray.rotation.y = Math.PI / 2;
  set.add(xray);
  const files = createFilingCabinet();
  files.position.set(0.6, 0, -2.15);
  set.add(files);
  const papers = createPapers(6, { seed: 21, spread: 0.18 });
  papers.position.set(0.6, 1.355, -2.15);
  set.add(papers);
  placeModel(set, "wall-shelf", -1.4, -2.4, { y: 1.75 });
  for (const x of [-1.75, -1.4, -1.05]) {
    const jar = createJar({ glow: 0.05 });
    jar.scale.setScalar(0.75);
    jar.position.set(x, 1.8, -2.3);
    set.add(jar);
  }
  const cabinet = createGlassCabinet();
  cabinet.position.set(2.2, 0, -2.25);
  set.add(cabinet);

  // ---- the work table at the back of the room: the scale, the weights, the jar ----
  const steel = std("#9aa0a4", { metalness: 0.8, roughness: 0.35 });
  const TOP = 0.9, TZ = 3.85; // table height, and the line of things on it
  const table = new THREE.Group();
  table.add(box(1.7, 0.04, 0.7, steel, -1.2, TOP - 0.02, 3.8));
  for (const [x, z] of [[-1.98, 3.5], [-0.42, 3.5], [-1.98, 4.1], [-0.42, 4.1]]) table.add(box(0.04, TOP - 0.04, 0.04, steel, x, (TOP - 0.04) / 2, z));
  table.add(box(1.6, 0.02, 0.6, steel, -1.2, 0.25, 3.8));
  set.add(table);
  const scale = createScale();
  scale.position.set(-1.2, TOP, TZ);
  scale.rotation.y = Math.PI; // its front (the dial) faces you, standing in the room
  set.add(scale);
  const brain = createBrain();
  set.add(brain);
  const jar = createOpenJar();
  jar.position.set(-0.62, TOP, TZ - 0.05);
  set.add(jar);
  const report = createReport();
  report.position.set(-1.0, TOP + 0.002, 3.62);
  report.rotation.z = 0.2;
  report.userData.info = "report"; // the chapter's clue (stories/einstein/evidence.js) is attached to it
  report.visible = false; // it appears once the brain has a place
  set.add(report);
  // the weights wait in two rows on a little wooden tray
  set.add(box(0.36, 0.015, 0.2, std("#5a3a22"), -1.72, TOP + 0.0075, 3.95));
  const weights = WEIGHTS.map((grams, i) => {
    const w = createWeight(grams);
    w.userData.home = new THREE.Vector3(-1.86 + (i % 4) * 0.09, TOP + 0.015, 3.9 + Math.floor(i / 4) * 0.1);
    w.position.copy(w.userData.home);
    w.userData.onPan = false;
    set.add(w);
    return w;
  });

  // ---- the corridor: the gurney that takes the body to the crematorium ----
  const gurney = new THREE.Group();
  gurney.add(box(0.7, 0.08, 1.9, std("#e8ece8", { roughness: 0.8 }), 0, 0.82, 0));
  for (const [x, z] of [[-0.3, -0.85], [0.3, -0.85], [-0.3, 0.85], [0.3, 0.85]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6), steel);
    leg.position.set(x, 0.4, z);
    gurney.add(leg);
  }
  // the body, under a sheet
  const sheet = std("#eef0ec", { roughness: 0.95 });
  // the shape of a body under the sheet: torso and legs, the head, the feet, the sheet draping over the sides
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.1, 8, 20), sheet);
  torso.rotation.x = Math.PI / 2;
  torso.scale.set(1, 1, 0.42); // flattened: lying on its back
  torso.position.set(0, 0.92, 0.12);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), sheet);
  head.scale.set(1, 0.8, 1.15);
  head.position.set(0, 0.94, -0.72);
  const feet = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), sheet);
  feet.scale.set(2.2, 1.4, 0.8);
  feet.position.set(0, 0.99, 0.82);
  const drape = box(0.66, 0.05, 1.86, sheet, 0, 0.88, 0);
  for (const m of [torso, head, feet]) m.castShadow = m.receiveShadow = true;
  gurney.add(drape, torso, head, feet);
  const tag = label("TO: EWING CREMATORIUM\nTRENTON, N.J.", { w: 0.16, h: 0.08, size: 22 });
  tag.position.set(0.36, 0.72, 0.9);
  tag.rotation.y = Math.PI / 2;
  gurney.add(tag);
  gurney.add(new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.1, 2.0), new THREE.MeshBasicMaterial({ visible: false })).translateY(0.55)); // easy to click
  gurney.position.set(4.0, 0, 3.2);
  set.add(gurney);
  // a buzzing ceiling tube light in the corridor
  const tube = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 1.3), new THREE.MeshStandardMaterial({ color: "#f0f4f0", emissive: "#dff0ff", emissiveIntensity: 1.2 }));
  tube.position.set(4.0, H - 0.05, 1);
  set.add(tube);
  const tubeLight = new THREE.PointLight("#d8ecff", 3, 7, 1.6);
  tubeLight.position.set(4.0, H - 0.3, 1);
  set.add(tubeLight);

  // ---- the hidden locker: in the morgue, or by the sink (it changes every game) ----
  const lockerPlace = story.pick("ch2.lockerPlace", [
    { x: 9.18, z: 0.1, ry: -Math.PI / 2 }, // morgue, east wall
    { x: -2.75, z: 3.0, ry: Math.PI / 2 }, // autopsy room, by the sink
  ]);
  const locker = createLocker(story.pick("ch2.lockedDrawer", [0, 1, 2, 3]));
  locker.position.set(lockerPlace.x, 0, lockerPlace.z);
  locker.rotation.y = lockerPlace.ry;
  set.add(locker);

  // ---- the people ----
  const harvey = placeCharacter(set, "harvey-1955", 1.3, -1.0);
  const harveyJar = placeCharacter(set, "harvey-1955-jar", 2.0, 1.4); // the last image: he carries the jar
  harveyJar.visible = false;
  const harveyBack = placeCharacter(set, "harvey-1955", 4.0, 2.0); // he comes back, by the gurney
  harveyBack.visible = false;
  const hans = placeCharacter(set, "hans-albert", 4.0, -1.7); // at the end of the corridor
  hans.visible = false;

  // ---- light ----
  const ambient = set.add(createAmbient(0.28, "#9ab0b0", "#141818"));
  const lamp = set.add(createHangingLamp({ intensity: 15, angle: 0.8 }));
  lamp.position.set(-0.3, H, -0.7);
  lamp.userData.manual = true; // we move it ourselves (physics below)
  const lampBase = lamp.userData.baseIntensity;
  // every electric light of the floor, to cut the power
  const electric = [];
  scene.traverse((o) => o.isLight && !o.isHemisphereLight && o !== lamp.userData.light && o !== tubeLight && electric.push([o, o.intensity]));
  // the candle Harvey lights on the work table when the power fails
  const tableCandle = set.add(createCandle({ intensity: 0.7, shadows: true }));
  tableCandle.position.set(-1.98, TOP, 4.15);
  tableCandle.visible = false;

  // ---- first person: where you can walk ----
  scene.userData.noWalk.push(
    { minX: -1.6, maxX: 0.8, minZ: -1.3, maxZ: -0.1 }, // the autopsy table
    { minX: 3.6, maxX: 4.4, minZ: 2.2, maxZ: 4.2 }, // the gurney
    { minX: -2.15, maxX: -0.25, minZ: 3.35, maxZ: 4.6 }, // the work table
  );

  // ================= YOUR TURN =================
  let camera = null;
  let stage = "weigh"; // weigh -> choose -> report -> done
  let onPan = 0;
  let balancedAt = -1;
  let brainTo = null; // where the brain is flying to: { from, to, t, then }
  const brainSpot = new THREE.Vector3();
  let brainHome = "scale"; // scale | air | jar | gurney
  let returned = false;

  // 1. the weights: click one on the tray -> it goes on the pan; click it on the pan -> back
  const stackOnPan = () => {
    let y = 0.009;
    for (const w of weights.filter((x) => x.userData.onPan).sort((a, b) => b.userData.grams - a.userData.grams)) {
      w.userData.stackY = y;
      y += w.userData.height;
    }
  };
  for (const w of weights) {
    w.userData.interact = () => {
      if (stage !== "weigh") return;
      w.userData.onPan = !w.userData.onPan;
      onPan += w.userData.onPan ? w.userData.grams : -w.userData.grams;
      stackOnPan();
      tick(0.05);
      if (onPan === BRAIN_GRAMS) {
        stage = "choose";
        balancedAt = 0;
        chime();
        flashNote("1,230 grams. The scale is balanced.");
        setTimeout(beginChoice, 1800);
      }
    };
  }

  // 2. the choice
  function beginChoice() {
    setTask("Harvey is gone. Decide: the jar, or the gurney to the crematorium.");
    if (story.has("readWish")) flashNote("His letter comes back to you: “Burn my body, scatter the ashes in secret.”");
    else flashNote("The jar of formalin... or the gurney in the corridor, leaving for the crematorium.");
  }
  const fly = (to, then) => {
    brainTo = { from: brain.position.clone(), to: to.clone(), t: 0, then };
    brainHome = "air";
  };
  const sealJar = () => {
    brainHome = "jar";
    jar.userData.lidOn = 0.001; // the lid starts to move
    jar.userData.tag.visible = true;
    tick(0.08);
  };
  const toJarSpot = new THREE.Vector3(-0.62, TOP + 0.09, TZ - 0.05);
  jar.userData.interact = () => {
    if (stage !== "choose") return;
    stage = "report";
    story.set("brainKept");
    story.add("science", 1);
    fly(toJarSpot, () => {
      sealJar();
      flashNote("The lid closes. The brain belongs to the hospital now.");
      showReport();
    });
  };
  gurney.userData.interact = () => {
    if (stage === "weigh") return flashNote("A body under a white sheet, labelled for the crematorium.");
    if (stage !== "choose") return;
    stage = "report";
    returned = true;
    story.set("triedToReturn");
    story.add("respect", 2);
    AUTOPSY_LINES.splice(8, 2, ...LINES_RETURNED);
    fly(new THREE.Vector3(4.0, 1.07, 3.45), () => {
      brainHome = "gurney";
      flashNote("You lay the brain beside him. Let him go whole.");
      // ... and Harvey comes back
      setTimeout(() => {
        // he walks in at the other end of the gurney, facing you across the body
        harveyBack.position.z = camera && camera.position.z < 3.2 ? 4.4 : 1.7;
        harveyBack.visible = true;
        flashNote("Harvey is back. “That belongs to science.” He takes it.");
        setTimeout(() => fly(toJarSpot, () => {
          sealJar();
          harveyBack.visible = false;
          showReport();
        }), 2200);
      }, 1800);
    });
  };

  // 3. the report appears
  function showReport() {
    report.visible = true;
    setTask("Read the autopsy report");
  }

  // Hans Albert (only if you found the letter to his son in chapter 1)
  let hansAsked = false, hansGone = false; // he stays while you answer, then walks away
  hans.userData.interact = async () => {
    if (hansAsked) return;
    hansAsked = true;
    const i = await askChoice("Hans Albert, his son: “They told me my father is here. *Where is he?*”", ["Tell him the truth about the brain", "Say nothing"]);
    if (i === 0) {
      story.set("toldHans");
      story.add("respect", 1);
      flashNote("He goes pale. “My father wanted nothing kept. Nothing.”");
    } else {
      story.set("silentToHans");
      story.add("secret", 1);
      flashNote("You look away. He walks on, toward the gurney.");
    }
    setTimeout(() => (hansGone = true), 2500);
  };

  // ================= THE FILM =================
  let angle = 0.25; // the lamp: radians, 0 = straight down
  let speed = 0;
  let knocked = false;

  set.onUpdate((time, delta, t, ctx) => {
    camera = ctx.camera;
    const step = (a, b) => THREE.MathUtils.smoothstep(t, a, b);
    const fp = document.body.classList.contains("first-person");

    // the surgical lamp: a real pendulum, knocked when the story reaches "he lifts out the brain"
    speed += (-GRAVITY_OVER_LENGTH * Math.sin(angle) - FRICTION * speed) * delta;
    angle += speed * delta;
    if (ctx.done("lamp") && !knocked) {
      knocked = true;
      speed += 1.8;
    }
    lamp.rotation.z = angle;
    lamp.rotation.x = Math.sin(time * 0.7) * 0.03;

    // the power: it flickers, then fails (and the candle is lit)
    const flick = t > 0.7 && t < 0.735 ? (Math.sin(time * 40) > 0.3 ? 1 : 0.15) : 1;
    const power = t < 0.735 ? flick : 0;
    lamp.userData.baseIntensity = lampBase * power;
    const blink = Math.sin(time * 1.7) > 0.985 ? 0.2 : 1;
    tubeLight.intensity = 3 * blink * power;
    tube.material.emissiveIntensity = 1.2 * blink * power;
    for (const [l, i] of electric) l.intensity = i * power;
    ambient.intensity = 0.28 * (power > 0 ? 1 : 0.35);
    tableCandle.visible = t > 0.745;

    // the X-ray light box comes on with "the cause is quickly found"
    xray.children[1].material.emissiveIntensity = (t > 0.3 ? 0.9 : 0.05) * (power > 0 ? 1 : 0);

    // the people: Harvey works, then leaves when the power fails, and comes back with the jar at the end
    harvey.visible = t < 0.74;
    harvey.userData.act = { jolt: step(0.55, 0.58) * (1 - step(0.58, 0.62)) };
    harveyJar.visible = t > 0.86 && stage !== "weigh";
    hans.visible = story.has("letterToSon") && fp && !hansGone;

    // the brain: on the scale (left pan) until it goes somewhere else
    const left = scale.userData.pans[0].pan;
    const moving = scale.userData.step(delta);
    const diff = brainHome === "scale" ? onPan - BRAIN_GRAMS : onPan; // the brain gone: the weights win
    // the heavier side goes down (the weights hang from the beam's +x end)
    scale.userData.target = -THREE.MathUtils.clamp(diff / 500, -1, 1) * 0.22;
    left.getWorldPosition(brainSpot);
    if (brainHome === "scale") brain.position.set(brainSpot.x, brainSpot.y + 0.068, brainSpot.z);
    brain.visible = t > 0.55 || stage !== "weigh"; // it appears when Harvey "lifts it out"
    // the weights sit on the right pan, stacked, and swing with it
    const right = scale.userData.pans[1].pan;
    const rp = right.getWorldPosition(new THREE.Vector3());
    for (const w of weights) {
      const goal = w.userData.onPan ? new THREE.Vector3(rp.x, rp.y + 0.009 + w.userData.stackY, rp.z) : w.userData.home;
      w.position.lerp(goal, 1 - Math.exp(-14 * delta));
    }
    // the brain flies in an arc to its new place
    if (brainTo) {
      brainTo.t = Math.min(1, brainTo.t + delta / 1.1);
      const k = brainTo.t * brainTo.t * (3 - 2 * brainTo.t);
      brain.position.lerpVectors(brainTo.from, brainTo.to, k);
      brain.position.y += Math.sin(k * Math.PI) * 0.25;
      if (brainTo.t >= 1) {
        const then = brainTo.then;
        brainTo = null;
        then?.();
      }
    }
    // the lid of the jar swings over and closes
    if (jar.userData.lidOn) {
      jar.userData.lidOn = Math.min(1, jar.userData.lidOn + delta * 1.5);
      const k = jar.userData.lidOn;
      jar.userData.lid.position.set(-0.2 * (1 - k), 0.0125 + 0.27 * k + Math.sin(k * Math.PI) * 0.12, 0.02 * (1 - k));
    }
    locker.userData.step(delta);
    if (moving > 0.6 && fp && stage === "weigh" && Math.random() < delta * 3) tick(0.015); // the beam creaks
  });
  return set;
}
