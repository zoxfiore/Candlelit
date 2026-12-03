// Shadows are redrawn only when they can have changed.
//
// A shadow map is a picture of the room taken FROM the light: every object that casts a shadow is drawn
// again into it, every frame. A candle (a point light) needs 6 of them, one per side of a cube. In a
// furnished room (700 objects, most of them casting shadows) that is thousands of extra draws per frame,
// for shadows that do not move: the furniture stays where it is.
//
// So each shadow-casting light keeps its shadow map, and we redraw it only when the picture would change:
//   - the LIGHT moved (the candle in your hand, the swinging lamp)
//   - an object that casts a shadow moved, appeared or disappeared (a door, a person, the poles flying
//     past the car). Checking that is cheap: we compare each caster's position matrix with last frame's.
//   - and, just in case, every REFRESH frames (a shape animated inside a shader would not be seen moving).
//     The lights take turns for this, so they never all redraw on the same frame.
// The picture is exactly the same; the work per frame is a small fraction of it.
//
//   const shadows = createShadowScheduler()
//   shadows.nextFrame()        once per frame
//   shadows.update(scene)      then for each scene drawn this frame, before rendering it

import * as THREE from "three";

const REFRESH = 6; // a still light in a still room redraws its shadow every 6 frames anyway

export function createShadowScheduler() {
  let frame = 0;
  let turn = 0;
  const state = new WeakMap(); // light -> { matrix, slot, seen }
  const casters = new WeakMap(); // scene -> { ids, matrices }: its shadow casters as seen last frame
  const m = new THREE.Matrix4();

  /**
   * Look at every visible object of the scene that casts a shadow: did one move (or appear, or
   * disappear) since last frame? Also finds the scene's lights on the way.
   */
  function look(scene) {
    let last = casters.get(scene);
    if (!last) casters.set(scene, (last = { ids: [], matrices: new Float32Array(0) }));
    scene.updateMatrixWorld(); // this frame's positions (the renderer would do it only later)
    const lights = [];
    let n = 0;
    let moved = false;
    scene.traverseVisible((o) => {
      if (o.isLight) lights.push(o);
      if (!o.castShadow || !(o.isMesh || o.isInstancedMesh || o.isPoints || o.isLine)) return;
      if (n * 16 + 16 > last.matrices.length) {
        const bigger = new Float32Array(Math.max(256, last.matrices.length * 2));
        bigger.set(last.matrices);
        last.matrices = bigger;
        moved = true; // new objects
      }
      const e = o.matrixWorld.elements;
      const base = n * 16;
      if (last.ids[n] !== o.id) {
        last.ids[n] = o.id;
        moved = true;
      }
      for (let k = 0; k < 16; k++) {
        if (last.matrices[base + k] !== e[k]) {
          last.matrices[base + k] = e[k];
          moved = true;
        }
      }
      n++;
    });
    if (last.ids.length !== n) {
      last.ids.length = n;
      moved = true; // objects gone
    }
    return { lights, moved };
  }

  return {
    nextFrame() {
      frame++;
    },
    update(scene) {
      if (!scene) return;
      const { lights, moved: roomMoved } = look(scene);
      for (const light of lights) {
        if (!light.castShadow || !light.shadow) continue;
        light.shadow.autoUpdate = false;
        let s = state.get(light);
        if (!s) {
          s = { matrix: new THREE.Matrix4(), slot: turn++, seen: -1 };
          state.set(light, s);
        }
        // a light seen for the first time, or switched back on (hidden lights are skipped): fresh shadow
        const back = s.seen < frame - 1;
        s.seen = frame;
        // has the light (or what it points at) moved since its last shadow?
        m.copy(light.matrixWorld);
        if (light.target) {
          light.target.updateWorldMatrix(true, false); // (a target is not always inside the scene)
          m.premultiply(light.target.matrixWorld);
        }
        const lightMoved = !m.equals(s.matrix);
        if (back || lightMoved || roomMoved || (frame + s.slot) % REFRESH === 0) {
          light.shadow.needsUpdate = true;
          s.matrix.copy(m);
        }
      }
    },
  };
}
