import { add, angleOf, distance, fromAngle, sub, type Vec } from "./vec";

const DEGREE = Math.PI / 180;

export const snapAngle = (
  origin: Vec,
  point: Vec,
  stepDegrees: number,
  toleranceDegrees: number,
) => {
  const offset = sub(point, origin);
  const size = distance(origin, point);
  if (size === 0) return { point, snapped: false };
  const angle = angleOf(offset);
  const step = stepDegrees * DEGREE;
  const nearest = Math.round(angle / step) * step;
  if (Math.abs(angle - nearest) > toleranceDegrees * DEGREE)
    return { point, snapped: false };
  return { point: add(origin, fromAngle(nearest, size)), snapped: true };
};

export const pointAlong = (origin: Vec, toward: Vec, size: number) => {
  const total = distance(origin, toward);
  if (total === 0) return origin;
  return add(origin, fromAngle(angleOf(sub(toward, origin)), size));
};
