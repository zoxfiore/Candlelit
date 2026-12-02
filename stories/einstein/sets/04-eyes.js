// Chapter 4 — New York: Einstein's eye doctor, Henry Abrams, keeps his eyes in a safe-deposit box.
// A bank vault, a hall, the bank lobby and an office.  (Also the set of the branch chapter
// "The Vault, Again": buildEyes({ again: true }).)
//
// YOUR TURN (first person, candle):
//   1. THE CODE: box 17 has a 3-digit lock. At the lobby counter, Abrams' appointment card says the
//      box was rented "on the day he died": April 18 -> 4-1-8.
//   2. THE CHOICE: inside, a small jar. Photograph Einstein's eyes (for science), or close the box
//      and leave them in peace (the photo then hangs in the museum in chapter 12).
//   3. Read the safe-deposit receipt: the chapter ends.
// HIDDEN (only if you found the eyes jar in chapter 2): the number of the morgue drawer you opened
//   (No. 23 to 26) is ALSO a box of this vault. Inside: Abrams' letter, "I could not let them burn."
//   (Finding both opens the branch chapter "The Vault, Again" in place of chapter 11.)
//
// THE VAULT, AGAIN (1998): you come back with Abrams' letter, and Evelyn, Einstein's granddaughter.
//   Box 17 is opened for you. The choice: give the eyes to the family, or leave them where they are.

import * as THREE from "three";
import { createSet } from "../../../src/world/set.js";
import { placeModel } from "../../../src/world/models.js";
import { placeCharacter } from "../../../src/characters/cast.js";
import { createAmbient, createHangingLamp } from "../../../src/lights/lamps.js";
import { createLayout } from "../../../src/world/layout.js";
import { furnishRoom } from "../../../src/world/furnish.js";
import { canvasTexture } from "../../../src/world/procedural.js";
import { createCombinationLock } from "../../../src/world/props2.js";
import { clueObject } from "../../../src/world/evidence.js";
import { tick, chime } from "../../../src/audio/synth.js";
import { flashNote, setTask } from "../../../src/ui/task.js";
import { askChoice } from "../../../src/ui/choice.js";
import { story } from "../../../src/story/state.js";
import { label, clickBox, createEyesJar } from "../../../src/world/kit.js";

/** a wall of small numbered steel doors (on the right of the vault): doors[n] = { door, label, out, target } */
function lockerWall() {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: "#9a9a90", metalness: 0.85, roughness: 0.35 });
  const doors = {};
  let n = 1;
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 6; col++, n++) {
      const num = n;
      const plate = canvasTexture(64, 40, (c) => {
        c.fillStyle = "#c8c0a8";
        c.fillRect(0, 0, 64, 40);
        c.fillStyle = "#1a1410";
        c.font = "bold 24px Georgia";
        c.textAlign = "center";
        c.fillText(String(num), 32, 29);
      });
      const door = new THREE.Group();
      door.position.set(col * 0.36, 0.5 + row * 0.3, 0);
      const front = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.05), steel);
      front.castShadow = front.receiveShadow = true;
      const plateMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.056), new THREE.MeshStandardMaterial({ map: plate }));
      plateMesh.position.z = 0.026;
      // the box behind the door (seen when it slides out)
      // the long box behind the door (it slides out of the wall)
      const tray = new THREE.Group();
      tray.position.z = -0.2;
      for (const [w, h, d, x, y, z] of [[0.3, 0.01, 0.4, 0, -0.105, 0], [0.01, 0.24, 0.4, -0.145, 0.015, 0], [0.01, 0.24, 0.4, 0.145, 0.015, 0], [0.3, 0.24, 0.01, 0, 0.015, -0.195], [0.3, 0.01, 0.4, 0, 0.135, 0]]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), steel);
        m.position.set(x, y, z);
        tray.add(m);
      }
      door.add(front, plateMesh, tray);
      door.userData.interact = () => flashNote(`Box ${num}. Locked.`);
      g.add(door);
      doors[num] = { door, out: 0, target: 0, z0: 0 };
    }
  }
  g.userData.doors = doors;
  return g;
}

/** Abrams' appointment card */
function appointmentCard() {
  const map = canvasTexture(300, 180, (c, w, h) => {
    c.fillStyle = "#f2ead6";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#2a1e14";
    c.font = "bold 20px Georgia";
    c.fillText("Dr. Henry ABRAMS", 20, 40);
    c.font = '16px "Special Elite", monospace';
    c.fillText("Safe-deposit box No. 17", 20, 80);
    c.fillText("Rented on the day he died.", 20, 112);
    c.fillText("Combination: that date.", 20, 144);
  });
  const g = new THREE.Group();
  const card = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.09), new THREE.MeshStandardMaterial({ map, roughness: 0.9, emissive: "#ffd080", emissiveIntensity: 0.1 }));
  card.rotation.x = -Math.PI / 2;
  g.add(card, clickBox(0.22, 0.06, 0.16));
  return g;
}

export function buildEyes({ again = false } = {}) {
  const set = createSet({ background: "#060505" });
  createLayout(set, {
    height: 3,
    rooms: [
      { x0: -3, x1: 3, z0: -2.25, z1: 4.5, floor: "checker-floor", floorColor: "#ffffff", wall: "bricks", wallColor: "#ffffff", lampIntensity: again ? 0.8 : 1.4 },
      { x0: -5, x1: -3, z0: -2.25, z1: 4.5, floor: "checker-floor", floorColor: "#d8d8d0", wallColor: "#8a8270", theme: "hall", furnish: furnishRoom },
      { x0: -10, x1: -5, z0: -2.25, z1: 4.5, floor: "checker-floor", floorColor: "#e0e0d8", wallColor: "#9a8a70", theme: "bank", furnish: furnishRoom },
      { x0: 3, x1: 6.5, z0: -2.25, z1: 1.5, wallColor: "#7a7262", floorColor: "#5a4636", theme: "office", furnish: furnishRoom },
    ],
    doors: [{ x: -3, z: 1.0 }, { x: -5, z: 1.0 }, { x: 3, z: -1.4 }],
    windows: [{ x: -10, z: 1.0 }],
  });

  placeModel(set, "safe-deposit-wall", 0, -2.2, { y: 0.1, info: "safe" });
  placeModel(set, "table", -1.0, -0.9, { scale: 0.75 });
  const wall = lockerWall();
  wall.position.set(2.92, 0, 0.6);
  wall.rotation.y = -Math.PI / 2;
  set.add(wall);
  const doors = wall.userData.doors;
  const box17 = doors[17];

  // ---- box 17: the lock (not in "again": the bank opens it for you) and the jar inside ----
  let opened = false, decided = false;
  const eyes = createEyesJar();
  eyes.position.set(-0.08, 0.14, -0.1); // taken out of the box and set on its lid, where you can see it
  eyes.visible = false;
  box17.door.add(eyes);
  const openBox17 = () => {
    opened = true;
    box17.target = 1;
    eyes.visible = true;
    tick(0.1);
    setTask("Look inside box 17");
  };
  if (!again) {
    const lock = createCombinationLock("418", () => {
      chime();
      flashNote("4 - 1 - 8. April 18. The lock gives.");
      openBox17();
    });
    lock.scale.setScalar(0.45);
    lock.position.set(0.06, -0.07, 0.03);
    box17.door.add(lock);
    box17.door.userData.interact = () => (opened ? null : flashNote("Box 17. A three-number lock. Abrams must have left a trace somewhere in the bank."));
  } else {
    box17.door.userData.interact = () => !opened && openBox17();
  }

  // the card at the lobby counter (two rooms away)
  if (!again) {
    const card = appointmentCard();
    card.position.set(-7.9, 1.11, -1.45);
    card.rotation.y = 0.3;
    set.add(card);
    card.userData.interact = () => flashNote("“Rented on the day he died. Combination: that date.” He died on April 18...");
  }

  // the choice, at the jar
  eyes.userData.interact = async () => {
    if (decided) return;
    decided = true;
    if (!again) {
      const i = await askChoice("Two eyes, in a small jar. *Einstein's eyes.* What do you do?", ["Photograph them, for science", "Close the box. Leave them in peace."]);
      if (i === 0) {
        story.set("photoEyes");
        story.add("science", 1);
        flash = 1;
        flashNote("Click. A white flash in the vault. The photo will outlive everyone here.");
      } else {
        story.set("leftEyes");
        story.add("respect", 1);
        eyes.visible = false;
        flashNote("You put the jar back inside the box, without a picture. Some things should not be looked at.");
      }
      setTask("Read the safe-deposit receipt");
    } else {
      const i = await askChoice("Evelyn looks at the jar for a long time. “They were *his*. What happens to them now?”", ["Give the eyes to the family", "Leave them here, in the box"]);
      if (i === 0) {
        story.set("eyesToFamily");
        story.add("respect", 2);
        eyes.visible = false;
        flashNote("She holds the jar with both hands. “Thank you.”");
      } else {
        story.set("eyesStay");
        story.add("secret", 1);
        eyes.visible = false;
        flashNote("The jar goes back into the box, and the box back into the dark. It is said they are still there.");
      }
      setTask("Read the bank's release form");
    }
  };

  // ---- the hidden box: the number of the morgue drawer of chapter 2 ----
  if (!again) {
    const secretNo = 23 + story.pick("ch2.lockedDrawer", [0, 1, 2, 3]);
    const secret = doors[secretNo];
    const note = label("I could not let them burn.\n— H.A.", { w: 0.18, h: 0.1, size: 24 });
    note.rotation.x = -Math.PI / 2;
    note.position.set(0, 0.142, -0.2); // lying on the lid of the box
    note.visible = false;
    secret.door.add(note);
    secret.door.userData.interact = () => {
      if (!story.has("eyesSecret")) return flashNote(`Box ${secretNo}. Locked.`);
      if (secret.target) return;
      secret.target = 1;
      note.visible = true;
      tick(0.08);
      story.set("abramsLetter");
      story.add("secret", 1);
      flashNote(`Box ${secretNo}: the number of the drawer in the morgue. A note in Abrams' hand: “I could not let them burn.”`);
    };
  }

  // ---- the people ----
  if (!again) placeCharacter(set, "abrams", 0.6, -0.9);
  else {
    placeCharacter(set, "evelyn", 0.9, -0.6);
  }

  set.add(createAmbient(again ? 0.32 : 0.5, again ? "#a0b0c0" : "#c0a888"));
  const lamp = set.add(createHangingLamp({ intensity: again ? 12 : 20, angle: 0.9 }));
  lamp.position.set(0.2, 3, -0.8);
  set.scene.userData.noWalk.push({ minX: -1.6, maxX: -0.4, minZ: -1.5, maxZ: -0.3 });
  // the photo flash
  const flashLight = new THREE.PointLight("#ffffff", 0, 6, 2);
  flashLight.position.set(1.8, 1.6, 0.6);
  set.add(flashLight);
  let flash = 0;

  let receipt = null;
  set.onUpdate((time, delta, t) => {
    if (again && t > 0.05 && !story.has("sawVault")) story.set("sawVault"); // you reached this hidden chapter
    for (const d of Object.values(doors)) {
      d.out += (d.target - d.out) * Math.min(1, delta * 3);
      d.door.position.z = d.out * 0.45;
    }
    flash = Math.max(0, flash - delta * 3);
    flashLight.intensity = flash * 40;
    // the receipt (the clue) appears once you have decided
    receipt ??= clueObject(set.scene, again ? "vault" : "safe");
    if (receipt) receipt.visible = decided;
  });
  return set;
}
