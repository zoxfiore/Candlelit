// main.js only connects the pieces together. No story logic here.
//
//   assets/ + world/                     load the asset files, rooms, models, the neural map
//   characters/ + lights/ + shaders/     people, candles, GLSL flame
//   story/ + ui/                         scroll, director, camera, choices, subtitles, audio
//   stories/<id>/           each story: its sets, texts, choices (stories/index.js lists them)
//
// Two kinds of story run on the same engine:
//   linear      chapters one after the other (story/director.js), with first-person tasks
//   branching   SYNAPSE: a tree of scenes and choices (story/graphDirector.js), made for phones too

import * as THREE from "three";
import "./styles/base.css";
import "./styles/overlays.css";
import "./styles/synapse.css";

import { createRenderer } from "./core/renderer.js";
import { createPost } from "./core/post.js";
import { createCamera } from "./core/camera.js";
import { handleResize } from "./core/resize.js";
import { viewport } from "./core/viewport.js";
import { QUALITY } from "./core/quality.js";
import { loadAssets } from "./assets/loader.js";

import { createScroll } from "./story/scroll.js";
import { createDirector } from "./story/director.js";
import { createGraphDirector } from "./story/graphDirector.js";
import { createInput } from "./story/input.js";
import { createFirstPerson } from "./story/firstPerson.js";
import { createInspect } from "./ui/inspect.js";
import { createCandleCursor } from "./ui/cursor.js";
import { startMusic } from "./audio/music.js";

import { createStartScreen } from "./ui/startScreen.js";
import { createTitleCard } from "./ui/titleCard.js";
import { createSubtitles } from "./ui/subtitles.js";
import { createNarrator } from "./ui/narrator.js";
import { createHud } from "./ui/hud.js";
import { createDebug } from "./ui/debug.js";
import { createPrompt } from "./ui/prompt.js";
import { createRail } from "./ui/rail.js";
import { createChoice } from "./ui/choice.js";
import { createReveal } from "./ui/reveal.js";

import stories from "../stories/index.js";

async function start() {
  document.documentElement.dataset.quality = QUALITY; // the CSS can lighten things on phones too

  // ---------- 1. load every asset file (models, textures, character images) ----------
  const startScreen = createStartScreen();
  await loadAssets((progress) => startScreen.setProgress(progress));

  // ---------- 2. the viewer picks a story (?story=id preselects it) ----------
  const params = new URLSearchParams(window.location.search);
  const picked = await startScreen.pick(stories, params.get("story"));
  startScreen.preparing();
  const { story, evidence, caseFile } = (await picked.load()).default;
  const branching = !!story.nodes;
  document.body.classList.toggle("branching", branching);
  document.title = `Candlelit — ${picked.title} ${picked.subtitle}`;
  document.querySelector("#casefile .cf-label").textContent = caseFile;
  document.querySelector("#casefile .cf-count").textContent = `0 / ${evidence.length}`;

  // ---------- 3. setup ----------
  const renderer = createRenderer(document.getElementById("app"));
  const camera = createCamera();
  handleResize(renderer, camera);

  const post = createPost(renderer, camera); // bloom + film grain
  const input = createInput();
  const prompt = createPrompt();
  const firstPerson = branching ? null : createFirstPerson({ camera, canvas: renderer.domElement }); // walk with the candle
  const director = branching
    ? createGraphDirector({ renderer, camera, story, post, input }) // builds the first rooms, then the rest as paths open
    : createDirector({ renderer, camera, story, post, input, prompt, evidence, firstPerson }); // builds every set of the story
  const scroll = createScroll(director.totalScreens);
  // ?dev: handles for testing / rehearsing (the director: every chapter, its set and its scene)
  if (params.has("dev")) Object.assign((window.candlelitDev ??= {}), { director, scroll });
  director.onGate((gate) => prompt.show(gate));

  const inspect = branching
    ? null
    : createInspect({
        total: evidence.length,
        camera,
        input,
        getScene: () => director.current?.set.scene,
        // clues are found in first person only: walking to them with the candle IS the task
        isBlocked: () => !document.body.classList.contains("started") || !firstPerson.active,
      });
  const cursor = branching ? null : createCandleCursor({ camera, input, getScene: () => director.current?.set.scene });
  const rail = branching ? null : createRail({ chapters: director.chapters, onJump: (c) => scroll.goTo(c.start + 0.08) });

  const titleCard = createTitleCard();
  const subtitles = createSubtitles();
  const narrator = createNarrator();
  const hud = createHud();
  const debug = createDebug(renderer);

  // ---------- branching: choices, a route that grows, the reveal at the end ----------
  let choice = null, reveal = null;
  if (branching) {
    director.onRouteChange((total) => scroll.setTotal(total));
    choice = createChoice({
      camera,
      onChoose(i) {
        const entry = director.current;
        director.choose(i);
        // the film plays on by itself into the axon, while his memory answers
        scroll.autoplay(entry.end + 0.5, 3.2);
      },
    });
    director.onChoice((entry) => choice.show(entry ? story.nodes[entry.id] : null));
    reveal = createReveal({
      story,
      onReplay(k) {
        const at = director.replay(k);
        reveal.hide();
        scroll.jumpTo(Math.max(0, at - 0.45));
      },
    });
  }

  // when a new chapter starts: new title, new voice-over, new debug sliders
  director.onChapterChange((chapter) => {
    if (!branching || chapter.kind === "node") titleCard.show(chapter);
    rail?.show(chapter);
    if (!branching || chapter.lines?.length) narrator.play(chapter);
    debug.showScene(chapter.set.scene, chapter.title ?? chapter.kind);
  });

  // While you PLAY (an interaction, first person, reading, choosing), the page cannot scroll at all:
  // no scroll fighting the gate, no drifting into the next chapter, no lag.
  const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);
  const playing = () => ["waiting", "first-person", "inspecting", "choosing"].some((c) => document.body.classList.contains(c));
  const block = (e) => playing() && e.cancelable && !e.target.closest?.("#choice, #reveal") && e.preventDefault();
  window.addEventListener("wheel", block, { passive: false });
  window.addEventListener("touchmove", block, { passive: false });
  window.addEventListener("keydown", (e) => SCROLL_KEYS.has(e.key) && block(e));
  new MutationObserver(() => document.documentElement.classList.toggle("no-scroll", playing())).observe(document.body, { attributes: true, attributeFilter: ["class"] });

  // when a first-person task is done, the film continues on its own (scroll again to take over)
  window.addEventListener("candlelit:taskdone", (e) => {
    const chapter = e.detail;
    document.documentElement.classList.remove("no-scroll"); // never stay locked after a task
    setTimeout(() => scroll.autoplay(chapter.end + 0.35, 5), 900); // after the camera is back in the film
  });

  // ---------- 4. the render loop (runs ~60 times per second) ----------
  const timer = new THREE.Timer();
  timer.connect(document);

  function animate(timestamp) {
    requestAnimationFrame(animate);
    timer.update(timestamp);
    const delta = Math.min(timer.getDelta(), 0.1); // avoid big jumps after the tab was hidden
    const time = timer.getElapsed();

    // while reading a document, the story does not move
    const paused = inspect?.open;
    if (paused && Math.abs(window.scrollY / viewport.height - scroll.current) > 0.01) scroll.jumpTo(scroll.current);
    const screens = paused ? scroll.current : scroll.update(delta, director.limit(scroll.current), director.floor?.() ?? 0);
    const { chapter, t } = director.update(screens, time, delta);
    if (firstPerson?.active) input.pointer.set(0, 0); // in first person you aim with the centre of the screen
    if (inspect) {
      const wasOpen = inspect.open;
      inspect.update();
      if (inspect.open && !wasOpen) firstPerson.release(); // free the mouse to read
    }
    input.endFrame();
    subtitles.update(chapter, t);
    hud.update(screens, director.totalScreens);
    cursor?.update(delta);
    if (branching) {
      choice.update();
      if (chapter.kind === "reveal" && t > 0.42) {
        reveal.show({ ending: chapter.ending, path: director.chapters.filter((e) => e.kind === "node").map((e) => e.id), choices: director.choices, score: director.score() });
      } else reveal.hide();
    }
  }
  requestAnimationFrame(animate);

  // ---------- 5. begin (the click on the story card already unlocked the sound) ----------
  // shortcut for testing / the presentation: ?story=einstein&chapter=3 jumps straight to chapter 3
  const jump = Number(params.get("chapter"));
  startScreen.hide();
  if (!branching && jump && director.chapters[jump - 1]) scroll.jumpTo(director.chapters[jump - 1].start + 0.1);
  document.body.classList.add("started");
  narrator.unlock();
  startMusic(); // the dark theme: starts now, never stops between chapters
  if (!branching) narrator.play(director.current); // (a branching story starts its voice on the first frame)
}

start();
