# Skills Programming — background subagent invocation (`netwatch`)

An [opencode](https://opencode.ai) lecture demo: **subagents**. The previous
examples composed *skills* inside one conversation (sequential, cyclic,
recursive). This one introduces a different axis — handing work to a
**subagent**: a separate agent with its own context and tool loop. And it runs
that subagent in the **background**, so the main conversation never blocks.

The task: measure network stats (ping latency, packet loss, interface throughput)
for ~20 seconds. That's long enough that you would *not* want to sit and wait for
it — perfect for a background agent.

## The cast

```
background-subagent/
└── .opencode/skills/
    └── netwatch/SKILL.md      # PUBLIC — launches a background measurement subagent
```

## How it works

```
/netwatch
   │
   ├─ main agent: launch a background subagent via the `task` tool  ──┐
   │      subagent_type: "general"                                    │
   │      task: "measure network for ~20s, report a summary"          │ (runs independently:
   │                                                                  │  ping -c 20, ip -s link
   ├─ main agent: "Measuring in the background (~20s),               │  deltas, ~20s of work)
   │               keep talking!"  →  ends its turn                   │
   │                                                                  │
   │   ... you keep chatting with the main agent ...                  │
   │                                                                  │
   └─ subagent finishes  ─────────────────────────────────────────────┘
          → notification with the result
          → main agent relays the network summary
```

Three things make this a *background subagent*, not a blocking call:

1. **Separate context.** The subagent has its own conversation/tool loop; the 20s
   of ping output and `ip -s link` counter parsing never enter the main
   transcript — only the final summary comes back.
2. **Non-blocking.** The main agent launches it and **ends its turn** instead of
   waiting, so you can keep talking.
3. **Async result.** When the subagent completes, the harness **notifies** the
   main agent, which then relays the summary.

## Run the demo

From this directory (so `.opencode/skills/` is discovered):

```bash
cd background-subagent
opencode
```

Then in the session:

- Run `/netwatch`.
- The main agent reports that the measurement is running in the background and
  immediately hands control back to you.
- **Keep typing** — ask it something else, run another skill — while the network
  agent works.
- ~20s later you get the result, e.g.:

```
interface  min/avg/max RTT   loss   RX / TX
wlan0      12 / 18 / 41 ms    0%    8.3 / 2.1 KB/s
```

## What the subagent measures

- **Latency & packet loss** — `ping -c 20 -i 1 -W 2 1.1.1.1` (~20s of pings),
  falling back to `8.8.8.8` if needed.
- **Throughput** — RX/TX byte counters from `ip -s link`, sampled before and
  after, divided by the elapsed time.

(If there's no connectivity, it still reports the throughput counters and notes
100% packet loss — so the demo works offline too.)

## Teaching beats

- **Subagent vs. skill.** A skill is instructions run *in the current
  conversation*. A subagent is a *fresh agent* with its own context — use it to
  isolate noisy/long work and keep the main transcript clean.
- **Background = stay responsive.** Launch async and end the turn; the user keeps
  control. Great for anything slow: measurements, builds, scans, research.
- **Async results.** You don't poll — the harness notifies the main agent when the
  subagent finishes, and it relays the answer.
- **Context isolation is the payoff.** 20 seconds of raw ping/throughput output
  stays in the subagent; only the distilled summary returns.

## Related mechanisms (worth a mention on the slide)

- **`context: fork` skill frontmatter** — runs a *skill itself* inside a forked
  subagent (set `agent:` to pick the type). Another way to get context isolation,
  tied to a skill instead of an explicit `Agent` call.
- **Background Bash tasks** — for a single command (not a whole agent), launch it
  detached and get re-invoked when it exits. Lighter than a subagent.
- **Parallel subagents** — launch several at once in one message to fan work out;
  each reports back independently.

## Where this sits in the series

| Example                | Pattern                  | Unit of composition        |
| ---------------------- | ------------------------ | -------------------------- |
| `skills-programming`   | sequential chain         | skill → skill (A→B→C)       |
| `cyclic-sieve`         | cyclic invocation        | controller loops a subskill |
| `recursive-traversal`  | recursion                | a skill invokes itself      |
| `background-subagent`  | background subagent      | agent spawns a **subagent** |
