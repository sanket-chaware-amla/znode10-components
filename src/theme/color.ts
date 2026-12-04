/** Colour helpers for #rrggbb values (ported from the Admin's theme/contrast.ts and theme/userTheme.ts). */

const HEX = /^#[0-9a-f]{6}$/i;

export const isHex = (value: unknown): value is string => typeof value === "string" && HEX.test(value);

/** WCAG 2.x relative luminance. */
export function luminance(hex: string): number {
  if (!isHex(hex)) throw new Error(`Expected #rrggbb, got "${hex}"`);
  const channel = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** WCAG 2.x contrast ratio, 1 to 21. */
export function contrastRatio(foreground: string, background: string): number {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

const channels = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (c: number[]) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");

/** Mixes a colour into white: 0 = white, 1 = the colour (light tints for backgrounds). */
export const tint = (hex: string, amount: number) => toHex(channels(hex).map((v) => Math.round(255 - (255 - v) * amount)));

/** Darkens a colour by a fraction (0..1). */
export const darken = (hex: string, fraction: number) => toHex(channels(hex).map((v) => Math.round(v * (1 - fraction))));

/** Darkens `text` in 12% steps until it reaches `min` contrast on `background` (at most 12 steps). */
export function readableOn(text: string, background: string, min = 4.5): string {
  let c = text;
  for (let i = 0; i < 12 && contrastRatio(c, background) < min; i++) c = darken(c, 0.12);
  return c;
}
