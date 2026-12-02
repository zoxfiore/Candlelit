// TEST SCENE — the "paper theatre" look, on chapter 1 (Einstein's study, the night of April 1955).
// Open /paper-test.html with the dev server.
//
// Everything is an illustrated cardboard cut-out standing at its own depth inside a little theatre:
//   back wall (z -2) -> bookshelf, chalkboard -> desk -> Einstein -> globe -> armchair (front)
//   -> curtains -> the gilded frame of the stage.
// ONE real light does the work: the candle on the desk. Its point light casts the SHAPES of the
// cut-outs onto the layers behind them (custom depth materials read the alpha of each drawing).
// Faint warm footlights at the front of the stage and a cold moonlight through the window add depth.
// The mouse moves the camera a little: the layers slide over each other (parallax).

import * as THREE from "three";
import "../styles/base.css";
import { createRenderer } from "../core/renderer.js";
import { createPost } from "../core/post.js";
import { createCandle } from "../lights/candle.js";
import * as draw from "./draw.js";

const renderer = createRenderer(document.getElementById("app"));
const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.05, 60);
const post = createPost(renderer, camera);
addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

const scene = new THREE.Scene();
scene.background = new THREE.Color("#080504");

function tex(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/**
 * a cardboard cut-out: the drawing in front, and a dark copy of the same silhouette 1.5 cm behind it,
 * shifted a little, which reads as the THICKNESS of the cardboard. Both cast shapes in the shadows.
 */
function card(texture, height, x, z, { y = 0, sway = 0.004, name = "", glow = 0 } = {}) {
  const img = texture.image;
  const width = (height * img.width) / img.height;
  const geo = new THREE.PlaneGeometry(width, height).translate(0, height / 2, 0);
  // glow: pieces at the front of the stage (curtains) catch the warm light of the auditorium
  const front = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: texture, alphaTest: 0.5, side: THREE.DoubleSide, emissive: "#ffd0a0", emissiveMap: texture, emissiveIntensity: glow }));
  const edge = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: texture, alphaTest: 0.5, color: "#140c07" }));
  edge.position.set(0.012, -0.006, -0.015);
  const depth = new THREE.MeshDepthMaterial({ map: texture, alphaTest: 0.5 });
  const distance = new THREE.MeshDistanceMaterial({ map: texture, alphaTest: 0.5 });
  for (const m of [front, edge]) {
    m.castShadow = true;
    m.customDepthMaterial = depth;
    m.customDistanceMaterial = distance;
  }
  front.receiveShadow = true;
  const g = new THREE.Group();
  g.add(edge, front);
  g.position.set(x, y, z);
  g.name = name;
  // a cut-out in a toy theatre is never perfectly still: it sways a hair on its stand
  const seed = Math.random() * 10;
  g.userData.update = (t) => (g.rotation.z = Math.sin(t * 0.7 + seed) * sway);
  scene.add(g);
  return g;
}

// ---- the stage: back wall and floor ----
const W = 7.4, D = 4;
const wall = new THREE.Mesh(new THREE.PlaneGeometry(W, 4.4), new THREE.MeshLambertMaterial({ map: tex(draw.backWall(W, 4.4)) }));
wall.position.set(0, 2.2, -2);
wall.receiveShadow = true;
scene.add(wall);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshLambertMaterial({ map: tex(draw.floor(W, D)) }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// ---- the set pieces, from the back to the front ----
card(tex(draw.bookshelf()), 2.4, -2.6, -1.75, { name: "bookshelf", sway: 0.002 });
card(tex(draw.chalkboard()), 1.2, 1.55, -1.82, { y: 0.95, name: "chalkboard", sway: 0.002 });
card(tex(draw.desk()), 1.05, -0.75, -0.7, { name: "desk", sway: 0.002 });
card(tex(draw.globe()), 1.1, 2.15, -0.2, { name: "globe" });
card(tex(draw.armchair()), 1.25, -2.55, 0.9, { name: "armchair" });
new THREE.TextureLoader().load("assets/characters/einstein.webp", (t) => {
  t.colorSpace = THREE.SRGBColorSpace;
  card(t, 1.66, 0.75, -0.25, { name: "einstein", sway: 0.006 });
});

// ---- the theatre: curtains and the gilded frame ----
card(tex(draw.curtain()), 4.6, -3.2, 1.75, { sway: 0.003, glow: 0.35 });
card(tex(draw.curtain(true)), 4.6, 3.2, 1.75, { sway: 0.003, glow: 0.35 });
const frameTex = tex(draw.proscenium(9, 5.6, 7, 4.2));
const frame = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.6), new THREE.MeshLambertMaterial({ map: frameTex, alphaTest: 0.5, emissive: "#ffd8a8", emissiveMap: frameTex, emissiveIntensity: 0.45 }));
frame.position.set(0, 2.55, 2.05);
scene.add(frame);

// ---- light: the candle does the work ----
const candle = createCandle({ height: 0.16, intensity: 4.2, distance: 9, shadows: true });
candle.userData.light.shadow.mapSize.set(1024, 1024);
candle.position.set(-0.35, 1.04, -0.62);
scene.add(candle);
scene.add(new THREE.HemisphereLight("#7a6a5a", "#120a06", 0.25));
// moonlight through the window: cold, soft, from the back right
const moon = new THREE.DirectionalLight("#8aa4d8", 0.5);
moon.position.set(3, 4, -6);
moon.target.position.set(-1, 0, 1);
moon.castShadow = true;
moon.shadow.mapSize.set(1024, 1024);
Object.assign(moon.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
scene.add(moon, moon.target);
// footlights: three small warm lights at the front edge of the stage, aimed up and back
for (const x of [-2.2, 0, 2.2]) {
  const f = new THREE.SpotLight("#ffb070", 2.2, 7, 0.9, 0.8, 1.6);
  f.position.set(x, 0.06, 1.7);
  f.target.position.set(x * 0.6, 1.6, -1.8);
  scene.add(f, f.target);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffd8a0" }));
  bulb.position.copy(f.position);
  scene.add(bulb);
}

// ---- camera: in the audience, the mouse leans a little left / right / up ----
const mouse = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
addEventListener("pointermove", (e) => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1;
  mouse.y = (e.clientY / innerHeight) * 2 - 1;
});
const clock = new THREE.Timer();
clock.connect(document);
function frameLoop(ts) {
  requestAnimationFrame(frameLoop);
  clock.update(ts);
  const t = clock.getElapsed();
  const d = Math.min(clock.getDelta(), 0.1);
  eased.x += (mouse.x - eased.x) * Math.min(1, d * 3);
  eased.y += (mouse.y - eased.y) * Math.min(1, d * 3);
  camera.position.set(eased.x * 0.6, 2.0 - eased.y * 0.25, 9.2 + Math.sin(t * 0.15) * 0.1);
  camera.lookAt(eased.x * 0.15, 1.95, -0.6);
  scene.traverse((o) => o.userData.update?.(t, d));
  post.render(scene, t);
}
requestAnimationFrame(frameLoop);
