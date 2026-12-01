// The director of a BRANCHING story (SYNAPSE). Same job as story/director.js, for a story that is
// a tree instead of a line:
//
//   linear story   12 chapters, one after the other: the whole timeline is known at the start
//   branching      nodes and choices: the timeline (the ROUTE) is only known up to the next choice.
//                  When the viewer chooses, the chosen path is added to the end of the route and the
//                  page gets longer. A choice that has been made cannot be scrolled back over.
//
// The route is a list of ENTRIES, each one a stretch of the scroll, exactly like a chapter:
//   intro    the camera dives from the whole brain down to the first memory (in the neural map)
//   node     a scene in a room (a set), with its subtitles; may end with a choice
//   link     the camera flies down an axon of the neural map, from one memory to the next
//   reveal   the end: the camera pulls back out of the brain and the whole network appears
//
// Every frame: which entry are we in, and how far into it (t = 0..1)? Then, as before, move the
// camera, animate the set, blend into the next entry near the end, and render.
//
//   director.limit(screens) / floor()   how far forward / back the scroll may go
//   director.onChoice(fn)               fn(entry) when the story waits for a choice, fn(null) after
//   director.choose(i)                  the viewer chose option i
//   director.replay(k)                  go back to the k-th choice made, and choose again

import * as THREE from "three";
import { createCameraRig } from "./cameraRig.js";
import { faceCamera } from "../characters/billboard.js";
import { createSynapseMap } from "../world/synapseMap.js";
import { lightenScene } from "../core/quality.js";

const BLEND = 0.1; // the last 10 % of an entry blends into the next one
const smooth = (x) => x * x * (3 - 2 * x);
const NO_INPUT = { pointer: new THREE.Vector2(), down: false, clicked: false, keys: new Set() };

export function createGraphDirector({ renderer, camera, story, post, input }) {
  const rig = createCameraRig(camera);
  const map = createSynapseMap(story);
  lightenScene(map.set.scene);
  renderer.compile(map.set.scene, camera);

  const listeners = [];
  const choiceListeners = [];
  const routeListeners = [];

  // ---- rooms are built the first time a path can reach them (not all at the start: phones) ----
  const rooms = new Map();
  function roomOf(id) {
    const node = story.nodes[id];
    const key = node.room ?? id; // nodes with the same `room` share one set (same place, another moment)
    if (!rooms.has(key)) {
      const set = node.set();
      node.prepare?.(set);
      lightenScene(set.scene);
      renderer.compile(set.scene, camera);
      rooms.set(key, set);
    }
    return rooms.get(key);
  }
  /** build the rooms of the next nodes a little later, one by one, so the page never freezes */
  function prebuild(ids) {
    ids.forEach((id, i) => setTimeout(() => story.nodes[id].set && roomOf(id), 250 + i * 350));
  }

  // ---- the route ----
  const route = [];
  const choices = []; // { entry, option, index }
  let total = 0;

  function push(entry) {
    entry.index = route.length;
    entry.start = total;
    entry.end = total + entry.screens;
    entry.done = new Set(); // automatic moments of the set already played (lamp knocked, brain cut...)
    total = entry.end;
    route.push(entry);
    return entry;
  }
  const aspect = () => camera.aspect;

  function pushLink(from, to, option = null) {
    push({
      kind: "link",
      id: `${from}>${to}`,
      from,
      to,
      set: map.set,
      camera: map.linkShot(from, to),
      screens: story.linkScreens ?? 1.1,
      // after a choice, the memory answers while you travel
      lines: option?.voice ? [option.voice] : [],
      voice: !!option?.voice,
      option,
    });
  }

  /** add nodes from `id` on, until the story needs a choice, or ends */
  function grow(id) {
    while (id) {
      const node = story.nodes[id];
      const depth = map.cells.get(id).depth;
      const label = node.ending ? (node.real ? "★ Ending" : "✦ Ending") : `Memory ${depth + 1}`;
      const entry = push({ ...node, kind: "node", id, set: roomOf(id), gates: node.gates ?? [], depth, label });
      if (node.choice) {
        entry.choicePoint = entry.start + (node.choice.at ?? 0.86) * entry.screens;
        return;
      }
      if (node.ending) {
        push({ kind: "reveal", id: "reveal", ending: id, set: map.set, camera: map.revealShot(id, aspect()), screens: story.revealScreens ?? 2.4, lines: [] });
        return;
      }
      pushLink(id, node.next);
      id = node.next;
    }
  }

  push({ kind: "intro", id: "intro", set: map.set, camera: map.introShot(story.start, aspect()), screens: story.introScreens ?? 1.8, lines: story.intro ?? [] });
  grow(story.start);

  let current = null;
  let waiting = null; // the node entry waiting for a choice
  const last = () => route[route.length - 1];

  function entryAt(screens) {
    return route.find((e) => screens >= e.start && screens < e.end) ?? last();
  }

  /** the path so far, as node ids (for the neural map) */
  function pathIds(upTo = route.length - 1) {
    const ids = [];
    for (const e of route.slice(0, upTo + 1)) if (e.kind === "node") ids.push(e.id);
    return ids;
  }

  function updateMap(entry) {
    const node = entry.kind === "node" ? story.nodes[entry.id] : null;
    // the cell that pulses: the scene you are in, or the one you are flying to (the first one, in the intro)
    const current = { node: entry.id, link: entry.to, intro: story.start }[entry.kind] ?? null;
    map.setState({
      // while flying down an axon, it is already part of your path (it lights up under you)
      path: entry.kind === "reveal" ? pathIds() : entry.kind === "link" ? [...pathIds(entry.index), entry.to] : pathIds(entry.index),
      current,
      options: node?.choice && !entry.chosenOption ? node.choice.options.map((o) => o.next) : [],
      reveal: entry.kind === "reveal",
      truth: story.truth ?? [],
    });
  }

  function notifyRoute() {
    routeListeners.forEach((fn) => fn(total));
  }

  return {
    get chapters() {
      return route;
    },
    get totalScreens() {
      return total;
    },
    rig,
    map,
    get current() {
      return current;
    },
    /** the choices made so far: [{ node, option, index }] */
    get choices() {
      return choices.map((c) => ({ node: c.entry.id, option: c.option, index: c.index }));
    },
    onChapterChange(fn) {
      listeners.push(fn);
    },
    onChoice(fn) {
      choiceListeners.push(fn);
    },
    /** fn(totalScreens) when the route changes (a choice was made, or undone) */
    onRouteChange(fn) {
      routeListeners.push(fn);
    },
    // (a linear story's interaction gates: none here, kept so main.js can treat both directors alike)
    onGate() {},

    /** how far the viewer may scroll: up to the choice they have not made yet */
    limit() {
      const e = last();
      return e.choicePoint && e.chosenOption === undefined ? e.choicePoint : total;
    },
    /** how far back: not before the last choice made */
    floor() {
      const c = choices.at(-1);
      return c ? c.entry.choicePoint : 0;
    },

    choose(i) {
      const entry = waiting;
      if (!entry || entry.chosenOption !== undefined) return;
      const option = story.nodes[entry.id].choice.options[i];
      entry.chosenOption = i;
      choices.push({ entry, option, index: i });
      pushLink(entry.id, option.next, option);
      grow(option.next);
      waiting = null;
      choiceListeners.forEach((fn) => fn(null));
      updateMap(entry);
      notifyRoute();
      return option;
    },

    /** go back to the k-th choice made (0 = the first one): everything after it is undone */
    replay(k) {
      const c = choices[k];
      if (!c) return null;
      route.length = c.entry.index + 1;
      total = c.entry.end;
      c.entry.chosenOption = undefined;
      choices.length = k;
      current = null; // the chapter-change listeners run again
      notifyRoute();
      return c.entry.choicePoint;
    },

    /** how many choices respected his wish, out of how many */
    score() {
      return { consent: choices.filter((c) => c.option.score === "consent").length, total: choices.length };
    },

    update(screens, time, delta) {
      const entry = entryAt(screens);
      const t = THREE.MathUtils.clamp((screens - entry.start) / entry.screens, 0, 1);

      if (entry !== current) {
        current = entry;
        rig.offset.set(0, 0, 0);
        entry.onEnter?.(entry.set);
        if (entry.kind === "node" && story.nodes[entry.id].choice) prebuild(childrenOfEntry(entry));
        updateMap(entry);
        listeners.forEach((fn) => fn(entry));
      }

      // the story waits for a choice when the scroll reaches it
      const shouldWait = entry.choicePoint && entry.chosenOption === undefined && screens >= entry.choicePoint - 0.08 ? entry : null;
      if (shouldWait !== waiting) {
        waiting = shouldWait;
        choiceListeners.forEach((fn) => fn(waiting));
      }

      // a set's automatic moments (the lamp swings, the brain is cut...) play when the story reaches them
      for (const g of entry.gates ?? []) if (!entry.done.has(g.id) && t >= g.at) entry.done.add(g.id);

      rig.update(entry.camera, t, delta);
      const ctx = { input: waiting ? NO_INPUT : input, camera, rig, gate: null, resolve() {}, progress() {}, done: (id) => entry.done.has(id) };
      entry.set.update(time, delta, t, ctx);
      faceCamera(entry.set.scene, camera);

      // transition: at the end of an entry the NEXT one is already alive, filmed from its first shot,
      // and the two pictures dissolve into each other (see core/post.js)
      let next = null;
      const following = route[entry.index + 1];
      if (following && t > 1 - BLEND && following.set !== entry.set) {
        const mix = smooth((t - (1 - BLEND)) / BLEND);
        rig.place(post.nextCamera, following.camera);
        following.set.update(time, delta, 0, { ...ctx, input: NO_INPUT, camera: post.nextCamera, done: () => false });
        faceCamera(following.set.scene, post.nextCamera);
        next = { scene: following.set.scene, mix };
      }
      // ambient occlusion only in the rooms (the neural map has nothing to occlude)
      const inRoom = entry.set !== map.set;
      const ao = inRoom ? Math.min(Math.min(1, t / 0.05), 1 - (next?.mix ?? 0)) : 0;
      post.render(entry.set.scene, time, next, ao);
      return { chapter: entry, t };
    },
  };

  function childrenOfEntry(entry) {
    return story.nodes[entry.id].choice.options.map((o) => o.next);
  }
}
