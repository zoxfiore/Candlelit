// The size we draw at, and the height of one "screen" of scroll.
//
// On phones the address bar slides in and out while you scroll, and window.innerHeight changes with
// it (by 60-100 px). If we followed it, the story position (scrollY / height) would jump every time,
// and the canvas would be resized again and again. So we use the LARGE viewport height (CSS `100lvh`:
// the height with the address bar hidden), which stays the same while you scroll. It only changes
// when the window really changes: a phone is rotated, a desktop window is resized.
//
//   viewport.width / viewport.height    the stable size, in CSS pixels
//   onViewportChange(fn)                 fn(viewport) after a real change

const probe = document.createElement("div");
const tall = CSS.supports?.("height", "100lvh") ? "100lvh" : "100vh";
probe.style.cssText = `position:fixed;top:0;left:0;width:0;height:${tall};visibility:hidden;pointer-events:none`;
document.documentElement.append(probe);

const measure = () => ({ width: window.innerWidth, height: Math.max(probe.offsetHeight, window.innerHeight) || 1 });

export const viewport = measure();
const listeners = [];

window.addEventListener("resize", () => {
  const next = measure();
  if (next.width === viewport.width && Math.abs(next.height - viewport.height) < 2) return; // only the address bar moved
  Object.assign(viewport, next);
  listeners.forEach((fn) => fn(viewport));
});

export function onViewportChange(fn) {
  listeners.push(fn);
}
