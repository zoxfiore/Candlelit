// The end of a branching story: while the camera pulls back out of the brain, a panel tells the
// viewer what their path says about them.
//
//   1. the ending: its title and its last sentence
//   2. the mirror: how many of your choices respected his wish
//   3. the truth: what really happened (the gold path in the network)
//   4. your path, step by step, each one marked ★ real or ✦ imagined
//   5. change one of your choices (the story rewinds to it), or start again
//
//   const reveal = createReveal({ story, onReplay: (k) => ... })
//   reveal.show({ ending, path, choices, score }) / reveal.hide()

const MIRRORS = [
  // consent choices / total -> what the mirror says
  { min: 1, text: "You kept his promise. Every time." },
  { min: 0.6, text: "You hesitated, but you came back to him." },
  { min: 0.3, text: "You respected him once. Then you decided for him." },
  { min: 0, text: "You did what Harvey did." },
];

const escape = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const rich = (s) => escape(s).replace(/\*(.+?)\*/g, "<em>$1</em>");

export function createReveal({ story, onReplay }) {
  const root = document.createElement("aside");
  root.id = "reveal";
  root.setAttribute("aria-live", "polite");
  document.body.append(root);
  let shown = null;

  function show({ ending, path, choices, score }) {
    const key = `${ending}:${path.join(",")}`;
    if (shown === key) return;
    shown = key;
    const node = story.nodes[ending];
    const ratio = score.total ? score.consent / score.total : 0;
    const mirror = MIRRORS.find((m) => ratio >= m.min - 1e-6).text;
    const isTruth = story.truth.at(-1) === ending;
    const steps = path
      .map((id) => story.nodes[id])
      .map((n) => `<li class="${n.real ? "real" : "imagined"}"><span>${n.real ? "★" : "✦"}</span>${escape(n.title)}</li>`)
      .join("");
    const changes = choices
      .map((c, k) => `<button class="rv-change" data-k="${k}">${escape(story.nodes[c.node].title)} · <i>you chose: ${escape(c.option.label)}</i></button>`)
      .join("");

    root.innerHTML = `
      <div class="rv-ending">${node.real ? "★ True ending" : "✦ Imagined ending"}</div>
      <h2>${escape(node.title)}</h2>
      <p class="rv-verdict">${rich(node.verdict)}</p>
      <div class="rv-mirror">
        <div class="rv-score"><b>${score.consent}</b> / ${score.total}</div>
        <div><span class="rv-small">choices respected his wish</span><p>${escape(mirror)}</p></div>
      </div>
      <div class="rv-truth">
        <div class="rv-small">${isTruth ? "This is what really happened" : "What really happened · the gold path"}</div>
        <p>${rich(story.truthText)}</p>
      </div>
      <div class="rv-small">Your path · ★ real · ✦ imagined</div>
      <ol class="rv-path">${steps}</ol>
      <div class="rv-small">Change one of your choices</div>
      <div class="rv-changes">${changes}</div>
      <button class="rv-again">Start again from the first choice</button>`;
    root.querySelectorAll(".rv-change").forEach((b) => b.addEventListener("click", () => onReplay(Number(b.dataset.k))));
    root.querySelector(".rv-again").addEventListener("click", () => onReplay(0));
    root.scrollTop = 0;
    root.classList.add("open");
    document.body.classList.add("revealed");
  }

  function hide() {
    if (!shown) return;
    shown = null;
    root.classList.remove("open");
    document.body.classList.remove("revealed");
  }

  return { show, hide };
}
