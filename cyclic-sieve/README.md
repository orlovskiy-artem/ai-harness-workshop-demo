# Skills Programming — cyclic invocation (Sieve of Eratosthenes)

A lecture demo: **cyclic skill invocation**. The previous example chained skills
*sequentially* (A → B → C, each once). This one shows a **controller skill that
invokes a subskill N times in a loop**, where N depends on the input — the skills
equivalent of a `for` loop.

The vehicle is the **Sieve of Eratosthenes** with a live, redrawn grid: find the
next prime, strike its multiples, render; repeat.

## The cast

```
cyclic-sieve/
└── .claude/skills/
    ├── sieve/SKILL.md          # PUBLIC  — the controller; takes [n]
    ├── sieve-strike/SKILL.md    # PRIVATE — strikes multiples of one prime p
    └── sieve-render/SKILL.md    # PRIVATE — draws the current grid
```

`sieve` is the only skill the user sees. `sieve-strike` and `sieve-render` are
private (`user-invocable: false`): hidden from the `/` menu, invoked only by the
controller.

## The cyclic pattern

```
/sieve 30          ← user runs this (public), with an argument
   │
   │  init sieve.state  →  invoke sieve-render   (initial grid)
   │
   ├─ loop iteration 1:  pivot p=2  → invoke sieve-strike 2 → invoke sieve-render
   ├─ loop iteration 2:  pivot p=3  → invoke sieve-strike 3 → invoke sieve-render
   ├─ loop iteration 3:  pivot p=5  → invoke sieve-strike 5 → invoke sieve-render
   │   (p=7 → 7²=49 > 30, so the loop stops)
   │
   └─ report primes ≤ 30 and "3 strike passes"
```

The controller invokes `sieve-strike` **once per prime ≤ √n**. For `n=30` that's
3 passes (2, 3, 5); for `n=100` it's 4 (2, 3, 5, 7). **N is data-dependent** —
that's the whole point of cyclic invocation versus a fixed chain.

## How state survives between invocations

Each skill invocation is independent, so the loop needs shared state on disk.
`sieve.state` is the canonical record:

```
n=30
strike p=2 -> 4 6 8 10 12 14 16 18 20 22 24 26 28 30
strike p=3 -> 9 15 21 27
strike p=5 -> 25
```

- **`sieve-strike`** appends one `strike` line per pass.
- **`sieve-render`** and the **controller** reconstruct the picture by taking the
  *union* of all struck numbers; whatever's left in `2..n` is still prime.

## Run the demo

From this directory (so `.claude/skills/` is discovered):

```bash
cd cyclic-sieve
claude
```

Then in the session:

- Type `/` — you'll see **`sieve`** (with the `[n]` hint) but **not** the two
  subskills (they're private).
- Run `/sieve 30`.
- Watch the grid get redrawn after each strike pass. Final grid for `n=30`:

```
   ·   2   3   ·   5   ·   7   ·   ·   ·
  11   ·  13   ·   ·   ·  17   ·  19   ·
   ·   ·  23   ·   ·   ·   ·   ·  29   ·
legend: number = prime so far, · = struck/not prime
```

Primes ≤ 30: `2 3 5 7 11 13 17 19 23 29` — in **3 strike passes**.

Try `/sieve 50` (4 passes) or `/sieve 100` to see N grow with the input. Keep `n`
modest (≤ ~100) so the grid stays readable on a slide.

## Teaching beats

- **Cyclic invocation = a loop over a subskill.** The controller decides *when to
  stop* (`p² > n`) and invokes the worker subskill once per iteration — unlike the
  fixed A→B→C chain, the count is computed from the argument.
- **State lives on disk.** Skill calls don't share memory, so a loop needs an
  external record (`sieve.state`) that each invocation reads and updates.
- **Separation of concerns via subskills.** `sieve-strike` mutates state,
  `sieve-render` only visualizes, and the controller owns the loop — three small,
  single-purpose skills instead of one big one.
- **Same privacy model as before.** Workers are `user-invocable: false`; only the
  controller is user-facing.
