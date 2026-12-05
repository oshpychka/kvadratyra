const KYIV_LATITUDE = 50.45;
const TILT = 23.44;
const SPRING_EQUINOX_DAY = 81;

const radians = (degrees: number) => (degrees * Math.PI) / 180;
const degrees = (value: number) => (value * 180) / Math.PI;

export const dayOfYear = (date: Date) =>
  Math.floor(
    (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
      Date.UTC(date.getFullYear(), 0, 0)) /
      86_400_000,
  );

export type SunPosition = { azimuth: number; elevation: number };

export const sunPosition = (
  hour: number,
  day: number,
  latitude = KYIV_LATITUDE,
): SunPosition => {
  const declination = radians(
    TILT * Math.sin(((2 * Math.PI) / 365) * (day - SPRING_EQUINOX_DAY)),
  );
  const hourAngle = radians(15 * (hour - 12));
  const lat = radians(latitude);
  const elevation = Math.asin(
    Math.sin(lat) * Math.sin(declination) +
      Math.cos(lat) * Math.cos(declination) * Math.cos(hourAngle),
  );
  const azimuth = Math.atan2(
    Math.sin(hourAngle),
    Math.cos(hourAngle) * Math.sin(lat) - Math.tan(declination) * Math.cos(lat),
  );
  return {
    azimuth: (degrees(azimuth) + 540) % 360,
    elevation: degrees(elevation),
  };
};

export type Daylight = {
  sun: number;
  environment: number;
  warmth: number;
  darkness: number;
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export const daylight = (elevation: number): Daylight => {
  const day = clamp01((elevation + 6) / 16);
  return {
    sun: elevation <= 0 ? 0 : 2.6 * clamp01(elevation / 15),
    environment: 0.06 + 1.94 * day * day,
    warmth: 1 - clamp01(elevation / 10),
    darkness: 1 - clamp01((elevation + 8) / 10),
  };
};
