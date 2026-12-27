<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/gitte-white.svg">
    <img src="docs/images/gitte-black.svg" width="128" alt="Gitte">
  </picture>
</p>

<h1 align="center">gitte.dev</h1>

<p align="center"><strong>The website of Gitte, the Git client for the terminal.</strong></p>

This repository contains the entire source of [gitte.dev](https://gitte.dev). Gitte itself lives in [gowizzard/gitte](https://github.com/gowizzard/gitte).

The site is one page: the Gitte logo as a moving ASCII drawing, the install command for Homebrew, and the legal pages `/imprint` and `/privacy`. It sets no cookies, has no tracking and loads nothing from third parties.

## Local development

You need [Bun](https://bun.sh) 1.5 or newer.

```bash
bun install
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site. The server reloads when a file changes.

| Command | Purpose |
|---|---|
| `bun run dev` | Start the server with hot reload and without page caching |
| `bun run start` | Start the server for production |
| `bun run typecheck` | Check the types |
| `bun test` | Test the ASCII renderer and the HTTP responses on a temporary local port |

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `"3000"` | Port the server listens on |
| `NODE_ENV` | `""` | With `"production"` the pages are cached for five minutes |

## How it works

A Bun server renders every page once at startup and serves it from memory. There is no framework and no build step.

The logo is not a video. Every frame is computed from the paths of the SVG logo: the head bobs, the knitting needles move against each other, and the result is drawn into a grid of 100 by 50 characters. The server renders the first frame into the page, so the logo is there without JavaScript, and the browser continues from it.

[docs/architecture.md](docs/architecture.md) has the details.

## Further information

- [docs/architecture.md](docs/architecture.md) explains the server, the assets and the ASCII logo.
- [AGENTS.md](AGENTS.md) holds the rules for coding agents.
