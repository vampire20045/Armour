export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  pill: 999,
} as const;

export const font = {
  overline: 11,
  caption: 12,
  body: 14,
  bodyMedium: 15,
  title: 17,
  titleLg: 20,
  headline: 24,
  display: 28,
} as const;

export const layout = {
  screenPaddingX: space.lg,
  screenPaddingBottom: space.xxxl + 8,
  /** Scroll padding so content clears the bottom tab bar + home indicator. */
  tabBarOffset: 100,
} as const;
