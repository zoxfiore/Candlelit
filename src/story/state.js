// THE STORY'S MEMORY: what you did in this playthrough. The chapters read it to change what happens.
//
//   flags     things that happened: story.set("letterToSon"), story.has("letterToSon")
//   gauges    three hidden scores that every action moves a little (the player never sees them):
//               science  you helped to study the brain
//               secret   you hid things, kept things to yourself
//               respect  you followed Einstein's last wish
//             story.add("respect", 1)
//   pick      where a thing is hidden: story.pick("sonLetterShelf", ["study-left", "study-back", "bedroom"])
//             For the demo it is ALWAYS THE FIRST option: every game has the same solutions, so a puzzle
//             can be explained, rehearsed and solved quickly. (It used to be random per game. To bring
//             that back, set RANDOM_PLACES to true.)
//
// It lives in sessionStorage: a reload keeps your game; a new tab, or story.reset(), starts a new one.

const KEY = "candlelit.playthrough";
const RANDOM_PLACES = false; // false: one version of every puzzle (see "pick" above)

function load() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY));
    if (saved && saved.version === 1) return saved;
  } catch {}
  return { version: 1, seed: Math.floor(Math.random() * 1e9), flags: [], gauges: { science: 0, secret: 0, respect: 0 }, picks: {} };
}

let data = load();
const save = () => sessionStorage.setItem(KEY, JSON.stringify(data));
const listeners = [];

export const story = {
  has: (flag) => data.flags.includes(flag),
  set(flag) {
    if (data.flags.includes(flag)) return;
    data.flags.push(flag);
    save();
    listeners.forEach((fn) => fn(flag));
  },
  add(gauge, amount = 1) {
    data.gauges[gauge] = (data.gauges[gauge] ?? 0) + amount;
    save();
  },
  gauge: (name) => data.gauges[name] ?? 0,
  /** where a thing is hidden: the first option (or, with RANDOM_PLACES, a random one kept for the game) */
  pick(key, options) {
    if (!RANDOM_PLACES) return options[0];
    if (!(key in data.picks)) {
      data.picks[key] = Math.floor(Math.random() * options.length);
      save();
    }
    return options[data.picks[key] % options.length];
  },
  onChange(fn) {
    listeners.push(fn);
  },
  reset() {
    sessionStorage.removeItem(KEY);
    data = load();
  },
  /** for the end of the story: everything you did */
  get summary() {
    return JSON.parse(JSON.stringify(data));
  },
};
