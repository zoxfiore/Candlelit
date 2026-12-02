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
 * voices: { "line text": "audio/lines/ch01-01.mp3", ... } (stories/<id>/voice.js, docs/VOICE-SCRIPT.md).
 * When a chapter's line files exist, each line is spoken when its subtitle appears (sayLine), so the voice
 * always matches the text, the choices and the scroll. Otherwise the chapter plays as before.
 */
export function createNarrator({ voices = {} } = {}) {
  const button = document.getElementById("mute");
  const speech = window.speechSynthesis ?? null;
  let audio = null;
  let muted = false;
  let unlocked = false; // browsers only allow sound after the user clicked once
  let voice = null;
  speech?.addEventListener?.("voiceschanged", () => (voice = pickVoice()));

  let lineMode = false; // this chapter is spoken line by line
  let lineAudio = null;
  let pending = null; // the line on screen while we were still checking for the files
  let token = 0;
  const available = new Map(); // url -> Promise<boolean>

  const stopAll = () => {
    if (audio) audio.pause();
    audio = null;
    if (lineAudio) lineAudio.pause();
    lineAudio = null;
    speech?.cancel();
  };

  /** does this chapter have its own line files? (we ask the server for its first one, once) */
  function hasLineFiles(chapter) {
    const url = (chapter.lines ?? []).map((l) => voices[l]).find(Boolean);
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
    const url = voices[text];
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
    if (muted) speech?.cancel();
  });

  return {
    unlock() {
      unlocked = true;
    },
    sayLine,
    play(chapter) {
      stopAll();
      lineMode = false;
      if (!unlocked || !chapter || muted) return;
      const mine = ++token;
      hasLineFiles(chapter).then((yes) => {
        if (mine !== token) return; // another chapter started meanwhile
        if (yes) {
          lineMode = true;
          sayLine(pending); // the line already on screen
        } else playWhole(chapter);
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
