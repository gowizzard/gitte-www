import { render, type Frame } from "./ascii";

const FRAME_INTERVAL = 1000 / 24;

const layers = (["body", "edge", "accent", "glint"] as (keyof Frame)[]).map((name) => {
  const element = document.querySelector<HTMLElement>(`[data-layer="${name}"]`);
  return { name, element, text: element?.textContent ?? "" };
});

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let start: number | null = null;
let last = 0;

function tick(now: number): void {
  if (reducedMotion.matches || document.hidden) {
    start = null;
    return;
  }
  if (start === null) start = now - last;
  if (now - start - last >= FRAME_INTERVAL || last === 0) {
    last = now - start;
    const frame = render(last / 1000);
    for (const layer of layers) {
      const text = frame[layer.name];
      if (layer.element && layer.text !== text) {
        layer.element.textContent = text;
        layer.text = text;
      }
    }
  }
  requestAnimationFrame(tick);
}

function resume(): void {
  if (start === null && !reducedMotion.matches && !document.hidden) requestAnimationFrame(tick);
}

document.addEventListener("visibilitychange", resume);
reducedMotion.addEventListener("change", resume);
resume();

const copyButton = document.querySelector<HTMLButtonElement>("[data-copy]");
const command = document.querySelector<HTMLElement>("[data-command]");
const note = document.querySelector<HTMLElement>(".note");

if (copyButton && command && note) {
  const originalNote = note.textContent;
  let pending = false;
  let reset: number | undefined;
  const selectCommand = () => {
    window.getSelection()?.selectAllChildren(command);
    note.textContent = "Copy the selected command manually.";
  };
  const canCopy = typeof navigator.clipboard?.writeText === "function";
  if (!canCopy) copyButton.textContent = "select";
  copyButton.hidden = false;
  copyButton.addEventListener("click", async () => {
    if (!canCopy) return selectCommand();
    if (pending) return;
    pending = true;
    window.clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(command.textContent);
      note.textContent = originalNote;
      copyButton.textContent = "copied";
      copyButton.dataset.copied = "";
      reset = window.setTimeout(() => {
        copyButton.textContent = "copy";
        delete copyButton.dataset.copied;
      }, 1500);
    } catch {
      copyButton.textContent = "copy";
      delete copyButton.dataset.copied;
      selectCommand();
    } finally {
      pending = false;
    }
  });
}
