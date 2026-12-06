export const NBSP = " ";

const LOCALE = "uk-UA";

const numberFormats = new Map<number, Intl.NumberFormat>();

export const formatNumber = (value: number, maxFractionDigits = 0) => {
  let format = numberFormats.get(maxFractionDigits);
  if (!format) {
    format = new Intl.NumberFormat(LOCALE, {
      maximumFractionDigits: maxFractionDigits,
    });
    numberFormats.set(maxFractionDigits, format);
  }
  return format.format(value);
};

export const withUnit = (value: string, unit: string) =>
  `${value}${NBSP}${unit}`;

export const mmToCm = (mm: number) => mm / 10;

export const cmToMm = (cm: number) => Math.round(cm * 10);

export const formatLength = (mm: number) =>
  withUnit(formatNumber(mmToCm(mm), 1), "см");

export const formatArea = (squareMm: number) =>
  withUnit(formatNumber(squareMm / 1_000_000, 1), "м²");

export const formatPrice = (kop: number) =>
  withUnit(formatNumber(kop / 100, 2), "грн");

const timeFormat = new Intl.DateTimeFormat(LOCALE, {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const dateFormat = new Intl.DateTimeFormat(LOCALE, {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export const formatTime = (date: Date) => timeFormat.format(date);

export const formatDate = (date: Date) => dateFormat.format(date);

export const formatHour = (hours: number) => {
  const minutes = Math.round(hours * 60) % (24 * 60);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
};

export const formatDuration = (seconds: number) => {
  const total = Math.max(1, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  if (minutes === 0) return `${rest}${NBSP}с`;
  return `${minutes}${NBSP}хв ${String(rest).padStart(2, "0")}${NBSP}с`;
};
