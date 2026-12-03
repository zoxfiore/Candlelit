// Chapter 1 — Einstein's house, 112 Mercer Street, Princeton. Night.
//
// A real house now: the study (where the film happens) and, through a doorway, the living room,
// with walls on every side, a ceiling, windows onto the night, and many things to look at and use.
//
// THE FILM: Einstein walks into his study, the equations write themselves on the board, then he
//   dies: the desk candle goes out, a wisp of smoke, only the moonlight is left.
// THE SEARCH (first person, a candle in your hand): he hid two letters in the house, his last wish
//   and a letter to his son: his wish in the top drawer of the study's chest of drawers, the letter
//   behind a book of the living-room shelf (always the same places, for the demo). The first one you
//   find ends the chapter; the story remembers which one it was.
// Also to use: drawers, the globe, the blackboard, the radio, the violin, the lamps, the books.

import * as THREE from "three";
import { createSet } from "../../../src/world/set.js";
import { placeModel, placeWindow } from "../../../src/world/models.js";
import { placeCharacter } from "../../../src/characters/cast.js";
import { createCandle } from "../../../src/lights/candle.js";
import { createAmbient, createMoonlight } from "../../../src/lights/lamps.js";
import { getImage, getTexture } from "../../../src/assets/loader.js";
import { createLayout } from "../../../src/world/layout.js";
import { furnishRoom } from "../../../src/world/furnish.js";
import { canvasTexture } from "../../../src/world/procedural.js";
import { createLetter3D } from "../../../src/world/letter3d.js";
import { story } from "../../../src/story/state.js";
import { flashNote } from "../../../src/ui/task.js";
import {
  createBooks, createPapers, createPipe, createViolin, createClock, createRadio, createGlobe,
  createDrawers, createChalkboard, createRug, createFrame, createStandingLamp, createMusicStand,
} from "../../../src/world/props.js";

const RADIO_NEWS =
  "This is the news. Professor Albert Einstein, the scientist whose theories changed our understanding of the universe, " +
  "died early this morning at Princeton Hospital. He was seventy-six.";

/** a painted landscape for a frame (sky, hills, a lake) */
function painting() {
  return canvasTexture(320, 240, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#c89a5a");
    sky.addColorStop(0.55, "#e8c88a");
    sky.addColorStop(1, "#4a5a3a");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#5a6a44";
    g.beginPath();
    g.moveTo(0, 150);
    g.quadraticCurveTo(90, 100, 170, 140);
    g.quadraticCurveTo(250, 110, w, 135);
    g.lineTo(w, h);
    g.lineTo(0, h);
    g.fill();
    g.fillStyle = "#6a8a9a";
    g.fillRect(40, 175, 200, 22);
  });
}

export function buildStudy() {
  const set = createSet({ background: "#050404", dust: { count: 420, size: [12, 3, 7] } });
  const scene = set.scene;

  // ---------------- the house: 5 rooms ----------------
  //   bedroom (west) | study (where the film happens) | living room (east)
  //                                                   | hallway | kitchen      (an L around the study)
  createLayout(set, {
    rooms: [
      { x0: -3.5, x1: 3.5, z0: -2.5, z1: 5.2, wallColor: "#8a725c", floorColor: "#8a5a3c", lamp: false }, // study: candle-lit
      { x0: 3.5, x1: 9, z0: -2.5, z1: 2.0, wallColor: "#7a6a58", floorColor: "#7a5038", lampIntensity: 1.6 }, // living room
      { x0: 3.5, x1: 5.5, z0: 2.0, z1: 5.2, wallColor: "#6e6450", floorColor: "#6a4a32", theme: "hall", furnish: furnishRoom },
      { x0: 5.5, x1: 9, z0: 2.0, z1: 5.2, wallColor: "#8a8a70", floor: "tiles", floorColor: "#9a9a8a", theme: "kitchen", furnish: furnishRoom },
      { x0: -7, x1: -3.5, z0: 1.8, z1: 5.2, wallColor: "#6a6a7a", floorColor: "#7a5038", theme: "bedroom", furnish: furnishRoom, lampIntensity: 1.4 },
    ],
    doors: [{ x: 3.5, z: 1.1 }, { x: 4.5, z: 2.0 }, { x: 5.5, z: 3.6 }, { x: -3.5, z: 3.9 }],
    windows: [{ x: -3.5, z: -0.4 }, { x: 9, z: 0.5 }, { x: 9, z: 3.6 }, { x: -7, z: 3.5 }],
  });
  placeModel(set, "door", 1.6, 5.12, { rotationY: Math.PI }); // the front door

  // ---------------- the study ----------------
  placeModel(set, "bookshelf", -2.2, -2.25);
  placeModel(set, "bookshelf", -3.2, -1.6, { rotationY: Math.PI / 2 });
  placeModel(set, "desk", -1.2, -0.9);
  placeModel(set, "chair", -1.0, -1.6);
  const board = createChalkboard();
  board.position.set(1.3, 1.6, -2.4);
  set.add(board);
  placeModel(set, "wall-shelf", 2.9, -2.4, { y: 1.75 });
  const shelfBooks = createBooks(0.7, { seed: 4, maxHeight: 0.26 });
  shelfBooks.position.set(2.9, 1.8, -2.3);
  set.add(shelfBooks);
  // piles of books and papers everywhere: Einstein's study was famously untidy
  for (const [x, z, s] of [[-2.9, 0.4, 3], [-2.6, 3.6, 5], [2.9, 0.6, 7], [0.4, -2.1, 8]]) {
    const pile = createBooks(0.24, { seed: s, maxHeight: 0.22 });
    pile.rotation.set(0, s, Math.PI / 2);
    pile.position.set(x, 0.12, z);
    set.add(pile);
  }
  for (const [x, y, z, n, seed] of [[-1.6, 0.785, -1.05, 9, 1], [-0.55, 0.785, -0.65, 5, 2], [1.9, 0.005, -1.7, 6, 3], [-2.4, 0.005, 1.2, 4, 4]]) {
    const p = createPapers(n, { seed, spread: 0.2 });
    p.position.set(x, y, z);
    set.add(p);
  }
  const pipe = createPipe();
  pipe.position.set(-0.72, 0.785, -1.12);
  pipe.rotation.y = 0.6;
  set.add(pipe);
  const globe = createGlobe();
  globe.scale.setScalar(1.7);
  globe.position.set(2.7, 0, -1.4);
  set.add(globe);
  const clock = createClock();
  clock.position.set(-3.25, 0, 2.4);
  clock.rotation.y = Math.PI / 2;
  set.add(clock);
  const drawers = createDrawers();
  drawers.position.set(-3.2, 0, 1.0);
  drawers.rotation.y = Math.PI / 2;
  set.add(drawers);
  const rug = createRug(3.2, 2.3);
  rug.position.set(0, 0, 0.6);
  set.add(rug);
  const portrait = createFrame(0.5, 0.65, getImage("portrait"));
  portrait.position.set(3.42, 1.75, -1.1);
  portrait.rotation.y = -Math.PI / 2;
  set.add(portrait);

  // his last wish: it is hidden somewhere in the house (see THE TWO HIDDEN LETTERS below)
  const letter = createLetter3D({
    date: "Princeton, April 1955",
    lines: ["No grave.", "No monument.", "No place where people", "come to worship me.", "", "Burn my body,", "scatter the ashes", "in secret."],
    signature: "A. Einstein",
  });
  letter.userData.info = "note";
  letter.visible = false; // (a hidden clue also hides its glint)
  set.add(letter);

  // Einstein himself (a 2D drawing): he walks in from the living room at the start of the film
  const einstein = placeCharacter(set, "einstein", 0.4, -1.1);
  einstein.material.transparent = true;
  const enterFrom = new THREE.Vector3(3.0, 0, 1.1), standAt = new THREE.Vector3(0.4, 0, -1.1);

  // ---------------- the living room ----------------
  placeModel(set, "sofa", 6.2, -1.9);
  placeModel(set, "coffee-table", 6.2, -0.7);
  const rug2 = createRug(3.4, 2.6, { base: "#3a3a52", border: "#b09060" });
  rug2.position.set(6.2, 0, -0.4);
  set.add(rug2);
  const cabinet = createDrawers({ rows: 2 });
  cabinet.position.set(8.6, 0, -1.4);
  cabinet.rotation.y = -Math.PI / 2;
  set.add(cabinet);
  const radio = createRadio(RADIO_NEWS);
  radio.position.set(8.55, 0.865, -1.4);
  radio.rotation.y = -Math.PI / 2;
  set.add(radio);
  const stand = createMusicStand();
  stand.position.set(4.6, 0, 0.9);
  stand.rotation.y = 0.5;
  set.add(stand);
  const violin = createViolin();
  violin.position.set(5.6, 0, 1.2);
  violin.rotation.y = -0.4;
  set.add(violin);
  const lamp = createStandingLamp({ intensity: 2.2 });
  lamp.position.set(4.2, 0, -2.0);
  lamp.userData.light.castShadow = false; // the study's lights already cast enough shadows
  set.add(lamp);
  const art = createFrame(0.9, 0.68, painting());
  art.position.set(6.2, 1.8, -2.42);
  set.add(art);
  const books2 = createBooks(0.9, { seed: 12 });
  books2.position.set(8.6, 0.88, 1.6);
  books2.rotation.y = -Math.PI / 2;
  set.add(books2);
  const cabinet2 = createDrawers({ rows: 3 });
  cabinet2.position.set(8.6, 0, 1.6);
  cabinet2.rotation.y = -Math.PI / 2;
  set.add(cabinet2);
  // a few books on the chest of drawers in the bedroom
  const books3 = createBooks(0.7, { seed: 33 });
  books3.position.set(-3.95, 0.86, 2.1);
  set.add(books3);

  // ---------------- THE TWO HIDDEN LETTERS ----------------
  // Einstein left two letters in the house: his LAST WISH and a letter to his SON. Each one is hidden
  // in one of five places (story.pick). Nothing shows them: only the right book / drawer glows faintly
  // when you look at it closely with the candle. The first letter you find ends the search, and the story remembers
  // WHICH one you found (the next chapters change with it).
  //   behind a book:  the study shelf, the living-room shelf, the bedroom chest
  //   in a drawer:    the study chest of drawers, the living-room cabinet
  const paperMat = new THREE.MeshStandardMaterial({ color: "#e8dcc0", roughness: 0.9, emissive: "#ffd090", emissiveIntensity: 0.2 });
  const sealMat = new THREE.MeshStandardMaterial({ color: "#8a1414", roughness: 0.5 });
  function makeEnvelope() {
    const env = new THREE.Group();
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.115, 0.004), paperMat);
    env.add(paper);
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.004, 16), sealMat);
    seal.rotation.x = Math.PI / 2;
    seal.position.set(0, -0.01, 0.004);
    env.add(seal);
    env.add(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.08), new THREE.MeshBasicMaterial({ visible: false }))); // easy to click
    return env;
  }
  const bookSpot = (row) => {
    const books = row.children.filter((b) => b.userData.interact);
    const book = books[Math.floor(books.length / 2)];
    return { kind: "book", row, trigger: book, glow: book };
  };
  const drawerSpot = (chest) => {
    const drawer = chest.children.filter((c) => c.userData.interact).at(-1); // the top drawer
    const front = drawer.children[0];
    front.material = front.material.clone(); // so only THIS drawer can glow
    return { kind: "drawer", drawer, trigger: drawer, glow: front, floor: -front.geometry.parameters.height / 2 + 0.03 };
  };
  // (the first one is used, see story.pick: his LAST WISH in the top drawer of the study's chest of drawers,
  // where you start; the letter to his SON behind the middle book of the living-room shelf)
  const spots = [drawerSpot(drawers), bookSpot(books2), bookSpot(shelfBooks), bookSpot(books3), drawerSpot(cabinet)];
  const wishSpot = story.pick("ch1.wishSpot", spots);
  const sonSpot = story.pick("ch1.sonSpot", spots.filter((s) => s !== wishSpot));

  const sonLetter = createLetter3D({
    date: "Princeton, April 1955",
    lines: ["My dear Hans Albert,", "", "When they come to ask", "for my notes, my violin,", "or anything of me,", "say no. Let me go quietly.", "", "Your father"],
    signature: "",
  });
  sonLetter.visible = false;
  set.add(sonLetter);

  let camera = null;
  let searchOver = false; // one letter found: the search is over
  const hidden = [];
  /** hide `paperLetter` at `spot`; onRead() when it has been read */
  function hide(spot, paperLetter, onRead) {
    const env = makeEnvelope();
    const h = { spot, env, out: 0 };
    hidden.push(h);
    if (spot.kind === "book") {
      // behind the book: pull the book and the envelope slides up out of the row
      env.position.set(spot.trigger.position.x, 0.03, spot.trigger.position.z + 0.02);
      env.rotation.x = -0.18;
      env.visible = false;
      spot.row.add(env);
      const pull = spot.trigger.userData.interact;
      spot.trigger.userData.interact = () => {
        if (env.visible) return env.userData.interact(); // the book sticks out in front: it opens the letter too
        pull();
        if (!searchOver) {
          env.visible = true;
          flashNote("Something was hidden behind this book...");
        }
      };
    } else {
      // lying at the bottom of the drawer: open the drawer and it is there
      env.position.set(-0.12, spot.floor, 0.06); // in the part of the drawer that comes out
      env.rotation.x = -Math.PI / 2;
      env.rotation.z = 0.3;
      spot.drawer.add(env);
    }
    env.userData.interact = () => {
      if (!camera || searchOver) return;
      searchOver = true;
      for (const o of hidden) o.spot.glow.material.emissiveIntensity = 0;
      env.visible = false;
      env.getWorldPosition(paperLetter.position);
      paperLetter.visible = true;
      paperLetter.userData.open(camera, () => {
        onRead();
        // either letter ends the search: the case file gets Einstein's wish, the film goes on
        const item = letter.userData.evidence;
        if (item) window.dispatchEvent(new CustomEvent("candlelit:found", { detail: item }));
      });
    };
  }
  hide(wishSpot, letter, () => {
    story.set("readWish");
    story.add("respect", 1);
  });
  hide(sonSpot, sonLetter, () => {
    story.set("letterToSon");
    story.add("respect", 1);
    story.add("secret", 1);
    flashNote("A letter to his son. Somebody should know about it.");
  });

  // first person: the plan gives the walls; we add the big furniture you cannot walk through
  scene.userData.noWalk.push(
    { minX: -2.05, maxX: -0.35, minZ: -1.5, maxZ: -0.45 }, // desk
    { minX: 5.2, maxX: 7.2, minZ: -2.5, maxZ: -1.3 }, // sofa
  );

  // ---------------- light ----------------
  // the house is lit by the desk candle, the lamps and the moon; it goes dark when he dies,
  // and then YOU walk through it with a candle in your hand (first person)
  const ambient = set.add(createAmbient(0.77));
  const deskCandle = set.add(createCandle({ intensity: 2.2, shadows: true }));
  deskCandle.position.set(-0.55, 0.78, -1.3); // on the bare corner of the desk, away from the papers
  const moon = set.add(createMoonlight({ from: [-7, 4, -0.4], to: [0, 0, -0.8], intensity: 0.75 }));
  const ray = new THREE.Raycaster();

  set.onUpdate((time, delta, t, ctx) => {
    camera = ctx.camera;

    // 1. the film: Einstein walks in, the equations write themselves
    const step = (a, b) => THREE.MathUtils.smoothstep(t, a, b);
    const walk = step(0.12, 0.27);
    einstein.visible = t > 0.1;
    einstein.position.lerpVectors(enterFrom, standAt, walk);
    einstein.position.y = walk > 0 && walk < 1 ? Math.abs(Math.sin(time * 7)) * 0.025 : 0; // little steps
    board.userData.setWritten(step(0.27, 0.38));

    // 2. "...dies at 1:15 in the morning": the room darkens slowly, but the flame goes out in ONE
    //    moment (like a real candle), only the moon is left, and he fades away
    const death = step(0.77, 0.83);
    const snuffed = t > 0.785;
    deskCandle.userData.baseIntensity = snuffed ? 0 : 2.2;
    deskCandle.visible = !snuffed;
    ambient.intensity = 0.77 * (1 - 0.75 * death);
    moon.userData.light.intensity = 0.75 * (1 + 0.6 * death);
    einstein.material.opacity = 1 - step(0.78, 0.84);
    // a thin wisp rises from the wick, curls and thins out
    const wisp = THREE.MathUtils.clamp((t - 0.785) / 0.05, 0, 1);
    smoke.visible = wisp > 0 && wisp < 1;
    smoke.children.forEach((puff, i) => {
      const a = THREE.MathUtils.clamp(wisp * 1.6 - i * 0.04, 0, 1); // each puff leaves the wick a little later
      const h = a * 0.55;
      puff.position.set(Math.sin(h * 9 + i) * 0.03 * a, h, Math.cos(h * 7 + i) * 0.02 * a);
      puff.scale.setScalar(0.025 + h * 0.12);
      puff.material.opacity = a > 0 && a < 1 ? Math.sin(a * Math.PI) * 0.22 : 0;
    });

    // 3. the search: the right book / drawer glows faintly when you look at it from close by
    if (!searchOver && document.body.classList.contains("first-person")) {
      ray.setFromCamera(ctx.input.pointer, ctx.camera);
      for (const { spot } of hidden) {
        const hit = ray.intersectObject(spot.glow, true)[0];
        const goal = hit && hit.distance < 2.4 ? 0.4 : 0;
        const m = spot.glow.material;
        m.emissive?.set("#ffb060");
        m.emissiveIntensity += (goal - m.emissiveIntensity) * Math.min(1, delta * 5);
      }
    }
    // an envelope behind a book slides up until it stands clear above the row
    for (const h of hidden) {
      if (h.spot.kind !== "book" || !h.env.visible) continue;
      h.out = Math.min(1, h.out + delta * 1.5);
      h.env.position.y = 0.03 + h.out * 0.36;
    }
    paperMat.emissiveIntensity = 0.2 + 0.12 * Math.sin(time * 3);
  });

  // a wisp of smoke when the candle goes out
  const smokeTex = canvasTexture(64, 64, (g2) => {
    const r = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(200,200,200,0.9)");
    r.addColorStop(1, "rgba(200,200,200,0)");
    g2.fillStyle = r;
    g2.fillRect(0, 0, 64, 64);
  });
  const smoke = new THREE.Group();
  for (let i = 0; i < 16; i++) smoke.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: "#b8b4ae", transparent: true, depthWrite: false, opacity: 0 })));
  smoke.position.set(-0.55, 0.98, -1.3); // just above the wick
  smoke.visible = false;
  set.add(smoke);

  return set;
}
