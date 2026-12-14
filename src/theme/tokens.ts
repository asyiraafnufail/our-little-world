export const colors = {
  paper: '#FAF6F0',
  paperWarm: '#F3ECE1',
  card: '#FFFFFF',
  ink: '#2C2621',
  inkMuted: '#756A60',
  accent: '#B86B52',
  accentSoft: '#D9A796',
  sage: '#6E8573',
  border: '#E4D9C8',
  success: '#4F775A',
  warning: '#B8813A',
  error: '#B54B4B',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 18,
  pill: 999,
} as const;

export const typography = {
  title: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: colors.ink,
    letterSpacing: -0.3,
  },
  heading: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: colors.ink,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
    color: colors.ink,
    lineHeight: 22,
  },
  caption: {
    fontSize: 13,
    fontWeight: '400' as const,
    color: colors.inkMuted,
  },
} as const;

export const shadows = {
  polaroid: {
    shadowColor: '#2C2621',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
} as const;
