# Agents and the skill

Everything the interface can do is also a command without the interface, so an agent can work with Gitte directly without opening a pane.

## Install the skill

So that an agent reaches for Gitte instead of raw `git`, Gitte brings its own skill and installs it:

```bash
gitte skill install
```

| Call | Installs for |
|---|---|
| `gitte skill install` | all agents below |
| `gitte skill install claude` | Claude Code, in `~/.claude/skills` |
| `gitte skill install codex` | Codex, in `~/.agents/skills` |
| `gitte skill install gemini` | Gemini CLI, in `~/.agents/skills` |
| `gitte skill install opencode` | OpenCode, in `~/.agents/skills` |
| `gitte skill install copilot` | GitHub Copilot, in `~/.agents/skills` |

> [!TIP]
> With `--project` the skill goes into the current directory instead (`.claude/skills` and `.agents/skills`), so that you can commit it and everyone on the project gets it.

`gitte skill` prints the skill without installing it.

## Agents without skills

Add this to the `AGENTS.md` of your project:

```markdown
Use `gitte` for Git work: `gitte status --json`, `gitte diff --json`, `gitte commit -m "..." --json`, `gitte push --json`. Run `gitte --help` for all commands. Show me changes with `gitte show`.
```

## Working together

An open `gitte` reloads on its own after `gitte commit`, `gitte push` and `gitte pull`. With `gitte select` an agent can show you in the graph which commit it means.

The way back works too: the agent shows you its changes with `gitte show`, you comment on the lines you want changed, and it picks the comments up with `gitte review --json`.
