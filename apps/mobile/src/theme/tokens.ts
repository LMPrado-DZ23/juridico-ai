export const colors = {
  background: '#F7F8FA',
  surface: '#FFFFFF',
  surfaceAccent: '#E8F0F7',
  foreground: '#14202B',
  muted: '#5E6B75',
  border: '#D7DEE5',
  primary: '#165A7A',
  onPrimary: '#FFFFFF',
  success: '#1D7045',
  warning: '#9A5B00',
  danger: '#A33A35',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const typography = {
  eyebrow: { fontSize: 11, letterSpacing: 1.2, fontWeight: '700' as const },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700' as const },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '700' as const },
  body: { fontSize: 16, lineHeight: 24 },
  caption: { fontSize: 13, lineHeight: 18 },
} as const;
