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
 * Cut a recording of n lines at its n - 1 longest pauses.
 * The loudness is measured every 20 ms; "quiet" = under 5 % of the loudest moment. The pauses BETWEEN
 * lines are longer than the little ones inside a sentence (commas), so the n - 1 longest are the cuts.
 * Returns [start, end] in seconds for each line, or null if the file has too few pauses.
 */
function cutIntoLines(buffer, n) {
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
  const pauses = [];
  let from = -1;
  level.forEach((v, k) => {
    if (v < quiet) from < 0 && (from = k);
    else if (from >= 0) (pauses.push([from, k]), (from = -1));
  });
  const first = level.findIndex((v) => v >= quiet);
  let last = level.length - 1;
  while (last > 0 && level[last] < quiet) last--;
  const inner = pauses.filter(([a, b]) => a > first && b <= last); // not the silence before / after
  if (inner.length < n - 1) return null;
  const cuts = inner.sort((x, y) => y[1] - y[0] - (x[1] - x[0])).slice(0, n - 1).sort((x, y) => x[0] - y[0]);
  const sec = (k) => (k * step) / buffer.sampleRate;
  const out = [];
  let start = first;
  for (const [a, b] of cuts) {
    out.push([Math.max(0, sec(start) - 0.05), sec(a) + 0.08]);
    start = b;
  }
  out.push([Math.max(0, sec(start) - 0.05), sec(last + 1) + 0.1]);
  return out;
}

export function createNarrator({ voices = {} } = {}) {
  const lineFiles = voices.lines ?? {};
  const chapterFiles = voices.chapters ?? {};
  let context = null; // Web Audio, to play pieces of a chapter file (created on the first click)
  let gain = null;
  let source = null;
  let cut = null; // { buffer, parts: Map(text -> [start, end]) } of the current chapter
  const button = document.getElementById("mute");
  const speech = window.speechSynthesis ?? null;
  let audio = null;
  let muted = false;
  let unlocked = false; // browsers only allow sound after the user clicked once
  let voice = null;
  speech?.addEventListener?.("voiceschanged", () => (voice = pickVoice()));

  let lineMode = false; // this chapter is spoken line by line: "files", "cut", or false
  let lineAudio = null;
  let pending = null; // the line on screen while we were still checking for the files
  let token = 0;
  const available = new Map(); // url -> Promise<boolean>

  const stopAll = () => {
    if (audio) audio.pause();
    audio = null;
    if (lineAudio) lineAudio.pause();
    lineAudio = null;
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
            const ranges = cutIntoLines(buffer, entry.lines.length);
            if (!ranges) {
              console.warn(`voice: ${entry.file} has fewer clear pauses than its ${entry.lines.length} lines`);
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
    if (!url) return;
    if (lineAudio) lineAudio.pause();
    lineAudio = new Audio(url);
    lineAudio.volume = 0.95;
    lineAudio.play().catch(() => {});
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
    if (audio) audio.muted = muted;
    if (lineAudio) lineAudio.muted = muted;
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
      context?.resume?.();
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
    audio = new Audio(chapter.audio);
    audio.volume = 0.9;
    audio.play().catch(() => {}); // missing file or blocked: ignore
  }
}
