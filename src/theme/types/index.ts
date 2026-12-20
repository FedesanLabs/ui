export type ColorMode = 'light' | 'dark' | 'system';
export type ResolvedColorMode = 'light' | 'dark';

export interface FeedbackTokens {
  readonly main: string;
  /** Content color with AA contrast on main. */
  readonly onMain: string;
  readonly text: string;
  readonly background: string;
  readonly border: string;
}

export interface ColorTokens {
  readonly primary: string;
  readonly onPrimary: string;
  readonly primaryHover: string;
  readonly primaryActive: string;
  readonly secondary: string;
  readonly onSecondary: string;
  readonly secondaryHover: string;
  readonly secondaryActive: string;
  readonly background: string;
  readonly surface: string;
  readonly surfaceElevated: string;
  readonly surfaceMuted: string;
  readonly overlay: string;
  readonly textPrimary: string;
  readonly textSecondary: string;
  readonly textMuted: string;
  readonly textDisabled: string;
  readonly textInverse: string;
  readonly border: string;
  readonly borderStrong: string;
  readonly borderDisabled: string;
  readonly focusRing: string;
  readonly disabledBackground: string;
  readonly success: FeedbackTokens;
  readonly warning: FeedbackTokens;
  readonly error: FeedbackTokens;
  readonly info: FeedbackTokens;
}

export interface TypographyRole {
  readonly fontSize: string;
  readonly fontWeight: number;
  readonly lineHeight: number;
  readonly letterSpacing: string;
}

export interface TypographyTokens {
  readonly fontFamily: string;
  readonly headingFontFamily: string;
  readonly monoFontFamily: string;
  readonly fontSize: Readonly<
    Record<'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl', string>
  >;
  readonly fontWeight: Readonly<
    Record<'regular' | 'medium' | 'semibold' | 'bold', number>
  >;
  readonly lineHeight: Readonly<Record<'tight' | 'normal' | 'relaxed', number>>;
  readonly letterSpacing: Readonly<Record<'tight' | 'normal' | 'wide', string>>;
  readonly roles: Readonly<
    Record<'display' | 'heading' | 'body' | 'label' | 'caption', TypographyRole>
  >;
}

export type SpacingTokens = Readonly<
  Record<0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12 | 16 | 20 | 24, string>
>;
export interface SizingTokens {
  readonly control: Readonly<Record<'sm' | 'md' | 'lg', string>>;
  readonly icon: Readonly<Record<'sm' | 'md' | 'lg', string>>;
  readonly touchTarget: string;
}
export type RadiusTokens = Readonly<
  Record<'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full', string>
>;
export type BorderTokens = Readonly<
  Record<'none' | 'thin' | 'medium' | 'thick', string>
>;
export type ShadowTokens = Readonly<
  Record<'none' | 'sm' | 'md' | 'lg', string>
>;
export type BreakpointTokens = Readonly<
  Record<'mobile' | 'tablet' | 'notebook' | 'wide', string>
>;
export interface MotionTokens {
  readonly duration: Readonly<
    Record<'instant' | 'fast' | 'normal' | 'slow', string>
  >;
  readonly easing: Readonly<
    Record<'standard' | 'enter' | 'exit' | 'linear', string>
  >;
  readonly defaultTransition: {
    readonly duration: string;
    readonly easing: string;
  };
}
export type ZIndexTokens = Readonly<
  Record<
    | 'base'
    | 'sticky'
    | 'dropdown'
    | 'overlay'
    | 'modal'
    | 'popover'
    | 'tooltip'
    | 'toast',
    number
  >
>;

export interface SharedTokens {
  readonly typography: TypographyTokens;
  readonly spacing: SpacingTokens;
  readonly sizing: SizingTokens;
  readonly radius: RadiusTokens;
  readonly borderWidth: BorderTokens;
  readonly breakpoints: BreakpointTokens;
  readonly motion: MotionTokens;
  readonly zIndex: ZIndexTokens;
}

export interface SemanticTokens {
  readonly colors: ColorTokens;
  readonly shadows: ShadowTokens;
}

/** A complete theme definition has shared tokens and two complete mode variants. */
export interface ThemeDefinition extends SharedTokens {
  readonly light: SemanticTokens;
  readonly dark: SemanticTokens;
}

/** Runtime theme received by styled-components; no optional token values. */
export interface Theme extends SharedTokens, SemanticTokens {
  readonly mode: ResolvedColorMode;
}

export type DeepPartial<T> = {
  readonly [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};
export type ThemeOverrides = DeepPartial<ThemeDefinition>;

export interface ColorModeContextValue {
  readonly mode: ColorMode;
  readonly resolvedMode: ResolvedColorMode;
  readonly setMode: (mode: ColorMode) => void;
}
