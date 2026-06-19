# Skills Programming — arguments, sequential execution & private skills

A lecture demo: **programming *with* skills**. Skills aren't just prompts you
trigger by hand — they take **arguments** and can **invoke each other**, so you
can build pipelines out of small, reusable units, like chained function calls.
This piece shows three ideas together:

1. **Arguments** — a skill that takes input (`$1`, `$2`, `$ARGUMENTS`).
2. **Private skills** — building blocks hidden from the user.
3. **Sequential execution** — a public skill that chains private skills A → B → C,
   passing a value down the chain at every hop.

## The example: a hypotenuse calculator

`/calc-pipeline a b` computes `h = √(a² + b²)` across three private stages, each
its own skill, each taking an argument and passing its result to the next:

```
/calc-pipeline 3 4          ← user runs this (public), with two arguments
        │  args: a=3, b=4
        └─ calc-step-a   (private)  s = a²+b² = 25   → invokes B with arg "25"
                   └─ calc-step-b   (private)  h = √25 = 5     → invokes C with arg "5"
                              └─ calc-step-c   (private)  round + classify → reports, stops
```

## The cast

```
skills-programming/
└── .claude/skills/
    ├── calc-pipeline/SKILL.md   # PUBLIC  — the only skill the user sees; takes [a] [b]
    ├── calc-step-a/SKILL.md      # PRIVATE — sum of squares,  invokes B
    ├── calc-step-b/SKILL.md      # PRIVATE — square root,     invokes C
    └── calc-step-c/SKILL.md      # PRIVATE — round & classify, ends the chain
```

## Arguments in skills

A skill receives whatever you (or the invoking skill) pass after its name.
Inside `SKILL.md` you reference those with substitution tokens:

| Token         | Meaning                                  |
| ------------- | ---------------------------------------- |
| `$1`, `$2`, … | Individual positional arguments          |
| `$ARGUMENTS`  | The full argument string                 |

The `argument-hint` frontmatter field powers `/`-menu autocomplete:

```yaml
---
name: calc-pipeline
description: ...
argument-hint: "[a] [b]"
---
```

> There's also an `arguments` frontmatter field for *named* positional args
> (e.g. `arguments: [a, b]` lets you write `$a`/`$b`). This demo uses the simpler,
> always-available positional `$1`/`$2`/`$ARGUMENTS` tokens.

The same argument mechanism works **between** skills: when a stage invokes the
next one, it passes its computed value as that skill's argument — so the
intermediate result flows A → B → C.

## Public vs. private skills

Visibility is controlled by **two independent frontmatter fields**:

| Frontmatter                       | User can `/invoke` | Claude can invoke | In the `/` menu |
| --------------------------------- | ------------------ | ----------------- | --------------- |
| *(default)* — `calc-pipeline`     | yes                | yes               | yes             |
| `user-invocable: false` — A/B/C   | **no**             | **yes**           | **no**          |
| `disable-model-invocation: true`  | yes                | no                | yes             |

A **private skill** is just `user-invocable: false`: invisible in the `/` menu,
but Claude (and therefore any other skill) can still invoke it. That's how the
three stages are defined.

> The opposite knob, `disable-model-invocation: true`, makes a skill *user-only* —
> handy for actions with side effects (`/deploy`, `/commit`) where a human should
> pick the moment. Our private stages are the mirror image.

## The sequential-execution pattern

There's **no special syntax** for one skill to "call" another. The chain is driven
by instructions: each `SKILL.md` does its one step, computes a value, then tells
Claude to invoke the next skill *with that value as the argument*. Claude reads
that and calls the Skill tool. Control flow lives in the prompts.

Each stage also appends a line to `pipeline.log`, so the hand-off is observable.

## Run the demo

From this directory (so `.claude/skills/` is discovered):

```bash
cd skills-programming
claude
```

Then in the session:

- Type `/` — you'll see **`calc-pipeline`** (with the `[a] [b]` hint) but **not**
  A/B/C (they're private).
- Run `/calc-pipeline 3 4`.
- Watch Claude chain A → B → C, passing the value at each hop, then read back
  `pipeline.log`:

```
=== calc-pipeline run: a=3 b=4 ===
[A] sum of squares: a² + b² = 25
[B] square root: √25 = 5
[C] result: hypotenuse = 5.0  (integer hypotenuse → the legs form a Pythagorean triple)
```

Try `/calc-pipeline 2 3` for a non-integer result (`√13 ≈ 3.606`).

## Teaching beats

- **Skills are functions.** They take arguments, do work, and return a result that
  the next skill consumes — composition, not just one-shot prompts.
- **Arguments flow through the chain.** The entry skill takes `[a] [b]`; each stage
  passes its computed value as the next stage's argument.
- **Encapsulation.** Private skills (`user-invocable: false`) hide the three
  internal stages behind one clean public entry point — the user sees only
  `/calc-pipeline`.
- **Orchestration is prompt-driven.** Chaining isn't a framework feature; it's each
  skill saying "invoke the next stage with this value." Control flow lives in the
  instructions.
- **Two visibility axes.** `user-invocable` (who sees it) and
  `disable-model-invocation` (who can trigger it) are independent — mix them to get
  user-only, model-only, both, or neither.
