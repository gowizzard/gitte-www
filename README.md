# gitte-www

The website of [Gitte](https://github.com/gowizzard/gitte), the Git client for the terminal. It is a single page with the logo as a moving ASCII drawing and the install command for Homebrew, plus the legal pages `/imprint` and `/privacy`.

## Requirements

- [Bun](https://bun.sh) 1.5 or newer

## Usage

```bash
bun install
bun run dev
```

The site is then available at `http://localhost:3000`. `bun run dev` reloads the server when a file changes.

| Command | Purpose |
|---|---|
| `bun run dev` | Start the server with hot reload and without page caching |
| `bun run start` | Start the server for production |
| `bun run typecheck` | Check the types |
| `bun test` | Test the ASCII renderer and HTTP responses on a temporary loopback port |

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `"3000"` | Port the server listens on |
| `NODE_ENV` | `""` | With `"production"` the pages are cached for five minutes |

## Further information

- `docs/architecture.md` explains how the pages are rendered and how the ASCII logo is drawn.
- `AGENTS.md` holds the rules for coding agents.
