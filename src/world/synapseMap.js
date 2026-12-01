// SYNAPSE: the story drawn as a neural network.
//
// Every node of the story (a scene, an ending) is a glowing cell body; every possible "next" is a
// curved axon to another cell. The viewer travels ALONG these axons between scenes (the camera flies
// down the curve), and the paths they did not take stay dark. At the end the camera pulls back and
// the whole network appears: your path lit, the true story in gold.
//
// The layout is computed from the story itself (stories/<id>/synapse.js), so adding a node to the
// data adds a cell to the network:
//   depth (how many choices from the start)  -> distance into the brain (z)
//   order of the endings, left to right      -> x (a parent sits between its children)
//
//   const map = createSynapseMap(story)
//   map.set                         a set like any chapter's (scene + update), rendered by the director
//   map.linkShot(a, b)              the camera data to fly from node a to node b
//   map.introShot(id) / revealShot(id)
//   map.setState({ path, current, options, reveal, truth })

import * as THREE from "three";
import { createSet } from "./set.js";
import { LOW } from "../core/quality.js";

const DEPTH = 7.5; // distance between two levels of the tree
const SPREAD = 2.6; // distance between two endings, side by side
const COLORS = {
  dark: new THREE.Color("#33415e"), // a path you have not taken (or can't see yet)
  path: new THREE.Color("#ffd9a0"), // your path: candle light
  truth: new THREE.Color("#ffb53d"), // the real story: gold
  option: new THREE.Color("#8fb4ff"), // the two futures of the current choice
};

/** the children of a node: its choice's options, or its single next node */
export function childrenOf(node) {
  if (node.choice) return node.choice.options.map((o) => o.next);
  return node.next ? [node.next] : [];
}

/** a soft round glow, drawn once on a canvas */
function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.18, "rgba(255,255,255,0.55)");
  grd.addColorStop(0.5, "rgba(255,255,255,0.12)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** a text label floating above a cell: the node's title and its year */
function labelSprite(title, year) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 160;
  const g = c.getContext("2d");
  g.textAlign = "center";
  g.fillStyle = "rgba(255,235,205,0.95)";
  g.font = 'italic 54px "Cormorant Garamond", Georgia, serif';
  g.fillText(title, 256, 70);
  g.fillStyle = "rgba(232,184,96,0.85)";
  g.font = '600 30px Inter, Arial, sans-serif';
  g.fillText(year, 256, 120);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0 }));
  s.scale.set(2.4, 0.75, 1);
  return s;
}

/** a small random generator with a seed, so the network looks the same every time */
function seeded(seed) {
  let s = 0;
  for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export function createSynapseMap(story) {
  const set = createSet({ background: "#030409", fog: [10, 46] });
  const scene = set.scene;
  const glow = glowTexture();

  // ---- layout: depth and left-to-right order, from the story's tree ----
  const cells = new Map(); // id -> { id, node, depth, pos, parts... }
  let leafIndex = 0;
  function place(id, depth) {
    const node = story.nodes[id];
    const kids = childrenOf(node);
    const cell = { id, node, depth, kids, pos: new THREE.Vector3() };
    cells.set(id, cell);
    let x;
    if (!kids.length) x = leafIndex++ * SPREAD;
    else x = kids.map((k) => place(k, depth + 1)).reduce((a, b) => a + b, 0) / kids.length;
    const rnd = seeded(id);
    cell.pos.set(x, Math.sin(depth * 1.3 + x * 0.4) * 1.1 + (rnd() - 0.5) * 0.8, -depth * DEPTH);
    return x;
  }
  place(story.start, 0);
  const centerX = ((leafIndex - 1) * SPREAD) / 2;
  for (const c of cells.values()) c.pos.x -= centerX;
  const bounds = new THREE.Box3();
  for (const c of cells.values()) bounds.expandByPoint(c.pos);
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());

  // ---- the brain around it: a cloud of faint specks shaped like an ellipsoid ----
  {
    const n = LOW ? 1600 : 3600;
    const pts = new Float32Array(n * 3);
    const rnd = seeded("brain");
    const rx = size.x / 2 + 5, ry = 5, rz = size.z / 2 + 6;
    for (let i = 0; i < n; i++) {
      // a random point in a sphere, stretched into the ellipsoid, denser toward the surface (a cortex)
      const u = rnd() * 2 - 1, phi = rnd() * Math.PI * 2, r = Math.pow(rnd(), 0.35);
      const s = Math.sqrt(1 - u * u);
      pts[i * 3] = center.x + rx * r * s * Math.cos(phi);
      pts[i * 3 + 1] = center.y + ry * r * u;
      pts[i * 3 + 2] = center.z + rz * r * s * Math.sin(phi);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    const specks = new THREE.Points(
      geo,
      // round, soft specks (the glow texture), not the default squares
      new THREE.PointsMaterial({ map: glow, color: "#6b78a8", size: 0.14, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    specks.userData.noHover = true;
    scene.add(specks);
  }

  // ---- the cells ----
  for (const c of cells.values()) {
    const group = new THREE.Group();
    group.position.copy(c.pos);
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 20, 14),
      new THREE.MeshBasicMaterial({ color: COLORS.dark.clone(), transparent: true }),
    );
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: COLORS.dark.clone(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    halo.scale.setScalar(1.6);
    const year = c.node.place?.match(/\d{4}|Today/)?.[0] ?? "";
    const label = labelSprite(c.node.title, year);
    label.position.y = 0.75;
    group.add(core, halo, label);
    // a few dendrites: short branches into the dark, futures that never happened
    const rnd = seeded(`${c.id}-d`);
    for (let i = 0; i < 4; i++) {
      const dir = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize();
      const a = new THREE.Vector3(), b = dir.clone().multiplyScalar(0.8 + rnd() * 1.2);
      const mid = a.clone().lerp(b, 0.5).add(new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.5));
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 8, 0.012, 4),
        new THREE.MeshBasicMaterial({ color: "#26304a", transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }),
      );
      group.add(tube);
    }
    group.traverse((o) => (o.userData.noHover = true));
    scene.add(group);
    Object.assign(c, { group, core, halo, label, glowLevel: 0.15, labelLevel: 0 });
  }

  // ---- the axons: one curved tube per parent -> child ----
  const edges = new Map(); // "a>b" -> { curve, mesh, pulses }
  for (const c of cells.values()) {
    for (const k of c.kids) {
      const to = cells.get(k);
      const rnd = seeded(`${c.id}>${k}`);
      const a = c.pos.clone(), b = to.pos.clone();
      const m1 = a.clone().lerp(b, 0.33).add(new THREE.Vector3((rnd() - 0.5) * 1.2, (rnd() - 0.3) * 1.4, 0));
      const m2 = a.clone().lerp(b, 0.66).add(new THREE.Vector3((rnd() - 0.5) * 1.2, (rnd() - 0.6) * 1.4, 0));
      const curve = new THREE.CatmullRomCurve3([a, m1, m2, b], false, "centripetal");
      const mesh = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 48, 0.03, 6),
        new THREE.MeshBasicMaterial({ color: COLORS.dark.clone(), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }),
      );
      mesh.userData.noHover = true;
      scene.add(mesh);
      // signals running down the axon (only visible on lit paths)
      const pulses = [0, 0.5].map((offset) => {
        const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: COLORS.path, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
        p.scale.setScalar(0.35);
        p.userData.offset = offset;
        p.userData.noHover = true;
        scene.add(p);
        return p;
      });
      edges.set(`${c.id}>${k}`, { curve, mesh, pulses, level: 0, color: COLORS.dark.clone() });
    }
  }

  // ---- state: what is lit ----
  let state = { path: [], current: null, options: [], reveal: false, truth: [] };
  const truthEdges = new Set();

  function setState(next) {
    state = { ...state, ...next };
    truthEdges.clear();
    for (let i = 1; i < state.truth.length; i++) truthEdges.add(`${state.truth[i - 1]}>${state.truth[i]}`);
  }

  // per frame: ease every cell and axon toward the colour/brightness it should have
  const tmp = new THREE.Color();
  set.onUpdate((time = 0, delta = 0.016) => {
    const k = 1 - Math.exp(-3 * delta);
    const onPath = new Set(state.path);
    const pathEdges = new Set();
    for (let i = 1; i < state.path.length; i++) pathEdges.add(`${state.path[i - 1]}>${state.path[i]}`);
    const truthCells = new Set(state.truth);

    for (const c of cells.values()) {
      let color = COLORS.dark, level = 0.18, label = 0;
      if (state.reveal && truthCells.has(c.id)) (color = COLORS.truth), (level = 0.9), (label = 0.9);
      if (onPath.has(c.id)) (color = COLORS.path), (level = 1), (label = 1);
      if (state.options.includes(c.id)) (color = COLORS.option), (level = 0.7);
      if (state.reveal && !onPath.has(c.id) && !truthCells.has(c.id)) (level = 0.32), (label = 0.4);
      if (c.id === state.current) level = 1.15 + Math.sin(time * 3) * 0.15;
      c.glowLevel += (level - c.glowLevel) * k;
      c.labelLevel += (label - c.labelLevel) * k;
      tmp.copy(color);
      c.core.material.color.lerp(tmp, k);
      c.halo.material.color.lerp(tmp, k);
      c.halo.material.opacity = Math.min(1, c.glowLevel);
      c.halo.scale.setScalar(0.9 + c.glowLevel * 1.4);
      c.label.material.opacity = c.labelLevel;
    }
    for (const [key, e] of edges) {
      let color = COLORS.dark, level = 0.25;
      if (state.reveal && truthEdges.has(key)) (color = COLORS.truth), (level = 0.85);
      if (pathEdges.has(key)) (color = COLORS.path), (level = 1);
      if (state.current && key.startsWith(`${state.current}>`) && state.options.length) (color = COLORS.option), (level = 0.6);
      e.level += (level - e.level) * k;
      e.mesh.material.color.lerp(tmp.copy(color), k);
      e.mesh.material.opacity = 0.25 + e.level * 0.6;
      const lit = pathEdges.has(key) || (state.reveal && truthEdges.has(key));
      for (const p of e.pulses) {
        const u = (time * 0.18 + p.userData.offset) % 1;
        e.curve.getPoint(u, p.position);
        p.material.color.copy(pathEdges.has(key) ? COLORS.path : COLORS.truth);
        p.material.opacity += ((lit ? 0.9 : 0) - p.material.opacity) * k;
      }
    }
  });

  // ---- camera data (same format as a chapter's camera, see story/cameraRig.js) ----
  const v = (p) => [p.x, p.y, p.z];
  const UP = new THREE.Vector3(0, 0.32, 0);

  /** fly down the axon from a to b, arriving right in front of b's glow */
  function linkShot(a, b) {
    const e = edges.get(`${a}>${b}`);
    if (!e) return introShot(b);
    const at = (u) => e.curve.getPoint(u).add(UP);
    const look = (u) => e.curve.getPoint(Math.min(1, u));
    const end = cells.get(b).pos;
    const arrive = at(0.86).lerp(end, 0.25);
    return {
      fov: 58,
      from: { pos: v(at(0.06).add(new THREE.Vector3(0, 0.25, 0.9))), look: v(look(0.3)) },
      shots: [{ at: 0.5, pos: v(at(0.5)), look: v(look(0.75)), fov: 62 }],
      to: { pos: v(arrive), look: v(end), fov: 50 },
    };
  }

  /** the whole network, framed for this screen (portrait: seen from above, it grows up the screen) */
  function overview(aspect) {
    const portrait = aspect < 1;
    const span = Math.max(size.z, size.x) + 6;
    return portrait
      ? // aim a little in front of the network, so it sits in the TOP of the screen (the results panel covers the bottom)
        { pos: v(center.clone().add(new THREE.Vector3(0, span * 0.95, span * 0.42))), look: v(center.clone().add(new THREE.Vector3(0, 0, span * 0.3))), fov: 52 }
      : { pos: v(center.clone().add(new THREE.Vector3(span * 0.62, span * 0.38, span * 0.06))), look: v(center), fov: 46 };
  }

  /** from far away (the whole brain) down to the first cell */
  function introShot(id, aspect = 1) {
    const p = cells.get(id).pos;
    const far = overview(aspect);
    return {
      from: far,
      shots: [{ at: 0.55, pos: v(p.clone().add(new THREE.Vector3(1.5, 1.8, 5))), look: v(p), fov: 50 }],
      to: { pos: v(p.clone().add(new THREE.Vector3(0, 0.3, 1.1))), look: v(p), fov: 48 },
    };
  }

  /** from the last cell back out, until the whole network fills the screen */
  function revealShot(id, aspect = 1) {
    const p = cells.get(id).pos;
    const far = overview(aspect);
    return {
      from: { pos: v(p.clone().add(new THREE.Vector3(0, 0.3, 1.2))), look: v(p), fov: 50 },
      shots: [{ at: 0.35, pos: v(p.clone().add(new THREE.Vector3(2, 2.5, 6))), look: v(p.clone().lerp(center, 0.4)), fov: 50 }],
      to: far,
    };
  }

  return { set, cells, linkShot, introShot, revealShot, setState };
}
