// The story director: the brain of the engine.
// Every frame it answers: "which chapter are we in, and how far into it (t = 0..1)?"
// Then it:
//   - renders that chapter's scene (only one scene at a time) through the post-processing
//   - moves the camera (cameraRig)
//   - blends into the next chapter at the end of each one (both scenes drawn, soft dissolve: no cut)
//   - tells the UI when the chapter changes (title, subtitles, voice-over)
//   - stops the scroll at INTERACTION GATES until the viewer does something
//
// A gate is chapter data:  gates: [{ id: "candle", at: 0.2, prompt: "Move the candle…" }]
// The set receives ctx.gate = "candle" while the story waits, and calls ctx.resolve("candle").

import * as THREE from "three";
import { createCameraRig } from "./cameraRig.js";
import { faceCamera } from "../characters/billboard.js";
import { installEvidence } from "../world/evidence.js";
import { setTask } from "../ui/task.js";
import { lightenScene } from "../core/quality.js";

const CURTAIN = 0.08; // the transition closes over the last 8 % of a chapter and opens over the first 8 %
const smooth = (x) => x * x * (3 - 2 * x);

export function createDirector({ renderer, camera, story, post, input, prompt, evidence = [] , firstPerson, transition }) {
  const rig = createCameraRig(camera);
  const listeners = [];
  const gateListeners = [];

  // Remember where each chapter starts (in screens). The SETS (the 3D scenes) are NOT built here:
  // building and compiling 15 scenes at once made the start take several seconds. A set is built the
  // first time it is needed (chapter.set is a getter), and the next chapter's set is built in the
  // background while you are still in the current one (see update()).
  // A chapter can have VARIANTS (branch chapters): { id: "6b", when: () => flags.has(...), title, set, ... }.
  // Just before the chapter starts, the first variant whose `when()` is true replaces the chapter's
  // scene, title, lines and first-person task (same length in the scroll).
  let start = 0;
  const gates = [];
  const FIELDS = ["title", "place", "task", "explorePrompt", "exploreAt", "camera", "lines", "candle", "audio", "noExplore"];
  const exploreGate = (entry, chapter, clue, variant) => ({
    id: `explore-${variant ?? entry.index + 1}`, kind: "explore", clue, chapter: entry, variant: variant ?? null,
    screens: entry.start + (chapter.exploreAt ?? 0.89) * entry.screens, done: false,
    prompt: chapter.explorePrompt ?? "Click to take the candle. Walk with W A S D (Z Q S D), look with the mouse, and find the glowing clue.",
  });
  /** build a set, put its clues in it, and prepare its shaders (in the background when the browser can) */
  function buildSet(make, evidenceId) {
    const set = make();
    installEvidence(set, evidence.filter((e) => e.chapter === evidenceId));
    lightenScene(set.scene); // phones: fewer and smaller shadows (see core/quality.js)
    if (renderer.compileAsync) renderer.compileAsync(set.scene, camera).catch(() => {});
    else renderer.compile(set.scene, camera);
    return set;
  }
  const chapters = story.chapters.map((chapter, index) => {
    const entry = { ...chapter, index, start, end: start + chapter.screens, isLast: index === story.chapters.length - 1, variantId: null };
    delete entry.set;
    entry.makeSet = chapter.set;
    entry.builtSet = null;
    entry.main = Object.fromEntries(FIELDS.map((f) => [f, entry[f]]));
    // the film's small interactions (swing the lamp, cut the brain...) no longer stop the scroll:
    // they play by themselves when the story reaches them ("auto"). Only the first-person part stops it.
    for (const g of chapter.gates ?? []) gates.push({ ...g, chapter: entry, variant: null, screens: start + g.at * chapter.screens, done: false, auto: true });
    // first-person investigation near the end of the chapter: walk with the candle and find its clue
    // the LAST clue of the chapter ends the investigation (a chapter can have steps before it)
    const clue = evidence.filter((e) => e.chapter === index + 1).at(-1);
    if (firstPerson && clue && !chapter.noExplore) gates.push(exploreGate(entry, chapter, clue, null));
    entry.variants = (chapter.variants ?? []).map((v) => {
      const built = { ...Object.fromEntries(FIELDS.map((f) => [f, v[f] ?? (f === "audio" ? null : entry.main[f])])), id: v.id, when: v.when, makeSet: v.set, builtSet: null };
      for (const g of v.gates ?? []) gates.push({ ...g, chapter: entry, variant: v.id, screens: start + g.at * chapter.screens, done: false, auto: true });
      const vclue = evidence.filter((e) => e.chapter === v.id).at(-1);
      if (firstPerson && vclue && !v.noExplore) gates.push(exploreGate(entry, built, vclue, v.id));
      return built;
    });
    // chapter.set: the scene of the version being played, built the first time it is asked for
    Object.defineProperty(entry, "set", {
      get() {
        const v = entry.variants.find((x) => x.id === entry.variantId);
        if (v) return (v.builtSet ??= buildSet(v.makeSet, v.id));
        return (entry.builtSet ??= buildSet(entry.makeSet, index + 1));
      },
    });
    start += chapter.screens;
    return entry;
  });
  /** is the scene of this chapter (the version that would be played now) already built? */
  const isBuilt = (entry) => !!(entry.variants.find((x) => x.id === entry.variantId)?.builtSet ?? (entry.variantId ? null : entry.builtSet));
  const totalScreens = start;
  // ?nogates: every interaction counts as done (to rehearse the presentation or test the transitions)
  const url = new URLSearchParams(window.location.search);
  if (url.has("nogates")) for (const g of gates) g.done = true;
  // ?nofilm: skip the film interactions, keep the first-person puzzles (to rehearse / test them)
  if (url.has("nofilm")) for (const g of gates) if (g.kind !== "explore") g.done = true;

  /** which version of a chapter is played (decided again until the chapter starts) */
  function decide(entry) {
    if (!entry || entry === current) return entry;
    const v = entry.variants.find((x) => x.when()) ?? null;
    if ((v?.id ?? null) === entry.variantId) return entry;
    Object.assign(entry, v ? Object.fromEntries(FIELDS.map((f) => [f, v[f]])) : entry.main);
    entry.variantId = v?.id ?? null;
    return entry;
  }
  const mine = (g, chapter) => g.chapter === chapter && g.variant === chapter.variantId;

  // what a chapter's set receives while it is only previewed (during a transition): no input, no gate
  const previewCtx = {
    input: { pointer: new THREE.Vector2(), down: false, clicked: false, keys: new Set() },
    camera: post.nextCamera,
    rig: { offset: new THREE.Vector3() },
    gate: null,
    resolve() {},
    progress() {},
    done: () => false,
  };
  let current = null;
  let activeGate = null;

  function chapterAt(screens) {
    return chapters.find((c) => screens >= c.start && screens < c.end) ?? chapters[chapters.length - 1];
  }

  function resolve(id) {
    const g = gates.find((x) => x.id === id && x.chapter === current);
    if (g && !g.done) {
      g.done = true;
      gateListeners.forEach((fn) => fn(null));
    }
  }

  return {
    chapters,
    totalScreens,
    rig,
    get current() {
      return current;
    },
    /** listen for chapter changes: fn(chapter) */
    onChapterChange(fn) {
      listeners.push(fn);
    },
    /** listen for gates: fn(gate) when the story starts waiting, fn(null) when it continues */
    onGate(fn) {
      gateListeners.push(fn);
    },

    /** how far the viewer may scroll right now: the first unsolved gate ahead of them */
    limit(screens) {
      let max = totalScreens;
      for (const g of gates) if (!g.done && !g.auto && g.variant === g.chapter.variantId && g.screens >= screens - 0.05 && g.screens < max) max = g.screens;
      return max;
    },

    update(screens, time, delta) {
      const chapter = chapterAt(screens);
      const t = (screens - chapter.start) / chapter.screens;

      if (chapter !== current) {
        decide(chapter); // (before it becomes current: a branch chapter is chosen now)
        current = chapter;
        rig.offset.set(0, 0, 0);
        listeners.forEach((fn) => fn(chapter));
      }

      // is the story waiting for the viewer?
      // automatic moments happen as soon as the story reaches them
      for (const g of gates) if (g.auto && !g.done && screens >= g.screens) g.done = true;
      const waiting = gates.find((g) => !g.done && !g.auto && mine(g, chapter) && screens >= g.screens - 0.08 && screens <= g.screens + 0.05) ?? null;
      if (waiting !== activeGate) {
        activeGate = waiting;
        gateListeners.forEach((fn) => fn(waiting));
      }

      rig.update(chapter.camera, t, delta);
      // an investigation gate: hand the camera to the viewer (first person, candle in hand)
      if (activeGate?.kind === "explore" && !firstPerson.active && !activeGate.entered) {
        activeGate.entered = true;
        const g = activeGate;
        setTask((typeof chapter.task === "function" ? chapter.task() : chapter.task) ?? "Find the glowing clue");
        firstPerson.enter(chapter.set, g.clue, () => {
          setTask(null);
          resolve(g.id);
          // the task is done: the film plays on by itself into the next chapter
          window.dispatchEvent(new CustomEvent("candlelit:taskdone", { detail: chapter }));
        }, { candle: chapter.candle !== false });
      }
      // build the NEXT chapter's scene now, while the eye of the transition is still opening on black:
      // it takes a fraction of a second (mostly preparing its shaders), hidden by the dark, and then the
      // next chapter appears without any wait
      const upcoming = chapters[chapter.index + 1];
      if (upcoming && t > 0.02 && !firstPerson?.active) {
        decide(upcoming);
        if (!isBuilt(upcoming)) void upcoming.set;
      }
      firstPerson?.update(time, delta);
      chapter.set.update(time, delta, t, { input, camera, rig, gate: activeGate?.id ?? null, resolve, progress: (p) => prompt?.progress(p), done: (id) => gates.some((g) => g.id === id && g.done && g.chapter === chapter) });
      faceCamera(chapter.set.scene, camera);

      // the cinematic transition: the eye closes over the last 8 % of a chapter (with the card of the
      // NEXT chapter on the black), the chapter is switched behind it, and it opens over the first 8 %
      let close = 0;
      if (t < CURTAIN) close = 1 - smooth(t / CURTAIN);
      if (chapter.index < chapters.length - 1 && t > 1 - CURTAIN) close = Math.max(close, smooth((t - (1 - CURTAIN)) / CURTAIN));
      if (firstPerson?.active) close = 0;
      const card = t < 0.5 ? chapter : decide(chapters[chapter.index + 1]) ?? chapter;
      transition?.set(close, card);
      const next = null;
      const ao = 1;
      post.render(chapter.set.scene, time, next, ao);
      return { chapter, t };
    },
  };
}
