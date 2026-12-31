import { afterAll, expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "../src/build";
import { uncovered } from "../src/font";
import { pages, notFound } from "../src/site";

const directory = await mkdtemp(join(tmpdir(), "gitte-www-"));
afterAll(() => rm(directory, { recursive: true, force: true }));

test("the static build contains every page and every file the pages refer to", async () => {
  await build(directory);
  for (const page of ["index.html", "imprint/index.html", "privacy/index.html", "docs/index.html", "docs/commands/index.html", "404.html"]) {
    const html = await Bun.file(join(directory, page)).text();
    expect(html, page).toStartWith("<!doctype html>");
    for (const [, path] of html.matchAll(/(?:href|src)="(\/[^"/][^"]*\.[a-z0-9]+)"/g)) {
      expect(await Bun.file(join(directory, path)).exists(), `${page} refers to ${path}`).toBe(true);
    }
  }
  expect(await Bun.file(join(directory, "social.jpg")).exists()).toBe(true);
  expect(await Bun.file(join(directory, "robots.txt")).text()).toContain("Allow: /");
});

test("the static build serves pages without a redirect and announces the pages to load ahead", async () => {
  await build(directory);
  const htaccess = await Bun.file(join(directory, ".htaccess")).text();
  expect(htaccess).toContain("DirectorySlash Off");
  expect(htaccess).toContain("RewriteRule ^(.+)$ $1/index.html [L]");
  expect(htaccess).toContain('Header always set Speculation-Rules "\\"/speculation-rules.json\\""');
  expect(htaccess).toContain('<Files "speculation-rules.json">\nForceType application/speculationrules+json');
  const rules = await Bun.file(join(directory, "speculation-rules.json")).json();
  expect(rules.prefetch[0].eagerness).toBe("immediate");
  expect(rules.prefetch[0].where.href_matches).toEqual(["/", "/docs", "/docs/*"]);
});

test("the font contains every character the pages show", async () => {
  const ramps = await Bun.file(join(import.meta.dir, "../src/ascii.ts")).text();
  const literals = [...ramps.matchAll(/"([^"\\]*)"/g)].map(([, literal]) => literal).join("");
  const text = [...Object.values(pages), notFound]
    .join("")
    .replace(/<[^>]*>/g, "")
    .replace(/&rarr;/g, "→")
    .replace(/&larr;/g, "←")
    .replace(/&copy;/g, "©")
    .replace(/&[a-z]+;|&#\d+;/g, "");
  expect(uncovered(text + literals)).toEqual([]);
  expect(uncovered("é")).toEqual(["é"]);
  await build(directory);
  const html = await Bun.file(join(directory, "index.html")).text();
  const [, font] = /rel="preload" href="(\/fonts\/jetbrains-mono\.[a-z0-9]+\.woff2)"/.exec(html) ?? [];
  const file = Bun.file(join(directory, font ?? "missing"));
  expect(new TextDecoder().decode((await file.arrayBuffer()).slice(0, 4))).toBe("wOF2");
  expect(file.size).toBeLessThan(16000);
  expect(html.match(/rel="preload"/g)).toHaveLength(1);
});

test("the static build keeps the legal pages out of search engines", async () => {
  await build(directory);
  for (const page of ["imprint/index.html", "privacy/index.html", "404.html"]) {
    expect(await Bun.file(join(directory, page)).text(), page).toContain('<meta name="robots" content="noindex">');
  }
  for (const page of ["index.html", "docs/index.html"]) {
    expect(await Bun.file(join(directory, page)).text(), page).not.toContain("noindex");
  }
  const htaccess = await Bun.file(join(directory, ".htaccess")).text();
  expect(htaccess).toContain('<If "%{REQUEST_URI} =~ m#^(/imprint|/privacy)(/|$)#">\nHeader always set X-Robots-Tag "noindex"');
  expect(await Bun.file(join(directory, "robots.txt")).text()).not.toContain("Disallow");
});

test("the static build keeps the security policy for pages and leaves the favicon without it", async () => {
  await build(directory);
  const htaccess = await Bun.file(join(directory, ".htaccess")).text();
  expect(htaccess).toContain("ErrorDocument 404 /404.html");
  expect(htaccess).toContain('<FilesMatch "\\.html$">');
  expect(htaccess).toContain("default-src 'none'");
  expect(htaccess).toContain('<FilesMatch "^(app|docs)\\.[a-z0-9]+\\.(js|css)$|\\.woff2$">');
  expect(htaccess).toContain('Header set Cache-Control "public, max-age=31536000, immutable"');
});
