// Quality level, decided once at start-up.
//
// Most of the audience opens the link on a PHONE. A phone has a small GPU, a battery and a screen
// with 3x more pixels than it needs, so on phones (touch screen or small screen) we draw less:
//
//                       high (desktop)            low (phone)
//   pixel ratio         up to 1.5                 up to 1.25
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
export const PIXEL_RATIO = Math.min(window.devicePixelRatio || 1, LOW ? 1.25 : 1.5);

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
