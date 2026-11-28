// Every tuning number and colour in one place. The playfield is a fixed 1280x480 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 480 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The moon dial: centre and ring radius, in logical pixels. */
export const DIAL = { x: 640, y: 252, radius: 150 };

/** How close a cluster must be to its guide, in radians, and how long it must hold there. */
export const SETTLE = { tolerance: 0.07, holdSeconds: 0.6 };

/** Arrow-key turning speed, radians per second: deliberately slow. */
export const TURN_SPEED = 0.55;

/** The fastest a drag may turn the ring in one frame: dragging stays gentle too. */
export const MAX_DRAG_STEP = 0.05;

/** How fast the ring's leftover spin dies away, per second. */
export const FRICTION = 2.2;

/** Seconds between the last cluster settling and the breathing cue. */
export const BREATH_DELAY = 1.2;

/** The breathing cue: seconds in, seconds out, and how many slow cycles. */
export const BREATH = { inSeconds: 4, outSeconds: 6, cycles: 3 };

/** Dim overlay alpha at 0, 1, 2 and 3 settled clusters: three equal steps, never a jump. */
export const DIM_ALPHA = [0, 0.16, 0.32, 0.48];

/** Ambient drone gain at 0, 1, 2 and 3 settled clusters: it quiets as the scene dims. */
export const DRONE_GAIN = [0.05, 0.035, 0.02, 0.008];

export const PALETTE = {
  skyTop: '#1a2140',
  skyBottom: '#0b0e1e',
  backdrop: '#0b0e1e',
  ring: '#8e9bb8',
  ringFaint: '#4a5578',
  guide: '#5b6a94',
  star: '#dfe6f5',
  starDim: '#9aa7c4',
  settled: '#f2d492',
  settledGlow: '#e8c87a',
  text: '#e8ecf5',
  muted: '#aab4cc',
  breath: '#c9d4ee',
  night: '#7d8aa8',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
