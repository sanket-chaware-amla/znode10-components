import { theme, type ThemeConfig } from "antd";
import { tokens, type Density } from "../tokens";
import { darken, tint } from "./color";
import { primaryText, resolveBrand, secondaryText, tertiaryStrong, type ThemeOptions } from "./brand";

export interface AntdThemeOptions extends ThemeOptions {
  /** Compact (40 px rows, 32 px controls) is the Admin default. */
  density?: Density;
}

/**
 * Ant Design theme with the Znode tokens and brand: the Admin's antdTheme (sizes, text, borders, table) merged with its
 * userThemeConfig (brand colours on buttons, links, tabs and alerts). Works with antd 5 and 6.
 */
export function createAntdTheme(options: AntdThemeOptions = {}): ThemeConfig {
  const density = options.density ?? "compact";
  const grid = tokens.density[density];
  const c = { ...tokens.color, ...options.colors };
  const b = resolveBrand(options.brand);
  const font = options.fontFamily ?? tokens.font.family;
  const cellPaddingBlock = (grid.rowHeight - grid.tableLineHeight) / 2;
  const control = { controlHeight: grid.controlHeight, fontSize: tokens.font.size.body };
  const brandTint = tint(b.primary, 0.09);
  const brandBorder = tint(b.primary, 0.35);

  return {
    algorithm: density === "compact" ? [theme.defaultAlgorithm, theme.compactAlgorithm] : theme.defaultAlgorithm,
    token: {
      colorPrimary: b.primary,
      colorPrimaryHover: darken(b.primary, 0.1),
      colorPrimaryActive: darken(b.primary, 0.18),
      colorLink: b.tertiary,
      colorLinkHover: darken(b.tertiary, 0.15),
      colorLinkActive: darken(b.tertiary, 0.25),
      colorSuccess: primaryText(b),
      colorSuccessBg: brandTint,
      colorSuccessBorder: brandBorder,
      colorInfo: b.primary,
      colorInfoBg: brandTint,
      colorInfoBorder: brandBorder,
      colorWarning: tertiaryStrong(b),
      colorWarningBg: brandTint,
      colorWarningBorder: brandBorder,
      colorError: c.danger,
      colorErrorBg: c.dangerBackground,
      colorText: c.text,
      colorTextSecondary: c.textSecondary,
      colorTextTertiary: c.textMuted,
      // Ant's placeholder grey is 1.83:1 on white; the muted text colour reads (WCAG AA).
      colorTextPlaceholder: c.textMuted,
      colorBorder: c.border,
      colorBorderSecondary: c.borderSubtle,
      colorBgLayout: c.pageBackground,
      colorBgContainer: c.surface,
      fontFamily: font,
      fontSize: tokens.font.size.body,
      borderRadius: tokens.shape.radiusControl,
      borderRadiusLG: tokens.shape.radiusCard,
      boxShadow: "none",
      boxShadowSecondary: tokens.shape.shadowFloating,
    },
    components: {
      Layout: { siderBg: c.navBackground, headerBg: c.surface, bodyBg: c.pageBackground },
      Select: control,
      Input: control,
      InputNumber: control,
      DatePicker: control,
      Segmented: { ...control, itemSelectedBg: b.primary, itemSelectedColor: c.onPrimary },
      Button: {
        ...control,
        primaryShadow: "none",
        defaultShadow: "none",
        fontWeight: tokens.font.weight.semibold,
        defaultBorderColor: b.secondary,
        defaultColor: secondaryText(b),
        defaultHoverBorderColor: b.secondary,
        defaultHoverColor: secondaryText(b),
        defaultActiveBorderColor: darken(b.secondary, 0.15),
        defaultActiveColor: darken(b.secondary, 0.15),
      },
      Switch: { colorTextQuaternary: c.switchOff, colorTextTertiary: c.switchOffHover },
      Radio: { radioSize: 20, dotSize: 10 },
      Tabs: {
        titleFontSize: tokens.font.size.body,
        itemSelectedColor: tertiaryStrong(b),
        itemHoverColor: tertiaryStrong(b),
        itemActiveColor: tertiaryStrong(b),
        inkBarColor: b.primary,
      },
      Alert: { defaultPadding: "10px 14px" },
      Table: {
        headerBg: c.pageBackground,
        headerColor: c.textMuted,
        rowSelectedBg: c.neutralFill,
        rowSelectedHoverBg: c.neutralFill,
        cellPaddingBlock,
        cellPaddingInline: grid.cellPaddingInline,
        cellPaddingBlockMD: cellPaddingBlock,
        cellPaddingInlineMD: grid.cellPaddingInline,
        cellPaddingBlockSM: cellPaddingBlock,
        cellPaddingInlineSM: grid.cellPaddingInline,
        cellFontSize: grid.tableFont,
        cellFontSizeMD: grid.tableFont,
        cellFontSizeSM: grid.tableFont,
      },
    },
  };
}
