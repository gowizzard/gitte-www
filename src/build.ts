import { mkdir, rm } from "node:fs/promises";
import { assets, docsScript, favicon, fontFile, fontWeights, notFound, pageHeaders, pages, robots, script, socialImage, speculationRules, speculationRulesPath, styles, unindexedPaths } from "./site";

function htaccess(): string {
  const headers = Object.entries(pageHeaders)
    .map(([name, value]) => `Header always set ${name} "${value.replaceAll('"', '\\"')}"`)
    .join("\n");
  return `ErrorDocument 404 /404.html
<IfModule mod_rewrite.c>
DirectorySlash Off
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^(.+)/$ /$1 [R=301,L]
RewriteCond %{REQUEST_FILENAME}/index.html -f
RewriteRule ^(.+)$ $1/index.html [L]
</IfModule>
<Files "${speculationRulesPath.slice(1)}">
ForceType application/speculationrules+json
</Files>
<IfModule mod_headers.c>
<FilesMatch "\\.html$">
${headers}
Header set Cache-Control "public, max-age=300"
</FilesMatch>
<FilesMatch "^(app|docs)\\.[a-z0-9]+\\.(js|css)$|\\.woff2$">
Header set Cache-Control "public, max-age=31536000, immutable"
</FilesMatch>
<FilesMatch "\\.(svg|jpg|txt|json)$">
Header set Cache-Control "public, max-age=86400"
</FilesMatch>
<If "%{REQUEST_URI} =~ m#^(${unindexedPaths.join("|")})(/|$)#">
Header always set X-Robots-Tag "noindex"
</If>
<FilesMatch "^404\\.html$">
Header always set X-Robots-Tag "noindex"
</FilesMatch>
</IfModule>
`;
}

export async function build(directory: string): Promise<void> {
  await rm(directory, { recursive: true, force: true });
  await mkdir(directory, { recursive: true });
  const write = (path: string, body: string | Blob) => Bun.write(`${directory}${path}`, body);
  for (const [path, html] of Object.entries(pages)) {
    await write(path === "/" ? "/index.html" : `${path}/index.html`, html);
  }
  await write("/404.html", notFound);
  await write(assets.script, script);
  await write(assets.docsScript, docsScript);
  await write(assets.styles, styles);
  await write("/favicon.svg", favicon);
  await write("/robots.txt", robots);
  await write(speculationRulesPath, speculationRules);
  await write("/social.jpg", socialImage());
  await write("/.htaccess", htaccess());
  for (const weight of fontWeights) {
    await write(`/fonts/jetbrains-mono-${weight}.woff2`, fontFile(weight));
  }
}

if (import.meta.main) {
  const directory = `${import.meta.dir}/../dist`;
  await build(directory);
  console.log(`gitte-www built into ${Bun.fileURLToPath(new URL(directory, "file://"))}`);
}
