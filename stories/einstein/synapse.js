// SYNAPSE: the branching version of the story (the design is in docs/STORY-TREE.md).
//
// You are the KEEPER: in every scene you hold Einstein's brain, and you decide what happens to it.
// The story is a tree of NODES. A node is a scene in a room, like a chapter of the linear story,
// plus where it goes next:
//
//   next: "id"                one way on
//   choice: { question, at, options: [{ label, target, score, next, voice }] }
//       at       where in the scene the story stops to ask (0..1)
//       target   [x, y, z] in the room: the object the option is about (its marker is drawn there)
//       score    "consent" (what he asked for) or "possession" (deciding for him)
//       voice    what his memory says when you choose it
//   ending: true, verdict: "..."    a leaf of the tree
//
//   real     true = this really happened (★), false = imagined (✦). The end screen says which.
//   room     nodes with the same room share one set (same place, another moment)
//   prepare  adds what the scene needs to an existing room, once, when it is built
//
// The camera data is the same as in story.js (start shot, key shots, end shot).

import { buildStudy } from "./sets/01-study.js";
import { buildAutopsy } from "./sets/02-autopsy.js";
import { buildPermission } from "./sets/03-permission.js";
import { buildEyes } from "./sets/04-eyes.js";
import { buildLab } from "./sets/05-lab.js";
import { buildFired } from "./sets/06-fired.js";
import { buildWichita } from "./sets/07-wichita.js";
import { buildDiamond } from "./sets/08-diamond.js";
import { buildRoad } from "./sets/09-road.js";
import { buildEvelyn } from "./sets/10-evelyn.js";
import { buildReturn } from "./sets/11-return.js";
import { buildMuseum } from "./sets/12-museum.js";
import { createCandle } from "../../src/lights/candle.js";
import { createShowcase } from "../../src/world/props2.js";
import { createTrunk, createMailSack, createUrn, createLetter, createCard, createMicrophone } from "./synapseProps.js";

/** put an object in a room at [x, y, z], turned by ry */
function put(set, object, [x, y, z], ry = 0) {
  object.position.set(x, y, z);
  object.rotation.y += ry;
  set.add(object);
  return object;
}

/** hide every object of a room carrying this hover key (userData.info) */
function hideInfo(set, info) {
  set.scene.traverse((o) => o.userData.info === info && (o.visible = false));
}

export default {
  title: "SYNAPSE",
  start: "wish",
  // the true story, as a path through the tree (it lights up in gold at the end)
  truth: ["wish", "autopsy", "family", "lab", "years43"],
  truthText:
    "In 1955 Thomas Harvey kept the brain, asked the family only afterwards, cut it into 240 pieces, and kept them for *43 years*. He gave them back in 1998. Today 46 slides are on display in a museum: the shrine Einstein did not want.",
  intro: [
    "This is a brain.",
    "Not any brain: the brain of *Albert Einstein*.",
    "Each glowing cell is a memory of what was done to it.",
    "This time, *you* hold it.",
  ],

  nodes: {
    // ───────────────────────── the beginning ─────────────────────────
    wish: {
      title: "The Last Wish",
      place: "Princeton, New Jersey — April 1955",
      real: true,
      set: buildStudy,
      screens: 3.2,
      camera: {
        from: { pos: [0, 1.8, 4.6], look: [-0.2, 1.3, -1] },
        shots: [
          { at: 0.3, pos: [0.9, 1.6, 1.4], look: [0.4, 1.45, -1.1], fov: 38 }, // meet Einstein
          { at: 0.55, pos: [-0.3, 1.7, 1.6], look: [-1.1, 0.8, -0.8], fov: 50 }, // the desk, where the note is
          { at: 0.72, pos: [-0.6, 1.25, 0.2], look: [-1.05, 0.8, -0.75], fov: 40 }, // read the note
        ],
        to: { pos: [0.5, 1.55, 1.3], look: [0.35, 1.45, -1.1] },
      },
      gates: [{ id: "wish", at: 0.5 }],
      lines: [
        "Princeton, April 1955. The most famous mind on Earth is dying.",
        "*Albert Einstein* is 76. He knows his time is running out.",
        "He leaves one last wish on his desk.",
        "*No grave. No monument. No shrine.*",
        "Burn the body. Scatter the ashes in secret.",
        "On April 18, at 1:15 in the morning, he dies.",
      ],
      next: "autopsy",
    },

    autopsy: {
      title: "The Autopsy",
      place: "Princeton Hospital — April 18, 1955",
      real: true,
      set: buildAutopsy,
      screens: 2.8,
      camera: {
        from: { pos: [-0.6, 2.3, 3.6], look: [-0.2, 0.9, -0.7] },
        shots: [
          { at: 0.3, pos: [1.6, 1.6, 1.2], look: [1.3, 1.35, -1.0], fov: 36 }, // Harvey
          { at: 0.55, pos: [0.4, 2.6, 2.0], look: [-0.3, 1.2, -0.7], fov: 50 }, // the lamp over the table
        ],
        to: { pos: [0.9, 2.0, 2.7], look: [0.8, 1.1, -1.3], fov: 54 }, // the table AND the jar in the cabinet
      },
      gates: [{ id: "lamp", at: 0.5 }],
      lines: [
        "Seven hours later. The pathologist on duty is *Thomas Harvey*.",
        "His job: find out why Einstein died.",
        "When it is done, the brain of a genius lies in front of him.",
        "No one has said yes. No one has said no.",
        "*You are Harvey now.*",
      ],
      choice: {
        at: 0.88,
        question: "The brain is in your hands. *No one has said yes. No one has said no.*",
        options: [
          { label: "Put it in the jar", target: [2.2, 1.5, -2.25], score: "possession", next: "family", voice: "So this is how it starts. Quietly. With good intentions." },
          { label: "Put it back in the body", target: [-0.4, 1.05, -0.7], score: "consent", next: "ashes", voice: "Thank you. No one will ever know what you gave up." },
        ],
      },
    },

    // ───────────────────────── you kept it ─────────────────────────
    family: {
      title: "The Family",
      place: "Princeton — April 1955",
      real: true,
      set: buildPermission,
      screens: 2.4,
      camera: {
        from: { pos: [0, 1.7, 4], look: [0, 1.2, -1] },
        to: { pos: [0.4, 1.5, 1.6], look: [0.6, 0.9, -0.7], fov: 50 },
      },
      lines: [
        "The body was cremated the same day. *Without the brain.*",
        "The family learns it from the newspapers.",
        "Einstein's son, *Hans Albert*, is calling.",
      ],
      choice: {
        at: 0.86,
        question: "The telephone rings, and rings. *It's his son.*",
        options: [
          { label: "Pick up and ask his permission", target: [1.1, 0.72, -0.6], score: "consent", next: "lab", voice: "My son. You asked him after. Is that still asking?" },
          { label: "Unplug the telephone", target: [1.35, 0.62, -0.45], score: "possession", next: "cider", voice: "Silence is also an answer." },
        ],
      },
    },

    lab: {
      title: "240 Pieces",
      place: "Philadelphia — 1955",
      real: true,
      set: buildLab,
      screens: 2.8,
      prepare(set) {
        put(set, createMailSack(), [1.9, 0, -1.7]);
        put(set, createTrunk(), [-1.9, 0, -1.8], 0.3);
      },
      camera: {
        from: { pos: [0, 2.7, 1.6], look: [-0.3, 0.8, -0.8] },
        shots: [{ at: 0.45, pos: [0.15, 1.5, 0.55], look: [-0.3, 0.95, -0.8], fov: 40 }], // the whole brain on the bench
        to: { pos: [0, 2.0, 2.8], look: [0, 0.7, -1.3], fov: 58 }, // the bench, the sack, the trunk
      },
      gates: [{ id: "cut", at: 0.45 }],
      lines: [
        "Hans Albert said yes. Only *for science*.",
        "1,230 grams. A little lighter than average.",
        "Cut into *240 blocks*, sliced thinner than a hair, mounted on glass.",
        "Now you must decide where science happens.",
      ],
      choice: {
        at: 0.86,
        question: "240 pieces of a man. *Where do they go?*",
        options: [
          { label: "Mail the slides to scientists", target: [1.9, 0.6, -1.7], score: "possession", next: "shrine", voice: "Now I belong to everyone. Did anyone ask me?" },
          { label: "Lock everything in the trunk", target: [-1.9, 0.55, -1.8], score: "possession", next: "years43", voice: "Not science. Not family. Just you." },
        ],
      },
    },

    cider: {
      title: "The Cider Box",
      place: "Wichita, Kansas — 1978",
      real: true,
      set: buildWichita,
      screens: 2.8,
      camera: {
        from: { pos: [-0.3, 1.8, 4], look: [0, 1.1, -1.2] },
        shots: [{ at: 0.4, pos: [0.6, 1.3, 1.0], look: [1.6, 0.4, -1.4], fov: 45 }], // the corner of the room
        to: { pos: [-0.4, 1.7, 3.3], look: [1.0, 1.2, -1.2], fov: 62 }, // the door and the back window
      },
      gates: [{ id: "box", at: 0.45 }],
      lines: [
        "Twenty-three years later. Nobody knows where the brain is.",
        "It sits in a cider box, under a beer cooler, in Wichita, Kansas.",
        "A young journalist, *Steven Levy*, has found you.",
        "He is knocking at the door.",
      ],
      choice: {
        at: 0.86,
        question: "Someone is knocking. *He knows.*",
        options: [
          { label: "Open the door", target: [3.45, 1.1, 0.2], score: "consent", next: "truth", voice: "Twenty-three years. Finally, someone says it out loud." },
          { label: "Take the box out the window", target: [-1.5, 1.5, -2.45], score: "possession", next: "lost", voice: "Run, then. I'll be the one who disappears." },
        ],
      },
    },

    // ───────────────────────── you put it back ─────────────────────────
    ashes: {
      title: "The Ashes",
      place: "Princeton — April 1955",
      real: false,
      set: buildPermission,
      screens: 2.4,
      prepare(set) {
        put(set, createUrn(), [0.55, 0.585, -0.75]);
        put(set, createLetter(), [1.05, 0.59, -0.5], 0.3);
        const candle = put(set, createCandle({ height: 0.14, intensity: 1.6, shadows: false }), [1.35, 0.585, -0.75]);
        candle.userData.fpKeep = true;
      },
      camera: {
        from: { pos: [0, 1.7, 4], look: [0, 1.2, -1] },
        to: { pos: [0.6, 1.4, 1.3], look: [0.9, 0.7, -0.6], fov: 48 },
      },
      lines: [
        "The body was cremated whole. The ashes were scattered in secret.",
        "His wish was kept.",
        "But a letter is waiting on the table, from his eye doctor, *Henry Abrams*.",
        "*Only the eyes. For memory.*",
      ],
      choice: {
        at: 0.86,
        question: "*Only the eyes. For memory.* What do you do with his letter?",
        options: [
          { label: "Burn it in the candle", target: [1.35, 0.8, -0.75], score: "consent", next: "mystery", voice: "All of me, then. Nothing left behind." },
          { label: "Sign it", target: [1.05, 0.62, -0.5], score: "possession", next: "safe", voice: "Only the eyes. That's what they always say: only a little." },
        ],
      },
    },

    mystery: {
      title: "The Mystery",
      place: "Berkeley, California — 1985",
      real: false,
      set: buildDiamond,
      screens: 2.6,
      prepare(set) {
        put(set, createMicrophone(), [1.6, 0, -0.9]);
      },
      camera: {
        from: { pos: [-0.6, 1.7, 3.8], look: [0, 1.3, -1.5] },
        to: { pos: [0.3, 1.7, 3.4], look: [1.4, 1.2, -1.2], fov: 60 }, // the microphone and the door
      },
      lines: [
        "Thirty years later, scientists still ask what made him different.",
        "Was it his brain? There is nothing left to study.",
        "They have invited you to speak. *Only you know why.*",
      ],
      choice: {
        at: 0.86,
        question: "The room is waiting for an answer. *What do you tell them?*",
        options: [
          { label: "Step up to the microphone", target: [1.6, 1.5, -0.9], score: "consent", next: "promise", voice: "Some questions should stay unanswered." },
          { label: "Leave by the back door", target: [3.45, 1.1, -0.5], score: "possession", next: "legend", voice: "They'll invent me now. Legends don't need a body." },
        ],
      },
    },

    safe: {
      title: "The Safe",
      place: "New York City — 1955",
      real: true,
      set: buildEyes,
      room: "vault",
      screens: 2.6,
      prepare(set) {
        put(set, createCard(), [-1.0, 0.6, -0.8], 0.4);
      },
      camera: {
        from: { pos: [-0.5, 1.7, 3.4], look: [0, 1.3, -1.5] },
        to: { pos: [-0.2, 1.7, 2.6], look: [-0.4, 0.9, -1.4], fov: 56 }, // the boxes and the table
      },
      lines: [
        "Henry Abrams has the eyes.",
        "He locks them in a *safe-deposit box*, in a New York bank.",
        "Years pass. One morning, someone leaves a card on the table.",
      ],
      choice: {
        at: 0.86,
        question: "An auction house's card. *They will pay.*",
        options: [
          { label: "Call the number", target: [-1.0, 0.65, -0.8], score: "possession", next: "market", voice: "So that's my price." },
          { label: "Close the box", target: [0, 1.2, -2.05], score: "possession", next: "eyes", voice: "Hidden is not the same as returned." },
        ],
      },
    },

    // ───────────────────────── the endings ─────────────────────────
    shrine: {
      title: "The Shrine",
      place: "Mütter Museum, Philadelphia — Today",
      real: false,
      ending: true,
      set: buildMuseum,
      screens: 2.4,
      camera: { from: { pos: [0, 1.6, 4.2], look: [0, 1.4, -2] }, to: { pos: [0, 1.4, 0.55], look: [0, 0.95, -0.8] } },
      lines: [
        "The slides travel the world. Every lab wants a piece.",
        "Forty-six of them end up behind glass, in a museum.",
        "Visitors lean over the case and take photos.",
      ],
      verdict: "He became exactly the shrine he refused.",
    },

    years43: {
      title: "43 Years",
      place: "Princeton Hospital — 1998",
      real: true,
      ending: true,
      set: buildReturn,
      screens: 2.6,
      camera: { from: { pos: [0.4, 1.7, 3.8], look: [0, 1.2, -1] }, to: { pos: [0, 1.5, 1.2], look: [0, 1.3, -1.05] } },
      lines: [
        "You lose your job. You keep the jars.",
        "Kansas. A cider box. A road trip across America.",
        "His granddaughter does not want it.",
        "In 1998, after *43 years*, you give back what is left.",
      ],
      verdict: "It took forty-three years to give back what was never his.",
    },

    truth: {
      title: "The Truth",
      place: "The Einstein family — 1978",
      real: false,
      ending: true,
      set: buildEvelyn,
      screens: 2.4,
      camera: { from: { pos: [0, 1.7, 4], look: [0, 1.2, -1.2] }, to: { pos: [0.2, 1.5, 1.6], look: [0.2, 1.25, -1.1] } },
      lines: [
        "You open the door. You tell him everything.",
        "The newspapers call it a scandal. The box goes back to the family.",
        "His brain is cremated. Twenty-three years late.",
      ],
      verdict: "His wish came true. *Twenty-three years late.*",
    },

    lost: {
      title: "Lost",
      place: "Somewhere in America — 1978",
      real: false,
      ending: true,
      set: buildRoad,
      screens: 2.4,
      camera: {
        from: { pos: [3.5, 1.3, 9], look: [0, 0.7, 0] },
        shots: [{ at: 0.5, pos: [0, 2.4, -6.5], look: [0, 0.7, 8], fov: 55 }], // behind the car
        to: { pos: [3.2, 1.4, 1.8], look: [0, 0.85, -0.2] },
      },
      gates: [{ id: "drive", at: 0.4 }],
      lines: [
        "You drive all night, the box on the back seat.",
        "Motel to motel. Name after name.",
        "One day, the box is simply not there any more.",
      ],
      verdict: "Nobody studied him. *Nobody buried him.*",
    },

    promise: {
      title: "The Promise",
      place: "Mütter Museum, Philadelphia — Today",
      real: false,
      ending: true,
      set: buildMuseum,
      screens: 2.4,
      prepare(set) {
        hideInfo(set, "slides"); // the case of slides was never filled
        put(set, createShowcase(), [0, 0, -0.8]);
      },
      camera: { from: { pos: [0, 1.6, 4.2], look: [0, 1.4, -2] }, to: { pos: [0, 1.45, 0.7], look: [0, 0.9, -0.8] } },
      lines: [
        "You tell them the truth: there is nothing to study. You put it back.",
        "Some are angry. Most are silent.",
        "Today, in a museum, there is an empty case. The card says: *Nothing here. As he wished.*",
      ],
      verdict: "Some mysteries belong to the person.",
    },

    legend: {
      title: "The Legend",
      place: "Princeton — 1990s",
      real: false,
      ending: true,
      set: buildFired,
      screens: 2.4,
      camera: { from: { pos: [-1.5, 1.6, 3], look: [0, 1.2, -1] }, to: { pos: [0.3, 1.5, 1.2], look: [0.2, 1.3, -0.9] } },
      lines: [
        "You say nothing. So others speak for you.",
        "A brain in a basement. A brain in a bank. Fake photos, fake jars.",
        "People search for it for fifty years.",
      ],
      verdict: "You kept his body away. *You couldn't keep the legend.*",
    },

    market: {
      title: "The Market",
      place: "New York City — 1994",
      real: false,
      ending: true,
      set: buildEyes,
      room: "vault",
      screens: 2.2,
      camera: { from: { pos: [0.55, 1.35, 0.7], look: [0.6, 1.1, -0.9] }, to: { pos: [-0.5, 1.6, 2.2], look: [-0.9, 0.7, -0.8], fov: 40 } },
      lines: [
        "The auction room is full.",
        "A hammer falls. A number appears on a screen.",
        "Somebody, somewhere, now owns Einstein's eyes.",
      ],
      verdict: "The body became *merchandise*.",
    },

    eyes: {
      title: "The Eyes",
      place: "New York City — Today",
      real: true,
      ending: true,
      set: buildEyes,
      room: "vault",
      screens: 2.2,
      camera: { from: { pos: [-0.5, 1.7, 3.4], look: [0, 1.3, -1.5] }, to: { pos: [0.1, 1.3, 0.4], look: [0, 1.2, -2.1], fov: 40 } },
      lines: [
        "The box closes. The vault door closes.",
        "Abrams never sells them. Never shows them.",
        "It is said the eyes are *still in that box*.",
      ],
      verdict: "They say the eyes are still in that box.",
    },
  },
};
