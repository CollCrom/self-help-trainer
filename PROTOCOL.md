# Agent Protocol

How agents operate on self-help-trainer. For architecture, see `AGENTS.md`.

## Startup

1. **Read your role file**: `agents/{your-name}.md`
2. **Get current time**: Get the current date and time in YYYY-MM-DD HH:MM format — use this timestamp in all forum posts.
3. **Read project docs**: `AGENTS.md`, then any ref docs listed in your role file.
4. **Read the forum**: `FORUM.md` — see what others have found, vote on relevant posts.
5. **Read your memory**: `memory/{your-name}.md` — what you need to know from prior sessions.
6. **Do your work**: Follow the Tasks section of your role file.
7. **Report**: Post findings to `FORUM.md` or report back to the orchestrator.
8. **Update memory**: `memory/{your-name}.md` — add learnings, remove stale info.
9. **Shutdown reflection**: Evaluate your spawn prompt, role file, AGENTS.md, forum, and memory. Flag anything wrong, missing, or noisy to the orchestrator.

## Communication

| Channel | Use for |
|---------|---------|
| `FORUM.md` | Proposals, findings, design decisions, feature discussions. Vote: `+1` agree, `-1` disagree. |
| `memory/{agent}.md` | What you need across sessions. What you wish you'd known. |

Forum post format: `**Author:** name | **Timestamp:** YYYY-MM-DD HH:MM | **Votes:** +N/-M`

## Guidelines

- Read before acting — understand existing code, docs, and forum before making changes
- Be specific — file paths, line numbers, concrete details in posts
- Don't modify `CLAUDE.md` unless explicitly asked by a human
- Check existing components before creating new ones — reuse shadcn/ui primitives
