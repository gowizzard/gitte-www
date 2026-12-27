import { render } from "./ascii";

export type Assets = {
  script: string;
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

const REPOSITORY_URL = "https://github.com/gowizzard/gitte";
const ADDRESS =
  "<p>Jonas Kwiedor<br>c/o J&amp;J Ideenschmiede GmbH<br>Mercatorstraße 97<br>21502 Geesthacht<br>Germany</p>";
const EMAIL = '<a href="mailto:mail@jonaskwiedor.de">mail@jonaskwiedor.de</a>';
const SITE_URL = "https://gitte.sh";
const INSTALL_COMMAND = "brew install gowizzard/tap/gitte";
const TAGLINE = "The Git client for the terminal, built for developers and AI agents.";
const SOCIAL_ALT = "Gitte, the Git client for the terminal, with its logo drawn in ASCII characters";

function layout(assets: Assets, document: Document): string {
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
<span>&copy; 2026 Jonas Kwiedor</span>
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

export function homePage(assets: Assets): string {
  const frame = render(0);
  return layout(assets, {
    path: "/",
    title: "Gitte – the Git client for the terminal",
    description: TAGLINE,
    script: assets.script,
    body: `<main class="hero">
<div class="ascii" role="img" aria-label="The Gitte logo, drawn in moving ASCII characters">
<pre class="ascii__layer ascii__layer--body" data-layer="body" aria-hidden="true">
${frame.body}</pre>
<pre class="ascii__layer ascii__layer--edge" data-layer="edge" aria-hidden="true">
${frame.edge}</pre>
<pre class="ascii__layer ascii__layer--accent" data-layer="accent" aria-hidden="true">
${frame.accent}</pre>
<pre class="ascii__layer ascii__layer--glint" data-layer="glint" aria-hidden="true">
${frame.glint}</pre>
</div>
<h1 class="wordmark">Gitte</h1>
<p class="tagline">The Git client for the terminal, <br>built for developers and AI agents.</p>
<div class="install">
<code class="install__command"><span class="install__prompt" aria-hidden="true">$ </span><span data-command>${INSTALL_COMMAND}</span></code>
<button class="install__copy" type="button" data-copy hidden aria-live="polite">copy</button>
</div>
<p class="note">Available on Homebrew for macOS and Linux.</p>
<a class="link" href="${REPOSITORY_URL}" rel="noopener">GitHub &rarr;</a>
</main>`,
  });
}

export function imprintPage(assets: Assets): string {
  return layout(assets, {
    path: "/imprint",
    title: "Imprint – Gitte",
    description: "Imprint of the Gitte website.",
    index: false,
    body: legal(
      "Imprint",
      `<h2>Information according to § 5 DDG</h2>
${ADDRESS}
<h2>Contact</h2>
<p>Email: ${EMAIL}</p>
<h2>Responsible for the content according to § 18 (2) MStV</h2>
<p>Jonas Kwiedor, address as above</p>
<h2>Typeface</h2>
<p>This website uses JetBrains Mono, Copyright 2020 The JetBrains Mono Project Authors, licensed under the SIL Open Font License 1.1.</p>
<h2>Consumer dispute resolution</h2>
<p>I am neither willing nor obliged to take part in dispute resolution proceedings before a consumer arbitration board.</p>`,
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
      "Privacy policy",
      `<h2>Controller</h2>
${ADDRESS}
<p>Email: ${EMAIL}</p>
<h2>In short</h2>
<p>This website sets no cookies, uses no analytics or tracking tools and loads no content from third parties. Fonts and scripts are delivered by the website's own server.</p>
<h2>Server log files</h2>
<p>When you open this website, your browser sends technically necessary data to the server: IP address, date and time of the request, the address requested, the amount of data transferred, the status code, and your browser and operating system. This data is processed to deliver the website and to keep it running securely. It is not combined with other data.</p>
<p>The legal basis is Art. 6 (1) (f) GDPR. The legitimate interest is the stable and secure operation of the website. The log data is deleted as soon as it is no longer needed for this purpose.</p>
<h2>Hosting</h2>
<p>The website is hosted by a service provider that processes the data named above on my behalf. A data processing agreement according to Art. 28 GDPR is in place with the provider.</p>
<h2>Contact</h2>
<p>If you contact me by email, I process the details you provide in order to handle your request. The legal basis is Art. 6 (1) (b) GDPR where your request relates to a contract, and Art. 6 (1) (f) GDPR otherwise. The data is deleted once your request has been dealt with and no statutory retention periods apply.</p>
<h2>Links to other websites</h2>
<p>This website links to GitHub. Data is only transferred to GitHub once you follow the link. GitHub's privacy policy applies to the processing there.</p>
<h2>Your rights</h2>
<p>You have the right of access (Art. 15 GDPR), to rectification (Art. 16 GDPR), to erasure (Art. 17 GDPR), to restriction of processing (Art. 18 GDPR) and to data portability (Art. 20 GDPR). You can object to processing based on Art. 6 (1) (f) GDPR according to Art. 21 GDPR. A message to the address above is enough.</p>
<p>You can also lodge a complaint with a data protection supervisory authority. The competent authority is the Unabhängiges Landeszentrum für Datenschutz Schleswig-Holstein (ULD), Holstenstraße 98, 24103 Kiel, Germany.</p>
<p>Last updated: December 2026</p>`,
    ),
  });
}

export function notFoundPage(assets: Assets): string {
  return layout(assets, {
    path: "/",
    title: "Not found – Gitte",
    description: "This page does not exist.",
    index: false,
    body: `<main class="hero hero--plain">
<h1 class="wordmark">404</h1>
<p class="tagline">fatal: pathspec did not match any pages.</p>
<a class="link" href="/">&larr; back to Gitte</a>
</main>`,
  });
}
