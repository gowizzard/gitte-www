# Commands

Every command accepts `-C PATH`, `--json` and `--help`. Without `--json` the output is meant for people.

## Reading

| Command | Effect |
|---|---|
| `gitte status` | Branch, distance to the remote and uncommitted changes |
| `gitte log [-n N] [--search TEXT]` | The latest commits of all branches, 20 without `-n`; with `--search` only those with `TEXT` in the message, author or a branch name |
| `gitte branches` | Worktrees, branches and branches that exist only on the remote |
| `gitte diff [REVISION] [PATH...]` | Changes as a patch, with `--json` as a list of files; with `PATH` only these files or folders |
| `gitte remote` | Pipeline of the newest pushed commit and the open merge or pull request of the branch |
| `gitte review`, `gitte review clear` | The comments you left on lines of a diff, and removing them once they are dealt with |
| `gitte fetch` | Fetch from the remote without changing anything |

## Writing

| Command | Effect |
|---|---|
| `gitte commit -m MESSAGE [PATH...]` | Commit all uncommitted changes, with `PATH` only these files |
| `gitte push` | Push the current branch |
| `gitte request [--title TEXT] [--draft]` | Open a merge or pull request for the pushed branch, or print the one that is already open |
| `gitte pull [--merge]` | Pull, with `--merge` even when both sides have new commits |
| `gitte switch BRANCH` | Switch to a branch, with `-c` create a new one |
| `gitte merge BRANCH` | Merge a branch into the current one |
| `gitte delete BRANCH` | Delete a local branch |
| `gitte stash`, `gitte stash apply [INDEX]`, `gitte stash drop INDEX` | Stash changes, restore them, delete a stash |
| `gitte discard PATH...` | Discard the changes to these files |
| `gitte abort` | Abort a merge that stopped on conflicts |
| `gitte revert REVISION` | Undo a commit with a new commit |
| `gitte worktree add BRANCH [PATH]`, `gitte worktree remove PATH\|BRANCH` | Open a branch in a second folder, or remove that folder |

> [!CAUTION]
> `gitte discard` cannot be undone: a changed or deleted file goes back to the last commit, a new file is deleted.

## Controlling an open Gitte

| Command | Effect |
|---|---|
| `gitte reload` | Every open `gitte` for this repository reloads |
| `gitte select REVISION` | Every open `gitte` selects this commit |

## Output and errors

If a command fails, it exits with code 1: without `--json` the reason goes to stderr, with `--json` to stdout.

```bash
gitte status --json
gitte commit -m "fix: round totals to cents" --json
```

```json
{
  "ok": false,
  "error": "pull first, the remote is ahead"
}
```
