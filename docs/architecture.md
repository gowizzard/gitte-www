# Architecture

## Server

`src/site.ts` holds everything the site consists of: it bundles `src/client.ts` for the browser with `Bun.build`, reads `src/styles.css` and renders all pages once. Two entry points use it. `src/server.ts` registers the routes with `Bun.serve` and is used for development. `src/build.ts` writes the same content as files into `dist/`, which is what production serves.

In the server only a registered route can be the target of a trailing-slash redirect, and unknown paths return the 404 page directly.

- Script and stylesheet are served under `/assets/app.<hash>.<ext>` with the hash of their content and are cached forever. A change gives them a new address.
- Pages, script, stylesheet, favicon and robots.txt are compressed with gzip once at startup and sent that way when the browser accepts it. Both variants set `Vary: Accept-Encoding` so caches can distinguish them.
- The font JetBrains Mono is one variable file in `src/fonts/` that covers the weights 400 to 700 and only the characters the pages show, about 10 KB. It is served from `/fonts/` under a name with a hash, not loaded from a third party, see the rules in `AGENTS.md`. `bun scripts/subset-font.ts PATH/JetBrainsMono[wght].ttf` builds it from the variable TrueType file of the JetBrains Mono release and needs `hb-subset` from HarfBuzz. The characters outside ASCII are listed in `src/font.ts`; a test fails when a page shows a character that is missing there. Add the character, then run the script again. Ligatures are left out, they made the file 16 KB larger. `◐` and `↻` are not part of the typeface and come from a font of the system.
- The favicon is generated from the paths in `src/logo.ts`. It is one rounded tile that follows the color scheme of the browser with a media query inside the SVG: black logo on white in light mode, white logo on black in dark mode. A second icon link with a `media` attribute was rejected because not every browser honours it there. The SVG response carries no Content-Security-Policy, otherwise its style would be blocked.
- The copy button reads the visible Homebrew command without the prompt. If the Clipboard API is missing, which is the case on a page served without HTTPS, or the browser denies access, the client selects the command for manual copying. Without JavaScript the button stays hidden and the command remains selectable.
- Every page names `src/social.jpg` as its preview image for link previews in chats and social networks. The address has to be absolute, so `SITE_URL` in `src/pages.ts` holds the domain. The image is 2560 by 1280 pixels, twice the usual preview size, because the small characters of the logo blur at 1280 by 640. It was made by hand: a page with the same fonts, colors and one frame of `render()` was captured with a headless browser. It is a JPG because a PNG with few colors showed bands in the background glow. It does not update when the page design changes.
- The stylesheet is imported as text, not read from disk, so `bun run dev` reloads when it changes.
- Pages are in `src/pages.ts` as template strings. The site has no framework because it has three pages and no state.

## Documentation

Decided on 2026-12-28: the documentation of Gitte lives on this site under `/docs`, as Markdown files in `src/docs/`. They were taken from the README of `gowizzard/gitte` and have to be updated by hand when it changes.

- `src/docs.ts` lists the pages in sections and renders them at build time with `Bun.markdown`, so the site needs no Markdown package and the browser gets finished HTML. The order in that list is the order in the navigation and of the previous and next links.
- After rendering, a few replacements adapt the HTML: `> [!NOTE]` blocks become callouts, tables get a wrapper to scroll or stack on phones, external links get `rel="noopener"`, and `bash` blocks get a prompt per line and a copy button. A table whose first heading is `Key` stays in two columns on phones, the others stack because their commands are long.
- The navigation is drawn as a commit graph: every section is a branch label, every page a commit, the current page is the filled one. On phones it becomes one line that scrolls sideways.
- Documentation pages load `src/docs-client.ts` instead of `src/client.ts`. It only activates the copy buttons and scrolls the current page into view in the navigation, so the logo animation is not loaded there. Without JavaScript the pages are complete.
- Page changes fade with cross-document view transitions in the stylesheet, without script, and not with `prefers-reduced-motion`.

## ASCII logo

The logo is not a video and not a list of recorded frames. Every frame is computed from the paths of the SVG logo.

1. `src/logo.ts` holds the paths of the logo, one per part: hair, bun, the two knitting needles and the glasses. At load time the curves are flattened to polygons. Only the absolute commands `M`, `L`, `C`, `Q` and `Z` are supported, another command throws.
2. `pose()` in `src/ascii.ts` gives every part a transformation for a point in time: the whole head bobs and sways, the needles turn against each other around the centre of the bun, the bun wobbles.
3. `rasterize()` fills the polygons with scanlines and the even-odd rule into a grid of 100 by 50 cells and stores how much of each cell is covered. Each polygon edge adds intersections only to the scanlines it crosses. The intersection lists are reused between shapes and frames.
4. `render()` turns the coverage into characters and returns four layers of text on the same grid: `body` (white), `edge` (half covered cells, dimmed accent), `accent` (the bun) and `glint` (a highlight that passes over hair and glasses every six seconds).

Trailing spaces and empty rows at the bottom of each layer are omitted. The layers are left-aligned so shorter lines keep their positions. The HTML parser strips one leading newline from a `<pre>`, so the template includes that newline before the frame content.

The four layers are four `<pre>` elements on top of each other, so a frame is written with `textContent` and no markup is built per frame. A layer is only written when its text changed, and the drawing has `contain: strict`, so a new frame never causes layout outside of it.

The server renders the frame for time 0 into the page, so the logo is visible without JavaScript. The browser continues from the same frame at 24 frames per second, stops while the tab is hidden and does not animate with `prefers-reduced-motion`.

A cell is 0.6em wide and 1.2em high, which is the cell of JetBrains Mono at a line height of 1.2. The size of the drawing in `src/styles.css` (60em by 60em) follows from the grid. When `COLS` or `ROWS` change, the stylesheet has to change with them.

## Static build

Decided on 2026-12-27: production serves the files from `bun run build`, not the Bun server. Every page is the same for every visitor and the animation runs in the browser, so nothing has to be computed per request, and the web host needs neither Bun nor Node.js. Compression and cache lifetimes are left to the host.

- `/imprint` and `/privacy` are written as `imprint/index.html` and `privacy/index.html`, so the addresses work on any host without rewrite rules. A host that serves folders redirects `/imprint` to `/imprint/`, the development server does the opposite.
- `dist/.htaccess` tells Apache to serve `404.html` for unknown paths and sets the security headers of `src/site.ts` for HTML files only. It also sets the same cache lifetimes as the Bun server: five minutes for HTML, one year for the hashed assets and the fonts, one day for the favicon, the social image and `robots.txt`. The favicon must stay without the Content-Security-Policy, see above. Pages with `index: false` (the legal pages and the 404 page) also get `X-Robots-Tag: noindex`, by request path because every page file is called `index.html`. Checked on 2026-12-29 with a local Apache 2.4. A host that ignores `.htaccess` needs the same headers in its own configuration. Checked on 2026-12-28: behind an nginx that serves static files itself (Plesk calls this "Smart static files processing"), Apache still answers unknown paths with `404.html`, but the headers are dropped because nginx delivers the HTML files. Turn that option off for the domain, or set the headers in nginx.
- The 404 page is one file for every unknown path, so it cannot contain the requested path. `src/client.ts` fills it in from `location.pathname` as text. Without JavaScript the page shows a placeholder.

## Speed

Decided on 2026-12-31 after measuring the live site in Chromium with an emulated phone (150 ms per request, 1.6 Mbit/s, CPU slowed four times). The numbers are medians of that setup against a local Apache, old build against new build.

- **Pages answer without a redirect.** Apache used to answer `/docs` with a 301 to `/docs/`, one extra round trip on every internal link. `dist/.htaccess` now turns `DirectorySlash` off and rewrites `/docs` to `docs/index.html` internally. The address with a trailing slash redirects to the one without, the same way the Bun server does. First visit of `/docs`: 660 ms to 512 ms until the first paint.
- **The documentation is loaded ahead.** Every page sends the header `Speculation-Rules`, which points to `/speculation-rules.json`. Chromium browsers then fetch `/`, `/docs` and all pages below it as soon as a page is shown, about 30 KB once. A click on one of them paints after 40 ms instead of 348 ms. The rules come by header and not as an inline script because the Content-Security-Policy allows no inline script. Prerendering is not used: it could not be checked in the measuring setup.
- **Other browsers** have no speculation rules. `src/prefetch.ts` fetches a page when a pointer or finger reaches its link, which is why the policy has `connect-src 'self'`. Not checked: whether Safari and Firefox reuse that answer for the navigation.
- **Smaller font.** The first paint waits for the preloaded font. Two files of 41 KB together were replaced by one of 10 KB, see above.
- **What sets the limit:** a first visit needs the page and then the stylesheet, two round trips one after the other. Putting the stylesheet into the page would save one, but the Content-Security-Policy allows no inline styles.
