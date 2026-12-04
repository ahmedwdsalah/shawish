import { Platform } from 'react-native';

/**
 * Spotify-derived design system. Canvas is pure black, surfaces step up through
 * #121212 / #1f1f1f, the single accent is #1ed760 and the only "button" colour is
 * white. Radii are strict: 2px small, 6px content, 9999px actions.
 */
export const palette = {
  ink: '#000000',
  inkRaised: '#0A0A0A',
  surface: '#121212',
  surfaceRaised: '#1F1F1F',
  surfaceSunken: '#0A0A0A',
  input: '#1F1F1F',
  border: '#333333',
  borderStrong: '#535353',
  borderFocus: '#1ED760',
  text: '#FFFFFF',
  textMuted: '#B3B3B3',
  textFaint: '#73777C',
  textInverse: '#000000',
  brand: '#1ED760',
  brandBright: '#3BE477',
  brandPressed: '#1AB954',
  brandInk: '#000000',
  brandWash: 'rgba(30, 215, 96, 0.12)',
  navy: '#121212',
  navyWash: 'rgba(18, 18, 18, 0.6)',
  blue: '#509BF5',
  blueWash: 'rgba(80, 155, 245, 0.14)',
  violet: '#AF2896',
  violetWash: 'rgba(175, 40, 150, 0.16)',
  teal: '#C5C5C5',
  tealWash: 'rgba(197, 197, 197, 0.12)',
  green: '#1ED760',
  greenWash: 'rgba(30, 215, 96, 0.12)',
  red: '#B85850',
  redWash: 'rgba(184, 88, 80, 0.18)',
  slate: '#73777C',
  slateWash: 'rgba(115, 119, 124, 0.14)',
  overlay: 'rgba(0, 0, 0, 0.72)',
  transparent: 'transparent',
} as const;

export type Palette = { [K in keyof typeof palette]: string };

export const lightPalette: Palette = {
  ...palette,
  ink: '#FFFFFF', inkRaised: '#FFFFFF', surface: '#F3F4F4', surfaceRaised: '#E8EBE9',
  surfaceSunken: '#E7EAE8', input: '#F2F4F3', border: '#DDE2DF', borderStrong: '#B9C1BC',
  borderFocus: '#087D4B', text: '#17201B', textMuted: '#536059', textFaint: '#69766E',
  textInverse: '#FFFFFF', brand: '#087D4B', brandBright: '#087D4B', brandPressed: '#05663D',
  brandInk: '#FFFFFF', brandWash: 'rgba(8,125,75,0.12)', navy: '#E8EBE9',
  navyWash: 'rgba(232,235,233,0.85)', blue: '#1C5FAE', blueWash: 'rgba(28,95,174,0.12)',
  violet: '#87318B', violetWash: 'rgba(135,49,139,0.12)', teal: '#4E6258',
  tealWash: 'rgba(78,98,88,0.12)', green: '#087D4B', greenWash: 'rgba(8,125,75,0.12)',
  red: '#A13631', redWash: 'rgba(161,54,49,0.12)', slate: '#66726B',
  slateWash: 'rgba(102,114,107,0.12)', overlay: 'rgba(0,0,0,0.50)',
};

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  '3xl': 24,
  '4xl': 32,
  '5xl': 40,
  '6xl': 48,
} as const;

export const radius = {
  xs: 2,
  sm: 2,
  md: 6,
  lg: 6,
  xl: 16,
  '2xl': 24,
  pill: 999,
} as const;

const SYSTEM = Platform.OS === 'ios' ? 'System' : Platform.OS === 'android' ? 'sans-serif' : 'system-ui';

export const fontFamily = {
  regular: SYSTEM,
  medium: SYSTEM,
  semibold: SYSTEM,
  bold: SYSTEM,
  extrabold: SYSTEM,
} as const;

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '700',
} as const;

export const typeScale = {
  display: { size: 24, lineHeight: 29, family: fontFamily.bold, weight: fontWeight.bold },
  title: { size: 20, lineHeight: 26, family: fontFamily.bold, weight: fontWeight.bold },
  heading: { size: 17, lineHeight: 22, family: fontFamily.bold, weight: fontWeight.bold },
  subheading: { size: 15, lineHeight: 20, family: fontFamily.semibold, weight: fontWeight.semibold },
  body: { size: 14, lineHeight: 20, family: fontFamily.regular, weight: fontWeight.regular },
  bodyMedium: { size: 14, lineHeight: 20, family: fontFamily.semibold, weight: fontWeight.semibold },
  label: { size: 12, lineHeight: 16, family: fontFamily.semibold, weight: fontWeight.semibold },
  caption: { size: 12, lineHeight: 16, family: fontFamily.regular, weight: fontWeight.regular },
  micro: { size: 11, lineHeight: 14, family: fontFamily.semibold, weight: fontWeight.semibold },
  mono: { size: 13, lineHeight: 18, family: fontFamily.semibold, weight: fontWeight.semibold },
} as const;

export type TypeToken = keyof typeof typeScale;

export const layout = {
  screenPadding: 16,
  rowMinHeight: 52,
  controlHeight: 40,
  controlHeightSm: 34,
  iconSm: 16,
  iconMd: 20,
  iconLg: 24,
  tabBarHeight: 84,
  tabBarClearance: 92,
  headerHeight: 48,
  hairline: 1,
} as const;

export const motion = {
  fast: 140,
  base: 220,
  slow: 320,
} as const;

export const elevation = {
  overlay: { shadowColor: '#000000', shadowOpacity: 0.5, shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 12 },
} as const;

export const makeStatusTone = (palette: Palette) => ({
  neutral: { fg: palette.slate, bg: palette.slateWash },
  info: { fg: palette.blue, bg: palette.blueWash },
  brand: { fg: palette.brand, bg: palette.brandWash },
  accent: { fg: palette.violet, bg: palette.violetWash },
  teal: { fg: palette.teal, bg: palette.tealWash },
  success: { fg: palette.green, bg: palette.greenWash },
  danger: { fg: palette.red, bg: palette.redWash },
});

export const statusTone = makeStatusTone(palette);

export type StatusTone = keyof typeof statusTone;
