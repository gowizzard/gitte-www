# Search, copy, undo

The footer only shows what you need all the time. Everything else is behind `more`, or `.` on the keyboard: a short list that fits the selected row and shows the key for each entry, so the keys below are shortcuts and nothing you have to learn.

| Key | Action |
|---|---|
| `.` | Open the list of further actions for the selected row |
| `/` | Search the commits while you type |
| `y` | Copy the commit id, the branch name, the file path or the folder of a worktree |
| `v` | Undo the selected commit with a new commit that takes its changes back |
| `i` | Copy the selected commit of another branch onto yours, as a new commit |
| `t` | Give the selected commit a tag such as `v1.2.0`, or push the tag it has |
| `b` | Move your branch back to the selected earlier commit |
| `1` `2` | On a file in conflict: keep my lines, keep their lines |

Only in the list, without a key: `delete the tag`, `find lost commits` (lists commits that no branch or tag contains any more and brings one back as a branch) and, on a file, `history of this file`.

The list names things in full, for example `merge feature/search into main`, and leaves out what does not apply: `pull from the remote` only appears when the remote is ahead.

## Search

`/` searches the commits while you type: message, author, branch name or the start of a commit id. `Esc` or the `✕` in the header shows all commits again.

## Copy

Copy uses the terminal's clipboard (OSC 52). In a terminal without it nothing is copied.

## Undo

Nothing is removed from the history, so this also works for commits that are pushed. If later commits changed the same lines, Gitte says so and changes nothing. A merge commit cannot be undone this way.

## Copying a commit

If it does not fit onto your branch without conflicts, Gitte says so and changes nothing.

## Going back

Your uncommitted changes stay, and Gitte refuses if they would be lost. It is only offered while the commits after that one are not pushed; for pushed commits use undo. What you leave behind is not deleted: `find lost commits` on the newest commit of the branch lists it.

## History of a file

The history of a file is a search for `file:` and the path, so `Esc` or the `✕` in the header shows all commits again. You can also type it into the search yourself.

## Who changed a line

Tap a line in a diff. The bar for your comment also names the author, the day and the commit that changed the line last.
