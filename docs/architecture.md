# Architecture

## Server

`src/server.ts` is the only entry point. At startup it bundles `src/client.ts` for the browser with `Bun.build`, reads `src/styles.css`, renders all pages once and hands them to `Bun.serve` as static responses. There is no build step and no output folder.

- Script and stylesheet are served under `/assets/app.<hash>.<ext>` with the hash of their content and are cached forever. A change gives them a new address.
- Pages, script, stylesheet and favicon are compressed with gzip once at startup and sent that way when the browser accepts it. The server does this itself because `Bun.serve` does not compress responses.
- The font JetBrains Mono comes from the package `@fontsource/jetbrains-mono` and is served from `/fonts/`. It is not loaded from a third party, see the rules in `AGENTS.md`.
- The favicon is generated from the paths in `src/logo.ts`. It is a rounded tile that follows the color scheme of the browser: black logo on white in light mode, white logo on black in dark mode.
- Pages are in `src/pages.ts` as template strings. The site has no framework because it has three pages and no state.

## ASCII logo

The logo is not a video and not a list of recorded frames. Every frame is computed from the paths of the SVG logo.

1. `src/logo.ts` holds the paths of the logo, one per part: hair, bun, the two knitting needles and the glasses. At load time the curves are flattened to polygons. Only the absolute commands `M`, `L`, `C`, `Q` and `Z` are supported, another command throws.
2. `pose()` in `src/ascii.ts` gives every part a transformation for a point in time: the whole head bobs and sways, the needles turn against each other around the centre of the bun, the bun wobbles.
3. `rasterize()` fills the polygons with scanlines and the even-odd rule into a grid of 100 by 50 cells and stores how much of each cell is covered.
4. `render()` turns the coverage into characters and returns four layers of text with the same size: `body` (white), `edge` (half covered cells, dimmed accent), `accent` (the bun) and `glint` (a highlight that passes over hair and glasses every six seconds).

The four layers are four `<pre>` elements on top of each other, so a frame is written with `textContent` and no markup is built per frame. A layer is only written when its text changed, and the drawing has `contain: strict`, so a new frame never causes layout outside of it.

The server renders the frame for time 0 into the page, so the logo is visible without JavaScript. The browser continues from the same frame at 24 frames per second, stops while the tab is hidden and does not animate with `prefers-reduced-motion`.

A cell is 0.6em wide and 1.2em high, which is the cell of JetBrains Mono at a line height of 1.2. The size of the drawing in `src/styles.css` (60em by 60em) follows from the grid. When `COLS` or `ROWS` change, the stylesheet has to change with them.
