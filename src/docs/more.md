# Search, copy, undo

The footer only shows what you need all the time. Everything else is behind `more`, or `.` on the keyboard: a short list that fits the selected row and shows the key for each entry, so the keys below are shortcuts and nothing you have to learn.

| Key | Action |
|---|---|
| `.` | Open the list of further actions for the selected row |
| `/` | Search the commits while you type |
| `y` | Copy the commit id, the branch name, the file path or the folder of a worktree |
| `v` | Undo the selected commit with a new commit that takes its changes back |

## Search

`/` searches the commits while you type: message, author, branch name or the start of a commit id. `Esc` or the `✕` in the header shows all commits again.

## Copy

Copy uses the terminal's clipboard (OSC 52). In a terminal without it nothing is copied.

## Undo

Nothing is removed from the history, so this also works for commits that are pushed. If later commits changed the same lines, Gitte says so and changes nothing. A merge commit cannot be undone this way.
