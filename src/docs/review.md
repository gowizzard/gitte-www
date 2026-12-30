# Showing changes and review

```bash
gitte show [REVISION] [PATH...] [-C PATH]
```

| Call | Shows |
|---|---|
| `gitte show` | the uncommitted changes, including new files |
| `gitte show HEAD~1` | a commit |
| `gitte show main..feature` | the difference between two states |
| `gitte show src/cart.ts` | only the uncommitted changes to this file |
| `gitte show HEAD~1 cart.ts docs` | only what a commit changed in this file and this folder |

A path is a file or a folder relative to the root of the repository, or just the end of a path such as the file name.

When you ask your agent to show you a diff, it prints it right in the conversation, from `gitte diff` with the same paths. `gitte show` is for when you want the diff view itself, for example to comment on lines.

> [!TIP]
> In a Rex pane the command opens the changes in a floating pane in the same window and returns immediately, so an agent can show you what it changed. Another call replaces the previous floating pane.

## Comments

In the diff, click or tap a line to leave a comment on it, or press `c` for the first line on screen. The comment stays under its line; the same again edits it, and saving it empty removes it.

Your agent reads the comments with `gitte review`, and `y` copies them all if you would rather paste them.

## Outside Rex

For an unknown revision the command exits with code 1 without opening anything. Outside Rex it shows the changes in the same terminal, and prints the patch as text when the output is redirected.
