# Limitations

- Left out on purpose: rebase with reordering, bisect and submodules. Lines are chosen for a commit in blocks, not one by one, and a conflict is settled for a whole file or by hand.
- A commit that is copied or undone must fit without conflicts; Gitte does not stop halfway.
- The history of a file does not follow renames.
- The search covers messages, authors, branch names and commit ids, not the contents of files.
- Review comments stay on your machine. They are not posted to GitLab or GitHub.
- Gitte does not watch the working directory. After changes made outside of it, `r` reloads.
- Gitte loads the latest 3000 commits across all branches. A branch whose tip is older can be selected in the branch list but not jumped to.
- The colors follow the background color the terminal reports. If it reports none, Gitte assumes a dark theme.

## Help and questions

If something does not work or you have a question, open an [issue](https://github.com/gowizzard/gitte/issues). Bug reports, ideas and pull requests are welcome.
