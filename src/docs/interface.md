# Finding your way

Gitte has one main view: the commit graph on the left and the files of the selected entry on the right. The uncommitted changes are the top row.

## The graph

Follow the colored lines from a commit to its parents. Labels with slightly rounded ends mark branches and tags. A checkmark identifies the current branch.

In Rex and other terminals with Kitty graphics, Gitte draws the lines and the label ends itself, so the lines keep one thickness and run into the commit markers. In text-only terminals, Gitte uses an extra row for the lines when space allows. Search results stay separate because the filter can hide commits between them.

## Keys

| Key | Action |
|---|---|
| `↑` `↓` or `j` `k` | Move the selection |
| `g` `G`, `PgUp` `PgDn` | Jump to the start or end, or move by page |
| `Enter` | Open the diff of the selected entry |
| `→` `←` | Move to the file list and back. Press `Enter` on a file to open its diff |
| `Tab` | Expand and collapse the list of worktrees and branches, also by clicking the branch name in the header; `Enter` there jumps to the commit and closes the list |
| `r` | Reload |
| `q` | Quit |

## Mouse and touch

Click to select, the mouse wheel scrolls, the hints in the footer are buttons, and clicking a file opens its diff.

## Small terminals

Below 110 columns the card shows a preview of the files. Tap the file count, which ends in `all ›` when files are hidden, or press `→` for the whole list. `more` → `view all files` opens it as well. Scroll over the files to move through them. Tap a checkmark to change the selection, or a filename to see its diff. To discard the changes to the selected file press `x` or pick `discard this file` under `more`; Gitte asks before it does. Press `←` or `Esc` to return to the graph.

Below 84 columns the footer switches to tappable words. Tap `graph` to leave the file list. A second tap on the selected graph entry opens its diff. Below 60 columns each commit takes two lines. Actions that do not fit on the card are available under `more`.
