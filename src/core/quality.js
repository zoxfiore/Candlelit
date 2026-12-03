// Quality level, decided once at start-up.
//
// Most of the audience opens the link on a PHONE. A phone has a small GPU, a battery and a screen
// with 3x more pixels than it needs, so on phones (touch screen or small screen) we draw less:
//
//                       high (desktop)            low (phone)
//   pixel ratio         1.5, adapts 0.8 - 1.5     starts at 1, adapts 0.65 - 2 (see createAdaptiveResolution)
//   bloom (glow)        full size                 half size (a glow is blurry anyway)
//   antialiasing        on                        off (the pixels are tiny anyway)
//   shadows             soft (PCFSoft)            simple (PCF), small maps, no shadows from point lights
//   ambient occlusion   on                        off
//
// ?quality=high or ?quality=low in the address forces one (to compare, or for a strong tablet).

const forced = new URLSearchParams(window.location.search).get("quality");
const touch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
const small = Math.min(window.screen.width, window.screen.height) < 820;

export const QUALITY = forced === "high" || forced === "low" ? forced : touch || small ? "low" : "high";
export const LOW = QUALITY === "low";
const DEVICE = window.devicePixelRatio || 1;
/** the pixel ratio we START with (createAdaptiveResolution then raises or lowers it) */
export const PIXEL_RATIO = Math.min(DEVICE, LOW ? 1 : 1.5);
const RANGE = LOW ? [0.65, Math.min(DEVICE, 2)] : [0.8, Math.min(DEVICE, 1.5)];
let current = PIXEL_RATIO;
/** the pixel ratio in use right now (it changes while you play) */
export const pixelRatio = () => current;

/**
 * Adaptive resolution: every 2 seconds, look at how many pictures per second we really draw.
 *   too slow (under 42 fps)   draw fewer pixels: smoother
 *   easy (over 56 fps)        draw more pixels: sharper (a strong phone gets a sharp picture)
 * Small steps, and never twice in a row in opposite directions too fast, so it settles instead of
 * blinking. Changing the size costs a little, so it is never done more often than that.
 *
 *   const adaptive = createAdaptiveResolution((ratio) => { renderer.setPixelRatio(ratio); ... })
 *   adaptive.frame(delta)   every frame
 */
export function createAdaptiveResolution(apply) {
  let time = 0, frames = 0, calm = 0;
  const forcedRatio = Number(new URLSearchParams(window.location.search).get("dpr")); // ?dpr=1.5: fixed, for tests
  if (forcedRatio) {
    current = forcedRatio;
    apply(current);
    return { frame() {} };
  }
  return {
    frame(delta) {
      if (document.hidden) return;
      time += delta;
      frames++;
      if (time < 2) return;
      const fps = frames / time;
      time = 0;
      frames = 0;
      calm = Math.max(0, calm - 1);
      let next = current;
      if (fps < 42) next = Math.max(RANGE[0], current - (fps < 30 ? 0.25 : 0.12));
      else if (fps > 56 && !calm) next = Math.min(RANGE[1], current + 0.12);
      if (Math.abs(next - current) < 0.01) return;
      if (next < current) calm = 3; // after slowing down, wait 6 s before trying to sharpen again
      current = next;
      apply(current);
    },
  };
}

/**
 * Make a freshly built scene cheaper on phones: no shadows from point lights (each one renders its
 * shadow 6 times, once per side of a cube), and smaller shadow maps for the others.
 */
export function lightenScene(scene) {
  if (!LOW) return;
  scene.traverse((o) => {
    if (!o.isLight || !o.castShadow) return;
    if (o.isPointLight) {
      o.castShadow = false;
      return;
    }
    o.shadow.mapSize.set(Math.min(o.shadow.mapSize.x, 512), Math.min(o.shadow.mapSize.y, 512));
  });
}
