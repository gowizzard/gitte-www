# Branches and worktrees

| Key | Action |
|---|---|
| `s` | Switch to the branch of the selected commit or list entry |
| `m` | Merge this branch into the current one |
| `x` | Delete this branch locally |
| `n` | Create a new branch at the selected commit and switch to it |
| `w` | Open a branch in a new worktree, a second folder next to the repository |

## Switching

With mouse or finger: the footer shows the actions available for the selected row and is clickable. In a narrow pane these are buttons on the card. `+ New branch` is at the top of the branch list.

A branch that exists only on the remote is created locally when you switch to it. Uncommitted changes come along as long as the switch would not overwrite them.

## Deleting

> [!NOTE]
> Deleting only works if the branch's commits also exist elsewhere, and the branch on the remote is kept. You cannot lose work by deleting a branch.

## Worktrees

`w` opens a branch in a second folder. The folder is created next to the repository and named after it and the branch, for example `shop-fix-login`. A name that is not a branch yet becomes a new branch.

`x` on a worktree in the branch list removes its folder. Removing a worktree keeps its branch and is refused while the folder has uncommitted changes.
