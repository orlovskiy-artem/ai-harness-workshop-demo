# Shared Claude Code (via OpenRouter) for the workshop

One Docker image and one compose file at the workshop **root**, shared by every
skill subproject. [Claude Code](https://docs.anthropic.com/en/docs/claude-code) is
preinstalled and pointed at
[OpenRouter](https://openrouter.ai/docs/cookbook/coding-agents/claude-code-integration)
instead of the Anthropic API. The subprojects are **bind-mounted** into the
container, so nothing is copied into the image and host edits are live.

## Files (at the workshop root)
- `Dockerfile` — Node 22 base, installs `@anthropic-ai/claude-code` + git/ripgrep, sets the OpenRouter env vars.
- `docker-compose.yml` — bind-mounts the five subprojects into `/work`.
- `.env` — holds `OPENROUTER_API_KEY` (filled with the demo key; swap in your own).
- `entrypoint.sh` — maps `OPENROUTER_API_KEY` → `ANTHROPIC_AUTH_TOKEN` at runtime.
- `.dockerignore` — keeps the build context tiny (only `entrypoint.sh` is sent).

## Quick start
```bash
docker compose build
docker compose run --rm claude          # interactive shell in /work
```

`/work` contains each subproject as its own project:

| `/work/<dir>` | Pattern | Harness | Try |
| --- | --- | --- | --- |
| `skills-programming` | sequential chain A→B→C | Claude Code | `cd skills-programming && claude` |
| `cyclic-sieve` | cyclic invocation (loop N×) | Claude Code | `cd cyclic-sieve && claude` |
| `recursive-traversal` | recursion (BFS + DFS) | Claude Code | `cd recursive-traversal && claude` |
| `parallel-subagents` | fan-out (`/syscheck`) | Claude Code | `cd parallel-subagents && claude` |
| `background-subagent` | one background subagent | **opencode** | see note below |

Mounts are read-write, so state the skills write (`sieve.state`, `pipeline.log`,
`tree.json`, …) shows up on the host too.

## Notes
- `ANTHROPIC_API_KEY` is intentionally blank — required so it doesn't conflict with the OpenRouter token.
- Model names use OpenRouter's `vendor/model` format (e.g. `anthropic/claude-sonnet-4.5`); change the
  `ANTHROPIC_DEFAULT_*_MODEL` env vars in the `Dockerfile` to use other OpenRouter models.
- `.env` is not baked into the image — it's injected at run time via `env_file`.

> **`background-subagent` is an opencode example.** Its `netwatch` skill lives under
> `.opencode/skills/`, which Claude Code does **not** auto-discover (Claude Code reads
> `.claude/skills/`). It's mounted so it's present, but to actually run it you'd need `opencode`
> installed in the image — say the word and I'll add it.
