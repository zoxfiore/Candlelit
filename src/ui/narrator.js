// Voice-over: one audio file per chapter (public/audio/chapter-01.mp3, ...).
// When a new chapter starts, its audio plays from the beginning and the previous one stops.
// A chapter with no audio file (a new story not recorded yet) is read aloud by the browser's
// speech synthesis (Web Speech API), with a calm English voice, line by line.

function pickVoice() {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  const english = voices.filter((v) => v.lang?.startsWith("en"));
  const preferred = ["Google UK English Male", "Daniel", "Microsoft Ryan", "Microsoft George", "Microsoft Guy", "Arthur"];
  return english.find((v) => preferred.some((p) => v.name.includes(p))) ?? english.find((v) => v.lang === "en-GB") ?? english[0] ?? null;
}

/**
 * The voice can come three ways (stories/<id>/voice.js, docs/VOICE-SCRIPT.md), the first one found wins:
 *   1. one mp3 per line          audio/lines/ch01-01.mp3 ...
 *   2. one mp3 per chapter       audio/voice/chapter-01.mp3: the lines read in order with a pause between
 *                                them; we find the pauses and CUT the file into lines (cutIntoLines below)
 *   3. the old chapter mp3, or the browser's voice reading the lines
 * With 1 and 2 each line is spoken when its subtitle appears (sayLine), so the voice matches the text,
 * the choices (lines that change) and the scroll.
 */

/**
 * Cut a recording of its lines (read in order, with a pause between two lines) into one piece per line.
 *
 * 1. The loudness is measured every 20 ms; "quiet" = under 5 % of the loudest moment. Every quiet stretch
 *    inside the speech (at least 0.12 s) is a possible cut.
 * 2. Where SHOULD the cuts be? A line takes about as long to say as it is long to read: we place the
 *    expected end of each line in proportion to its number of characters.
 * 3. We choose, in order, the possible cuts closest to the expected ones, preferring long pauses
 *    (a pause after a full stop INSIDE a line can be as long as one between lines: the text length decides).
 *    This is a small "dynamic programming" search: the best choice for line k uses the best for line k - 1.
 * Returns [start, end] in seconds for each line, or null if the file has too few pauses.
 */
function cutIntoLines(buffer, lines) {
  const n = lines.length;
  const data = buffer.getChannelData(0);
  const step = Math.round(buffer.sampleRate * 0.02);
  const level = [];
  for (let i = 0; i < data.length; i += step) {
    let sum = 0;
    const end = Math.min(data.length, i + step);
    for (let j = i; j < end; j++) sum += data[j] * data[j];
    level.push(Math.sqrt(sum / (end - i)));
  }
  const quiet = Math.max(0.003, Math.max(...level) * 0.05);
  const first = level.findIndex((v) => v >= quiet);
  let last = level.length - 1;
  while (last > 0 && level[last] < quiet) last--;
  const pauses = [];
  let from = -1;
  for (let k = first; k <= last; k++) {
    if (level[k] < quiet) from < 0 && (from = k);
    else if (from >= 0) {
      if (k - from >= 6) pauses.push({ a: from, b: k, mid: (from + k) / 2, len: k - from }); // >= 0.12 s
      from = -1;
    }
  }
  if (pauses.length < n - 1) return null;
  if (n === 1) return [[Math.max(0, (first * step) / buffer.sampleRate - 0.05), ((last + 1) * step) / buffer.sampleRate + 0.1]];

  // the expected end of each line, from the length of its text (+ a little for the pause itself)
  const weight = lines.map((t) => t.replace(/\*/g, "").length + 12);
  const total = weight.reduce((x, y) => x + y, 0);
  const span = last - first;
  const expected = [];
  let acc = 0;
  for (let i = 0; i < n - 1; i++) expected.push(first + ((acc += weight[i]) / total) * span);
  const longest = Math.max(...pauses.map((p) => p.len));
  const cost = (i, p) => ((p.mid - expected[i]) / span) ** 2 * 60 - (p.len / longest) * 0.6;

  // best[i][j]: the cheapest way to place cuts 0..i with cut i at pause j
  const m = pauses.length;
  const best = Array.from({ length: n - 1 }, () => new Array(m).fill(Infinity));
  const from_ = Array.from({ length: n - 1 }, () => new Array(m).fill(-1));
  for (let j = 0; j < m; j++) best[0][j] = cost(0, pauses[j]);
  for (let i = 1; i < n - 1; i++) {
    let bestBefore = Infinity, arg = -1;
    for (let j = 0; j < m; j++) {
      if (j > 0 && best[i - 1][j - 1] < bestBefore) (bestBefore = best[i - 1][j - 1]), (arg = j - 1);
      if (arg >= 0) (best[i][j] = bestBefore + cost(i, pauses[j])), (from_[i][j] = arg);
    }
  }
  let j = best[n - 2].indexOf(Math.min(...best[n - 2]));
  if (n > 1 && !Number.isFinite(best[n - 2][j])) return null;
  const chosen = [];
  for (let i = n - 2; i >= 0; i--) (chosen.unshift(pauses[j]), (j = from_[i][j]));

  const sec = (k) => (k * step) / buffer.sampleRate;
  const out = [];
  let start = first;
  for (const p of chosen) {
    out.push([Math.max(0, sec(start) - 0.05), sec(p.a) + 0.08]);
    start = p.b;
  }
  out.push([Math.max(0, sec(start) - 0.05), sec(last + 1) + 0.1]);
  return out;
}

// 0.01 s of silence: played once by a tap, it unlocks the audio player on phones (see createNarrator)
const SILENCE = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAACAgICA";

export function createNarrator({ voices = {} } = {}) {
  const lineFiles = voices.lines ?? {};
  const chapterFiles = voices.chapters ?? {};
  let context = null; // Web Audio, to play pieces of a chapter file (created on the first click)
  let gain = null;
  let source = null;
  let cut = null; // { buffer, parts: Map(text -> [start, end]) } of the current chapter
  const button = document.getElementById("mute");
  const speech = window.speechSynthesis ?? null;
  // ONE <audio> player for the whole story. Phones (iPhones above all) let a page play a sound only
  // when a TAP starts it: a new Audio() made later, when you scroll into chapter 2, stays silent (only
  // chapter 1, started by the tap on "Begin", was heard). So this player is unlocked by a tap once (a
  // tiny silent sound), then reused for every chapter and every line.
  const player = new Audio();
  player.preload = "auto";
  let blessed = false; // the player has played once: the phone lets it play from now on
  let wanted = null; // the file the player should be playing now (null: nothing)
  player.addEventListener("ended", () => (wanted = null));
  let muted = false;
  let unlocked = false; // browsers only allow sound after the user clicked once
  let voice = null;
  speech?.addEventListener?.("voiceschanged", () => (voice = pickVoice()));

  let lineMode = false; // this chapter is spoken line by line: "files", "cut", or false
  let pending = null; // the line on screen while we were still checking for the files
  let token = 0;
  const available = new Map(); // url -> Promise<boolean>

  /** play a file in THE player (see above) */
  function playFile(url, volume) {
    wanted = url;
    player.src = url;
    player.volume = volume;
    player.muted = muted;
    player.play().then(() => (blessed = true)).catch(() => {}); // missing file or blocked: ignore
  }
  /** on a tap: unlock the player and the Web Audio sound. A voice the phone had blocked starts now. */
  function bless() {
    context?.resume?.();
    if (!player.paused || muted) return;
    if (wanted) return void player.play().then(() => (blessed = true)).catch(() => {});
    if (blessed) return;
    player.src = SILENCE;
    player.play().then(() => (blessed = true)).catch(() => {});
  }
  for (const type of ["pointerup", "touchend", "keydown"]) window.addEventListener(type, bless, { passive: true });

  const stopAll = () => {
    wanted = null;
    player.pause();
    try {
      source?.stop();
    } catch {}
    source = null;
    speech?.cancel();
  };

  /** one mp3 for the whole chapter, cut into its lines (null if there is none, or it can't be cut) */
  const chapterCuts = new Map(); // title -> Promise<cut | null>
  function chapterVoice(chapter) {
    const entry = chapterFiles[chapter.title];
    if (!entry || !context) return Promise.resolve(null);
    if (!chapterCuts.has(chapter.title)) {
      chapterCuts.set(
        chapter.title,
        fetch(entry.file)
          .then((r) => (r.ok && (r.headers.get("content-type") ?? "").startsWith("audio") ? r.arrayBuffer() : null))
          .then((bytes) => bytes && context.decodeAudioData(bytes))
          .then((buffer) => {
            if (!buffer) return null;
            const ranges = cutIntoLines(buffer, entry.lines);
            if (!ranges) {
              console.warn(`voice: ${entry.file} has fewer pauses than its ${entry.lines.length} lines`);
              return null;
            }
            return { buffer, parts: new Map(entry.lines.map((text, i) => [text, ranges[i]])) };
          })
          .catch(() => null),
      );
    }
    return chapterCuts.get(chapter.title);
  }

  /** does this chapter have its own line files? (we ask the server for its first one, once) */
  function hasLineFiles(chapter) {
    const url = (chapter.lines ?? []).map((l) => lineFiles[l]).find(Boolean);
    if (!url) return Promise.resolve(false);
    if (!available.has(url)) {
      available.set(
        url,
        fetch(url, { method: "HEAD" })
          // (a dev server answers a missing file with the page itself: it must really be audio)
          .then((r) => r.ok && (r.headers.get("content-type") ?? "").startsWith("audio"))
          .catch(() => false),
      );
    }
    return available.get(url);
  }

  function sayLine(text) {
    pending = text;
    if (!lineMode || !text || muted || !unlocked) return;
    if (lineMode === "cut") {
      const part = cut?.parts.get(text);
      if (!part) return;
      try {
        source?.stop();
      } catch {}
      source = context.createBufferSource();
      source.buffer = cut.buffer;
      source.connect(gain);
      source.start(0, part[0], part[1] - part[0]);
      return;
    }
    const url = lineFiles[text];
    if (url) playFile(url, 0.95);
  }

  function speak(chapter) {
    if (!speech) return;
    voice ??= pickVoice();
    for (const line of chapter.lines ?? []) {
      const u = new SpeechSynthesisUtterance(line.replace(/\*/g, ""));
      if (voice) u.voice = voice;
      u.lang = voice?.lang ?? "en-GB";
      u.rate = 0.92;
      u.pitch = 0.9;
      u.volume = 0.9;
      speech.speak(u); // queued: the lines are read one after the other
    }
  }

  button.addEventListener("click", () => {
    muted = !muted;
    button.textContent = muted ? "🔇" : "🔊";
    player.muted = muted;
    if (gain) gain.gain.value = muted ? 0 : 0.95;
    if (muted) speech?.cancel();
  });

  return {
    unlock() {
      unlocked = true;
      // (created on the click that started the story: browsers only allow sound after one)
      const Ctx = window.AudioContext ?? window.webkitAudioContext;
      if (Ctx && !context) {
        context = new Ctx();
        gain = context.createGain();
        gain.gain.value = 0.95;
        gain.connect(context.destination);
      }
      bless(); // (this is the tap on "Begin the story")
    },
    sayLine,
    play(chapter) {
      stopAll();
      lineMode = false;
      if (!unlocked || !chapter || muted) return;
      const mine = ++token;
      hasLineFiles(chapter)
        .then((yes) => (yes ? "files" : chapterVoice(chapter)))
        .then((found) => {
          if (mine !== token) return; // another chapter started meanwhile
          if (found === "files") lineMode = "files";
          else if (found) (lineMode = "cut"), (cut = found);
          else return playWhole(chapter);
          sayLine(pending); // the line already on screen
        });
    },
  };

  /** the chapter's own mp3, or the browser's voice reading all its lines */
  function playWhole(chapter) {
    if (!chapter.audio) {
      speak(chapter);
      return;
    }
    playFile(chapter.audio, 0.9);
  }
}
