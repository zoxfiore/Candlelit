// THE ENDINGS (8) and the SECRETS (8) of "The Stolen Brain".
// The ending is decided by what you did: the branch chapters you reached, a few key choices, and
// three hidden scores (science / secret / respect) that every action moved a little.

import { story } from "../../src/story/state.js";

export const SECRETS = [
  { flag: "letterToSon", chapter: 1, title: "The letter to Hans Albert", text: "“When they come to ask for anything of me, say no.”" },
  { flag: "eyesSecret", chapter: 2, title: "The jar labelled “Dr. H. Abrams”", text: "Einstein's eyes, in a locked morgue drawer. Code: the time of death." },
  { flag: "ashesScrap", chapter: 3, title: "A scrap in a coat pocket", text: "“Delaware River, at dawn. Tell no one.” Where the ashes went." },
  { flag: "abramsLetter", chapter: 4, title: "Abrams' letter", text: "“I could not let them burn.” In a second box of the vault." },
  { flag: "slide241", chapter: 5, title: "Slide 241", text: "The slide that should not exist: 240 blocks, 241 slides." },
  { flag: "carbonCopy", chapter: 6, title: "The carbon copy", text: "In the wastebasket: who really asked for the brain back." },
  { flag: "diary", chapter: 7, title: "Harvey's diary", text: "Under the false bottom of a drawer in Wichita." },
  { flag: "motelKey", chapter: 9, title: "The motel key", text: "Under a doormat: “I know what is in your trunk.”" },
];

export const BRANCHES = [
  { flag: "sawCourt", title: "The Court", text: "If Hans Albert had said no." },
  { flag: "sawRiver", title: "The River", text: "If the Buick had turned toward the Delaware." },
  { flag: "sawVault", title: "The Vault, Again", text: "If someone had read Abrams' letter." },
];

export const ENDINGS = {
  ashes: { n: 1, title: "The Ashes", text: "At dawn, by the Delaware, the last piece of Einstein's brain goes back to the river that took his ashes in 1955. For a moment, nothing is kept. Nothing is shown. It is the closest anyone ever came to his wish." },
  eyes: { n: 2, title: "The Eyes", text: "The box in New York is opened at last. The eyes go home to the family, and Abrams' letter goes with them: “I could not let them burn.” The museum keeps the brain. The family keeps the gaze." },
  son: { n: 3, title: "The Son's Promise", text: "Hans Albert said no, and you stood by him. The court could not bring the jars back, but the family's refusal is on the record forever. The brain was never given. It was taken." },
  slide: { n: 4, title: "Slide 241", text: "With Harvey's diary and the slide that should not exist, the count is finally right. You hand slide 241 to the museum. The 240 pieces were 241. The story was never quite the one people told." },
  collector: { n: 5, title: "The Collector", text: "Like Harvey, you kept something. A jar on a shelf, a secret in a drawer. Every person who touched Einstein's brain ended up keeping a piece of it. Now you are one of them." },
  scientist: { n: 6, title: "The Scientist", text: "Every slide labelled, every result published. Einstein's brain becomes data, read by students all over the world. Whether it ever explained his genius... the papers still disagree." },
  shrine: { n: 7, title: "No Shrine", text: "You gave back everything you could. The lights of the museum go out on an empty case. No grave. No monument. No shrine. For once, someone listened." },
  arguing: { n: 8, title: "Still Arguing", text: "It happened the way it really happened: the brain was kept, cut, mailed, driven across America and given back. Today 46 slides sit behind glass in Philadelphia. And scientists are still arguing." },
};

/** the ending this playthrough has earned */
export function decideEnding() {
  const has = (f) => story.has(f);
  const g = { science: story.gauge("science"), secret: story.gauge("secret"), respect: story.gauge("respect") };
  if (has("gaveToRiver")) return "ashes";
  if (has("eyesToFamily")) return "eyes";
  if (has("letterToSon") && has("refusedPermission") && has("testifiedFamily")) return "son";
  if (has("slide241") && has("diary")) return "slide";
  if (has("keptJar") || (g.secret > g.science && g.secret > g.respect && g.secret >= 4)) return "collector";
  if (g.science > g.respect && g.science > g.secret && g.science >= 4) return "scientist";
  if (g.respect > g.science && g.respect > g.secret && g.respect >= 6) return "shrine";
  return "arguing";
}

// the endings you have seen, over all your playthroughs (they stay in this browser)
const SEEN = "candlelit.endings";
export function seenEndings() {
  try {
    return JSON.parse(localStorage.getItem(SEEN)) ?? [];
  } catch {
    return [];
  }
}
export function markEndingSeen(id) {
  const seen = seenEndings();
  if (!seen.includes(id)) localStorage.setItem(SEEN, JSON.stringify([...seen, id]));
}
