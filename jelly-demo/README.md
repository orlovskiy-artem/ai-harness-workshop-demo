# Soft-Body Jelly — "Blind Harness vs Eyes-On Harness" demo

A stage-ready, **side-by-side** demo for a workshop on agentic harnesses. Two
soft-body jelly cubes run from one engine with two configurations. Same task,
same model intent — the only difference is whether the harness let the agent
**run and watch its own work.**

- **Left (❌ blind):** explicit Euler · 1 substep · no damping · structural springs
  only → the cube *gains energy*, buzzes, inverts, and detonates.
- **Right (✅ eyes-on):** semi-implicit Euler · 6 substeps · damped · structural +
  shear + bend springs → it drops, wobbles, and settles like real jello.

The physics difference is **real**, not faked sabotage — these are exactly the
mistakes a blind agent makes and an eyes-on agent catches.

## Run it

Just open the file — no server, no dependencies:

```
open jelly-demo/index.html        # macOS
xdg-open jelly-demo/index.html    # Linux
```

(Or drag `index.html` into any browser.)

## Drive it live

- **Drag** either blob to grab a point.
- **💥 Poke both** — applies the *identical* impulse to both cubes. The money shot:
  the left one keeps and amplifies the energy; the right one absorbs it and settles.
- **⬇ Drop again** / **↺ Reset** / **slow-mo** (to make the energy-injection
  visible frame by frame).
- Watch the **energy meters**: left climbs without bound ("⚠ gaining energy!"),
  right settles to "settled ✓". That bar *is* the conservation law your eye
  already enforces.

## The narrative (≈4 min)

1. **Set up the thesis.** "Same model, same goal. The only variable is the
   harness." Show `prompts/01-blind-harness.md` vs `prompts/02-eyes-on-harness.md`.
2. **Run the blind one.** Drop → it buzzes and detonates. "It told us ✅ done."
3. **Run the eyes-on one.** Drop → it settles. Poke both → divergence is obvious.
4. **Land it.** The difference wasn't intelligence — it was *eyes*. The energy
   readout is a machine-checkable oracle; "screenshot each milestone" gave the
   agent sight; milestones stopped one error from corrupting everything.

## The one slide

> **A bad harness is a smart model with its eyes closed.**
> Don't prompt for the *output*. Prompt for the *next verifiable step*, and give
> the agent a way to see whether it got there.

## Files

```
jelly-demo/
├── index.html                    # the live side-by-side simulation
├── README.md                     # this runbook
├── version_0/                    # blind-harness output
├── version_1/                    # eyes-on output (+ screenshots & test scripts)
├── version_2/                    # OpenSpec output (build here with `openspec init`)
└── prompts/
    ├── 00-blind-harness.md       # vague one-shot + sliders → knobs on a broken core
    ├── 01-eyes-on-harness.md     # milestone + verify, slider ranges swept & clamped
    └── 02-openspec-harness.md    # spec-first: invariants as validated acceptance scenarios
```

All three prompts build the **same** jelly cube with the **same** live
physics-constant controls (gravity, stiffness/wobbliness, damping, substeps,
bounciness). The harness — not the model — is the only variable:

| Harness | Correctness established | Sliders are… |
|---|---|---|
| ❌ Blind (`00`) | never — no oracle | a trap (knobs on a broken core) |
| ✅ Eyes-on (`01`) | after building, by observation | a guardrail (ranges swept & clamped) |
| 📋 OpenSpec (`02`) | before building, by agreement | a contract (ranges specified as invariants) |
