export type Vec = { x: number; y: number };

export const vec = (x: number, y: number): Vec => ({ x, y });

export const add = (a: Vec, b: Vec): Vec => ({ x: a.x + b.x, y: a.y + b.y });

export const sub = (a: Vec, b: Vec): Vec => ({ x: a.x - b.x, y: a.y - b.y });

export const scale = (a: Vec, factor: number): Vec => ({
  x: a.x * factor,
  y: a.y * factor,
});

export const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y;

export const cross = (a: Vec, b: Vec) => a.x * b.y - a.y * b.x;

export const length = (a: Vec) => Math.hypot(a.x, a.y);

export const distance = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

export const normalize = (a: Vec): Vec => {
  const size = length(a);
  return size === 0 ? { x: 0, y: 0 } : { x: a.x / size, y: a.y / size };
};

export const perpendicular = (a: Vec): Vec => ({ x: -a.y, y: a.x });

export const lerp = (a: Vec, b: Vec, t: number): Vec => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

export const roundVec = (a: Vec): Vec => ({
  x: Math.round(a.x),
  y: Math.round(a.y),
});

export const angleOf = (a: Vec) => Math.atan2(a.y, a.x);

export const fromAngle = (angle: number, size: number): Vec => ({
  x: Math.cos(angle) * size,
  y: Math.sin(angle) * size,
});
