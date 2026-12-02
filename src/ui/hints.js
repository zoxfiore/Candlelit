// Help for the first-person tasks, so nobody stays stuck (the puzzles themselves don't change):
//
//   the MISSION card   when a chapter hands you the candle: what you have to do, and how to move
//                      (the controls of YOUR device: touch or keyboard + mouse). "Start" closes it.
//   the 💡 HINT button next to the task box. Each tap shows the next hint for the current task,
//                      from a nudge to the full solution (stories/<id>/hints.js). After 30 seconds
//                      on the same task it starts to glow: "Stuck? Get a hint".
//
//   const help = createHints({ hints, touch })
//   help.setChapter(chapter)   on every chapter change (the hints are per chapter)
//   help.mission(chapter)      when the first person starts
//   help.update()              every frame

const STUCK_AFTER = 30; // seconds on the same task before the hint button glows

const CONTROLS = {
  touch: [
    ["🕹", "Left thumb", "walk"],
    ["👆", "Drag on the right", "look around"],
    ["✋", "Tap an object", "use it, open it, pick it up"],
    ["⏳", "Keep your finger on it", "operate a machine"],
  ],
  desktop: [
    ["⌨", "W A S D / Z Q S D, ↑ ↓", "walk (Shift: faster)"],
    ["↔", "← →", "turn (while you walk)"],
    ["🖱", "Mouse", "look around"],
    ["👆", "Click", "use what is under the loupe"],
    ["⏳", "Hold the button", "operate a machine"],
  ],
};

const rich = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]).replace(/\*(.+?)\*/g, "<em>$1</em>");

export function createHints({ hints = {}, touch = false }) {
  const kind = touch ? "touch" : "desktop";

  // ---- the hint button + card ----
  const button = document.createElement("button");
  button.id = "hint-btn";
  button.type = "button";
  button.innerHTML = '<span class="hb-icon">💡</span><span class="hb-text">Hint</span>';
  const card = document.createElement("div");
  card.id = "hint-card";
  card.innerHTML = '<div class="hc-top"><span class="hc-count"></span><button type="button" class="hc-close" aria-label="Close">×</button></div><p class="hc-text"></p><button type="button" class="hc-more">Another hint</button>';
  document.body.append(button, card);

  let chapter = null;
  let task = null;
  let level = 0; // how many hints of this task have been shown
  let since = performance.now();

  const entry = () => {
    if (!task || !chapter) return null;
    return (hints[chapter.title] ?? []).find((h) => task.startsWith(h.task)) ?? null;
  };
  const textOf = (h) => (typeof h === "function" ? h() : h);

  function showHint() {
    const e = entry();
    if (!e) return;
    level = Math.min(level + 1, e.hints.length);
    card.querySelector(".hc-count").textContent = `Hint ${level} / ${e.hints.length}`;
    card.querySelector(".hc-text").innerHTML = rich(textOf(e.hints[level - 1]));
    card.querySelector(".hc-more").hidden = level >= e.hints.length;
    card.classList.add("open");
    button.classList.remove("stuck");
  }
  const closeCard = () => card.classList.remove("open");

  button.addEventListener("click", (e) => {
    e.stopPropagation();
    if (card.classList.contains("open") && level) closeCard();
    else showHint();
  });
  card.querySelector(".hc-more").addEventListener("click", (e) => (e.stopPropagation(), showHint()));
  card.querySelector(".hc-close").addEventListener("click", (e) => (e.stopPropagation(), closeCard()));

  window.addEventListener("candlelit:task", (e) => {
    if (e.detail === task) return;
    task = e.detail;
    level = 0;
    since = performance.now();
    closeCard();
    button.classList.remove("stuck");
  });

  // ---- the mission card ----
  const mission = document.createElement("div");
  mission.id = "mission";
  document.body.append(mission);
  let missions = 0;

  function showMission(ch) {
    if (!ch) return;
    missions++;
    const goal = typeof ch.explorePrompt === "function" ? ch.explorePrompt() : ch.explorePrompt;
    const full = missions <= 2; // the full controls the first two times, then a short reminder
    const controls = CONTROLS[kind]
      .map(([icon, key, what]) => `<li><span class="mi-icon">${icon}</span><b>${key}</b><span>${what}</span></li>`)
      .join("");
    mission.innerHTML = `
      <div class="mi-box">
        <div class="mi-label">Your turn · ${rich(ch.title ?? "")}</div>
        <p class="mi-goal">${rich(goal ?? "Find what this room is hiding.")}</p>
        ${full ? `<ul class="mi-controls">${controls}</ul>` : `<p class="mi-short">${CONTROLS[kind].map(([, k, w]) => `<b>${k}</b> ${w.split(" (")[0]}`).join(" · ")}</p>`}
        <p class="mi-tip">Stuck? The <b>💡 Hint</b> button next to the task gives you a clue, then the answer.</p>
        <button type="button" class="mi-start">Start</button>
      </div>`;
    document.exitPointerLock?.();
    // "inspecting" freezes the walk and the clicks while the card is open (see firstPerson.js / inspect.js)
    document.body.classList.add("inspecting", "mission-open");
    mission.classList.add("open");
    mission.querySelector(".mi-start").addEventListener("click", (e) => {
      e.stopPropagation();
      mission.classList.remove("open");
      document.body.classList.remove("inspecting", "mission-open");
      if (!touch) {
        try {
          document.querySelector("#app canvas")?.requestPointerLock?.()?.catch?.(() => {});
        } catch {}
      }
      since = performance.now();
    }, { once: true });
  }

  return {
    setChapter(ch) {
      chapter = ch;
    },
    mission: showMission,
    /** every frame: show the button only in first person, when this task has hints; glow when stuck */
    update() {
      const body = document.body.classList;
      const playing = body.contains("first-person") && !body.contains("mission-open");
      const has = playing && !!entry();
      button.classList.toggle("visible", has);
      if (!has) closeCard();
      if (has && !level && (performance.now() - since) / 1000 > STUCK_AFTER) {
        if (!button.classList.contains("stuck")) {
          button.classList.add("stuck");
          button.querySelector(".hb-text").textContent = "Stuck? Get a hint";
        }
      } else if (!button.classList.contains("stuck")) {
        button.querySelector(".hb-text").textContent = "Hint";
      }
    },
  };
}
