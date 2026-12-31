import { faviconSvg } from "./logo";
import rawStyles from "./styles.css" with { type: "text" };
import { docsPages } from "./docs";
import { homePage, imprintPage, notFoundPage, privacyPage, type Assets } from "./pages";

const FONT_URL = "/fonts/jetbrains-mono.woff2";

async function bundle(entrypoint: string): Promise<string> {
  const result = await Bun.build({ entrypoints: [`${import.meta.dir}/${entrypoint}`], target: "browser", minify: true });
  if (!result.success) throw new AggregateError(result.logs, "Client build failed");
  return result.outputs[0].text();
}

export const script = await bundle("client.ts");
export const docsScript = await bundle("docs-client.ts");

export function fontFile() {
  return Bun.file(`${import.meta.dir}/fonts/jetbrains-mono.woff2`);
}

const font = `/fonts/jetbrains-mono.${Bun.hash(await fontFile().arrayBuffer()).toString(36)}.woff2`;
export const styles = rawStyles.replace(FONT_URL, font);

export const assets: Assets = {
  font,
  script: `/assets/app.${Bun.hash(script).toString(36)}.js`,
  docsScript: `/assets/docs.${Bun.hash(docsScript).toString(36)}.js`,
  styles: `/assets/app.${Bun.hash(styles).toString(36)}.css`,
};

export const securityHeaders = {
  "Content-Security-Policy":
    "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Content-Type-Options": "nosniff",
};

export const speculationRulesPath = "/speculation-rules.json";
export const speculationRules = JSON.stringify({
  prefetch: [{ where: { href_matches: ["/", "/docs", "/docs/*"] }, eagerness: "immediate" }],
});
export const pageHeaders = { ...securityHeaders, "Speculation-Rules": `"${speculationRulesPath}"` };

export const pages: Record<string, string> = {
  "/": homePage(assets),
  "/imprint": imprintPage(assets),
  "/privacy": privacyPage(assets),
  ...docsPages(assets),
};

export function unindexed(html: string): boolean {
  return html.includes('<meta name="robots" content="noindex">');
}

export const unindexedPaths = Object.keys(pages).filter((path) => unindexed(pages[path]));
export const notFound = notFoundPage(assets);
export const favicon = faviconSvg();
export const robots = "User-agent: *\nAllow: /\n";

export function socialImage() {
  return Bun.file(`${import.meta.dir}/social.jpg`);
}
