import { faviconSvg } from "./logo";
import styles from "./styles.css" with { type: "text" };
import { homePage, imprintPage, notFoundPage, privacyPage, type Assets } from "./pages";

const FONT_PACKAGE = "@fontsource/jetbrains-mono/files/jetbrains-mono-latin";

const bundle = await Bun.build({ entrypoints: [`${import.meta.dir}/client.ts`], target: "browser", minify: true });
if (!bundle.success) throw new AggregateError(bundle.logs, "Client build failed");

export const script = await bundle.outputs[0].text();
export { styles };

export const assets: Assets = {
  script: `/assets/app.${Bun.hash(script).toString(36)}.js`,
  styles: `/assets/app.${Bun.hash(styles).toString(36)}.css`,
};

export const securityHeaders = {
  "Content-Security-Policy":
    "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Content-Type-Options": "nosniff",
};

export const pages = {
  "/": homePage(assets),
  "/imprint": imprintPage(assets),
  "/privacy": privacyPage(assets),
};

export const notFound = notFoundPage(assets);
export const favicon = faviconSvg();
export const robots = "User-agent: *\nAllow: /\n";
export const fontWeights = [400, 700];

export function fontFile(weight: number) {
  return Bun.file(Bun.fileURLToPath(import.meta.resolve(`${FONT_PACKAGE}-${weight}-normal.woff2`)));
}

export function socialImage() {
  return Bun.file(`${import.meta.dir}/social.jpg`);
}
