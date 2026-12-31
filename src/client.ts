import { render, type Frame } from "./ascii";
import { prefetchOnIntent } from "./prefetch";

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

const missingPath = document.querySelector<HTMLElement>("[data-path]");
if (missingPath) {
  const path = location.pathname;
  missingPath.textContent = path.length > 40 ? `${path.slice(0, 39)}…` : path;
}

const copyButton = document.querySelector<HTMLButtonElement>("[data-copy]");
const command = document.querySelector<HTMLElement>("[data-command]");

if (copyButton && command) {
  let reset: number | undefined;
  copyButton.hidden = false;
  copyButton.addEventListener("click", async () => {
    window.clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(command.textContent);
      copyButton.textContent = "copied";
      copyButton.dataset.copied = "";
      reset = window.setTimeout(() => {
        copyButton.textContent = "copy";
        delete copyButton.dataset.copied;
      }, 1500);
    } catch {
      window.getSelection()?.selectAllChildren(command);
    }
  });
}
prefetchOnIntent();
