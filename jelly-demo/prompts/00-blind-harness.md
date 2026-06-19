# ❌ Prompt A — the "blind" harness

> Paste this as a single message. No tools that run the code, no follow-up,
> no acceptance criteria. Whatever it produces in one shot is what ships.

---

Build me a soft-body jelly cube simulation in a single HTML file using canvas.
It should be a squishy cube that falls, hits the floor, and wobbles like jello.
Make it look nice and physically realistic. Add mouse interaction so I can
drag it around. Also add some sliders so I can tweak the physics live —
gravity, how stiff/wobbly the jelly is, bounciness, that kind of thing.

---

## Why this fails (what to narrate on stage)

The prompt asks for the **output** ("a squishy cube") and never gives the agent
a way to know whether it succeeded. With no run/observe loop, the model reaches
for the most *familiar-looking* code, not the most *correct* code:

- **Explicit Euler integration** — the textbook-looking choice, and
  unconditionally unstable for stiff springs. Energy grows every cycle.
- **One update per frame** — no substeps, so a stiff spring overshoots.
- **No damping** — nothing removes the injected energy.
- **Structural springs only** — no shear/bend springs, so the lattice
  shears and turns inside-out.

Each of these looks reasonable in isolation. Together they produce a cube that
**gains energy it was never given** — it buzzes, inverts, and detonates. The
agent has no eyes, so it says "✅ Done — a realistic jelly cube!" and stops.

### The sliders make it *worse*, not better (the punchline for this variation)

The controls look like a feature, but on a broken core they're a trap — a great
live moment on stage:

- Push **stiffness/wobbliness** up → the explicit integrator injects energy
  faster → it detonates sooner. The slider that should make nicer jello makes it
  explode.
- A **damping** slider can't save it either: explicit Euler keeps pumping energy
  in every step, so you're bailing water out of a boat with a hole in it.
- No slider can add **shear rigidity** that the spring topology never had — the
  structural-only lattice shears flat no matter where you set the knobs.

Lesson: *controls expose the foundation, they don't replace it.* A blind harness
hands you knobs on a broken machine and calls it configurability.

This is the whole thesis: *a bad harness is a smart model with its eyes closed.*
