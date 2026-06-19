# Skills Programming — parallel subagent fan-out (`syscheck`)

A lecture demo: **fan-out**. The `background-subagent` example launched *one*
subagent and kept talking. This one launches **three subagents at once** — a CPU
checker, a network checker, and a memory checker — and combines their results into
one system-health report.

It ships in **two harness versions**, because the mechanics differ:

```
parallel-subagents/
├── claude/.claude/skills/syscheck/SKILL.md       # Claude Code — Agent tool
└── opencode/.opencode/skills/syscheck/SKILL.md   # opencode    — task tool
```

## The pattern

```
/syscheck
   │
   ├─ subagent ①  "check cpu"      ─┐
   ├─ subagent ②  "check network"  ─┼─ launched together, run in parallel
   ├─ subagent ③  "check memory"   ─┘
   │
   └─ all three report  →  main agent synthesizes one system-health report
```

Three independent subagents, each in its **own context**, each owning one
subsystem. The main agent doesn't run any check itself — it only **collects and
combines** the three distilled summaries.

## Claude Code vs. opencode — the key difference

The two versions invoke subagents with different tools, and the harnesses behave
differently:

| | **Claude Code** (`claude/`) | **opencode** (`opencode/`) |
| --- | --- | --- |
| Tool | `Agent` | `task` |
| `subagent_type` | `general-purpose` | `general` |
| Async task harness | **Yes** — subagents run in the background and *notify* the main agent on completion | **No** — a `task` call runs the subagent to completion and returns its output as the tool result |
| How to parallelize | launch all three in one message; collect each as it notifies | issue all three `task` calls in one message; opencode runs them concurrently and returns all results together |
| Then | synthesize once all three have reported | synthesize once all three results return |

> opencode has **no background/async task harness** (that's a Claude Code
> feature) — so in opencode this is plain foreground fan-out: invoke three,
> gather, synthesize. Same teaching point, different plumbing.

## Safety — read-only only

Every subagent is instructed to use **only read-only commands** — it *observes*
the system and never modifies it. No writes to files, `sysctl`, services, or
config. The commands used:

- **CPU** — `lscpu`, `nproc`, `uptime`, `top -bn1`
- **Network** — `ip route get`, `ip -s link`, `ip addr`, `ping -c 5`
- **Memory** — `free -h`, `vmstat -s -S M`

This matters most for opencode, which executes the subagent's commands directly —
restricting to observation-only commands means there's nothing for it to break.

## Run the demo

**Claude Code:**
```bash
cd parallel-subagents/claude
claude
# then: /syscheck
```

**opencode:**
```bash
cd parallel-subagents/opencode
opencode
# then: /syscheck
```

Expected result — one combined report, e.g.:

```
CPU      8 cores (Xeon ...), load 0.42 / 0.51 / 0.48, ~6% util
Network  enP7s7 (192.168.0.238, gw 192.168.0.1), RTT 2.0/2.4/2.7 ms, 0% loss
Memory   31.0 GiB total, 9.2 used, 21.1 available (30% used), swap 0/8 GiB
```

## Teaching beats

- **Fan-out = parallelism.** Independent work (three subsystems) runs concurrently
  in separate subagents instead of one agent doing them in sequence — faster, and
  each context stays focused.
- **The main agent is an orchestrator.** It launches the workers and merges their
  results; it doesn't do the low-level work itself.
- **Context isolation, ×3.** Each subagent's raw command output stays in its own
  context; only three short summaries reach the main transcript.
- **Harness mechanics differ.** Claude Code's `Agent` tool is async (background +
  notify); opencode's `task` tool is synchronous (run + return). The *pattern* is
  identical — fan out, gather, synthesize.
- **Read-only by design.** Subagents that can execute commands should be scoped to
  safe, observe-only operations unless they truly need to change something.

## Where this sits in the series

| Example                | Pattern                       |
| ---------------------- | ----------------------------- |
| `skills-programming`   | sequential chain (A→B→C)       |
| `cyclic-sieve`         | cyclic invocation (loop N×)    |
| `recursive-traversal`  | recursion (BFS + DFS)          |
| `background-subagent`  | one background subagent        |
| `parallel-subagents`   | **fan-out** to many subagents  |
