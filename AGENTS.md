# gitte-www

Website of Gitte, the Git client for the terminal. A Bun server renders three pages: the landing page with the animated ASCII logo, `/imprint` and `/privacy`.

## Commands

- `bun run dev`: starts the server on port 3000 with hot reload
- `bun run start`: starts the server for production
- `bun run typecheck`: checks the types

## Rules

- The privacy policy in `src/pages.ts` states that the site sets no cookies, has no tracking and loads nothing from third parties. Anything that changes this (analytics, a CDN, embedded media, external fonts) needs a new privacy text in the same change. The Content-Security-Policy in `src/server.ts` enforces it with `'self'` only.
- No inline scripts and no inline styles, the Content-Security-Policy blocks them.
- `src/ascii.ts` and `src/logo.ts` run on the server and in the browser. They must not use DOM or Bun APIs.
- The characters of the ASCII ramps in `src/ascii.ts` are written into HTML without escaping. Do not add `<`, `>` or `&`.
- All pages are English.
- No inline comments in code.

## Documentation

- `docs/architecture.md`: read before changes to the server, the assets or the ASCII logo
