// Small objects the branching story adds to existing rooms, for its choices:
// a trunk and a postal sack in the lab, an urn and a letter at the family home, a microphone in
// Berkeley, an auction house's card in the bank vault...
// Simple shapes on purpose: they only need to be recognisable at a glance, by candle light.

import * as THREE from "three";
import { canvasTexture } from "../../src/world/procedural.js";

const shadowed = (o) => (o.traverse((m) => m.isMesh && (m.castShadow = m.receiveShadow = true)), o);

/** a wooden trunk with iron bands and a padlock */
export function createTrunk() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: "#4a2e1a", roughness: 0.8 });
  const iron = new THREE.MeshStandardMaterial({ color: "#2a2826", metalness: 0.7, roughness: 0.4 });
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 0.5), wood).translateY(0.225));
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.9, 16, 1, false, 0, Math.PI), wood);
  lid.rotation.z = Math.PI / 2;
  lid.position.y = 0.45;
  g.add(lid);
  for (const x of [-0.32, 0.32]) g.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.47, 0.52), iron).translateX(x).translateY(0.235));
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.04), new THREE.MeshStandardMaterial({ color: "#c9a040", metalness: 1, roughness: 0.3 })).translateY(0.4).translateZ(0.27));
  return shadowed(g);
}

/** a canvas postal sack, tied at the top, with a stencilled "U.S. MAIL" */
export function createMailSack() {
  const map = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = "#b8a684";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(60,40,20,0.85)";
    c.font = 'bold 34px "Courier New", monospace';
    c.textAlign = "center";
    c.fillText("U.S. MAIL", w / 2, h * 0.55);
  });
  const pts = [[0, 0], [0.22, 0.02], [0.28, 0.2], [0.26, 0.45], [0.16, 0.62], [0.05, 0.7], [0.07, 0.78], [0, 0.8]].map(([x, y]) => new THREE.Vector2(x, y));
  const sack = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), new THREE.MeshStandardMaterial({ map, roughness: 1 }));
  return shadowed(sack);
}

/** a small funeral urn */
export function createUrn() {
  const pts = [[0, 0], [0.06, 0], [0.07, 0.02], [0.05, 0.05], [0.09, 0.12], [0.1, 0.18], [0.07, 0.24], [0.04, 0.26], [0.05, 0.29], [0, 0.3]].map(([x, y]) => new THREE.Vector2(x, y));
  const urn = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), new THREE.MeshStandardMaterial({ color: "#3a4a52", metalness: 0.6, roughness: 0.35 }));
  return shadowed(urn);
}

/** a letter lying flat, with a few lines of handwriting */
export function createLetter(lines = 7) {
  const map = canvasTexture(256, 340, (c, w, h) => {
    c.fillStyle = "#ebdfc4";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(40,40,90,0.7)";
    c.lineWidth = 2.5;
    for (let i = 0; i < lines; i++) {
      const y = 50 + i * 30;
      c.beginPath();
      c.moveTo(24, y);
      for (let x = 24; x < 200 - (i % 3) * 30; x += 8) c.lineTo(x, y + Math.sin(x * 0.4) * 2.5);
      c.stroke();
    }
  });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.28), new THREE.MeshStandardMaterial({ map, roughness: 0.95, side: THREE.DoubleSide }));
  sheet.rotation.x = -Math.PI / 2;
  sheet.receiveShadow = true;
  return sheet;
}

/** a business card: the auction house */
export function createCard() {
  const map = canvasTexture(256, 150, (c, w, h) => {
    c.fillStyle = "#f4efe4";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#1a1410";
    c.textAlign = "center";
    c.font = 'italic 30px Georgia, serif';
    c.fillText("Halbrook & Sons", w / 2, 62);
    c.font = '18px Georgia, serif';
    c.fillText("Fine Auctions · New York", w / 2, 98);
  });
  const card = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.065), new THREE.MeshStandardMaterial({ map, roughness: 0.8, emissive: "#ffe8c0", emissiveIntensity: 0.15, emissiveMap: map }));
  card.rotation.x = -Math.PI / 2;
  return card;
}

/** a 1980s microphone on a stand */
export function createMicrophone() {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: "#1c1c1e", metalness: 0.8, roughness: 0.35 });
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.03, 20), metal).translateY(0.015));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.45, 8), metal).translateY(0.74));
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), new THREE.MeshStandardMaterial({ color: "#8a8a8e", metalness: 0.9, roughness: 0.3 }));
  head.position.y = 1.5;
  g.add(head);
  return shadowed(g);
}
