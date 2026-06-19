# Skills Programming — recursive self-invocation (tree traversal)

A lecture demo: **recursion via self-invocation**. The earlier examples chained
skills (A → B → C) and looped a controller over a subskill. This one shows skills
that invoke **themselves**, with a base case that stops the recursion — the skills
equivalent of a recursive function.

Two skills traverse the **same decision tree** (`tree.json`) two different ways:

- **`bfs-traverse`** — *breadth-first*: expands one whole level (frontier) per
  call and recurses on the next, until a **depth limit**. It **enumerates every
  node**, level by level.
- **`dfs-guess`** — *depth-first*: a "20 questions" guesser. Asks the user one
  yes/no question, descends into the chosen branch, and recurses on that single
  child until it reaches a **leaf entity** — its guess. It **follows one path**.

Same tree, opposite traversal strategies — a clean BFS-vs-DFS contrast.

## The cast

```
recursive-traversal/
├── tree.json                          # the decision tree (root + nodes map), shared
└── .claude/skills/
    ├── bfs-traverse/SKILL.md           # PUBLIC — BFS; entry point AND recursive step
    └── dfs-guess/SKILL.md              # PUBLIC — DFS; entry point AND recursive step
```

Each skill is both the user entry point and the recursive worker, because it
calls itself. (No private subskills here — the recursion *is* the pattern.)

## The decision tree

`tree.json` holds a small "20-questions" style decision tree (depth 3, 15 nodes):

```
                    1 Living thing?
            ┌───────────────┴───────────────┐
        2 Has legs?                     3 Electronic?
      ┌─────┴─────┐                   ┌─────┴─────┐
  4 Mammal?  5 Grows in soil?   6 Has a screen? 7 Has wheels?
   ┌──┴──┐      ┌──┴──┐            ┌──┴──┐         ┌──┴──┐
 8 Dog 9 Bird 10 Oak 11 Snake  12 Phone 13 Toast 14 Car 15 Rock
```

**Branch convention** (used by `dfs-guess`): for an internal node, `children[0]`
is the **YES** branch and `children[1]` is the **NO** branch. Leaves (empty
`children`) are the entities. So "Living thing? → yes → Has legs? → yes →
Mammal? → yes" lands on **Dog**.

## BFS: the recursive pattern (`bfs-traverse`)

```
/bfs-traverse 3            ← user runs this (public), max depth = 3
   │  depth=0  frontier=[1]            visit level 0 → invoke self
   └─ depth=1  frontier=[2,3]          visit level 1 → invoke self
        └─ depth=2  frontier=[4,5,6,7]      visit level 2 → invoke self
             └─ depth=3  frontier=[8..15]   visit level 3 → depth == max → STOP
```

Each invocation handles exactly **one level**, then either:
- **recurses** — invokes `bfs-traverse` again with `depth+1` and the next
  frontier, or
- **stops** — when `depth >= max` (the depth limit) or the frontier is empty (the
  tree is exhausted). That is the **base case**.

The recursive call's argument carries the whole state:
`depth=<d> max=<m> frontier=<id,id,...>` — that string is the "stack frame."

## How state survives between invocations

Skill calls don't share memory, so:
- the **frontier + depth + max** ride along in the self-call's argument, and
- the **visiting order** is appended to `bfs.log`, indented by depth, so the
  level-order walk is visible after the run.

## Run the demo

From this directory (so `.claude/skills/` and `tree.json` are found):

```bash
cd recursive-traversal
claude
```

Then in the session:

- Run `/bfs-traverse 3`.
- Watch each self-invocation visit one deeper level. `bfs.log` ends up like:

```
=== BFS over tree.json (max depth m=3) ===
depth 0: 1:Living thing?
  depth 1: 2:Has legs?  3:Electronic?
    depth 2: 4:Mammal?  5:Grows in soil?  6:Has a screen?  7:Has wheels?
      depth 3: 8:Dog  9:Bird  10:Oak tree  11:Snake  12:Phone  13:Toaster  14:Car  15:Rock
```

BFS visiting order: `1 2 3 4 5 6 7 8 9 10 11 12 13 14 15`.

Try `/bfs-traverse 1` or `/bfs-traverse 2` to see the **depth limit cut the
recursion short** — `2` stops after level 2 and never expands the leaves.

## DFS: the recursive pattern (`dfs-guess`)

Same tree, but instead of enumerating it, `dfs-guess` plays "20 questions" — it
descends **one path**, asking you a yes/no question at each node and recursing
into the branch you choose, until it reaches a leaf and guesses the entity.

```
/dfs-guess                 ← user runs this (public), no argument
   │  node=1  "Living thing?"   → you answer Yes → invoke self
   └─ node=2  "Has legs?"       → you answer No  → invoke self
        └─ node=5  "Grows in soil?" → you answer Yes → invoke self
             └─ node=10 (leaf)  → "Is it an Oak tree?" → Yes → correct, STOP
```

Each invocation handles **one node**, asks the user (via the `AskUserQuestion`
tool), then either:
- **recurses** — invokes `dfs-guess` again on the chosen child (`node=<id>`), or
- **stops** — when it reaches a **leaf** (the entity). That leaf is the **base
  case** — there's no depth number, the recursion ends when there are no more
  children to descend into.

The decisions prune the tree: DFS only ever visits the nodes on the path to the
answer (here `1 → 2 → 5 → 10`), never the rest. The question/answer trail lands in
`dfs.log`.

Run it: from this directory, `claude`, then `/dfs-guess` and answer the prompts.

## BFS vs. DFS, side by side

| | `bfs-traverse` | `dfs-guess` |
| --- | --- | --- |
| Strategy | breadth-first (level order) | depth-first (one path) |
| Visits | **every** node | only nodes on the path to the answer |
| Recurses on | the whole next **level** | a **single** chosen child |
| Base case | `depth >= max` (a number) | reaching a **leaf** |
| Input | max depth | the user's yes/no answers |

## Teaching beats

- **Self-invocation = recursion.** A skill can invoke itself; the only way it
  descends is by calling itself again. No separate worker needed.
- **The base case is mandatory.** BFS stops at `depth >= max`; DFS stops at a
  leaf. Without a base case the recursion never terminates — it's the safety rail.
- **The argument is the stack frame.** Because invocations don't share memory, the
  recursive call passes its full state as its argument (`depth/max/frontier` for
  BFS, `node/depth` for DFS) — exactly what a function's parameters do.
- **One entry, two roles.** Each skill is the user-facing command *and* the
  recursive step, distinguished only by whether the argument carries the recursive
  marker (`frontier=` / `node=`).
- **Traversal strategy is a choice.** Same tree, same recursion mechanism — BFS
  fans out across a level, DFS commits to a path. The difference is purely *what
  you recurse on*.

## Where this sits in the series

| Example          | Pattern               | Shape                          |
| ---------------- | --------------------- | ------------------------------ |
| `skills-programming` | sequential chain  | A → B → C, each once            |
| `cyclic-sieve`       | cyclic invocation | controller loops a subskill N×  |
| `recursive-traversal` | recursion        | a skill invokes **itself** (BFS + DFS) |
