// Everything the engine needs to play this story.

import story from "./story.js";
import evidence from "./evidence.js";
import hints from "./hints.js";
import voices from "./voice.js";

export default {
  story,
  evidence,
  hints, // the 💡 hints of the first-person tasks
  voices, // one mp3 per subtitle line (docs/VOICE-SCRIPT.md)
  caseFile: "Case file · Harvey, T.",
};
