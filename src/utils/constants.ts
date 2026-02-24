export const COLORS = {
  primary: '#1a73e8',
  primaryDark: '#1557b0',
  primaryLight: '#e8f0fe',
  secondary: '#34a853',
  warning: '#fbbc04',
  error: '#ea4335',
  background: '#f8f9fa',
  surface: '#ffffff',
  text: '#202124',
  textSecondary: '#5f6368',
  textLight: '#9aa0a6',
  border: '#dadce0',
  divider: '#e8eaed',
  overlay: 'rgba(0, 0, 0, 0.5)',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const FONT_SIZE = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
};

export const STATUS_COLORS: Record<string, string> = {
  new: '#9aa0a6',
  learning: '#fbbc04',
  review: '#1a73e8',
  mastered: '#34a853',
};

export const STATUS_LABELS: Record<string, string> = {
  new: '새 단어',
  learning: '학습 중',
  review: '복습',
  mastered: '완료',
};
