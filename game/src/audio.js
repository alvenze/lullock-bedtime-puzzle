// Sound only: a low ambient drone and a soft chime, both generated with WebAudio, no files and
// no network. The drone starts on the player's first gesture (browsers require one) and its gain
// falls in three steps as clusters settle, so the night quiets as it dims.

import { DRONE_GAIN } from './config.js';

const CHIME_NOTES = [523.25, 659.25, 783.99];

export function createAudio() {
  let context = null;
  let droneGain = null;
  let started = false;

  /** Build the drone on the first gesture; silent until then, by the browser's own rule. */
  function ensureStarted() {
    if (started) return;
    try {
      const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContextClass) return;
      context = new AudioContextClass();
      droneGain = context.createGain();
      droneGain.gain.value = DRONE_GAIN[0];
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      droneGain.connect(filter);
      filter.connect(context.destination);
      for (const frequency of [110, 164.81]) {
        const oscillator = context.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        oscillator.connect(droneGain);
        oscillator.start();
      }
      started = true;
    } catch {
      context = null;
      droneGain = null;
    }
  }

  /** Ease the drone toward the gain for `dim` settled clusters: quieter, never a jump. */
  function setDim(dim) {
    if (!context || !droneGain) return;
    try {
      const target = DRONE_GAIN[Math.min(dim, DRONE_GAIN.length - 1)];
      droneGain.gain.linearRampToValueAtTime(target, context.currentTime + 1.5);
    } catch {
      // Audio is a garnish: a failed ramp never stops the game.
    }
  }

  /** One soft chime when a cluster settles: three quiet sine notes, staggered, fading out. */
  function chime() {
    if (!context) return;
    try {
      CHIME_NOTES.forEach((frequency, index) => {
        const noteGain = context.createGain();
        const oscillator = context.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        const start = context.currentTime + index * 0.12;
        noteGain.gain.setValueAtTime(0, start);
        noteGain.gain.linearRampToValueAtTime(0.05, start + 0.05);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, start + 1.4);
        oscillator.connect(noteGain);
        noteGain.connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + 1.5);
      });
    } catch {
      // Audio is a garnish: a failed chime never stops the game.
    }
  }

  return { ensureStarted, setDim, chime, get running() { return started; } };
}
