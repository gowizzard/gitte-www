import { prefetchOnIntent } from "./prefetch";

document.querySelector('.graph [aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "center" });

for (const button of document.querySelectorAll<HTMLButtonElement>("[data-copy]")) {
  const command = button.closest(".code")?.querySelector<HTMLElement>("[data-command]");
  if (!command) continue;
  let reset: number | undefined;
  button.hidden = false;
  button.addEventListener("click", async () => {
    window.clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(command.textContent);
      button.textContent = "copied";
      button.dataset.copied = "";
      reset = window.setTimeout(() => {
        button.textContent = "copy";
        delete button.dataset.copied;
      }, 1500);
    } catch {
      window.getSelection()?.selectAllChildren(command);
    }
  });
}

prefetchOnIntent();
