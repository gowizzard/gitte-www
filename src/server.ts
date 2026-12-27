import { faviconSvg } from "./logo";
import styles from "./styles.css" with { type: "text" };
import { homePage, imprintPage, notFoundPage, privacyPage, type Assets } from "./pages";

const FONT_PACKAGE = "@fontsource/jetbrains-mono/files/jetbrains-mono-latin";
const PRODUCTION = process.env.NODE_ENV === "production";
const IMMUTABLE = "public, max-age=31536000, immutable";

const bundle = await Bun.build({ entrypoints: [`${import.meta.dir}/client.ts`], target: "browser", minify: true });
if (!bundle.success) throw new AggregateError(bundle.logs, "Client build failed");

const script = await bundle.outputs[0].text();

const assets: Assets = {
  script: `/assets/app.${Bun.hash(script).toString(36)}.js`,
  styles: `/assets/app.${Bun.hash(styles).toString(36)}.css`,
};

const pageHeaders = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": PRODUCTION ? "public, max-age=300" : "no-store",
  "Content-Security-Policy":
    "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Content-Type-Options": "nosniff",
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
  return negotiated(html, status, pageHeaders);
}

function text(body: string, type: string, cache = IMMUTABLE): Handler {
  return negotiated(body, 200, { "Content-Type": type, "Cache-Control": cache, "X-Content-Type-Options": "nosniff" });
}

function binary(body: ArrayBuffer, type: string): Response {
  return new Response(body, {
    headers: { "Content-Type": type, "Cache-Control": IMMUTABLE, "X-Content-Type-Options": "nosniff" },
  });
}

async function image(name: string, type: string): Promise<Response> {
  const body = await Bun.file(`${import.meta.dir}/${name}`).arrayBuffer();
  return new Response(body, {
    headers: { "Content-Type": type, "Cache-Control": "public, max-age=86400", "X-Content-Type-Options": "nosniff" },
  });
}

async function font(weight: number): Promise<Response> {
  const path = Bun.fileURLToPath(import.meta.resolve(`${FONT_PACKAGE}-${weight}-normal.woff2`));
  return binary(await Bun.file(path).arrayBuffer(), "font/woff2");
}

const notFound = page(notFoundPage(assets), 404);

const routes = {
  "/": page(homePage(assets)),
  "/imprint": page(imprintPage(assets)),
  "/privacy": page(privacyPage(assets)),
  [assets.script]: text(script, "text/javascript; charset=utf-8"),
  [assets.styles]: text(styles, "text/css; charset=utf-8"),
  "/fonts/jetbrains-mono-400.woff2": await font(400),
  "/fonts/jetbrains-mono-700.woff2": await font(700),
  "/favicon.svg": text(faviconSvg(), "image/svg+xml", "public, max-age=86400"),
  "/social.jpg": await image("social.jpg", "image/jpeg"),
  "/robots.txt": text("User-agent: *\nAllow: /\n", "text/plain; charset=utf-8", "public, max-age=86400"),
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
