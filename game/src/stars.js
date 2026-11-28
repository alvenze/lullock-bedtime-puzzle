// The three star clusters: original shapes, original names. Each cluster is a small group of
// stars riding on the dial's ring at a fixed angle from the cluster's centre, and a fixed target
// angle in the sky where its faint guide is drawn. One ring rotation can line up only one
// cluster at a time, so the session is three slow turns: find each guide, settle, turn on.
// A star is { da: angle offset from the cluster centre, dr: radius offset from the ring,
// r: star radius }. A cluster's links join its stars in order, for the constellation shape.

export const CLUSTERS = [
  {
    name: 'The Hare',
    baseAngle: 0,
    targetAngle: 0.9,
    stars: [
      { da: -0.16, dr: -14, r: 4 },
      { da: -0.07, dr: 10, r: 3 },
      { da: 0, dr: -6, r: 5 },
      { da: 0.08, dr: 12, r: 3 },
      { da: 0.17, dr: -10, r: 4 },
    ],
  },
  {
    name: 'The Lantern',
    baseAngle: 2.094,
    targetAngle: 4.2,
    stars: [
      { da: -0.13, dr: 12, r: 4 },
      { da: -0.04, dr: -12, r: 3 },
      { da: 0.05, dr: 8, r: 5 },
      { da: 0.14, dr: -8, r: 3 },
    ],
  },
  {
    name: 'The Small Boat',
    baseAngle: 4.189,
    targetAngle: 3.3,
    stars: [
      { da: -0.17, dr: 6, r: 3 },
      { da: -0.08, dr: -12, r: 4 },
      { da: 0, dr: 10, r: 3 },
      { da: 0.09, dr: -6, r: 5 },
      { da: 0.18, dr: 8, r: 3 },
    ],
  },
];

/** The ring rotation that lines `cluster` up with its guide, wrapped to -PI..PI. */
export function solutionRotation(cluster) {
  let rotation = cluster.targetAngle - cluster.baseAngle;
  while (rotation > Math.PI) rotation -= Math.PI * 2;
  while (rotation < -Math.PI) rotation += Math.PI * 2;
  return rotation;
}

/** Smallest signed angle from `from` to `to`, in -PI..PI. */
export function angleDiff(from, to) {
  let diff = to - from;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}
