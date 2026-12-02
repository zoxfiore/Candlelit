// The end of the story: the ENDING card, then the INVESTIGATION BOARD.
// The board is a cork board: every secret of the story pinned on it, found ones as cards with their
// text, the others as "???"; the branch chapters you reached; and the endings you have seen over all
// your playthroughs ("Ending 3 of 8"). "Play again" starts a new playthrough (new hiding places).
//
//   showEnding({ ending, endings, secrets, branches, has, seen, onReplay })

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);

export function showEnding({ ending, endings, secrets, branches, has, seen, onReplay }) {
  const root = document.createElement("div");
  root.id = "ending";
  const total = Object.keys(endings).length;
  const found = secrets.filter((s) => has(s.flag)).length;
  const card = (title, text, ok, meta = "") =>
    `<div class="pin ${ok ? "found" : "unknown"}" style="--tilt:${(Math.random() * 6 - 3).toFixed(1)}deg">
       ${meta ? `<span class="pin-meta">${esc(meta)}</span>` : ""}
       <b>${ok ? esc(title) : "???"}</b>
       <span>${ok ? esc(text) : "Not found in this playthrough."}</span>
     </div>`;
  root.innerHTML = `
    <section class="end-card">
      <p class="end-num">Ending ${ending.n} of ${total}</p>
      <h2>${esc(ending.title)}</h2>
      <p class="end-text">${esc(ending.text)}</p>
      <button type="button" class="end-next">Open the investigation board</button>
    </section>
    <section class="end-board" hidden>
      <header>
        <h3>The investigation board</h3>
        <p>${found} of ${secrets.length} secrets found · ${seen.length} of ${total} endings seen</p>
      </header>
      <h4>Secrets</h4>
      <div class="pins">${secrets.map((s) => card(s.title, s.text, has(s.flag), `Chapter ${s.chapter}`)).join("")}</div>
      <h4>Hidden chapters</h4>
      <div class="pins">${branches.map((b) => card(b.title, b.text, has(b.flag))).join("")}</div>
      <h4>Endings</h4>
      <div class="pins">${Object.entries(endings).sort((a, b) => a[1].n - b[1].n).map(([id, e]) => card(e.title, id === ending.id ? "This playthrough." : "Seen before.", seen.includes(id), `Ending ${e.n}`)).join("")}</div>
      <footer>
        <button type="button" class="end-replay">Play again — new hiding places</button>
        <button type="button" class="end-close">Close</button>
      </footer>
    </section>`;
  document.body.append(root);
  document.exitPointerLock?.();
  requestAnimationFrame(() => root.classList.add("visible"));
  root.querySelector(".end-next").addEventListener("click", () => {
    root.querySelector(".end-card").hidden = true;
    root.querySelector(".end-board").hidden = false;
  });
  root.querySelector(".end-replay").addEventListener("click", onReplay);
  root.querySelector(".end-close").addEventListener("click", () => root.remove());
}
