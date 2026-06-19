# ✅ Prompt B — the "eyes-on" harness

> Same goal. The difference is structure: a physics spec the agent can check
> itself against, an explicit run/observe loop, and a refusal to declare done
> until a measurable invariant holds. Use plan mode + a browser/screenshot tool.

---

Build a 2D soft-body jelly cube in a single HTML file (canvas, no libraries).
Work in milestones and **do not move to the next milestone until the current
one passes its check. After each milestone, run the file, take a screenshot,
and tell me what you observe before continuing.**

Physics requirements (these are your acceptance criteria, not suggestions):

1. **Stable integrator.** Use semi-implicit (symplectic) Euler — update velocity,
   then position. Do NOT use explicit Euler. Run with several substeps per frame.
2. **Energy must not increase.** Add an on-screen kinetic-energy readout. When
   the cube is dropped and left alone, total energy must *trend down and settle*,
   never grow. If energy climbs, the integrator is wrong — fix it before moving on.
3. **The cube must hold its shape.** Use structural + shear + bend springs so the
   lattice resists shearing and cannot turn inside-out. If any cell inverts
   (winding flips), add/strengthen springs until it can't.
4. **It must settle.** With damping, a dropped cube should come to rest within a
   few seconds, not jitter forever.
5. Mouse drag to grab a point; the rest should follow softly.
6. **Live controls for the environment constants.** Add sliders for gravity,
   spring stiffness (wobbliness), damping, substeps, and bounciness/restitution.
   **Every slider must stay inside a range you have actually tested** — find each
   knob's safe min/max by sweeping it to the extremes, watching the energy
   readout, and clamping the range so that invariants 2–4 still hold *anywhere*
   the user can move it. If a value can blow the cube up, it is out of range.

Milestones: (a) lattice + springs render correctly, (b) it falls and collides
with the floor, (c) energy readout settles after a drop, (d) drag interaction,
(e) tune stiffness/damping so it looks like jello, (f) add the sliders and
sweep each one to its extremes, screenshotting that energy still settles at both
ends before you fix the clamp. Screenshot at each step.

When you believe it's done, prove it: drop it, show me the energy curve settling,
poke it hard to show it absorbs the impulse instead of amplifying it, and drag
every slider to its max to show the cube stays stable across the whole range.

---

## Why this works (what to narrate on stage)

Every weakness of Prompt A is closed by a *check the agent can run itself*:

- The energy readout is a **machine-checkable oracle** for "is this physical?"
  The agent sees energy climbing and knows — without you telling it — to switch
  integrators.
- "Screenshot after each milestone" gives the agent **eyes**: inversion and
  jitter are obvious on sight.
- Milestones turn one impossible leap into six verifiable steps, so an error in
  step (b) can't silently corrupt step (e).
- "Prove it" forbids the "✅ looks done" shortcut.
- **The sliders are honest here.** Because the agent sweeps each knob to its
  extremes and watches the energy oracle, the exposed range is *guaranteed safe* —
  the opposite of the blind version, where the same sliders are knobs on a broken
  machine. Same feature, but verification turns it from a trap into a guardrail.

Same model. The harness is the difference between *describing* jello and
*verifying* jello.
