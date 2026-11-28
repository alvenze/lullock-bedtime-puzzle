// Drawing only: the night sky, the moon dial, the star clusters and their faint guides, the
// dimming overlay, and the breathing cue. The 1280x480 playfield is scaled to fit the window
// and centred, the margin filled with the backdrop colour. The dim overlay is painted over the
// sky and dial but under the text, so every word stays readable as the night darkens, and
// settled constellations are painted after the overlay so they keep glowing in the dark.

import { BREATH, DIAL, DIM_ALPHA, FIELD, FONT, PALETTE } from './config.js';
import { PHASE_BREATHING, PHASE_NIGHT, PHASE_PLAY, PHASE_TITLE } from './world.js';

const BG_STARS = 90;

export function createRenderer(canvas, random) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const backgroundStars = [];
  for (let index = 0; index < BG_STARS; index += 1) {
    backgroundStars.push({
      x: random() * FIELD.width,
      y: random() * FIELD.height,
      r: 0.6 + random() * 1.4,
      alpha: 0.25 + random() * 0.5,
    });
  }

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
    canvas.__lullockView = view;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, baseline) {
    if (!fonts.has(size)) fonts.set(size, `${size}px ${FONT}`);
    context.font = fonts.get(size);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = baseline ?? 'alphabetic';
    context.fillText(value, x, y);
  }

  /** A star's screen position: its cluster centre, turned by the dial, plus its own offset. */
  function starPosition(cluster, star, rotation) {
    const angle = cluster.baseAngle + rotation + star.da;
    const radius = DIAL.radius + star.dr;
    return {
      x: DIAL.x + Math.cos(angle) * radius,
      y: DIAL.y + Math.sin(angle) * radius,
      r: star.r,
    };
  }

  function drawSky() {
    const gradient = context.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(1, PALETTE.skyBottom);
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    for (const star of backgroundStars) {
      context.globalAlpha = star.alpha;
      context.fillStyle = PALETTE.starDim;
      context.beginPath();
      context.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    // A small crescent moon, high and quiet, never moving.
    context.fillStyle = PALETTE.star;
    context.beginPath();
    context.arc(1120, 72, 26, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.skyTop;
    context.beginPath();
    context.arc(1130, 66, 22, 0, Math.PI * 2);
    context.fill();
  }

  function drawDialRing() {
    context.strokeStyle = PALETTE.ring;
    context.lineWidth = 3;
    context.beginPath();
    context.arc(DIAL.x, DIAL.y, DIAL.radius, 0, Math.PI * 2);
    context.stroke();
    context.strokeStyle = PALETTE.ringFaint;
    context.lineWidth = 1;
    for (let index = 0; index < 24; index += 1) {
      const angle = (index / 24) * Math.PI * 2;
      const inner = DIAL.radius - (index % 6 === 0 ? 14 : 7);
      context.beginPath();
      context.moveTo(DIAL.x + Math.cos(angle) * inner, DIAL.y + Math.sin(angle) * inner);
      context.lineTo(DIAL.x + Math.cos(angle) * DIAL.radius, DIAL.y + Math.sin(angle) * DIAL.radius);
      context.stroke();
    }
  }

  /** A cluster's faint guide in the sky: the same shape, dashed, at its target angle. */
  function drawGuide(cluster) {
    const points = cluster.stars.map((star) => {
      const angle = cluster.targetAngle + star.da;
      const radius = DIAL.radius + star.dr;
      return { x: DIAL.x + Math.cos(angle) * radius, y: DIAL.y + Math.sin(angle) * radius, r: star.r };
    });
    context.strokeStyle = PALETTE.guide;
    context.lineWidth = 1;
    context.setLineDash([4, 6]);
    context.beginPath();
    for (let index = 0; index < points.length; index += 1) {
      if (index === 0) context.moveTo(points[index].x, points[index].y);
      else context.lineTo(points[index].x, points[index].y);
    }
    context.stroke();
    context.setLineDash([]);
    for (const point of points) {
      context.globalAlpha = 0.55;
      context.fillStyle = PALETTE.guide;
      context.beginPath();
      context.arc(point.x, point.y, point.r, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function drawCluster(cluster, rotation) {
    const points = cluster.stars.map((star) => starPosition(cluster, star, rotation));
    context.strokeStyle = cluster.settled ? PALETTE.settledGlow : PALETTE.starDim;
    context.lineWidth = 1;
    context.beginPath();
    for (let index = 0; index < points.length; index += 1) {
      if (index === 0) context.moveTo(points[index].x, points[index].y);
      else context.lineTo(points[index].x, points[index].y);
    }
    context.stroke();
    for (const point of points) {
      context.fillStyle = cluster.settled ? PALETTE.settled : PALETTE.star;
      context.beginPath();
      context.arc(point.x, point.y, point.r, 0, Math.PI * 2);
      context.fill();
    }
    if (cluster.settled) {
      const centre = starPosition(cluster, cluster.stars[2], rotation);
      text(cluster.name, centre.x, centre.y - 30, 17, PALETTE.settled, 'center');
    }
  }

  /** The dimming overlay: three equal steps, painted over sky and dial, under text and stars. */
  function drawDim(dim) {
    const alpha = DIM_ALPHA[Math.min(dim, DIM_ALPHA.length - 1)];
    if (alpha <= 0) return;
    context.fillStyle = `rgba(5, 7, 18, ${alpha})`;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function drawBreathing(world) {
    const { phase, progress, cycle } = world.breathProgress();
    const radius = phase === 'in' ? 44 + 66 * progress : 110 - 66 * progress;
    context.strokeStyle = PALETTE.breath;
    context.lineWidth = 2;
    context.globalAlpha = 0.9;
    context.beginPath();
    context.arc(DIAL.x, DIAL.y, radius, 0, Math.PI * 2);
    context.stroke();
    context.globalAlpha = 1;
    context.fillStyle = PALETTE.breath;
    context.beginPath();
    context.arc(DIAL.x, DIAL.y, 6, 0, Math.PI * 2);
    context.fill();
    text(phase === 'in' ? 'breathe in' : 'breathe out', DIAL.x, DIAL.y + 150, 30, PALETTE.text, 'center');
    text(`slow breath ${cycle + 1} of ${BREATH.cycles}`, DIAL.x, DIAL.y + 186, 18, PALETTE.muted, 'center');
  }

  /** Paint one frame: sky, dial, guides and clusters, the dim, then text and the cue. */
  function draw(world, screen) {
    const state = world.state;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);

    drawSky();
    if (state.phase === PHASE_BREATHING) {
      drawDim(state.dim);
      drawBreathing(world);
      text('Lullock', 40, 52, 30, PALETTE.text, 'left');
      text('three star-sets rest · now breathe', 40, 84, 17, PALETTE.muted, 'left');
      return;
    }
    if (state.phase === PHASE_NIGHT) {
      drawDim(state.dim);
      for (const cluster of state.clusters) drawCluster(cluster, state.rotation);
      text('good night', DIAL.x, DIAL.y - 8, 34, PALETTE.text, 'center');
      text('press Space or click to turn the dial again', DIAL.x, DIAL.y + 30, 18, PALETTE.muted, 'center');
      return;
    }

    drawDialRing();
    for (const cluster of state.clusters) {
      if (!cluster.settled) drawGuide(cluster);
    }
    for (const cluster of state.clusters) drawCluster(cluster, state.rotation);
    drawDim(state.dim);
    // Settled constellations keep glowing after the dim, so the dark stays readable.
    for (const cluster of state.clusters) {
      if (cluster.settled) drawCluster(cluster, state.rotation);
    }

    text('Lullock', 40, 52, 30, PALETTE.text, 'left');
    if (screen === PHASE_TITLE) {
      text('one slow puzzle · three star-sets · ends with a breath', 40, 84, 17, PALETTE.muted, 'left');
      text('drag the ring, or turn it with ← →', DIAL.x, 436, 19, PALETTE.text, 'center');
      text('no score · no timer · nothing to lose', DIAL.x, 464, 17, PALETTE.muted, 'center');
    } else if (screen === 'paused') {
      text('paused — the stars will wait', DIAL.x, 436, 19, PALETTE.text, 'center');
      text('press P to go on', DIAL.x, 464, 17, PALETTE.muted, 'center');
    } else if (state.settledCount === 0) {
      text('turn a cluster into its faint guide to settle it', DIAL.x, 436, 19, PALETTE.text, 'center');
      text('drag the ring · ← → to turn · P to pause', DIAL.x, 464, 17, PALETTE.muted, 'center');
    } else {
      const settledNames = state.clusters.filter((c) => c.settled).map((c) => c.name).join(', ');
      text(`${settledNames} rest${state.settledCount > 1 ? '' : 's'} — the night grows darker and quieter`, DIAL.x, 436, 19, PALETTE.text, 'center');
      text(`${state.settledCount} of 3 star-sets settled`, DIAL.x, 464, 17, PALETTE.muted, 'center');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
