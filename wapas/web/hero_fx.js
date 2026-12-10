export function initRecoveryScene(getScenes) {
  const panel = document.getElementById("recoveryScene");
  const steps = document.getElementById("sceneSteps");
  const day = document.getElementById("sceneDay");
  const amount = document.getElementById("sceneAmount");
  const caption = document.getElementById("sceneCaption");
  let scenes = [];
  let selected = 0;
  let signature;

  function paint() {
    const scene = scenes[selected];
    if (!scene) return;
    panel.dataset.state = scene.kind === "loose" ? "policy" : scene.lost ? "capped" : "today";
    panel.style.setProperty("--estimate-share", String(scene.share));
    day.textContent = scene.day;
    amount.hidden = !scene.text;
    amount.textContent = scene.text;
    caption.textContent = scene.caption;
    Array.from(steps.querySelectorAll("button")).forEach((button, index) => {
      button.setAttribute("aria-pressed", String(index === selected));
    });
  }

  function refresh() {
    const updated = getScenes();
    const nextSignature = JSON.stringify(updated);
    if (nextSignature === signature) return;
    signature = nextSignature;
    const previous = scenes[selected]?.kind;
    const lost = scenes[selected]?.lost;
    scenes = updated;
    const match = scenes.findIndex((scene) => scene.kind === previous && scene.lost === lost);
    selected = Math.max(0, match);
    panel.hidden = scenes.length === 0;
    steps.replaceChildren(...scenes.map((scene, index) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = scene.step;
      button.addEventListener("click", () => {
        if (selected === index) return;
        selected = index;
        paint();
      });
      item.append(button);
      return item;
    }));
    paint();
  }

  initPaperTrail();
  document.addEventListener("wapas:scenes", refresh);
  refresh();
}

function initPaperTrail() {
  const figure = document.getElementById("heroArt");
  const press = figure.querySelector(".receipt-press");
  const button = document.getElementById("inspectReceipt");
  const detail = document.getElementById("receiptDetail");
  figure.dataset.field = "reference";

  function inspect(open) {
    detail.hidden = !open;
    button.querySelector(".inspect-open").hidden = open;
    button.querySelector(".inspect-close").hidden = !open;
    button.setAttribute("aria-expanded", String(open));
    figure.classList.toggle("is-inspecting", open);
  }

  detail.addEventListener("click", (event) => {
    const control = event.target.closest("[data-field]");
    if (!control) return;
    figure.dataset.field = control.dataset.field;
    for (const item of detail.querySelectorAll("[data-field]")) {
      item.setAttribute("aria-pressed", String(item === control));
    }
    for (const note of detail.querySelectorAll("[data-note]")) {
      note.hidden = note.dataset.note !== control.dataset.field;
    }
  });
  button.addEventListener("click", () => inspect(detail.hidden));
  press.addEventListener("click", () => {
    inspect(detail.hidden);
    button.focus({ preventScroll: true });
  });
  figure.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !detail.hidden) {
      inspect(false);
      button.focus();
    }
  });

  const canTilt = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  press.addEventListener("pointermove", (event) => {
    if (!canTilt.matches || !detail.hidden) return;
    const box = press.getBoundingClientRect();
    press.style.setProperty("--tilt", ((event.clientX - box.left) / box.width * 10 - 5) + "deg");
    press.style.setProperty("--pitch", (4 - (event.clientY - box.top) / box.height * 8) + "deg");
  });
  press.addEventListener("pointerleave", () => {
    press.style.removeProperty("--pitch");
    press.style.removeProperty("--tilt");
  });
}
