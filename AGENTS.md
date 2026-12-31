# gitte-www

Website of Gitte, the Git client for the terminal. Bun renders the landing page with the animated ASCII logo, the documentation under `/docs`, `/imprint` and `/privacy`. Production serves them as static files from `bun run build`, the Bun server is for development.

## Commands

- `bun run dev`: starts the server on port 3000 with hot reload
- `bun run build`: writes the static site into `dist/`, this is what production serves
- `bun run start`: starts the server with production caching
- `bun test`: runs the tests
- `bun run typecheck`: checks the types

## Rules

- The texts of `/imprint` and `/privacy` come from the eRecht24 generator and are used word for word, the privacy policy is in `src/privacy.ts`. Do not reword them. They cover hosting at Hetzner, server log files and contact by e-mail or phone, nothing else.
- The site sets no cookies, has no tracking and loads nothing from third parties. Anything that changes this (analytics, a CDN, embedded media, external fonts, another host) needs a newly generated privacy text in the same change. The Content-Security-Policy in `src/site.ts` enforces it with `'self'` only.
- `/imprint`, `/privacy` and the 404 page must stay out of search engines. They carry `<meta name="robots" content="noindex">` through `index: false` in `src/pages.ts` and the `X-Robots-Tag: noindex` header. Never add `Disallow` for them to `robots.txt`: a crawler that may not fetch a page never sees its `noindex`, and the address can still be listed.
- Pages must answer without a redirect and the documentation is loaded ahead, see "Speed" in `docs/architecture.md`. Link to pages without a trailing slash.
- A character outside ASCII that is new on a page must be added to `src/font.ts`, then run `bun scripts/subset-font.ts`, see `docs/architecture.md`.
- No inline scripts and no inline styles, the Content-Security-Policy blocks them.
- `src/ascii.ts` and `src/logo.ts` run on the server and in the browser. They must not use DOM or Bun APIs.
- The characters of the ASCII ramps in `src/ascii.ts` are written into HTML without escaping. Do not add `<`, `>` or `&`.
- The documentation pages are Markdown files in `src/docs/` and are registered in `src/docs.ts`. They follow the README of `gowizzard/gitte`, keep both in step.
- All pages are English.
- No inline comments in code.

## Documentation

- `docs/architecture.md`: read before changes to the server, the assets or the ASCII logo
