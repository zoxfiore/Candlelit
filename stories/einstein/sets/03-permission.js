// Chapter 3 — Princeton, April 1955: Einstein's son, Hans Albert, learns the truth from the newspapers.
// A sitting room, a dining room and a hallway.
//
// THE FILM: Hans Albert reads the paper, tears it, and the telephone rings: it is Harvey.
// YOUR TURN (first person, candle):
//   1. THE TORN PAPER (puzzle): four pieces of the front page lie on the dining table, turned every
//      which way. Click a piece to turn it a quarter turn; when all four are right, they slide together.
//   2. THE TELEPHONE (choice): Hans Albert asks YOU what to answer Harvey.
//      "Yes, but only for science" (what really happened) / "No. Give him back." (-> chapter 6 becomes
//      "The Court").
//   3. Read the front page: the chapter ends.
// HIDDEN: three coats hang in the hallway; in the pocket of one of them (it changes every game), a
//   scrap of paper: "Delaware River, at dawn. Tell no one." (where the ashes went).
// ECHO OF CHAPTER 2: if you told Hans Albert the truth at the hospital, he is not reading quietly:
//   he waits in the hallway by the telephone, and he knows who you are.

import * as THREE from "three";
import { createSet } from "../../../src/world/set.js";
import { placeModel } from "../../../src/world/models.js";
import { placeCharacter } from "../../../src/characters/cast.js";
import { placePicture } from "../../../src/characters/pictures.js";
import { createCandle } from "../../../src/lights/candle.js";
import { createAmbient, createSpot } from "../../../src/lights/lamps.js";
import { createLayout } from "../../../src/world/layout.js";
import { furnishRoom } from "../../../src/world/furnish.js";
import { createRug, createClock, createStandingLamp } from "../../../src/world/props.js";
import { getImage } from "../../../src/assets/loader.js";
import { ring, tick, chime } from "../../../src/audio/synth.js";
import { flashNote, setTask } from "../../../src/ui/task.js";
import { askChoice } from "../../../src/ui/choice.js";
import { story } from "../../../src/story/state.js";
import { std, clickBox } from "../../../src/world/kit.js";

export const PERMISSION_LINES = [
  "That same afternoon, Einstein's body is cremated, and his ashes are scattered in secret.",
  "But his brain is not with them.",
  "A few days later, the family learns the truth... from the newspapers.",
  "Hans Albert, Einstein's son, reads it twice. Then he *tears the page*.",
  "That evening, the telephone rings. It is *Harvey*.",
  "He wants the family's blessing, to study the brain.",
  "What does a son answer, to a man who already has his father's brain?",
  "Hans Albert agrees, reluctantly, on one condition: the brain can only be used *for science*.",
  "His permission changes nothing. It only comes too late.",
];
const LINES_REFUSED = ["Hans Albert says *no*. Give my father back.", "Harvey keeps the brain anyway. The family calls a lawyer."];

/** a coat hanging on a hook */
function createCoat(color) {
  const g = new THREE.Group();
  const cloth = std(color, { roughness: 0.95 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.62, 6, 16), cloth);
  body.scale.z = 0.42;
  body.position.y = -0.48;
  const shoulders = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.21, 0.12, 16), cloth);
  shoulders.scale.z = 0.5;
  shoulders.position.y = -0.1;
  const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.1, 6), std("#8a6a3a", { metalness: 0.8 }));
  hook.rotation.x = Math.PI / 2;
  hook.position.z = -0.05;
  for (const m of [body, shoulders]) m.castShadow = m.receiveShadow = true;
  g.add(body, shoulders, hook, clickBox(0.42, 0.95, 0.25, -0.45));
  return g;
}

/** the front page, torn in four: each piece shows its quarter of the newspaper picture */
function createTornPaper(texture, onSolved) {
  const g = new THREE.Group();
  const img = texture.image;
  const W = 0.46, H = (W * img.height) / img.width;
  const pieces = [];
  [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([cx, cy], i) => {
    const geo = new THREE.PlaneGeometry(W / 2, H / 2);
    const uv = geo.attributes.uv;
    // its quarter of the picture (cx: 0 left / 1 right, cy: 0 top / 1 bottom)
    for (let k = 0; k < uv.count; k++) uv.setXY(k, (cx + uv.getX(k)) / 2, (1 - cy + uv.getY(k)) / 2);
    const piece = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: texture, roughness: 0.9, side: THREE.DoubleSide }));
    piece.rotation.x = -Math.PI / 2;
    piece.receiveShadow = true;
    const holder = new THREE.Group();
    holder.add(piece);
    // where it belongs (assembled), and where it lies now (scattered, turned)
    holder.userData.home = new THREE.Vector3((cx - 0.5) * (W / 2), 0.002 + i * 0.0005, (cy - 0.5) * (H / 2));
    holder.userData.scatter = new THREE.Vector3((cx - 0.5) * 0.42 + (i % 2 ? 0.04 : -0.03), 0.002 + i * 0.0005, (cy - 0.5) * 0.36 + (i < 2 ? -0.03 : 0.05));
    holder.userData.turns = [1, 2, 3, 1][i]; // quarter turns away from right
    holder.userData.spin = holder.userData.turns * (Math.PI / 2);
    holder.position.copy(holder.userData.scatter);
    holder.add(clickBox(0.2, 0.03, 0.2));
    holder.userData.interact = () => {
      if (g.userData.solved) return;
      holder.userData.turns = (holder.userData.turns + 1) % 4;
      tick(0.04);
      if (pieces.every((p) => p.userData.turns === 0)) {
        g.userData.solved = true;
        chime();
        for (const p of pieces) delete p.userData.interact;
        onSolved();
      }
    };
    g.add(holder);
    pieces.push(holder);
  });
  g.userData.solved = false;
  g.userData.step = (delta) => {
    for (const p of pieces) {
      const goalSpin = p.userData.turns * (Math.PI / 2);
      // always turn forward (a quarter turn), never spin back the long way
      if (p.userData.spin > goalSpin + 0.001) p.userData.spin -= Math.PI * 2;
      p.userData.spin += (goalSpin - p.userData.spin) * Math.min(1, delta * 10);
      p.rotation.y = -p.userData.spin;
      p.position.lerp(g.userData.solved ? p.userData.home : p.userData.scatter, Math.min(1, delta * 4));
    }
  };
  return g;
}

export function buildPermission() {
  const set = createSet({ background: "#050505" });
  createLayout(set, {
    rooms: [
      { x0: -3, x1: 3, z0: -2.5, z1: 4.8, wallColor: "#646a58", floorColor: "#5a3a26", lampIntensity: 1.2 },
      { x0: 3, x1: 7, z0: -2.5, z1: 1.5, wallColor: "#5e5a48", floorColor: "#5a3a26", theme: "dining", furnish: furnishRoom },
      { x0: 3, x1: 5, z0: 1.5, z1: 4.8, wallColor: "#585446", floorColor: "#4a3222", theme: "hall", furnish: furnishRoom },
      { x0: -6.5, x1: -3, z0: -2.5, z1: 1.5, wallColor: "#5a5e6a", floorColor: "#5a3a26", theme: "home", furnish: furnishRoom },
    ],
    // the film's "telephone" shot looks into the hall from the sitting room: an archway in that wall
    // (it stops before the coats), and no door leaf at the hall's other entrance (its open leaf stood
    // in front of the telephone). Without them the camera stared at a blank wall for a fifth of the chapter.
    doors: [{ x: 3, z: -0.5 }, { x: 4, z: 1.5, door: false }, { x: -3, z: 0.0 }, { x: 3, z: 2.0, width: 0.9, door: false }],
    windows: [{ x: -1.6, z: -2.5 }, { x: 7, z: -0.5 }, { x: -6.5, z: -0.5 }],
  });

  placeModel(set, "bookshelf", 1.8, -2.25, { scale: 0.85 });
  placeModel(set, "table", 0.8, -0.6, { scale: 0.75 });
  placeModel(set, "telephone", 1.1, -0.6, { y: 0.585 }); // (in the film)
  const filmPaper = placePicture(set, "newspaper", 0.6, 0.585, -0.7, { height: 0.6, rotationY: 0.25, info: "newspaperFilm" });
  const phone = placeModel(set, "telephone", 4.7, 3.15, { y: 0.82, rotationY: -Math.PI / 2, info: "telephone" });
  placeModel(set, "sofa", -1.6, 1.8, { rotationY: Math.PI / 2 });
  const rug = createRug(2.4, 1.8);
  rug.position.set(0, 0, 0.6);
  set.add(rug);
  const clock = createClock();
  clock.position.set(-2.75, 0, -1.4);
  clock.rotation.y = Math.PI / 2;
  set.add(clock);
  const lamp = createStandingLamp({ intensity: 1.6 });
  lamp.position.set(-2.4, 0, 3.2);
  lamp.userData.light.castShadow = false;
  set.add(lamp);

  // ---- the torn front page, on the dining table ----
  const torn = createTornPaper(getImage("newspaper"), () => {
    flashNote("“EINSTEIN'S BRAIN KEPT FOR STUDY.” The phone starts to ring.");
    setTask("Answer the telephone, in the hallway");
    ringing = true;
  });
  torn.position.set(5.0, 0.776, -0.5);
  torn.userData.info = "newspaper"; // the chapter's clue is attached to it
  set.add(torn);

  // ---- the three coats in the hallway: one has a scrap of paper in its pocket ----
  const coats = ["#2a2a36", "#4a3a28", "#33402e"].map((color, i) => {
    const coat = createCoat(color);
    coat.position.set(3.08, 1.72, 2.7 + i * 0.75);
    coat.rotation.y = Math.PI / 2; // hanging against the west wall of the hall, facing you
    set.add(coat);
    return coat;
  });
  const pocket = story.pick("ch3.coat", [0, 1, 2]);
  let sway = [0, 0, 0];
  coats.forEach((coat, i) => {
    coat.userData.interact = () => {
      sway[i] = 1;
      tick(0.02);
      if (i !== pocket) return flashNote(["Empty pockets.", "A bus ticket. Nothing else.", "A handkerchief, folded."][i]);
      if (story.has("ashesScrap")) return flashNote("The pocket where you found the scrap.");
      story.set("ashesScrap");
      story.add("secret", 1);
      flashNote("In the pocket, a scrap of paper: “Delaware River, at dawn. Tell no one.”");
    };
  });

  // ---- the people ----
  const hans = placeCharacter(set, "hans-albert", -0.8, -1.2);

  set.add(createAmbient(0.32));
  const candle = set.add(createCandle({ intensity: 2.5 }));
  candle.position.set(0.35, 0.585, -0.45);
  set.add(createSpot({ from: [0.5, 2.9, 0.8], to: [-0.4, 0.8, -1], intensity: 14, angle: 0.6 }));
  set.scene.userData.noWalk.push({ minX: 0.2, maxX: 1.4, minZ: -1.1, maxZ: -0.1 });

  // ---- the telephone: Hans Albert asks you what to answer ----
  let ringing = false, answered = false, nextRing = 0;
  phone.userData.interact = async () => {
    if (answered) return;
    if (!ringing) return flashNote("A black telephone. Silent, for now.");
    answered = true;
    const told = story.has("toldHans");
    const question = told
      ? "Hans Albert grips the receiver and looks at you: “You told me the truth at the hospital. *So tell me now: what do I answer him?*”"
      : "Harvey's voice: “I would like the family's blessing, to study the brain.” Hans Albert covers the phone: “*What do I say?*”";
    const i = await askChoice(question, ["“Yes, but only for science.”", "“No. Give my father back.”"]);
    if (i === 0) {
      story.set("permissionYes");
      story.add("science", 1);
      flashNote("“For science. Only for science.” He hangs up, very slowly.");
    } else {
      story.set("refusedPermission");
      story.add("respect", 2);
      PERMISSION_LINES.splice(7, 2, ...LINES_REFUSED);
      flashNote("“No.” A long silence on the line. Then: click.");
    }
    setTask("Read the front page");
  };

  set.onUpdate((time, delta, t, ctx) => {
    const fp = document.body.classList.contains("first-person");
    if (fp && ringing && !answered && time > nextRing) {
      ring();
      nextRing = time + 3;
    }
    phone.rotation.z = fp && ringing && !answered && time % 3 < 1 ? Math.sin(time * 60) * 0.02 : 0;
    torn.userData.step(delta);
    // before the phone is answered, the page cannot be "read" (taken as the clue)
    if (answered) delete torn.userData.interact;
    else torn.userData.interact ??= () => flashNote(torn.userData.solved ? "The telephone is ringing..." : "Torn in four. Turn the pieces until they fit.");
    // the coats sway when you touch them
    coats.forEach((c, i) => {
      sway[i] = Math.max(0, sway[i] - delta * 0.8);
      c.rotation.z = Math.sin(time * 6) * 0.08 * sway[i];
    });
    // the film: he tears the page at "he tears the page"
    filmPaper.visible = t < 0.38 || fp;
    filmPaper.scale.x = t > 0.33 && t < 0.38 ? 1 - (t - 0.33) * 8 : 1;
    // ECHO: if you told him the truth at the hospital, he waits by the phone in the hallway
    const angry = story.has("toldHans") && t > 0.68;
    hans.position.set(angry ? 4.2 : -0.8, 0, angry ? 2.5 : -1.2);
    hans.userData.act = { jolt: angry && ringing && !answered ? Math.abs(Math.sin(time * 2)) * 0.5 : 0 };
  });
  return set;
}
