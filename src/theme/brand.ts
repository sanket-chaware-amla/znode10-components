import { tokens, colorVar, type ColorToken } from "../tokens";
import { contrastRatio, darken, isHex, readableOn, tint } from "./color";

/** The three brand colours (the Admin's "Theme Colors"): Primary fills, Secondary outlines, Tertiary links and text buttons. */
export interface Brand {
  primary: string;
  secondary: string;
  tertiary: string;
}

/** Znode Blue, the Admin's default brand. */
export const DEFAULT_BRAND: Brand = { ...tokens.brand };

/** CSS custom properties, typed so they can go into a `style` attribute. */
export type CssVars = Record<`--${string}`, string>;

export interface ThemeOptions {
  /** Brand colours; a value that is not #rrggbb keeps the default. */
  brand?: Partial<Brand>;
  /** Overrides of single colour tokens (for example `pageBackground`). */
  colors?: Partial<Record<ColorToken, string>>;
  /** The shell's dark background. Default: a very dark shade of Primary, as in the Admin. */
  navBackground?: string;
  /** The font stack. Default: IBM Plex Sans, as in the Admin. */
  fontFamily?: string;
}

/** The brand with every invalid value replaced by the default. */
export function resolveBrand(brand?: Partial<Brand>): Brand {
  const pick = (value: string | undefined, fallback: string) => (isHex(value) ? value.toLowerCase() : fallback);
  return {
    primary: pick(brand?.primary, DEFAULT_BRAND.primary),
    secondary: pick(brand?.secondary, DEFAULT_BRAND.secondary),
    tertiary: pick(brand?.tertiary, DEFAULT_BRAND.tertiary),
  };
}

/** Secondary button text: 25% darker than the Secondary outline. */
export const secondaryText = (b: Brand) => darken(b.secondary, 0.25);
/** Links on a tinted or grey background: 12% darker than Tertiary. */
export const tertiaryStrong = (b: Brand) => darken(b.tertiary, 0.12);
/** Text in the Primary family, 4.5:1 or more on its own light tint. */
export const primaryText = (b: Brand) => readableOn(b.primary, tint(b.primary, 0.12));

/** A focus ring colour: the colour itself when it is 3:1 or more on white, else darkened until it is (WCAG 2.2 non-text contrast). */
export function focusRingColor(hex: string): string {
  let ring = hex;
  for (let i = 0; i < 40 && contrastRatio(ring, tokens.color.surface) < 3; i++) ring = darken(ring, 0.05);
  return ring;
}

/** A light tint of `base` with readable `text` on it (status pills in the brand colours). */
function pill(base: string, text: string) {
  const background = tint(base, 0.12);
  return { background, text: readableOn(text, background) };
}

/**
 * Every `--znc-*` variable for a theme: the colour tokens, then the brand set (ported from the Admin's userThemeVars).
 * ZnodeThemeProvider puts these on its wrapper; DialogFrame repeats them inside its portal.
 */
export function createThemeVars(options: ThemeOptions = {}): CssVars {
  const b = resolveBrand(options.brand);
  const vars: CssVars = {};
  for (const [name, value] of Object.entries({ ...tokens.color, ...options.colors })) {
    if (isHex(value)) vars[colorVar(name as ColorToken) as `--${string}`] = value;
  }
  const primaryPill = pill(b.primary, tertiaryStrong(b));
  const navBackground = isHex(options.navBackground) ? options.navBackground : darken(b.primary, 0.72);
  Object.assign(vars, {
    "--znc-font-family": options.fontFamily ?? tokens.font.family,
    "--znc-primary": b.primary,
    "--znc-primary-hover": darken(b.primary, 0.1),
    "--znc-secondary": b.secondary,
    "--znc-tertiary": b.tertiary,
    "--znc-primary-text": primaryText(b),
    "--znc-secondary-text": secondaryText(b),
    "--znc-tertiary-strong": tertiaryStrong(b),
    "--znc-focus-ring": focusRingColor(b.primary),
    "--znc-nav-bg": navBackground,
    // A custom shell background gets its hover/active shade by mixing in a little white (the Admin's #1c2226 -> #2b3439 step).
    "--znc-nav-active": isHex(options.navBackground) ? tint(navBackground, 0.92) : darken(b.primary, 0.58),
    "--znc-nav-accent": tint(b.primary, 0.55),
    "--znc-soft-bg": tint(b.primary, 0.12),
    "--znc-soft-text": tertiaryStrong(b),
    "--znc-pill-bg": primaryPill.background,
    "--znc-pill-text": primaryPill.text,
    "--znc-secondary-pill-bg": pill(b.secondary, secondaryText(b)).background,
    "--znc-secondary-pill-text": pill(b.secondary, secondaryText(b)).text,
    "--znc-tertiary-pill-bg": pill(b.tertiary, tertiaryStrong(b)).background,
    "--znc-tertiary-pill-text": pill(b.tertiary, tertiaryStrong(b)).text,
    "--znc-info-bg": primaryPill.background,
    "--znc-info-text": primaryText(b),
  } satisfies CssVars);
  return vars;
}
