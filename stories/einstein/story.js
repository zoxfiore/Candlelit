// THE STORY: the list of chapters, in order (12 chapters).
// task / explorePrompt: the first-person part at the end of the chapter (simple, a different action each time).
// Each chapter is pure data, the engine (src/story/director.js) does the rest:
//
//   title, place   shown at the top left
//   set            function that builds the 3D scene (sets/*.js)
//   screens        how long the chapter is, in "screen heights" of scrolling (~1 screen per 10 s of audio)
//   camera         start shot and end shot: { pos: [x, y, z], look: [x, y, z] }
//   audio          voice-over file for this chapter (public/audio/)
//   lines          subtitles, shown one after the other while scrolling. *word* = gold
//   camera.shots   extra "beat" shots between from and to: { at: 0..1, pos, look, fov }
//   gates          interactions: the scroll stops at `at` until the viewer does it
//   variants       BRANCH CHAPTERS: [{ id, when: () => flags.has(...), title, set, lines... }]: the first
//                  whose when() is true replaces the chapter (see src/story/director.js)
//                  { id, at, kind: move|drag|hold|click|keys, prompt }
//
// The lines are the voice-over script, sentence by sentence (same text as the audio files).

import { buildStudy } from "./sets/01-study.js";
import { buildAutopsy, AUTOPSY_LINES } from "./sets/02-autopsy.js";
import { buildPermission, PERMISSION_LINES } from "./sets/03-permission.js";
import { buildEyes } from "./sets/04-eyes.js";
import { buildLab, LAB_LINES } from "./sets/05-lab.js";
import { buildFired, FIRED_LINES } from "./sets/06-fired.js";
import { buildCourt, COURT_LINES } from "./sets/06b-court.js";
import { buildWichita, WICHITA_LINES } from "./sets/07-wichita.js";
import { buildDiamond, DIAMOND_LINES } from "./sets/08-diamond.js";
import { buildRoad, ROAD_LINES } from "./sets/09-road.js";
import { buildEvelyn, EVELYN_LINES } from "./sets/10-evelyn.js";
import { buildRiver, RIVER_LINES } from "./sets/10b-river.js";
import { buildReturn } from "./sets/11-return.js";
import { buildMuseum } from "./sets/12-museum.js";
import { story as flags } from "../../src/story/state.js"; // what you did (for the branch chapters)

export default {
  title: "The Stolen Brain of Albert Einstein",
  chapters: [
    {
      title: "The Last Wish",
      task: "Find one of his hidden letters",
      explorePrompt: "Take the candle. Einstein hid two letters in this house. Find one. (Books and drawers keep secrets...)",
      exploreAt: 0.88, // after his death: you search the dark house with a candle
      place: "Princeton, New Jersey — April 1955",
      set: buildStudy,
      screens: 4.6,
      camera: {
        from: { pos: [0, 1.8, 4.6], look: [-0.2, 1.3, -1] },
        shots: [
          { at: 0.3, pos: [0.9, 1.6, 1.4], look: [0.4, 1.45, -1.1], fov: 38 }, // meet Einstein
          { at: 0.55, pos: [-0.3, 1.7, 1.6], look: [-1.1, 0.8, -0.8], fov: 50 }, // the desk, where the note is
          { at: 0.72, pos: [-0.6, 1.25, 0.2], look: [-1.05, 0.8, -0.75], fov: 40 }, // read the note
        ],
        to: { pos: [0.5, 1.55, 1.3], look: [0.35, 1.45, -1.1] },
      },
      audio: "audio/chapter-01.mp3",
      lines: [
        "Princeton, New Jersey. April 1955.",
        "In this quiet house lives the most famous scientist in the world: *Albert Einstein*.",
        "The man who showed that time can slow down, and that a tiny bit of matter hides a huge amount of energy.",
        "He is 76 years old, and he knows his time is running out.",
        "He gives his family one last wish: no grave, no monument, *no shrine*.",
        "Burn my body, he says, and scatter the ashes in secret.",
        "His desk is just as he left it: pipes, letters, and an equation he never finished.",
        "Upstairs, the house is silent. Downstairs, the radio talks about the weather.",
        "On April 18, at 1:15 in the morning, Albert Einstein dies at Princeton Hospital.",
        "Before dawn, the house is dark. Somewhere inside, he left two letters. *Find one.*",
      ],
    },
    {
      title: "The Autopsy",
      task: "Balance the scale: weigh the brain",
      explorePrompt: "The power is out. Take the candle. Weigh the brain on the scale, then decide what happens to it.",
      exploreAt: 0.77, // after "the power fails"
      place: "Princeton Hospital — April 18, 1955",
      set: buildAutopsy,
      screens: 4.2,
      camera: {
        from: { pos: [-0.6, 2.3, 3.6], look: [-0.2, 0.9, -0.7] },
        shots: [
          { at: 0.2, pos: [1.6, 1.6, 1.2], look: [1.3, 1.35, -1.0], fov: 36 }, // Harvey
          { at: 0.3, pos: [-1.3, 2.0, -0.3], look: [-2.9, 2.2, -0.6], fov: 34 }, // the stopped clock
          { at: 0.39, pos: [-1.2, 1.6, 2.0], look: [-2.9, 1.6, 2.4], fov: 38 }, // the X-ray light box
          { at: 0.5, pos: [0.4, 2.6, 2.0], look: [-0.3, 1.2, -0.7], fov: 50 }, // the lamp over the table
          { at: 0.6, pos: [1.2, 1.7, 1.8], look: [-0.6, 1.4, -2.4], fov: 46 }, // the shadows on the wall
          { at: 0.7, pos: [-1.2, 1.55, 2.3], look: [-1.2, 1.0, 3.8], fov: 44 }, // the brain on the scale
        ],
        to: { pos: [0.9, 1.5, 0.4], look: [1.9, 1.2, 1.5] }, // Harvey leaves with the jar
      },
      gates: [{ id: "lamp", at: 0.55, kind: "drag", prompt: "Hold and drag left / right to swing the surgical lamp." }],
      audio: "audio/chapter-02.mp3",
      lines: AUTOPSY_LINES,
    },
    {
      title: "Permission, Too Late",
      task: "Put the torn front page back together",
      explorePrompt: "Take the candle. Hans Albert tore the front page in four: it lies on the dining table. Put it back together.",
      exploreAt: 0.71, // after "what does a son answer...?"
      place: "Princeton — April 1955",
      set: buildPermission,
      screens: 4.0,
      camera: {
        from: { pos: [0, 1.7, 4], look: [0, 1.2, -1] },
        shots: [
          { at: 0.3, pos: [0.2, 1.5, 0.9], look: [-0.7, 1.3, -1.2], fov: 38 }, // Hans Albert reads
          { at: 0.5, pos: [2.3, 1.55, 1.6], look: [4.7, 1.0, 3.15], fov: 42 }, // the telephone, in the hallway (seen through the archway)
        ],
        to: { pos: [0.2, 1.4, 1.5], look: [0.1, 1.1, -0.8] },
      },
      audio: "audio/chapter-03.mp3",
      lines: PERMISSION_LINES,
    },
    {
      title: "The Eyes",
      task: "Open box 17",
      explorePrompt: "Take the candle. Box 17 has a three-number lock. Abrams left a trace of it somewhere in the bank.",
      place: "New York City",
      set: buildEyes,
      screens: 3.1,
      camera: { from: { pos: [-0.5, 1.7, 3.4], look: [0, 1.3, -1.5] }, to: { pos: [0.55, 1.35, 0.7], look: [0.6, 1.1, -0.9] } },
      audio: "audio/chapter-04.mp3",
      lines: [
        "And the brain is not the only thing taken that day.",
        "Einstein's eye doctor, *Henry Abrams*, is given his eyes.",
        "He locks them in a *safe-deposit box* in a New York bank.",
        "It is said they are still there today.",
        "Abrams never sells them, and never shows them.",
        "Like the brain, the eyes become a secret kept in a box.",
      ],
    },
    {
      title: "240 Pieces",
      task: "Cut two slices on the microtome",
      explorePrompt: "Take the candle. Aim at the microtome's wheel (on the side bench) and HOLD the mouse button to cut two slices.",
      place: "Philadelphia — 1955",
      set: buildLab,
      screens: 3.6,
      camera: {
        from: { pos: [0, 2.7, 1.6], look: [-0.3, 0.8, -0.8] },
        shots: [{ at: 0.45, pos: [0.15, 1.5, 0.55], look: [-0.3, 0.95, -0.8], fov: 40 }], // the whole brain on the bench
        to: { pos: [-0.25, 1.45, 0.35], look: [-0.3, 0.8, -0.85] },
      },
      gates: [{ id: "cut", at: 0.48, kind: "hold", prompt: "Hold the mouse button to cut the brain into 240 blocks." }],
      audio: "audio/chapter-05.mp3",
      lines: LAB_LINES,
    },
    {
      title: "Fired",
      task: "Pack the box — 0 / 4",
      explorePrompt: "Take the candle. Harvey is leaving: one box, room for four things. The jars must go (one is in the meeting room).",
      place: "Princeton — 1960",
      set: buildFired,
      screens: 3.3,
      camera: { from: { pos: [-1.5, 1.6, 3], look: [0, 1.2, -1] }, to: { pos: [0.3, 1.5, 1.2], look: [0.2, 1.3, -0.9] } },
      audio: "audio/chapter-06.mp3",
      lines: FIRED_LINES,
      // BRANCH: Hans Albert said no in chapter 3 -> the family takes Harvey to court
      variants: [
        {
          id: "6b",
          when: () => flags.has("refusedPermission"),
          title: "The Court",
          place: "Trenton, New Jersey — 1960",
          set: buildCourt,
          task: "Take one exhibit to court",
          explorePrompt: "Take the candle. The court calls you as a witness: choose ONE exhibit in the clerk's room, then go to the witness stand.",
          exploreAt: 0.69, // after "the court calls one more witness: you"
          camera: {
            from: { pos: [0, 1.9, 5], look: [0, 1.4, -2.3] },
            shots: [
              { at: 0.28, pos: [0, 1.5, 0.9], look: [0, 2.0, -2.7], fov: 40 }, // the judge, a silhouette
              { at: 0.48, pos: [0, 1.5, 2.6], look: [0, 1.2, 0.8], fov: 50 }, // the two sides
            ],
            to: { pos: [1.2, 1.6, 0.6], look: [2.4, 1.1, -1.4] }, // the witness stand
          },
          lines: COURT_LINES,
        },
      ],
    },
    {
      title: "The Cider Box",
      task: () => (flags.has("hidJars") ? "Find something to lift the loose floorboard" : "Find something to cut the tape"),
      explorePrompt: () =>
        flags.has("hidJars")
          ? "Take the candle. The jars are under a loose floorboard. Find something to pry it up."
          : "Take the candle. The box is taped shut. Find something sharp somewhere in the building.",
      place: "Wichita, Kansas — 1978",
      set: buildWichita,
      screens: 3.6,
      camera: {
        from: { pos: [-0.3, 1.8, 4], look: [0, 1.1, -1.2] },
        shots: [
          { at: 0.35, pos: [-0.6, 1.6, 1.2], look: [0.7, 1.3, -1.2], fov: 38 }, // over Levy's shoulder, on Harvey
          { at: 0.66, pos: [0.6, 1.3, 1.0], look: [1.6, 0.4, -1.4], fov: 45 }, // the corner of the room
        ],
        to: { pos: [1.15, 0.65, 0.2], look: [1.6, 0.25, -1.4] },
      },
      gates: [{ id: "box", at: 0.67, kind: "click", prompt: "Something is hidden under the beer cooler. Click it." }],
      audio: "audio/chapter-07.mp3",
      lines: WICHITA_LINES,
    },
    {
      title: "Counting Cells",
      task: "Collect the samples: 0 / 3",
      explorePrompt: "Take the candle. Three glowing samples are in three rooms of the lab. Collect them, then count the cells.",
      place: "University of California, Berkeley — 1985",
      set: buildDiamond,
      screens: 4.1,
      camera: { from: { pos: [-0.6, 1.7, 3.8], look: [0, 1.3, -1.5] }, to: { pos: [0.4, 1.5, 0.6], look: [0.6, 1.5, -2.4] } },
      audio: "audio/chapter-08.mp3",
      lines: DIAMOND_LINES,
    },
    {
      title: "Driving Mr. Albert",
      task: "Open the trunk of the Buick",
      explorePrompt: "The motel. Take the candle, walk around the car, and open the trunk.",
      exploreAt: 0.87, // the car has stopped at the motel
      place: "Across America — 1997",
      set: buildRoad,
      screens: 4.0,
      camera: {
        from: { pos: [3.5, 1.3, 9], look: [0, 0.7, 0] },
        shots: [
          { at: 0.45, pos: [0, 2.4, -6.5], look: [0, 0.7, 8], fov: 55 }, // behind the car: you drive
          { at: 0.62, pos: [0, 2.6, -6.5], look: [2, 1.6, 12], fov: 50 }, // the crossroads sign
        ],
        to: { pos: [3.2, 1.4, 1.8], look: [0, 0.85, -0.2] },
      },
      gates: [{ id: "drive", at: 0.46, kind: "keys", prompt: "Take the wheel: ← → (or hold the mouse) to steer the Buick." }],
      audio: "audio/chapter-09.mp3",
      lines: ROAD_LINES,
    },
    {
      title: "She Didn't Want It",
      task: "Develop the DNA test",
      explorePrompt: "Take the candle. Evelyn wants to know who she is: the DNA test is on the light box, in the dining room.",
      place: "Berkeley, California — 1997",
      set: buildEvelyn,
      screens: 3.1,
      camera: { from: { pos: [0, 1.7, 4], look: [0, 1.2, -1.2] }, to: { pos: [0.2, 1.5, 1.6], look: [0.2, 1.25, -1.1] } },
      audio: "audio/chapter-10.mp3",
      lines: EVELYN_LINES,
      // BRANCH: the Buick turned toward the Delaware in chapter 9
      variants: [
        {
          id: "10b",
          when: () => flags.has("riverDetour"),
          title: "The River",
          place: "The Delaware River — dawn, 1997",
          set: buildRiver,
          task: "Take the box from Harvey",
          explorePrompt: "Take the candle. Harvey holds the box: take it from him, and walk to the end of the jetty.",
          exploreAt: 0.7,
          camera: {
            from: { pos: [2, 1.7, 8], look: [0, 1, -4] },
            shots: [{ at: 0.45, pos: [-0.2, 1.6, 3.6], look: [-1.2, 1.3, 1.2], fov: 42 }], // Harvey and the box
            to: { pos: [0.3, 1.55, -0.6], look: [0, 1, -9] }, // the jetty
          },
          lines: RIVER_LINES,
        },
      ],
    },
    {
      title: "Back to Princeton",
      task: "Weigh what is left, on the scale",
      explorePrompt: "Take the candle. Weigh what is left of the brain on the scale, find a pen, and sign the receipt.",
      place: "Princeton Hospital — 1998",
      set: buildReturn,
      screens: 3.1,
      camera: { from: { pos: [0.4, 1.7, 3.8], look: [0, 1.2, -1] }, to: { pos: [0, 1.5, 1.2], look: [0, 1.3, -1.05] } },
      audio: "audio/chapter-11.mp3",
      lines: [
        "In 1998, after *43 years*, Harvey brings the brain back to where it all began.",
        "At Princeton Hospital, he hands what is left to the pathologist, *Dr. Elliot Krauss*.",
        "First, they weigh it. Then they count the jars.",
        "The journey is over.",
        "Dr. Elliot Krauss locks the brain away at the hospital.",
        "Thomas Harvey dies in 2007, at the age of 94.",
      ],
      // BRANCH: you found Einstein's eyes (chapter 2) AND Abrams' letter (chapter 4)
      variants: [
        {
          id: "11b",
          when: () => flags.has("eyesSecret") && flags.has("abramsLetter"),
          title: "The Vault, Again",
          place: "New York City — 1998",
          set: () => buildEyes({ again: true }),
          task: "Open box 17",
          explorePrompt: "Take the candle. Abrams' letter in your pocket, Evelyn beside you: box 17 is waiting.",
          camera: { from: { pos: [-0.5, 1.7, 3.4], look: [0, 1.3, -1.5] }, to: { pos: [0.55, 1.35, 0.7], look: [0.9, 1.2, -0.6] } },
          lines: [
            "Before the brain goes back to Princeton, you take a detour: New York.",
            "In your pocket, Abrams' letter: *I could not let them burn.*",
            "Henry Abrams is gone now. The box is still rented in his name.",
            "With you comes *Evelyn Einstein*, Albert's granddaughter.",
            "The bank agrees to open box 17, one last time.",
            "Forty-three years in the dark.",
          ],
        },
      ],
    },
    {
      title: "Still Arguing",
      task: "Turn on the lights",
      explorePrompt: "The museum is closed. Turn on the lights, read the case... and find his letter, one last time.",
      place: "Mütter Museum, Philadelphia — Today",
      set: buildMuseum,
      screens: 3.1,
      camera: { from: { pos: [0, 1.6, 4.2], look: [0, 1.4, -2] }, to: { pos: [0, 1.4, 0.55], look: [0, 0.95, -0.8] } },
      audio: "audio/chapter-12.mp3",
      lines: [
        "Today, *46 slides* of Einstein's brain are on display at the Mütter Museum, in Philadelphia.",
        "Anyone can buy a ticket, lean over the glass, and look at them.",
        "Einstein wanted no grave, no monument, no shrine.",
        "He got one anyway.",
        "Every year, thousands of visitors stop in front of this glass.",
        "Some come for science. Most come because of a story.",
        "So... what made Einstein a genius?",
        "*Scientists are still arguing.*",
      ],
    },
  ],
};
