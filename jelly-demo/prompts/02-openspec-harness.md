# 📋 Prompt C — the "OpenSpec" harness (spec-driven)

> Same jelly cube, same controls. But here the agent and you **agree on a written,
> machine-validated spec before a single line of physics is written.** The spec —
> not a chat message — is the source of truth, and the physics invariants become
> formal, reviewable acceptance scenarios that survive context loss.
>
> Tool: [OpenSpec](https://github.com/Fission-AI/OpenSpec) — "agree before you build."
> The eyes-on harness *verifies after building*; OpenSpec *contracts before building*.

---

## What you actually run

```bash
npm install -g @fission-ai/openspec   # or pnpm/yarn/bun; needs Node ≥ 20.19
cd version_2/
openspec init                         # creates openspec/ + AI guidance
```

Then, in the agent (Claude Code / Codex / any of the 25+ supported tools):

```
/opsx:propose  soft-body jelly cube with live physics-constant controls
```

This drafts a change under `openspec/changes/jelly-sim/`:

```
openspec/changes/jelly-sim/
├── proposal.md      # why we're building it, what's in/out of scope
├── specs/           # requirements + scenarios  ← the contract (below)
├── design.md        # integrator choice, spring topology, control-clamp strategy
└── tasks.md         # the implementation checklist the agent will tick off
```

**You review and edit the spec until you agree.** Then:

```
/opsx:apply          # agent implements tasks.md against the agreed spec
openspec validate    # checks the change is well-formed and complete
/opsx:archive        # once shipped, fold specs into the project baseline
```

---

## The contract you make the agent agree to *before* coding

Paste this as the body of `specs/jelly/spec.md` (or let `/opsx:propose` draft it and
correct it to match). These requirements are non-negotiable and are written so a
human *and* the validator can check them:

### Requirement: Physical stability
The simulation SHALL conserve or dissipate energy at rest — never inject it.

#### Scenario: Cube dropped and left alone
- WHEN the cube is dropped onto the floor and no input is applied
- THEN total kinetic energy SHALL trend downward and the cube SHALL come to rest
  within 5 seconds, and SHALL NOT increase on any frame

#### Scenario: Hard poke
- WHEN an impulse is applied to every node
- THEN the cube SHALL absorb the impulse and re-settle, and energy SHALL NOT
  exceed the impulse energy at any later time

### Requirement: Shape integrity
The lattice SHALL resist shear and SHALL NOT invert.

#### Scenario: Any grid cell winding
- WHEN the simulation runs for any length of time under any allowed control values
- THEN the signed area of every grid cell SHALL keep its original sign (no
  inversion)

### Requirement: Integration method
The system SHALL use semi-implicit (symplectic) Euler with substepping. Explicit
Euler is prohibited.

### Requirement: Live environment controls
The system SHALL expose sliders for gravity, spring stiffness, damping, substeps,
and restitution. Each control's range SHALL be bounded to values that keep the
"Physical stability" and "Shape integrity" requirements true.

#### Scenario: Slider at either extreme
- WHEN any control is set to its minimum or maximum allowed value
- THEN both the stability and shape-integrity scenarios above SHALL still hold

### Requirement: Demonstrable verification
Implementation tasks SHALL include an automated check (headless screenshot or
energy-trace assertion) proving each scenario, committed alongside the code.

---

## Why this works — and what it adds over the eyes-on harness

The eyes-on harness gets you a *correct* cube. OpenSpec gets you a correct cube
**plus a durable, validated contract** that explains *why* it's correct:

- **Agreement precedes code.** The integrator choice, spring topology, and control
  clamps are decided and reviewed as a spec — not discovered mid-implementation
  and buried in a diff. You catch "explicit Euler" in review, before it costs a
  single token of debugging.
- **Invariants become first-class artifacts.** "Energy must not increase" isn't a
  line in a chat that scrolls away; it's `Requirement: Physical stability` with
  named scenarios that `openspec validate` and the task checklist both reference.
- **It survives context loss.** When the conversation compacts or a new agent
  picks up the work, the spec on disk is the memory. The eyes-on harness lives in
  one session; the OpenSpec contract outlives it.
- **`tasks.md` is the long-horizon spine.** Each scenario maps to a checkable
  task; the agent ticks them off and can't silently skip "sweep slider extremes."

Same model, same jelly. The progression across the three prompts is the lesson:

| Harness | When correctness is established | What persists |
|---|---|---|
| ❌ Blind | never (no oracle) | nothing — knobs on a broken core |
| ✅ Eyes-on | *after* building, by observation | a verified session |
| 📋 OpenSpec | *before* building, by agreement | a validated spec + task ledger |

Blind hopes. Eyes-on checks. **OpenSpec contracts.**
