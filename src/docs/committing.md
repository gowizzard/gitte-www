# Commit, push, pull

| Key | Action |
|---|---|
| `c` | Commit all uncommitted changes |
| `p` | Push the current branch |
| `u` | Pull |
| `e` | Amend the last commit, as long as it has not been pushed |
| `z` | Stash the uncommitted changes, or on a stash: restore it |
| `r` | Fetch from the remote and reload |

The footer shows only the one of `commit`, `push` and `pull` that is due right now. The others are under `more`, and their keys work all the time.

## Commit

`c` opens a bar at the bottom for the message; `gitte` does not start an editor. With nothing deselected, the commit contains all uncommitted changes, including new files. Hooks and signing work as in the shell.

## Selecting files

In the file list of the uncommitted changes, every file has a checkmark. Clicking the checkmark or pressing the space bar excludes the file from the commit (`○`) or includes it again (`✓`). Deselected files are left untouched. After the commit, everything is selected again.

## Selecting lines

In the diff of the uncommitted changes, every block of changed lines starts with the same checkmark. Tap that row or press the space bar to leave the block out of the next commit; the file then shows `◐` in the list. The lines stay in your folder. If you edit them afterwards, Gitte asks you to look again instead of guessing.

## Push

Push creates the branch on the remote on the first push and never overwrites anything there.

## Pull

If your branch can be fast-forwarded without a merge, that happens immediately. If both sides have new commits, `gitte` asks whether to merge.

## Conflicts

If the merge stops, the header shows it in red and the affected files are marked with `!`. For a file where you simply want one side, select it and choose `keep my lines` or `keep their lines` under `more`: only the places both sides changed are decided, everything else the merge brought stays. Otherwise you or an agent resolve them in the files; `gitte` detects that the conflict markers are gone. Then `c` completes the merge. `a` aborts it and restores the state before the pull.
