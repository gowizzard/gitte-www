import { render } from "./ascii";
import { privacyPolicy } from "./privacy";

export type Assets = {
  script: string;
  docsScript: string;
  styles: string;
};

type Document = {
  path: string;
  title: string;
  description: string;
  body: string;
  script?: string;
  index?: boolean;
};

export const REPOSITORY_URL = "https://github.com/gowizzard/gitte";
const SITE_URL = "https://gitte.sh";
const INSTALL_COMMAND = "brew install gowizzard/tap/gitte";
const TAGLINE = "The Git client for the terminal, built for developers and AI agents.";
const SOCIAL_ALT = "Gitte, the Git client for the terminal, with its logo drawn in ASCII characters";

export function layout(assets: Assets, document: Document): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${document.title}</title>
<meta name="description" content="${document.description}">
${document.index === false ? '<meta name="robots" content="noindex">\n' : ""}<meta name="theme-color" content="#0c0c0e">
<meta name="color-scheme" content="dark">
<meta property="og:title" content="${document.title}">
<meta property="og:description" content="${document.description}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Gitte">
<meta property="og:url" content="${SITE_URL}${document.path}">
<meta property="og:image" content="${SITE_URL}/social.jpg">
<meta property="og:image:width" content="2560">
<meta property="og:image:height" content="1280">
<meta property="og:image:alt" content="${SOCIAL_ALT}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/jetbrains-mono-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/jetbrains-mono-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${assets.styles}">
${document.script ? `<script type="module" src="${document.script}"></script>\n` : ""}</head>
<body>
${document.body}
<footer class="footer">
<span>&copy; 2026 J&amp;J Ideenschmiede GmbH</span>
<nav aria-label="Legal">
<a href="/imprint">Imprint</a>
<a href="/privacy">Privacy</a>
</nav>
</footer>
</body>
</html>
`;
}

function legal(title: string, content: string): string {
  return `<main class="legal">
<a class="back" href="/">&larr; Gitte</a>
<h1>${title}</h1>
${content}
</main>`;
}

function logo(): string {
  const frame = render(0);
  return `<div class="ascii" role="img" aria-label="The Gitte logo, drawn in moving ASCII characters">
<pre class="ascii__layer ascii__layer--body" data-layer="body" aria-hidden="true">
${frame.body}</pre>
<pre class="ascii__layer ascii__layer--edge" data-layer="edge" aria-hidden="true">
${frame.edge}</pre>
<pre class="ascii__layer ascii__layer--accent" data-layer="accent" aria-hidden="true">
${frame.accent}</pre>
<pre class="ascii__layer ascii__layer--glint" data-layer="glint" aria-hidden="true">
${frame.glint}</pre>
</div>`;
}

export function homePage(assets: Assets): string {
  return layout(assets, {
    path: "/",
    title: "Gitte – the Git client for the terminal",
    description: TAGLINE,
    script: assets.script,
    body: `<main class="hero">
${logo()}
<div class="hero__content">
<h1 class="wordmark">Gitte</h1>
<p class="tagline">The Git client for the terminal, <br>built for developers and AI agents.</p>
<div class="install">
<code class="install__command"><span class="install__prompt" aria-hidden="true">$ </span><span data-command>${INSTALL_COMMAND}</span></code>
<button class="install__copy" type="button" data-copy hidden aria-live="polite">copy</button>
</div>
<p class="note">Available on Homebrew for macOS and Linux.</p>
<p class="links"><a class="link" href="/docs">Docs &rarr;</a><a class="link" href="${REPOSITORY_URL}" rel="noopener">GitHub &rarr;</a></p>
</div>
</main>`,
  });
}

export function imprintPage(assets: Assets): string {
  return layout(assets, {
    path: "/imprint",
    title: "Site Notice – Gitte",
    description: "Site notice of the Gitte website.",
    index: false,
    body: legal(
      "Site Notice",
      `<p>J&amp;J Ideenschmiede GmbH<br>Mercatorstraße 97<br>21502 Geesthacht</p>
<p>Commercial Register: HRB18325HL<br>Registration Court: Amtsgericht Lübeck</p>
<p><strong>Represented by:</strong><br>Jan Droste<br>Jonas Kwiedor</p>
<h2>Contact</h2>
<p>Phone: +49 4152 8903730<br>E-mail: jonas.kwiedor@jj-ideenschmiede.de</p>
<h2>VAT ID</h2>
<p>Sales tax identification number according to Sect. 27 a of the Sales Tax Law:<br>DE321070987</p>
<h2>Dispute resolution proceedings in front of a consumer arbitration board</h2>
<p>We are not willing or obliged to participate in dispute resolution proceedings in front of a consumer arbitration board.</p>`,
    ),
  });
}

export function privacyPage(assets: Assets): string {
  return layout(assets, {
    path: "/privacy",
    title: "Privacy – Gitte",
    description: "Privacy policy of the Gitte website.",
    index: false,
    body: legal(
      "Privacy Policy",
      privacyPolicy(),
    ),
  });
}

export function notFoundPage(assets: Assets): string {
  return layout(assets, {
    path: "/",
    title: "Not found – Gitte",
    description: "This page does not exist.",
    index: false,
    script: assets.script,
    body: `<main class="hero">
${logo()}
<div class="hero__content">
<h1 class="wordmark">404</h1>
<p class="tagline">Gitte dropped a stitch.</p>
<pre class="terminal"><span class="install__prompt" aria-hidden="true">$ </span>git checkout <span data-path>this-page</span>
<span class="terminal__error">error: pathspec did not match any page known to Gitte</span></pre>
<a class="link" href="/">&larr; back to Gitte</a>
</div>
</main>`,
  });
}
