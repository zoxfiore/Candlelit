// main.js only connects the pieces together. No story logic here.
//
//   assets/ + world/                     load the asset files, rooms, models         (Student 1: World)
//   characters/ + lights/ + shaders/     people, candles, GLSL flame    (Student 2: Characters & Light)
//   story/ + ui/                         scroll, chapters, camera, subtitles, audio  (Student 3: Story & UI)
//   stories/<id>/           each story: its sets, chapter texts, evidence (stories/index.js lists them)

import * as THREE from "three";
import "./styles/base.css";
import "./styles/overlays.css";
import "./styles/help.css";

import { createRenderer } from "./core/renderer.js";
import { createPost } from "./core/post.js";
import { createCamera } from "./core/camera.js";
import { handleResize } from "./core/resize.js";
import { viewport } from "./core/viewport.js";
import { QUALITY, createAdaptiveResolution } from "./core/quality.js";
import { loadAssets } from "./assets/loader.js";

import { createScroll } from "./story/scroll.js";
import { createDirector } from "./story/director.js";
import { createInput } from "./story/input.js";
import { createFirstPerson } from "./story/firstPerson.js";
import { createInspect } from "./ui/inspect.js";
import { createCandleCursor } from "./ui/cursor.js";
import { startMusic } from "./audio/music.js";
import { createTransition } from "./ui/transition.js";

import { createStartScreen } from "./ui/startScreen.js";
import { createTitleCard } from "./ui/titleCard.js";
import { createSubtitles } from "./ui/subtitles.js";
import { createNarrator } from "./ui/narrator.js";
import { createHud } from "./ui/hud.js";
import { createDebug } from "./ui/debug.js";
import { createPrompt } from "./ui/prompt.js";
import { createTouchControls, TOUCH } from "./ui/touchControls.js";
import { createHints } from "./ui/hints.js";
import { createRail } from "./ui/rail.js";

import stories from "../stories/index.js";

async function start() {
  // ---------- 1. load every asset file (models, textures, character images) ----------
  const startScreen = createStartScreen();
  await loadAssets((progress) => startScreen.setProgress(progress));

  // ---------- 2. the viewer picks a story (?story=id preselects it) ----------
  const params = new URLSearchParams(window.location.search);
  const picked = await startScreen.pick(stories, params.get("story"));
  startScreen.preparing();
  const { story, evidence, caseFile, hints = {}, voices = {} } = (await picked.load()).default;
  document.documentElement.dataset.quality = QUALITY; // (phones: see core/quality.js)
  document.body.classList.toggle("touch", TOUCH);
  document.title = `Candlelit — ${picked.title} ${picked.subtitle}`;
  document.querySelector("#casefile .cf-label").textContent = caseFile;
  const mainEvidence = evidence.filter((e) => typeof e.chapter === "number"); // (branch chapters have their own clues)
  document.querySelector("#casefile .cf-count").textContent = `0 / ${mainEvidence.length}`;

  // ---------- 3. setup ----------
  const renderer = createRenderer(document.getElementById("app"));
  const camera = createCamera();
  handleResize(renderer, camera);

  const post = createPost(renderer, camera); // bloom + film grain
  const adaptive = createAdaptiveResolution((ratio) => post.setPixelRatio(ratio)); // sharper if the device can, smoother if not
  const input = createInput();
  const prompt = createPrompt();
  const firstPerson = createFirstPerson({ camera, canvas: renderer.domElement }); // walk with the candle
  const touch = createTouchControls({ input, firstPerson }); // phones: a joystick, drag to look, tap to use
  const help = createHints({ hints, touch: touch.enabled }); // the mission card and the 💡 hints
  const transition = createTransition(); // the cinematic transition between the chapters
  const director = createDirector({ renderer, camera, story, post, input, prompt, evidence, firstPerson, transition }); // builds every set of the story
  const scroll = createScroll(director.totalScreens);
  // ?dev: handles for testing / rehearsing (the director: every chapter, its set and its scene)
  if (params.has("dev")) Object.assign((window.candlelitDev ??= {}), { director, scroll, camera, renderer, post });
  director.onGate((gate) => prompt.show(gate));

  const inspect = createInspect({
    total: mainEvidence.length,
    camera,
    input,
    getScene: () => director.current?.set.scene,
    // clues are found in first person only: walking to them with the candle IS the task
    isBlocked: () => !document.body.classList.contains("started") || !firstPerson.active,
  });
  const cursor = createCandleCursor({ camera, input, getScene: () => director.current?.set.scene });
  const rail = createRail({ chapters: director.chapters, onJump: (c) => scroll.goTo(c.start + 0.08) });

  const titleCard = createTitleCard();
  const narrator = createNarrator({ voices }); // one mp3 per line when they exist (docs/VOICE-SCRIPT.md)
  const subtitles = createSubtitles({ onLine: (text) => narrator.sayLine(text) });
  const hud = createHud();
  const debug = createDebug(renderer);

  // when a new chapter starts: new title, new voice-over, new debug sliders
  director.onChapterChange((chapter) => {
    help.setChapter(chapter);
    titleCard.show(chapter);
    rail.show(chapter);
    narrator.play(chapter);
    debug.showScene(chapter.set.scene, chapter.title);
  });

  // While you PLAY (an interaction, first person, reading), the page cannot scroll at all:
  // no scroll fighting the gate, no drifting into the next chapter, no lag.
  const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);
  const playing = () => ["waiting", "first-person", "inspecting"].some((c) => document.body.classList.contains(c));
  const block = (e) => playing() && e.cancelable && e.preventDefault();
  window.addEventListener("wheel", block, { passive: false });
  window.addEventListener("touchmove", block, { passive: false });
  window.addEventListener("keydown", (e) => SCROLL_KEYS.has(e.key) && block(e));
  let wasFirstPerson = false;
  new MutationObserver(() => {
    document.documentElement.classList.toggle("no-scroll", playing());
    // the candle is handed to you: first, what to do and how (the mission card)
    const fp = document.body.classList.contains("first-person");
    if (fp && !wasFirstPerson) help.mission(director.current);
    wasFirstPerson = fp;
  }).observe(document.body, { attributes: true, attributeFilter: ["class"] });

  // when a first-person task is done, the film continues on its own (scroll again to take over)
  window.addEventListener("candlelit:taskdone", (e) => {
    const chapter = e.detail;
    document.documentElement.classList.remove("no-scroll"); // never stay locked after a task
    // the film plays the end of the chapter by itself, through the transition, into the next one
    const to = chapter.end + 0.35;
    setTimeout(() => scroll.autoplay(to, Math.max(4, (to - scroll.current) * 5)), 900);
  });

  // ---------- 4. the render loop (runs ~60 times per second) ----------
  const timer = new THREE.Timer();
  timer.connect(document);

  function animate(timestamp) {
    requestAnimationFrame(animate);
    timer.update(timestamp);
    const delta = Math.min(timer.getDelta(), 0.1); // avoid big jumps after the tab was hidden
    adaptive.frame(timer.getDelta());
    const time = timer.getElapsed();

    // while reading a document, the story does not move
    const paused = inspect.open;
    if (paused && Math.abs(window.scrollY / viewport.height - scroll.current) > 0.01) scroll.jumpTo(scroll.current);
    const screens = paused ? scroll.current : scroll.update(delta, director.limit(scroll.current));
    touch.update(); // the joystick's walk, before the first person moves
    const { chapter, t } = director.update(screens, time, delta);
    // in first person you aim with the centre of the screen (or, on a phone, where the finger taps)
    if (firstPerson.active && !touch.ownsPointer) input.pointer.set(0, 0);
    const wasOpen = inspect.open;
    inspect.update();
    if (inspect.open && !wasOpen) firstPerson.release(); // free the mouse to read
    input.endFrame();
    touch.endFrame();
    help.update();
    subtitles.update(chapter, t);
    hud.update(screens, director.totalScreens);
    cursor.update(delta);
  }
  requestAnimationFrame(animate);

  // ---------- 5. begin (the click on the story card already unlocked the sound) ----------
  // shortcut for testing / the presentation: ?story=einstein&chapter=3 jumps straight to chapter 3
  const jump = Number(params.get("chapter"));
  startScreen.hide();
  if (jump && director.chapters[jump - 1]) scroll.jumpTo(director.chapters[jump - 1].start + 0.1);
  document.body.classList.add("started");
  narrator.unlock();
  startMusic(); // the dark theme: starts now, never stops between chapters
  narrator.play(director.current);
}

start();
