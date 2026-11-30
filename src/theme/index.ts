import { palette, radius, spacing, statusTone, typeScale, fontFamily, layout, motion } from './tokens';

export const theme = {
  colors: palette,
  space: spacing,
  radius,
  type: typeScale,
  font: fontFamily,
  layout,
  motion,
  tone: statusTone,
};

export * from './tokens';
export type { StatusTone } from './tokens';
