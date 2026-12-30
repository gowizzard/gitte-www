<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/gitte-white.svg">
    <img src="docs/images/gitte-black.svg" width="128" alt="Gitte">
  </picture>
</p>

<h1 align="center">gitte.sh</h1>

<p align="center"><strong>The website of Gitte, the Git client for the terminal.</strong></p>

This repository contains the entire source of [gitte.sh](https://gitte.sh). Gitte itself lives in [gowizzard/gitte](https://github.com/gowizzard/gitte).

The site has a landing page with the Gitte logo as a moving ASCII drawing and the install command for Homebrew, the documentation under `/docs`, and the legal pages `/imprint` and `/privacy`. It sets no cookies, has no tracking and loads nothing from third parties.

> [!TIP]
> Looking for Gitte itself? Install it with `brew install gowizzard/tap/gitte`.

## Local development

You need [Bun](https://bun.sh) 1.5 or newer.

```bash
bun install
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site. The server reloads when a file changes.

> [!NOTE]
> The server listens on all network interfaces. A phone in the same network can open the site at `http://<address of your computer>:3000`. Without HTTPS the browser offers no clipboard, so the copy button selects the command there.

| Command | Purpose |
|---|---|
| `bun run dev` | Start the server with hot reload and without page caching |
| `bun run build` | Write the static site into `dist/` |
| `bun run start` | Start the server with production caching |
| `bun test` | Run the tests |
| `bun run typecheck` | Check the types |
| `bun test` | Test the ASCII renderer and the HTTP responses on a temporary local port |

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `"3000"` | Port the server listens on |
| `NODE_ENV` | `""` | With `"production"` the pages are cached for five minutes |

## How it works

Bun renders every page once. In development a Bun server serves the pages from memory, for production `bun run build` writes them as plain files into `dist/`, so the web host needs neither Bun nor Node.js. There is no framework.

The logo is not a video. Every frame is computed from the paths of the SVG logo: the head bobs, the knitting needles move against each other, and the result is drawn into a grid of 100 by 50 characters. The first frame is rendered into the page, so the logo is there without JavaScript, and the browser continues from it.

[docs/architecture.md](docs/architecture.md) has the details.

> [!IMPORTANT]
> The site sets no cookies, has no tracking and loads nothing from third parties, and the privacy policy only covers hosting at Hetzner, server log files and contact requests. A change that adds analytics, a CDN, embedded media, external fonts or another host needs a new privacy text in the same change.

## License

The code is released under the [MIT License](LICENSE). The name Gitte and the Gitte logo are not part of that license.

The site serves the typeface [JetBrains Mono](https://www.jetbrains.com/lp/mono/), Copyright 2020 The JetBrains Mono Project Authors, which is licensed under the [SIL Open Font License 1.1](https://openfontlicense.org).

## Further information

- [docs/architecture.md](docs/architecture.md) explains the server, the assets and the ASCII logo.
- [AGENTS.md](AGENTS.md) holds the rules for coding agents.
