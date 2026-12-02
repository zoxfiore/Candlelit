// Chapter 9 — 1997: an 84-year-old Harvey crosses America in a Buick, the brain in the trunk.
// Trick: the car does not move! The ROAD moves under it (texture offset) and the poles slide past.
//
// THE FILM: you steer the Buick (auto gate "drive"). At a crossroads a sign points two ways:
//   CHOICE (only if you found the scrap "Delaware River, at dawn" in chapter 3): keep heading west,
//   or turn east toward the Delaware River (the desert turns green, a river runs beside the road,
//   the sky grows pale... and chapter 10 becomes "The River").
// Late at night the car slows down and stops at a roadside motel.
// YOUR TURN (first person, candle): walk around the parked Buick and open the trunk: the Tupperware
//   box (the chapter's clue).
// HIDDEN: three motel doors, three doormats. Under one of them (it changes every game): a key and
//   a note: "I know what is in your trunk."

import * as THREE from "three";
import { createSet } from "../../../src/world/set.js";
import { placeModel } from "../../../src/world/models.js";
import { getTexture } from "../../../src/assets/loader.js";
import { placeCharacter } from "../../../src/characters/cast.js";
import { createAmbient, createMoonlight, createHeadlights } from "../../../src/lights/lamps.js";
import { canvasTexture } from "../../../src/world/procedural.js";
import { flashNote } from "../../../src/ui/task.js";
import { askChoice } from "../../../src/ui/choice.js";
import { story } from "../../../src/story/state.js";
import { tick } from "../../../src/audio/synth.js";
import { std, box, label, clickBox } from "../../../src/world/kit.js";

const SPEED = 14; // metres per second

export const ROAD_LINES = [
  "In 1997, Thomas Harvey is *84 years old*.",
  "He gets into a Buick with a young writer, *Michael Paterniti*.",
  "In the trunk, in a plastic Tupperware box, rides what is left of *Einstein's brain*.",
  "Together they drive across America, from New Jersey to California.",
  "Paterniti will later tell the whole trip in a book: *Driving Mr. Albert*.",
  "At a crossroads, a sign points two ways.",
  "They keep heading west. Diners, gas stations, long empty roads: America, at night.",
  "Late at night, they stop at a roadside motel.",
  "The brain sleeps in the trunk, in the parking lot.",
];
const LINE_RIVER = "The Buick turns east, toward the *Delaware River*. Far ahead, the sky starts to grow pale.";

function ground(width, length, texture) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, length), new THREE.MeshLambertMaterial({ map: texture }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  return mesh;
}

/** a road sign at the crossroads */
function crossroadsSign() {
  const g = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8), std("#6a6a6a", { metalness: 0.6 }));
  post.position.y = 1.2;
  g.add(post);
  const map = canvasTexture(512, 200, (c, w, h) => {
    c.fillStyle = "#1f6a3a";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#f0f0e8";
    c.lineWidth = 6;
    c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = "#f0f0e8";
    c.font = "bold 40px Arial";
    c.fillText("← DELAWARE RIVER", 30, 80);
    c.fillText("CALIFORNIA →", 200, 160);
  });
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.86), new THREE.MeshStandardMaterial({ map, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.25 }));
  panel.position.y = 2.5;
  panel.rotation.y = Math.PI; // it faces the car coming toward it
  g.add(panel);
  return g;
}

/** a roadside motel: a low building, three numbered doors with their doormats, a neon sign */
function createMotel(secretDoor, onKey) {
  const g = new THREE.Group();
  const wall = std("#c8b490", { roughness: 0.85 });
  g.add(box(3.2, 2.8, 10, wall, 2.4, 1.4, 0)); // the building, its front at x = 0.8
  g.add(box(3.6, 0.15, 10.6, std("#6a3a2a"), 2.2, 2.85, 0)); // the roof edge
  g.add(box(1.6, 0.12, 10, std("#7a7a74"), 0, 0.06, 0)); // the walkway
  const mats = [];
  [5, 6, 7].forEach((num, i) => {
    const z = -3 + i * 3;
    g.add(box(0.06, 2.0, 0.95, std(["#5a2a20", "#2a3a5a", "#3a5a3a"][i]), 0.78, 1.0, z));
    const plate = label(String(num), { w: 0.18, h: 0.18, size: 90 });
    plate.position.set(0.74, 2.2, z);
    plate.rotation.y = -Math.PI / 2;
    g.add(plate);
    const lamp = new THREE.PointLight("#ffd8a0", 1.2, 4, 2);
    lamp.position.set(0.5, 2.4, z + 0.8);
    g.add(lamp);
    g.add(box(0.12, 0.12, 0.12, std("#fff2c8", { emissive: "#ffd890", emissiveIntensity: 1.5 }), 0.72, 2.4, z + 0.8));
    // the doormat (it lifts when clicked); a key and a note under the right one
    const mat = new THREE.Group();
    mat.add(box(0.6, 0.02, 0.9, std("#6a4a2a", { roughness: 1 }), 0.3, 0, 0), clickBox(0.7, 0.08, 1.0));
    mat.position.set(0.15, 0.13, z);
    g.add(mat);
    const key = new THREE.Group();
    key.add(box(0.07, 0.008, 0.02, std("#c8a040", { metalness: 1, roughness: 0.3 })));
    const note = label("I know what is\nin your trunk.", { w: 0.14, h: 0.08, size: 22 });
    note.rotation.x = -Math.PI / 2;
    note.position.set(0.12, 0.002, 0.05);
    key.add(note);
    key.position.set(0.4, 0.125, z);
    key.visible = num === secretDoor;
    g.add(key);
    let lift = 0;
    mat.userData.interact = () => {
      if (lift) return;
      lift = 0.001;
      tick(0.03);
      if (num !== secretDoor) return flashNote(`Room ${num}. Nothing under the mat.`);
      onKey(num);
    };
    mats.push({ mat, z0: z, get lift() { return lift; }, set lift(v) { lift = v; } });
  });
  // the neon sign on a tall pole, by the road
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5, 8), std("#5a5a5a", { metalness: 0.6 }));
  pole.position.set(-1.2, 2.5, -6);
  g.add(pole);
  const neonMap = canvasTexture(256, 96, (c, w, h) => {
    c.fillStyle = "#1a0a0a";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#ff4060";
    c.font = "bold 64px Arial";
    c.fillText("MOTEL", 22, 72);
  });
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.75), new THREE.MeshBasicMaterial({ map: neonMap, toneMapped: false }));
  neon.position.set(-1.2, 5.1, -6);
  neon.rotation.y = -Math.PI / 2;
  g.add(neon);
  const neonLight = new THREE.PointLight("#ff3050", 3, 10, 1.6);
  neonLight.position.set(-1.6, 4.6, -6);
  g.add(neonLight);
  g.userData.step = (delta, time) => {
    for (const m of mats) if (m.lift) {
      m.lift = Math.min(1, m.lift + delta * 3);
      // the mat is pushed aside (and turns a little): what was under it shows
      m.mat.position.z = m.z0 + m.lift * 0.8;
      m.mat.rotation.y = m.lift * 0.35;
    }
    neonLight.intensity = Math.sin(time * 23) > 0.96 ? 0.6 : 3; // it buzzes
  };
  return g;
}

export function buildRoad() {
  const set = createSet({ background: "#0a0a12", fog: [15, 80], dust: false });
  const scene = set.scene;
  const bg = scene.background;
  const nightBg = new THREE.Color("#0a0a12"), dawnBg = new THREE.Color("#7a6a80");

  // desert and road (one road texture = 5 m, so 200 m of road = 40 repeats)
  const desert = set.add(ground(300, 300, getTexture("sand", 40, 40)));
  desert.position.y = -0.01;
  const roadTexture = getTexture("asphalt-road", 1, 40);
  set.add(ground(6, 200, roadTexture));

  // night sky far away (fog: false so the fog does not hide it) and the moon
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(300, 120), new THREE.MeshBasicMaterial({ map: getTexture("night-sky"), fog: false }));
  sky.position.set(0, 30, -85);
  set.add(sky);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(4, 24, 16), new THREE.MeshBasicMaterial({ color: "#f4ecd8", fog: false }));
  moon.position.set(-30, 26, -80);
  set.add(moon);

  // telephone poles every 12.5 m
  const poles = [];
  for (let i = 0; i < 16; i++) poles.push(placeModel(set, "telephone-pole", 5, -100 + i * 12.5));

  // the river detour: a river beside the road, and trees on its bank (hidden until you turn)
  const river = new THREE.Group();
  const water = new THREE.Mesh(new THREE.PlaneGeometry(14, 200, 1, 1), new THREE.MeshStandardMaterial({ color: "#3a5a70", roughness: 0.15, metalness: 0.3 }));
  water.rotation.x = -Math.PI / 2;
  water.position.set(-14, 0.01, 0);
  river.add(water);
  const trees = [];
  for (let i = 0; i < 24; i++) {
    const tree = new THREE.Group();
    const h = 3 + (i % 4);
    tree.add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.2, 6), std("#3a2a1a")).translateY(0.6));
    tree.add(new THREE.Mesh(new THREE.ConeGeometry(1.1, h, 8), std("#1e3a26", { roughness: 0.9 })).translateY(1.2 + h / 2));
    tree.position.set(-6.5 - (i % 3) * 1.6, 0, -100 + i * 8.5);
    river.add(tree);
    trees.push(tree);
  }
  river.visible = false;
  set.add(river);

  // the crossroads sign, and the motel (both come toward the car from far ahead)
  const sign = crossroadsSign();
  sign.position.set(4, 0, 200);
  set.add(sign);
  const secretDoor = story.pick("ch9.door", [5, 6, 7]);
  const motel = createMotel(secretDoor, (num) => {
    if (story.has("motelKey")) return flashNote(`Room ${num}. The key is gone; you took it.`);
    story.set("motelKey");
    story.add("secret", 1);
    flashNote(`Under the mat of room ${num}: a key, and a note in pencil: “I know what is in your trunk.”`);
  });
  motel.position.set(4.5, 0, 200);
  set.add(motel);

  // the car, with Michael Paterniti driving and Harvey next to him (smaller: they are sitting)
  const car = placeModel(set, "buick", 0, 0, { info: "buick" });
  car.add(createHeadlights(60));
  placeCharacter(car, "paterniti", -0.4, 0.1, { y: 0.15, scale: 0.68 });
  placeCharacter(car, "harvey-1997", 0.4, 0.1, { y: 0.15, scale: 0.68 });
  const wheels = [];
  car.traverse((part) => part.name.startsWith("wheel") && wheels.push(part));

  set.add(createAmbient(0.7, "#8090c0", "#1a1410"));
  const moonLight = set.add(createMoonlight({ from: [-8, 10, 6], to: [0, 0, 0], intensity: 1.6 }));

  // first person (at the motel): where you can walk
  scene.userData.walkBounds = new THREE.Box3(new THREE.Vector3(-3.5, 0, -6), new THREE.Vector3(5.1, 3, 8)); // the road, the car and the motel walkway
  scene.userData.noWalk = [{ minX: -1.2, maxX: 1.2, minZ: -2.7, maxZ: 2.7 }]; // the car

  // INTERACTION, gate "drive": steer the Buick with the arrow keys (or by holding the mouse
  // left / right). The car slides across the road, leans into the turn, and its headlights
  // (two SpotLights) sweep across the desert and the telephone poles.
  let steer = 0;
  let drift = 0;
  let driven = 0;
  let asked = false;
  set.onUpdate((time, delta, t, ctx) => {
    // the car slows down and stops at the motel
    const stop = THREE.MathUtils.smoothstep(t, 0.77, 0.85);
    const speed = SPEED * (1 - stop);
    const k = ctx.input.keys;
    let wanted = (k.has("ArrowRight") || k.has("d") ? 1 : 0) - (k.has("ArrowLeft") || k.has("a") ? 1 : 0);
    if (!wanted && ctx.input.down) wanted = THREE.MathUtils.clamp(ctx.input.pointer.x * 2, -1, 1);
    if (ctx.gate !== "drive") wanted = Math.sin(time * 0.4) * 0.25 * (1 - stop); // autopilot outside the game
    steer += (wanted - steer) * Math.min(1, delta * 3);
    const before = drift;
    drift = THREE.MathUtils.clamp(drift + steer * delta * 2.2, -1.6, 1.6);
    drift += (0 - drift) * stop * Math.min(1, delta * 2); // parked straight
    // the drive camera looks toward +z, so "right on screen" is -x in the world
    car.position.x = -drift;
    car.rotation.y = -(drift - before) / Math.max(delta, 1e-3) * 0.08;
    car.rotation.z = steer * 0.03;
    if (ctx.gate === "drive") {
      if (Math.abs(wanted) > 0.1) driven += delta;
      ctx.progress(Math.min(1, driven / 5));
      if (driven >= 5) ctx.resolve("drive");
    }

    // the car faces +z (its headlights point there), so the world slides toward -z under it
    roadTexture.offset.y += (speed * delta) / 5;
    for (const pole of poles) {
      pole.position.z -= speed * delta;
      if (pole.position.z < -100) pole.position.z += 200; // far behind: send it far ahead again
    }
    for (const tree of trees) {
      tree.position.z -= speed * delta;
      if (tree.position.z < -100) tree.position.z += 204;
    }
    for (const wheel of wheels) wheel.rotation.x += (speed * delta) / 0.33; // angle = distance / radius
    car.position.y = speed > 0.5 ? Math.abs(Math.sin(time * 9)) * 0.015 : 0; // small bumps

    // the crossroads sign
    // (it comes closer, stays in front of the car while you choose, then passes by)
    const clamp01 = (x) => THREE.MathUtils.clamp(x, 0, 1);
    sign.position.z = t < 0.62 ? THREE.MathUtils.lerp(60, 12, clamp01((t - 0.52) / 0.08)) : THREE.MathUtils.lerp(12, -30, clamp01((t - 0.65) / 0.05));
    sign.visible = t > 0.52 && t < 0.7;
    if (!asked && t > 0.6 && t < 0.66 && story.has("ashesScrap")) {
      asked = true;
      askChoice("The scrap from the coat pocket is in your hand: *“Delaware River, at dawn.”* Which way?", ["West, to California (as planned)", "East, to the Delaware River"]).then((i) => {
        if (i === 1) {
          story.set("riverDetour");
          story.add("respect", 1);
          ROAD_LINES[6] = LINE_RIVER;
          ROAD_LINES[7] = "At first light, they stop at a motel, a few miles from the river.";
          flashNote("Paterniti glances at you, then at Harvey... and turns the wheel.");
        } else {
          story.set("straightWest");
          flashNote("West. The road goes on.");
        }
      });
    }
    const detour = story.has("riverDetour") && t > 0.62;
    river.visible = detour;
    const dawn = detour ? THREE.MathUtils.smoothstep(t, 0.62, 0.8) : 0;
    bg.lerpColors(nightBg, dawnBg, dawn * 0.6);
    scene.fog.color.copy(bg);
    sky.material.color.setRGB(1, 1 - dawn * 0.2, 1 - dawn * 0.35);
    moonLight.userData.light.color.setRGB(0.55 + dawn * 0.45, 0.63 + dawn * 0.2, 0.85 - dawn * 0.2);

    // the motel arrives as the car stops (and stays)
    motel.position.z = 1 + (1 - stop) * 120;
    motel.visible = t > 0.7;
    motel.userData.step(delta, time);
  });
  return set;
}
