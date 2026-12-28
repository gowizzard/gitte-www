import { afterAll, expect, test } from "bun:test";
import { startServer } from "../src/server";

const server = startServer(0, "127.0.0.1");
afterAll(() => server.stop(true));

function get(path: string, encoding = "identity") {
  return fetch(server.url.origin + path, {
    redirect: "manual",
    headers: { "Accept-Encoding": encoding },
    decompress: false,
  });
}

test("only registered routes redirect, keeping the query on the same origin", async () => {
  const response = await get("/privacy//?source=footer");
  expect(response.status).toBe(308);
  expect(response.headers.get("location")).toBe("/privacy?source=footer");

  expect((await get("///")).headers.has("location")).toBe(false);
  for (const path of ["/missing/", "//example.invalid/"]) {
    const missing = await get(path);
    expect(missing.status, path).toBe(404);
    expect(missing.headers.has("location")).toBe(false);
  }
});

test("HTML responses, including errors, keep the site's security policy", async () => {
  for (const path of ["/", "/imprint", "/privacy", "/missing"]) {
    const response = await get(path);
    expect(response.status).toBe(path === "/missing" ? 404 : 200);
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    const policy = response.headers.get("content-security-policy")?.split("; ");
    for (const rule of ["default-src 'none'", "script-src 'self'", "style-src 'self'", "frame-ancestors 'none'"]) {
      expect(policy).toContain(rule);
    }
  }
});

test("the error page shows the requested path only through the script", async () => {
  const html = await (await get("/missing/<b>")).text();
  expect(html).toContain("<span data-path>this-page</span>");
  expect(html).not.toContain("/missing");
  expect(html).toContain('<script type="module"');
});

test("gzip respects encoding tokens and zero quality values", async () => {
  const plain = await (await get("/")).text();
  for (const encoding of ["gzip;q=0", "br, gzip; q=0.000", "notgzip"]) {
    const response = await get("/", encoding);
    expect(response.headers.has("content-encoding")).toBe(false);
    expect(response.headers.get("vary")).toBe("Accept-Encoding");
    expect(await response.text()).toBe(plain);
  }
  const response = await get("/", "br, GZip;q=0.8");
  expect(response.headers.get("content-encoding")).toBe("gzip");
  expect(response.headers.get("vary")).toBe("Accept-Encoding");
  expect(new TextDecoder().decode(Bun.gunzipSync(await response.bytes()))).toBe(plain);
});

test("the visible install command is the only copy source and excludes the prompt", async () => {
  const html = await (await get("/")).text();
  const command = "brew install gowizzard/tap/gitte";
  expect(html).toContain(`<span data-command>${command}</span>`);
  expect(html.split(command)).toHaveLength(2);
  expect(html).toContain("data-copy hidden");
});

test("the favicon is one local tile that follows the color scheme", async () => {
  const html = await (await get("/")).text();
  expect(html.split('rel="icon"')).toHaveLength(2);
  expect(html).toContain('href="/favicon.svg"');
  const response = await get("/favicon.svg");
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toBe("image/svg+xml");
  expect(response.headers.has("content-security-policy")).toBe(false);
  const svg = await response.text();
  expect(svg).toContain("@media (prefers-color-scheme: dark)");
  expect(svg).not.toMatch(/<script\b/i);
});

test("every page carries the social preview with an absolute address", async () => {
  for (const path of ["/", "/imprint", "/privacy"]) {
    const html = await (await get(path)).text();
    expect(html).toContain('<meta property="og:image" content="https://gitte.sh/social.jpg">');
    expect(html).toContain(`<meta property="og:url" content="https://gitte.sh${path}">`);
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image">');
  }
  const response = await get("/social.jpg");
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toBe("image/jpeg");
});
