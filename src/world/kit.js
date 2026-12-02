// THE KIT: small pieces several chapters share (labels, the brain, the balance scale and its weights,
// jars, a hint that glows when you look closely, things that fly in an arc).

import * as THREE from "three";
import { canvasTexture } from "./procedural.js";

export const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...extra });
export const box = (w, h, d, mat, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
};

/** a paper label */
export function label(text, { w = 0.2, h = 0.075, size = 30, font = '"Special Elite", "Courier New", monospace' } = {}) {
  const map = canvasTexture(256, Math.round((256 * h) / w), (c, cw, ch) => {
    c.fillStyle = "#efe6d0";
    c.fillRect(0, 0, cw, ch);
    c.fillStyle = "#2a1e14";
    c.font = `${size}px ${font}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    const rows = text.split("\n");
    rows.forEach((r, i) => c.fillText(r, cw / 2, ch / 2 + (i - (rows.length - 1) / 2) * size * 1.15));
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: 0.9 }));
}

/** a human brain: a sphere pushed in and out into folds, with the groove between the two halves */
export function createBrain() {
  const geo = new THREE.SphereGeometry(0.075, 64, 40);
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const folds =
      Math.sin(v.x * 30 + Math.sin(v.y * 9) * 2.2) * Math.sin(v.z * 26 + v.y * 12) * 0.55 +
      Math.sin(v.y * 34 + v.x * 8 + Math.sin(v.z * 7)) * 0.45;
    const groove = Math.exp(-((v.x / 0.07) ** 2)) * (v.y > -0.2 ? 0.16 : 0.02);
    v.multiplyScalar(0.075 * (1 + folds * 0.05) * (1 - groove));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.scale(1, 0.8, 1.25); // longer from front to back, flatter underneath
  geo.computeVertexNormals();
  const brain = new THREE.Mesh(geo, std("#c99a90", { roughness: 0.45, emissive: "#3a1410", emissiveIntensity: 0.25 }));
  brain.castShadow = true;
  return brain;
}

/** a brass weight with its value engraved on top */
export function createWeight(grams) {
  const r = 0.012 + 0.0042 * Math.cbrt(grams);
  const h = r * 1.25;
  const top = canvasTexture(128, 128, (c) => {
    c.fillStyle = "#b08838";
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#4a3410";
    c.font = `bold ${grams >= 1000 ? 34 : 44}px Georgia`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(grams >= 1000 ? "1 kg" : `${grams}`, 64, 66);
  });
  const brass = std("#c89a40", { metalness: 0.9, roughness: 0.3 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28), [brass, new THREE.MeshStandardMaterial({ map: top, metalness: 0.8, roughness: 0.35 }), brass]);
  body.position.y = h / 2;
  body.castShadow = true;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(r * 0.32, 12, 8), brass);
  knob.position.y = h + r * 0.15;
  const g = new THREE.Group();
  g.add(body, knob);
  g.add(new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.06, r * 2.2), h + 0.04, Math.max(0.06, r * 2.2)), new THREE.MeshBasicMaterial({ visible: false })).translateY(h / 2)); // easy to click
  g.userData.grams = grams;
  g.userData.height = h + r * 0.3;
  return g;
}

/** a balance scale: a beam on a pillar, a pan hanging from each end */
export function createScale() {
  const g = new THREE.Group();
  const brass = std("#b8913c", { metalness: 0.9, roughness: 0.28 });
  const dark = std("#2a2420", { roughness: 0.5 });
  g.add(box(0.36, 0.03, 0.16, dark, 0, 0.015, 0));
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.34, 12), brass);
  pillar.position.y = 0.2;
  g.add(pillar);
  const beam = new THREE.Group();
  beam.position.y = 0.37;
  beam.add(box(0.46, 0.012, 0.014, brass));
  // the needle and its dial: when they point straight up, the scale is balanced
  const needle = box(0.006, 0.12, 0.004, std("#1a1410"), 0, 0.06, 0.012);
  beam.add(needle);
  g.add(beam);
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.07, 32, Math.PI / 3, Math.PI / 3), std("#e8dcc0", { side: THREE.DoubleSide }));
  dial.position.set(0, 0.37, 0.004);
  g.add(dial);
  const mark = box(0.003, 0.03, 0.002, std("#8a1414"), 0, 0.44, 0.006);
  g.add(mark);
  const pans = [-1, 1].map((side) => {
    const pan = new THREE.Group();
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.07, 0.018, 32), brass);
    dish.castShadow = dish.receiveShadow = true;
    pan.add(dish);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.0015, 0.0015, 0.2, 4), brass);
      rod.position.set(Math.cos(a) * 0.05, 0.1, Math.sin(a) * 0.05);
      rod.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25);
      pan.add(rod);
    }
    g.add(pan);
    return { side, pan };
  });
  let angle = 0, speed = 0;
  g.userData.target = 0;
  /** every frame: the beam swings toward its target like a real one (spring + friction) */
  g.userData.step = (delta) => {
    speed += ((g.userData.target - angle) * 40 - speed * 4) * delta;
    angle += speed * delta;
    beam.rotation.z = angle;
    for (const { side, pan } of pans) pan.position.set(side * 0.22 * Math.cos(angle), 0.37 + side * 0.22 * Math.sin(angle) - 0.21, 0);
    return Math.abs(speed);
  };
  g.userData.pans = pans; // [left (the brain), right (the weights)]
  return g;
}

/** an open jar of formalin, and its lid lying next to it */
export function createOpenJar() {
  const g = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({ color: "#d8f0e8", roughness: 0.05, transparent: true, opacity: 0.25 });
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.27, 28, 1, true), glass).translateY(0.135));
  g.add(new THREE.Mesh(new THREE.CircleGeometry(0.11, 28), glass).rotateX(-Math.PI / 2).translateZ(0.002));
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.21, 28), new THREE.MeshStandardMaterial({ color: "#c8d890", transparent: true, opacity: 0.32, emissive: "#a8c060", emissiveIntensity: 0.08 }));
  liquid.position.y = 0.105;
  g.add(liquid);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.025, 28), std("#3a3a3a", { metalness: 0.7 }));
  lid.position.set(-0.2, 0.0125, 0.02);
  lid.castShadow = true;
  g.add(lid);
  const tag = label("A. EINSTEIN\n18.IV.1955", { w: 0.11, h: 0.07, size: 26 });
  tag.position.set(0, 0.13, -0.112); // on the side you look at (you face +z, the jar faces you with -z)
  tag.rotation.y = Math.PI;
  tag.visible = false;
  g.add(tag);
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, 0.26), new THREE.MeshBasicMaterial({ visible: false })).translateY(0.15)); // easy to click
  g.userData.lid = lid;
  g.userData.tag = tag;
  return g;
}

/** a tiny jar with two eyes floating in it */
export function createEyesJar() {
  const g = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({ color: "#e0f0ea", roughness: 0.05, transparent: true, opacity: 0.3 });
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.11, 20), glass).translateY(0.055));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.015, 20), std("#2a2a2a", { metalness: 0.7 })).translateY(0.115));
  const iris = canvasTexture(64, 64, (c) => {
    c.fillStyle = "#f2efe6";
    c.fillRect(0, 0, 64, 64);
    c.fillStyle = "#5a4a3a";
    c.beginPath();
    c.arc(32, 32, 13, 0, 7);
    c.fill();
    c.fillStyle = "#0a0806";
    c.beginPath();
    c.arc(32, 32, 6, 0, 7);
    c.fill();
  });
  for (const [x, ry] of [[-0.017, 0.5], [0.019, -0.3]]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.016, 16, 12), new THREE.MeshStandardMaterial({ map: iris, roughness: 0.3 }));
    eye.position.set(x, 0.05, 0.005);
    eye.rotation.y = ry - Math.PI / 2;
    g.add(eye);
  }
  const tag = label("Dr. H. ABRAMS", { w: 0.08, h: 0.025, size: 26 });
  tag.position.set(0, 0.03, 0.046);
  g.add(tag);
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.12), new THREE.MeshBasicMaterial({ visible: false })).translateY(0.06)); // easy to click
  return g;
}


/** an invisible box around something small, so it is easy to click */
export function clickBox(w, h, d, y = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false }));
  m.position.y = y;
  return m;
}

/**
 * Hints: an object glows faintly when you look at it from close by (first person), like the hidden
 * letters of chapter 1. hints.add(mesh, active?) — hints.update(ctx, delta) every frame.
 * The mesh's material is cloned, so only this object glows.
 */
export function createHints({ distance = 2.4, strength = 0.4, color = "#ffb060" } = {}) {
  const list = [];
  const ray = new THREE.Raycaster();
  return {
    add(mesh, active = () => true) {
      mesh.material = mesh.material.clone();
      mesh.material.emissive = new THREE.Color(color);
      mesh.material.emissiveIntensity = 0;
      list.push({ mesh, active });
      return mesh;
    },
    update(ctx, delta) {
      const fp = document.body.classList.contains("first-person");
      if (fp) ray.setFromCamera(ctx.input.pointer, ctx.camera);
      for (const h of list) {
        const hit = fp && h.active() ? ray.intersectObject(h.mesh, false)[0] : null;
        const goal = hit && hit.distance < distance ? strength : 0;
        h.mesh.material.emissiveIntensity += (goal - h.mesh.material.emissiveIntensity) * Math.min(1, delta * 5);
      }
    },
  };
}

/** things that fly in an arc to a new place: motions.fly(obj, toVector3, { time, arc, then }) */
export function createMotions() {
  const list = [];
  return {
    fly(obj, to, { time = 1, arc = 0.25, then = null } = {}) {
      list.push({ obj, from: obj.position.clone(), to: to.clone(), t: 0, time, arc, then });
    },
    update(delta) {
      for (let i = list.length - 1; i >= 0; i--) {
        const m = list[i];
        m.t = Math.min(1, m.t + delta / m.time);
        const k = m.t * m.t * (3 - 2 * m.t);
        m.obj.position.lerpVectors(m.from, m.to, k);
        m.obj.position.y += Math.sin(k * Math.PI) * m.arc;
        if (m.t >= 1) {
          list.splice(i, 1);
          m.then?.();
        }
      }
    },
  };
}

/** run fn once, the first frame a condition is true (to change a scene with what you did before) */
export function once() {
  const done = new Set();
  return (key, fn) => {
    if (done.has(key)) return;
    done.add(key);
    fn();
  };
}
