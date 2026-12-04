import { createContext, useContext, useMemo, type CSSProperties, type ReactNode } from "react";
import { ConfigProvider, type ThemeConfig } from "antd";
import type { Density } from "../tokens";
import { cx } from "../utils/cx";
import { createAntdTheme } from "./antd-theme";
import { createThemeVars, resolveBrand, type Brand, type CssVars, type ThemeOptions } from "./brand";

export interface ZnodeTheme {
  brand: Brand;
  density: Density;
  vars: CssVars;
  /** Hint lines under fields are drawn (the Admin's Show Hints); when false they stay for screen readers only. */
  showHints: boolean;
}

const defaultBrand = resolveBrand();
const ThemeContext = createContext<ZnodeTheme>({
  brand: defaultBrand,
  density: "compact",
  vars: createThemeVars(),
  showHints: true,
});

/** The theme in use: brand, density, the CSS variables and the hints setting. */
export const useZnodeTheme = () => useContext(ThemeContext);

export interface ZnodeThemeProviderProps extends ThemeOptions {
  density?: Density;
  showHints?: boolean;
  /** Wrap the children in an antd ConfigProvider with the matching theme (default true). Nested providers merge with a parent one. */
  withAntd?: boolean;
  /** Extra antd theme merged over the generated one (component tokens, algorithm). */
  antdTheme?: ThemeConfig;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/**
 * Gives everything inside the Znode look: the `--znc-*` variables on a `.znc-root` wrapper and, unless `withAntd` is false, an antd
 * ConfigProvider with the same brand and density. The Admin passes nothing (Znode Blue); another app passes its own brand, colours and font.
 */
export function ZnodeThemeProvider({
  brand,
  colors,
  navBackground,
  fontFamily,
  density = "compact",
  showHints = true,
  withAntd = true,
  antdTheme,
  className,
  style,
  children,
}: ZnodeThemeProviderProps) {
  // The options are compared by value, so an inline object does not rebuild the theme on every render.
  const key = JSON.stringify({ brand, colors, navBackground, fontFamily });
  const options = useMemo(() => JSON.parse(key) as ThemeOptions, [key]);
  const value = useMemo<ZnodeTheme>(
    () => ({ brand: resolveBrand(options.brand), density, vars: createThemeVars(options), showHints }),
    [options, density, showHints],
  );
  const config = useMemo<ThemeConfig>(() => {
    const base = createAntdTheme({ ...options, density });
    if (!antdTheme) return base;
    return {
      ...base,
      ...antdTheme,
      token: { ...base.token, ...antdTheme.token },
      components: { ...base.components, ...antdTheme.components },
    };
  }, [options, density, antdTheme]);

  const root = (
    <div className={cx("znc-root", className)} data-density={density} style={{ ...value.vars, ...style } as CSSProperties}>
      {children}
    </div>
  );
  return <ThemeContext.Provider value={value}>{withAntd ? <ConfigProvider theme={config}>{root}</ConfigProvider> : root}</ThemeContext.Provider>;
}
