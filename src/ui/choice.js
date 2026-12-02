// A choice in the middle of the story: a line of dialogue and two or three answers.
// While it is open, the first person is frozen and the mouse is free (body.inspecting).
//
//   const i = await askChoice("Hans Albert: Where is my father?", ["Tell him the truth", "Say nothing"])

let box = null;

export function askChoice(question, answers) {
  if (!box) {
    box = document.createElement("div");
    box.id = "choice";
    box.innerHTML = '<p class="ch-q"></p><div class="ch-a"></div>';
    document.body.append(box);
  }
  document.exitPointerLock?.();
  document.body.classList.add("inspecting", "choosing");
  box.querySelector(".ch-q").innerHTML = question.replace(/\*(.+?)\*/g, "<em>$1</em>");
  const list = box.querySelector(".ch-a");
  list.innerHTML = "";
  box.classList.add("visible");
  return new Promise((resolve) => {
    answers.forEach((text, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = text;
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        box.classList.remove("visible");
        document.body.classList.remove("inspecting", "choosing");
        resolve(i);
      });
      list.append(b);
    });
    list.querySelector("button")?.focus();
  });
}
