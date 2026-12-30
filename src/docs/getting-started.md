# Getting started

Gitte shows your repository as a colored commit graph, puts the uncommitted changes at the top, and commits, pushes and pulls with one key each. You do not need to know Git to use it. Every action works with the keyboard, the mouse or a finger, and every action is also a command with JSON output, so that a coding agent works with the same tool as you do.

## Install

```bash
brew install gowizzard/tap/gitte
```

> [!NOTE]
> Gitte is available through [Homebrew](https://brew.sh) for macOS and Linux, on ARM64 and x86_64 each. There are no other package managers such as Apt yet.

Gitte is one binary without configuration, and `git` is the only program it needs.

## Start

```bash
gitte [PATH]
```

Without `PATH`, `gitte` uses the repository of the current directory. At startup the row with the uncommitted changes is selected, with the affected files listed next to it.

From there, three keys cover most days: `c` commits, `p` pushes and `u` pulls. The footer always shows what is possible for the selected row, in plain words.

## Why Gitte

- **Made for people who do not live in Git.** Few keys, plain words in the footer, one main view. No raw Git output and no editor that opens on you.
- **Made for agents.** `gitte status --json`, `gitte commit`, `gitte push` and the rest give an agent structured results and errors that say what to do next. `gitte show` lets the agent put its changes in front of you.
- **One tool for both.** You see in the graph what the agent just committed, and the agent can point you at a commit in your open Gitte.
- **Works on a phone.** Every view is usable down to about 27 columns and by tap, for example in [Rex](https://www.superlogical.com/rex/docs/what-is-rex) on the iPhone.
- **Hard to break things.** Push never overwrites the remote, destructive actions ask in full words, and a stuck merge can always be aborted.
- **Nothing to set up.** One binary, no configuration, and `git` is the only program it needs.

## Build it yourself

You need Zig 0.17.1 and Git:

```bash
zig build -Doptimize=ReleaseSafe
rm -f ~/.local/bin/gitte && cp zig-out/bin/gitte ~/.local/bin/gitte
```

> [!WARNING]
> Delete the old file first and then copy. If you only overwrite it, macOS kills the program at startup with signal 9.
