export const canvasOf = (width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(4, Math.round(width));
  canvas.height = Math.max(4, Math.round(height));
  return [
    canvas,
    canvas.getContext("2d", { willReadFrequently: true })!,
  ] as const;
};

const channels = (color: string) => {
  const value = parseInt(color.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255] as const;
};

export const shade = (color: string, amount: number, alpha = 1) => {
  const [r, g, b] = channels(color).map((channel) =>
    Math.max(0, Math.min(255, channel + amount)),
  );
  return `rgb(${r} ${g} ${b} / ${alpha})`;
};

export const seeded = (seed: number) => {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
};
