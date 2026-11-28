# Lullock — design

## The brief (from competition.yaml / RULES.txt)

One session of a single slow rotating puzzle. The player turns and settles
it; the scene gradually dims and quiets; the session ends on a short
breathing cue. No score, no timer, no fail state, no fast action. A calm
wind-down for a tired adult. Judged by an AI judge from screenshots +
source outline, criteria in order: completeness, calm fun/depth, smooth
dimming + quieting + breathing cue, look/originality, source structure.

No submissions exist yet (0 at build time), so there is no top entry to
study; the published judge persona is the design spec.

## The idea

A moon dial: one large ring turning slowly in a night sky. Three small
clusters of dim stars ride on the ring — the Hare, the Lantern, the Small
Boat (original names, original shapes, no borrowed game). Faint guide
constellations are drawn in the sky. The player drags the ring, or nudges
it with arrow keys, until a cluster's stars line up with its guide. When
they match, the cluster settles: a soft chime, the scene dims one step,
the ambient drone quiets one step.

After the third cluster settles, the dial fades and a breathing circle
takes over: in for 4 seconds, out for 6, three slow cycles, then a quiet
"good night". Session over. Play again if you like.

## Why this fits the judge

- Criterion 1 (completeness): the whole arc is one puzzle, visible in the
  four screenshots: bright start, one settled, all settled and dim,
  breathing cue.
- Criterion 2 (calm depth): turning is capped slow with soft inertia; the
  puzzle is absorbing (three alignments to find) but never rushed. No
  numbers anywhere on screen.
- Criterion 3 (feel): dimming and volume move in three equal steps tied to
  progress, never a jump. The breathing cue is paced 4 in / 6 out.
- Criterion 4 (look): original art, low-contrast dusk palette that stays
  readable as it darkens (stars brighten relatively as the sky dims).
- Criterion 5 (structure): one file per job, named for what it does.

## Mechanics (fixed numbers)

- Field 1280x480 logical, scaled to the window.
- Dial centre (640, 252), ring radius 150. Three clusters at fixed
  relative angles on the ring; each cluster has a target angle in the sky.
  The three solutions (ring rotations that line a cluster up) are 0.9,
  2.11 and -0.89 rad, far apart on purpose: one turn settles one cluster,
  never all three at once.
- Drag: pointer angle around the dial centre turns the ring 1:1, then
  eased (inertia decays, max turn speed capped). Arrow keys: 0.55 rad/s.
- Settle tolerance: within 0.07 rad (~4 degrees) of the target, held for
  0.6 s, then the cluster locks and cannot move again.
- Dim steps: 0, 1, 2, 3. Overlay alpha 0.00 / 0.16 / 0.32 / 0.48 over the
  scene; star glow holds so the settled constellations stay readable.
- Audio: two detuned sine drone (110 Hz + 164.8 Hz) through a lowpass,
  gain 0.05 → 0.035 → 0.02 → 0.008. Chime on settle: soft sine arpeggio
  (523.25, 659.25, 783.99 Hz), short, quiet. All WebAudio, no files.
- Breathing: circle radius grows 4 s (in), shrinks 6 s (out), 3 cycles,
  then fades to "good night".
- Starting dial rotation is shuffled per visit (seeded RNG); guide
  constellations stay fixed so the puzzle is always solvable.
