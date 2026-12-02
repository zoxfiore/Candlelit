// The cinematic transition between the chapters ("the eye closes").
//
//   const transition = createTransition()
//   transition.set(amount, chapter)   // 0 = the scene is fully visible, 1 = black with the chapter card
//
// As a chapter ends, the picture softens and darkens, and two black lids close over it from the top
// and the bottom, curved like eyelids. On the black, the card of the coming chapter appears like the
// title card of an old film: "CHAPTER II", the title, the place and date, a gold rule that draws
// itself, and a little film grain and flicker. The next chapter is switched behind the black, and the
// eye opens on it. The amount is driven by the story position (see director.js), so scrolling back
// plays it backwards.

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];

/** a small tile of film grain, made once */
function grainTile() {
  const c = document.createElement("canvas");
  c.width = c.height = 160;
  const g = c.getContext("2d");
  const img = g.createImageData(160, 160);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = Math.random() < 0.5 ? 18 : 0;
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL();
}

export function createTransition() {
  const root = document.createElement("div");
  root.id = "cine";
  root.setAttribute("aria-hidden", "true");
  root.innerHTML = `
    <div class="cine-veil"></div>
    <div class="cine-lid top"></div>
    <div class="cine-lid bottom"></div>
    <div class="cine-card">
      <div class="cine-num"></div>
      <div class="cine-title"></div>
      <div class="cine-rule"></div>
      <div class="cine-place"></div>
    </div>
    <div class="cine-grain"></div>`;
  document.body.append(root);
  root.querySelector(".cine-grain").style.backgroundImage = `url(${grainTile()})`;
  const veil = root.querySelector(".cine-veil");
  const top = root.querySelector(".cine-lid.top");
  const bottom = root.querySelector(".cine-lid.bottom");
  const card = root.querySelector(".cine-card");
  const num = root.querySelector(".cine-num");
  const title = root.querySelector(".cine-title");
  const rule = root.querySelector(".cine-rule");
  const place = root.querySelector(".cine-place");

  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => x * x * (3 - 2 * x);
  let current = -1, shownChapter = null;

  return {
    set(amount, chapter) {
      const a = clamp(amount);
      if (chapter && chapter !== shownChapter) {
        shownChapter = chapter;
        num.textContent = `Chapter ${ROMAN[chapter.index] ?? chapter.index + 1}`;
        title.textContent = chapter.title;
        place.textContent = chapter.place ?? "";
      }
      if (Math.abs(a - current) < 0.0005) return;
      current = a;
      root.style.visibility = a > 0.001 ? "visible" : "hidden";
      // 1. the picture softens and darkens first
      const soft = ease(clamp(a / 0.6));
      veil.style.opacity = String(soft * 0.6);
      veil.style.backdropFilter = veil.style.webkitBackdropFilter = soft > 0.01 ? `blur(${(soft * 7).toFixed(1)}px) saturate(${(1 - soft * 0.6).toFixed(2)})` : "none";
      // 2. the lids close (they overlap a little at the end, so no line of light is left)
      const lid = ease(clamp((a - 0.1) / 0.72));
      top.style.transform = `translateY(${(-100 + lid * 100).toFixed(2)}%)`;
      bottom.style.transform = `translateY(${(100 - lid * 100).toFixed(2)}%)`;
      // 3. on the black: the chapter card
      const c = ease(clamp((a - 0.72) / 0.24));
      card.style.opacity = String(c);
      card.style.transform = `translate(-50%, -50%) scale(${(1.06 - 0.06 * c).toFixed(4)})`;
      num.style.letterSpacing = `${(0.6 - 0.25 * c).toFixed(3)}em`;
      rule.style.transform = `scaleX(${ease(clamp((a - 0.82) / 0.16)).toFixed(3)})`;
      root.classList.toggle("cine-dark", a > 0.75);
    },
  };
}
