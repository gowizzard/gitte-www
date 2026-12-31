import { assets, docsScript, favicon, fontFile, notFound as notFoundHtml, pageHeaders as siteHeaders, pages, robots, script, socialImage, speculationRules, speculationRulesPath, styles, unindexed } from "./site";

const PRODUCTION = process.env.NODE_ENV === "production";
const IMMUTABLE = "public, max-age=31536000, immutable";

const pageHeaders = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": PRODUCTION ? "public, max-age=300" : "no-store",
  ...siteHeaders,
};

type Handler = (request: Request) => Response;

function acceptsGzip(request: Request): boolean {
  const encodings = request.headers.get("Accept-Encoding") ?? "";
  return encodings.split(",").some((entry) => {
    const match = /^gzip(?:\s*;\s*q=(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?$/i.exec(entry.trim());
    return match !== null && Number(match[1] ?? 1) > 0;
  });
}

function negotiated(body: string, status: number, headers: Record<string, string>): Handler {
  const compressed = Bun.gzipSync(body);
  const plainHeaders = { ...headers, Vary: "Accept-Encoding" };
  const gzipHeaders = { ...plainHeaders, "Content-Encoding": "gzip" };
  return (request) =>
    acceptsGzip(request)
      ? new Response(compressed, { status, headers: gzipHeaders })
      : new Response(body, { status, headers: plainHeaders });
}

function page(html: string, status = 200): Handler {
  return negotiated(html, status, unindexed(html) ? { ...pageHeaders, "X-Robots-Tag": "noindex" } : pageHeaders);
}

function text(body: string, type: string, cache = IMMUTABLE): Handler {
  return negotiated(body, 200, { "Content-Type": type, "Cache-Control": cache, "X-Content-Type-Options": "nosniff" });
}

function binary(body: ArrayBuffer, type: string, cache: string): Response {
  return new Response(body, {
    headers: { "Content-Type": type, "Cache-Control": cache, "X-Content-Type-Options": "nosniff" },
  });
}

const notFound = page(notFoundHtml, 404);

const routes = {
  ...Object.fromEntries(Object.entries(pages).map(([path, html]) => [path, page(html)])),
  [assets.script]: text(script, "text/javascript; charset=utf-8"),
  [assets.docsScript]: text(docsScript, "text/javascript; charset=utf-8"),
  [assets.styles]: text(styles, "text/css; charset=utf-8"),
  "/fonts/jetbrains-mono-400.woff2": binary(await fontFile(400).arrayBuffer(), "font/woff2", IMMUTABLE),
  "/fonts/jetbrains-mono-700.woff2": binary(await fontFile(700).arrayBuffer(), "font/woff2", IMMUTABLE),
  "/favicon.svg": text(favicon, "image/svg+xml", "public, max-age=86400"),
  "/social.jpg": binary(await socialImage().arrayBuffer(), "image/jpeg", "public, max-age=86400"),
  [speculationRulesPath]: text(speculationRules, "application/speculationrules+json", "public, max-age=86400"),
  "/robots.txt": text(robots, "text/plain; charset=utf-8", "public, max-age=86400"),
};

export function startServer(port: number, hostname?: string) {
  return Bun.serve({
    port,
    hostname,
    routes,
    fetch(request) {
      const url = new URL(request.url);
      if (url.pathname.endsWith("/")) {
        let end = url.pathname.length;
        while (url.pathname[end - 1] === "/") end--;
        const path = url.pathname.slice(0, end);
        if (Object.hasOwn(routes, path)) return Response.redirect(path + url.search, 308);
      }
      return notFound(request);
    },
  });
}

if (import.meta.main) {
  const server = startServer(Number(process.env.PORT ?? 3000));
  console.log(`gitte-www listening on ${server.url}`);
}
