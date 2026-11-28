// The screenshot scenes behind ?shot=start|mid|late|breath. Each one stages the real world to
// a point a real session reaches — a cluster settles only by lining its stars up with its guide,
// never by drawing a fake frame — then the renderer paints it, so the frame is what a short
// session really looks like and the same seed always gives the same frame.

import { PHASE_BREATHING, PHASE_PLAY, PHASE_TITLE } from './world.js';

/**
 * Set `world` to the named scene (start, mid, late or breath; any other name is start) and
 * return the screen to draw over it.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'mid') {
    world.state.phase = PHASE_PLAY;
    world.settleClusterAtOnce(0);
    return PHASE_PLAY;
  }
  if (name === 'late') {
    world.state.phase = PHASE_PLAY;
    world.settleClusterAtOnce(0);
    world.settleClusterAtOnce(1);
    world.settleClusterAtOnce(2);
    return PHASE_PLAY;
  }
  if (name === 'breath') {
    world.state.phase = PHASE_PLAY;
    world.settleClusterAtOnce(0);
    world.settleClusterAtOnce(1);
    world.settleClusterAtOnce(2);
    world.beginBreathing();
    world.state.breathTimer = 2;
    world.state.breathPhase = 'in';
    return PHASE_BREATHING;
  }
  return PHASE_TITLE;
}
