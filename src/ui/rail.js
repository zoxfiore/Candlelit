// The chapter rail on the right: one dot per chapter, with its year.
// The current chapter's dot is gold; clicking a dot jumps to that chapter.

export function createRail({ chapters, onJump }) {
  const el = document.getElementById("rail");
  const label = (chapter) => `<span class="rail-label"><b>${chapter.place.match(/\d{4}/)?.[0] ?? ""}</b> ${chapter.title}</span>`;
  const dots = chapters.map((chapter) => {
    const dot = document.createElement("button");
    dot.className = "rail-dot";
    dot.innerHTML = label(chapter);
    dot.addEventListener("click", () => onJump(chapter));
    el.appendChild(dot);
    return dot;
  });

  return {
    show(chapter) {
      dots[chapter.index].innerHTML = label(chapter); // a branch chapter shows its own title
      dots.forEach((d, i) => {
        d.classList.toggle("current", i === chapter.index);
        d.classList.toggle("past", i < chapter.index);
      });
    },
  };
}
