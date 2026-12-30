# Pipeline and merge request

For a repository on GitLab or GitHub the header shows, next to the branch, whether the pipeline of your newest pushed commit passed (`✓`), failed (`✕`) or still runs (`↻`), and the number of the open merge or pull request. `Y`, a click on the number or the entry under `more` copies its link.

## Opening a request

A pushed branch without a request gets the entry `open a merge request` or `open a pull request` under `more` (`o`). Gitte asks for the title, with the subject of your newest commit filled in, and creates the request into the main branch of the remote.

An agent does the same with `gitte request`.

## Signing in

Gitte asks the service directly and needs neither `glab` nor `gh`. It signs in with the login Git has stored for the host, or with `GITHUB_TOKEN` or `GITLAB_TOKEN`. When neither works, the header simply shows nothing, and `gitte remote` tells you why.

## Other hosts

> [!NOTE]
> A host other than github.com counts as GitLab. For GitHub Enterprise set `git config gitte.forge github`, and `git config gitte.forge none` turns the status off. For a GitLab other than gitlab.com, `GITLAB_TOKEN` is only used when `GITLAB_HOST` names that host, and then it is used for that host alone.
