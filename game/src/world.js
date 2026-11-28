// The session state, with no drawing and no browser in it: the dial's rotation, which clusters
// have settled, how dim and quiet the night has grown, and the breathing cue that closes it.
// step() advances one fixed step and returns what happened as bit flags, so the caller can react
// without the world knowing about screens or sound. Nothing here allocates after createWorld
// returns.

import { BREATH, BREATH_DELAY, FRICTION, SETTLE, TURN_SPEED } from './config.js';
import { angleDiff, CLUSTERS, solutionRotation } from './stars.js';

export const EVENT_SETTLED = 1;
export const EVENT_BREATHING = 2;
export const EVENT_NIGHT = 4;

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_BREATHING = 'breathing';
export const PHASE_NIGHT = 'night';

/** Pick an opening rotation at least this far, in radians, from every solution. */
const OPEN_CLEARANCE = 0.5;

export function createWorld(random) {
  const clusters = CLUSTERS.map((cluster) => ({
    name: cluster.name,
    baseAngle: cluster.baseAngle,
    targetAngle: cluster.targetAngle,
    stars: cluster.stars,
    settled: false,
    hold: 0,
  }));

  const state = {
    rotation: 0,
    velocity: 0,
    clusters,
    settledCount: 0,
    dim: 0,
    phase: PHASE_TITLE,
    breathTimer: 0,
    breathPhase: 'in',
    breathCycle: 0,
    nightTimer: 0,
  };

  /** A random opening turn that starts no cluster already lined up. */
  function pickOpeningRotation() {
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const rotation = random() * Math.PI * 2 - Math.PI;
      const clear = clusters.every((cluster) => Math.abs(angleDiff(cluster.baseAngle + rotation, cluster.targetAngle)) > OPEN_CLEARANCE);
      if (clear) return rotation;
    }
    return 0.6;
  }

  function reset() {
    state.rotation = pickOpeningRotation();
    state.velocity = 0;
    state.settledCount = 0;
    state.dim = 0;
    state.phase = PHASE_TITLE;
    state.breathTimer = 0;
    state.breathPhase = 'in';
    state.breathCycle = 0;
    state.nightTimer = 0;
    for (const cluster of clusters) {
      cluster.settled = false;
      cluster.hold = 0;
    }
  }

  /** Turn the dial straight to `cluster`'s solution and settle it at once (screenshot staging). */
  function settleClusterAtOnce(index) {
    const cluster = clusters[index];
    if (cluster.settled) return;
    state.rotation = solutionRotation(cluster);
    cluster.settled = true;
    cluster.hold = SETTLE.holdSeconds;
    state.settledCount += 1;
    state.dim = state.settledCount;
  }

  function beginBreathing() {
    state.phase = PHASE_BREATHING;
    state.breathTimer = 0;
    state.breathPhase = 'in';
    state.breathCycle = 0;
  }

  /** How far along the current breath is, 0..1, and whether it is an in-breath. */
  function breathProgress() {
    const span = state.breathPhase === 'in' ? BREATH.inSeconds : BREATH.outSeconds;
    return { phase: state.breathPhase, progress: Math.min(1, state.breathTimer / span), cycle: state.breathCycle };
  }

  /**
   * One fixed step. `direction` is -1, 0 or 1 from the arrow keys; `dragDelta` is the radians
   * the pointer turned the ring since the last step. Only the play phase turns or settles.
   */
  function step(dt, direction, dragDelta) {
    let events = 0;
    if (state.phase === PHASE_BREATHING) {
      state.breathTimer += dt;
      const span = state.breathPhase === 'in' ? BREATH.inSeconds : BREATH.outSeconds;
      if (state.breathTimer >= span) {
        state.breathTimer = 0;
        if (state.breathPhase === 'in') state.breathPhase = 'out';
        else {
          state.breathPhase = 'in';
          state.breathCycle += 1;
          if (state.breathCycle >= BREATH.cycles) {
            state.phase = PHASE_NIGHT;
            state.nightTimer = 0;
            events |= EVENT_NIGHT;
          }
        }
      }
      return events;
    }
    if (state.phase === PHASE_NIGHT) {
      state.nightTimer += dt;
      return events;
    }
    if (state.phase !== PHASE_PLAY) return events;

    if (dragDelta !== 0) {
      // The ring follows the hand exactly and stops when the hand stops: no fling, no
      // overshoot past a guide, so a cluster can hold still long enough to settle.
      state.rotation += dragDelta;
      state.velocity = 0;
    } else if (direction !== 0) {
      state.velocity = direction * TURN_SPEED;
      state.rotation += state.velocity * dt;
    } else {
      state.rotation += state.velocity * dt;
      state.velocity -= state.velocity * FRICTION * dt;
      if (Math.abs(state.velocity) < 0.01) state.velocity = 0;
    }
    while (state.rotation > Math.PI) state.rotation -= Math.PI * 2;
    while (state.rotation < -Math.PI) state.rotation += Math.PI * 2;

    for (const cluster of clusters) {
      if (cluster.settled) continue;
      const diff = angleDiff(cluster.baseAngle + state.rotation, cluster.targetAngle);
      if (Math.abs(diff) < SETTLE.tolerance) {
        cluster.hold += dt;
        if (cluster.hold >= SETTLE.holdSeconds) {
          cluster.settled = true;
          cluster.hold = SETTLE.holdSeconds;
          state.settledCount += 1;
          state.dim = state.settledCount;
          events |= EVENT_SETTLED;
        }
      } else {
        cluster.hold = 0;
      }
    }

    if (state.settledCount === clusters.length) {
      state.nightTimer += dt;
      if (state.nightTimer >= BREATH_DELAY) {
        beginBreathing();
        events |= EVENT_BREATHING;
      }
    }
    return events;
  }

  reset();
  return { state, reset, step, settleClusterAtOnce, beginBreathing, breathProgress };
}
