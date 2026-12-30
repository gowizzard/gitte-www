import agents from "./docs/agents.md" with { type: "text" };
import branches from "./docs/branches.md" with { type: "text" };
import commands from "./docs/commands.md" with { type: "text" };
import committing from "./docs/committing.md" with { type: "text" };
import gettingStarted from "./docs/getting-started.md" with { type: "text" };
import interfaceGuide from "./docs/interface.md" with { type: "text" };
import limitations from "./docs/limitations.md" with { type: "text" };
import more from "./docs/more.md" with { type: "text" };
import remote from "./docs/remote.md" with { type: "text" };
import review from "./docs/review.md" with { type: "text" };
import { layout, REPOSITORY_URL, type Assets } from "./pages";

type Entry = {
  path: string;
  title: string;
  description: string;
  source: string;
};

type Section = {
  label: string;
  entries: Entry[];
};

const sections: Section[] = [
  {
    label: "start",
    entries: [
      {
        path: "/docs",
        title: "Getting started",
        description: "Install Gitte with Homebrew and open your first repository.",
        source: gettingStarted,
      },
    ],
  },
  {
    label: "using-gitte",
    entries: [
      {
        path: "/docs/interface",
        title: "Finding your way",
        description: "The keys, the mouse and the narrow view of Gitte.",
        source: interfaceGuide,
      },
      {
        path: "/docs/committing",
        title: "Commit, push, pull",
        description: "Commit, push and pull with one key each, and resolve conflicts.",
        source: committing,
      },
      {
        path: "/docs/branches",
        title: "Branches and worktrees",
        description: "Switch, create, merge and delete branches, and open them in worktrees.",
        source: branches,
      },
      {
        path: "/docs/more",
        title: "Search, copy, undo",
        description: "The actions behind more: search commits, copy and undo a commit.",
        source: more,
      },
      {
        path: "/docs/remote",
        title: "Pipeline and merge request",
        description: "See the pipeline of your branch on GitLab or GitHub and open a merge or pull request.",
        source: remote,
      },
    ],
  },
  {
    label: "agents",
    entries: [
      {
        path: "/docs/agents",
        title: "Agents and the skill",
        description: "Let a coding agent work with Gitte through its skill.",
        source: agents,
      },
      {
        path: "/docs/review",
        title: "Showing changes and review",
        description: "Show a diff with gitte show and hand line comments back to your agent.",
        source: review,
      },
      {
        path: "/docs/commands",
        title: "Commands",
        description: "Every Gitte command with its JSON output.",
        source: commands,
      },
    ],
  },
  {
    label: "reference",
    entries: [
      {
        path: "/docs/limitations",
        title: "Limitations",
        description: "What Gitte leaves out on purpose and where its limits are.",
        source: limitations,
      },
    ],
  },
];

const entries = sections.flatMap((section) => section.entries);

const CALLOUTS: Record<string, string> = {
  NOTE: "Note",
  TIP: "Tip",
  IMPORTANT: "Important",
  WARNING: "Warning",
  CAUTION: "Caution",
};

function prose(source: string): string {
  return Bun.markdown
    .html(source, { headings: { ids: true } })
    .replace(
      /<blockquote>\n<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\n/g,
      (_, kind: string) =>
        `<blockquote class="callout callout--${kind.toLowerCase()}">\n<p class="callout__label">${CALLOUTS[kind]}</p>\n<p>`,
    )
    .replace(/<table>(\s*<thead>\s*<tr><th>Key<)?/g, (_, keys = "") => `<div class="table${keys ? " table--keys" : ""}"><table>${keys}`)
    .replace(/<\/table>/g, "</table></div>")
    .replace(/<a href="http/g, '<a rel="noopener" href="http')
    .replace(
      /<pre><code class="language-bash">([\s\S]*?)<\/code><\/pre>/g,
      (_, code: string) =>
        `<div class="code"><pre><code data-command>${code
          .trimEnd()
          .split("\n")
          .map((line) => `<span class="code__line">${line}</span>`)
          .join("\n")}</code></pre><button class="code__copy" type="button" data-copy hidden aria-live="polite">copy</button></div>`,
    );
}

function graph(current: Entry): string {
  const branches = sections
    .map((section) => {
      const commits = section.entries
        .map(
          (entry) =>
            `<li><a class="graph__commit" href="${entry.path}"${entry === current ? ' aria-current="page"' : ""}>${entry.title}</a></li>`,
        )
        .join("\n");
      return `<li class="graph__branch"><span class="graph__label">${section.label}</span>
<ol>
${commits}
</ol></li>`;
    })
    .join("\n");
  return `<nav class="graph" aria-label="Documentation">
<ol>
${branches}
</ol>
</nav>`;
}

function contents(html: string): string {
  const headings = [...html.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)];
  if (headings.length < 2) return "";
  const links = headings.map(([, id, text]) => `<li><a href="#${id}">${text}</a></li>`).join("\n");
  return `<nav class="contents" aria-label="On this page">
<p class="contents__title">On this page</p>
<ol>
${links}
</ol>
</nav>`;
}

function pager(current: Entry): string {
  const index = entries.indexOf(current);
  const previous = entries[index - 1];
  const next = entries[index + 1];
  return `<nav class="pager" aria-label="Previous and next page">
${previous ? `<a class="pager__link" rel="prev" href="${previous.path}"><span class="pager__hint">&larr; previous</span>${previous.title}</a>` : "<span></span>"}
${next ? `<a class="pager__link pager__link--next" rel="next" href="${next.path}"><span class="pager__hint">next &rarr;</span>${next.title}</a>` : "<span></span>"}
</nav>`;
}

function docsPage(assets: Assets, entry: Entry): string {
  const article = prose(entry.source);
  const slug = entry.path.slice("/docs".length);
  return layout(assets, {
    path: entry.path,
    title: `${entry.title} – Gitte`,
    description: entry.description,
    script: assets.docsScript,
    body: `<header class="topbar">
<p class="topbar__path"><a class="topbar__brand" href="/">Gitte</a><span aria-hidden="true">/</span><a href="/docs">docs</a>${slug ? `<span aria-hidden="true">/</span><span>${slug.slice(1)}</span>` : ""}</p>
<a href="${REPOSITORY_URL}" rel="noopener">GitHub &rarr;</a>
</header>
<div class="docs">
${graph(entry)}
<main class="prose">
${article}
${pager(entry)}
</main>
${contents(article)}
</div>`,
  });
}

export function docsPages(assets: Assets): Record<string, string> {
  return Object.fromEntries(entries.map((entry) => [entry.path, docsPage(assets, entry)]));
}
