// HINTS for the first-person tasks: what the 💡 button says when the viewer is stuck.
//
// For each chapter (by title), a list of tasks. A task is recognised by the START of the text shown
// in the task box (sets change it with setTask(...), e.g. "Pack the box — 2 / 4").
// Each task has 2 or 3 hints, from a gentle nudge to the full solution, shown one at a time:
//   1. where to look      2. what to do      3. the exact answer
// A hint can be a function: it is called when shown, so it can read what happened in this game
// (the weight to find in chapter 11 depends on your earlier choices).
//
// The puzzles themselves are unchanged: these only explain them. (Solutions: see README.md.)

import { story as game } from "../../src/story/state.js";

/** chapter 11: what is left of the brain, in grams, after this game's choices (same rule as 11-return.js) */
const remaining = () => 1230 - (game.has("triedToReturn") ? 40 : 0) - (game.has("gaveJar") ? 170 : 0) - (game.has("gaveSample") ? 12 : 0);
/** which brass weights make a number (1000, 200, 100, 50, 20, 20, 10, 5, 2, 1) */
function weightsFor(total) {
  const parts = [];
  for (const w of [1000, 200, 100, 50, 20, 20, 10, 5, 2, 1]) if (w <= total) (total -= w), parts.push(w);
  return parts.join(" + ");
}

const read = (where) => [`It is ${where}. It glows faintly: walk close and tap / click it to read it.`];

export default {
  "The Last Wish": [
    {
      task: "Find one of his hidden letters",
      hints: [
        "Einstein hid two letters in books and drawers. Walk through the house with the candle and look at the shelves and the chests of drawers.",
        "Try the MIDDLE book of a shelf (study wall, living room, or the books on the bedroom chest), or the TOP drawer of a chest of drawers. The right one glows faintly when you are close.",
        "Click the book: an envelope with a red seal rises — click the envelope. For a drawer: open it, then click the envelope inside. The first letter you read ends the chapter.",
      ],
    },
  ],

  "The Autopsy": [
    {
      task: "Balance the scale",
      hints: [
        "The scale is on the table at the back of the autopsy room.",
        "Click the brass weights to put them on the pan (click one again to take it off). The pan must weigh what the brain weighs: 1,230 grams.",
        "Put on: 1000 + 200 + 20 + 10 = 1,230 g.",
      ],
    },
    {
      task: "Harvey is gone",
      hints: [
        "This is a choice, not a puzzle: there is no wrong answer.",
        "Click the jar of formalin on the table (the brain is kept), or walk into the corridor and click the gurney (you try to send it to the crematorium).",
      ],
    },
    { task: "Read the autopsy report", hints: read("on the table") },
  ],

  "Permission, Too Late": [
    {
      task: "Put the torn front page",
      hints: [
        "The four torn pieces lie on the dining table, in the next room.",
        "Click a piece: it turns a quarter turn. Turn each one until its text reads the right way up.",
        "When all four pieces are upright, they slide together by themselves.",
      ],
    },
    {
      task: "Answer the telephone",
      hints: ["The telephone is in the hallway. Walk to it and click it, then choose what Hans Albert says."],
    },
    { task: "Read the front page", hints: read("on the dining table") },
  ],

  "The Eyes": [
    {
      task: "Open box 17",
      hints: [
        "Box 17 is on the right wall of the vault. Its lock has three numbers: the clue is somewhere else in the bank.",
        "Go to the bank lobby, two rooms away: read Abrams' card on the counter. He rented the box \"on the day he died\".",
        "Einstein died on April 18: the code is 4 - 1 - 8. Click each dial of the lock to turn it.",
      ],
    },
    { task: "Look inside box 17", hints: ["Click the jar on the box. Then choose: photograph the eyes, or leave them in peace."] },
    { task: "Read the safe-deposit receipt", hints: read("on box 17") },
  ],

  "240 Pieces": [
    {
      task: "Cut two slices",
      hints: [
        "The microtome is on the side bench: a heavy machine with a big hand wheel.",
        "Aim at the wheel and HOLD: keep the mouse button pressed (on a phone, keep your finger on the wheel). Each turn takes about 1.5 seconds.",
        "Keep holding until two slices land on the tray.",
      ],
    },
    { task: "Cut a second slice", hints: ["Hold on the microtome's wheel again, until the second slice lands on the tray."] },
    {
      task: "Look into the microscope",
      hints: [
        "Click the microscope.",
        "Turn the focus: mouse wheel, or hold and move up / down (on a phone: drag up / down) until the cells are sharp.",
      ],
    },
  ],

  Fired: [
    {
      task: "Pack the box",
      hints: [
        "The box is next to the door. It holds four things. Click a thing to throw it in; click the box to take the last one back out.",
        "Both jars must go. The second jar is in the meeting room.",
        "The 2 jars + any two of: the microscope, the diploma, the family photo (office next door), the notebooks.",
      ],
    },
    { task: "Read the letter on the floor", hints: read("on the floor") },
  ],

  "The Court": [
    {
      task: "Take one exhibit",
      hints: [
        "The exhibits are on the table of the clerk's room (the door on the right).",
        "Click one exhibit to take it (click another to swap it). Then go to the witness stand.",
      ],
    },
    { task: "Go to the witness stand", hints: ["The witness stand is in the courtroom, next to the judge's bench. Walk to it and click it."] },
    { task: "Read the verdict", hints: read("on the judge's bench") },
  ],

  "The Cider Box": [
    {
      task: "Find something to cut the tape",
      hints: [
        "You need something sharp. Look in the back room.",
        "The letter opener is on the desk of the back room. Take it, then click the cider box.",
      ],
    },
    {
      task: "Find something to lift the loose floorboard",
      hints: [
        "You need something to lever the board up. Look in the garage.",
        "The crowbar lies on the garage floor. Take it, then click the loose floorboard in front of the beer cooler.",
      ],
    },
    { task: "Open the cider box", hints: ["The cider box is in front of the beer cooler. Click it."] },
    { task: "Lift the loose floorboard", hints: ["The loose floorboard is in front of the beer cooler. Click it."] },
    { task: "Levy is at his typewriter", hints: ["The typewriter is on the desk. Click it, then choose: publish the story, or tear up the notes."] },
    { task: "Look at the jars", hints: ["Click the jars."] },
  ],

  "Counting Cells": [
    {
      task: "Collect the samples",
      hints: [
        "Three glowing samples are in three different rooms of the lab.",
        "One in the lab bay on the left, one in the office, one in the seminar room. Walk close and click each one.",
      ],
    },
    {
      task: "Count the cells on the wall",
      hints: [
        "The microscope's picture is projected on the east wall. Click it.",
        "Count the purple triangles (neurons) and the gold dots (glial cells), then divide glia by neurons.",
        "8 neurons and 12 glial cells: 12 / 8 = 1.5.",
      ],
    },
    { task: "Read Marian Diamond's board", hints: read("on the wall") },
  ],

  "Driving Mr. Albert": [
    { task: "Open the trunk", hints: ["Walk around the Buick to its back.", "Click the trunk."] },
  ],

  "She Didn't Want It": [
    { task: "Develop the DNA test", hints: ["The light box is on the east wall of the dining room.", "Walk to it and click it."] },
    { task: "Back to the box", hints: ["The box is on the coffee table in the living room. Click it, then choose."] },
    { task: "Find the note she left", hints: ["Try the bedroom, on the left.", "The note is on the bed. Click it."] },
  ],

  "The River": [
    { task: "Take the box from Harvey", hints: ["Walk to Harvey and click him: he gives you the box."] },
    { task: "Walk to the end of the jetty", hints: ["Walk straight out along the wooden jetty, to its very end."] },
    { task: "A note on the last post", hints: read("on the last post of the jetty") },
  ],

  "Back to Princeton": [
    {
      task: "Weigh what is left",
      hints: [
        "The scale is on the left of the office.",
        () => `Click the weights to put them on the pan. What is left of the brain depends on your story: here, ${remaining().toLocaleString("en")} grams.`,
        () => `Put on: ${weightsFor(remaining())} = ${remaining().toLocaleString("en")} g.`,
      ],
    },
    { task: "Find a pen", hints: ["Try the records room.", "The pen is on the chest of drawers in the records room. Click it."] },
    { task: "Sign the receipt", hints: ["The receipt is on the desk. Click it, then choose."] },
    { task: "Read the receipt", hints: read("on the desk") },
  ],

  "The Vault, Again": [
    { task: "Open box 17", hints: ["Box 17 is on the right wall of the vault. Click it: this time the bank opens it for you."] },
    { task: "Look inside box 17", hints: ["Click the jar, then choose: give the eyes to the family, or leave them in the box."] },
    { task: "Read the bank's release form", hints: read("on box 17") },
  ],

  "Still Arguing": [
    { task: "Turn on the lights", hints: ["Look for a switch near the way in.", "The switch is at the far end of the entrance vestibule. Click it."] },
    { task: "Read what is in the central case", hints: ["The central case is in the middle of the hall. Click it."] },
    { task: "Einstein's letter", hints: ["The letter lies on the bench in front of the central case. Click it."] },
  ],
};
