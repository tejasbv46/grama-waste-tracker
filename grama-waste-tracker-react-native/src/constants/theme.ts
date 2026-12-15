import { CollectionStatus } from '@/types/domain';

export interface AppTheme {
  isDark: boolean;
  colors: {
    canvas: string;
    surface: string;
    surfaceSubtle: string;
    border: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    primary: string;
    primarySoft: string;
    primaryOn: string;
    success: string;
    successSoft: string;
    warning: string;
    warningSoft: string;
    info: string;
    infoSoft: string;
    danger: string;
    dangerSoft: string;
    tabBar: string;
  };
}

export const lightTheme: AppTheme = {
  isDark: false,
  colors: {
    canvas: '#F7FAF8',
    surface: '#FFFFFF',
    surfaceSubtle: '#EEF4F0',
    border: '#DCE7E0',
    textPrimary: '#13231B',
    textSecondary: '#475E52',
    textMuted: '#6D8176',
    primary: '#1B7A4B',
    primarySoft: '#E5F4EC',
    primaryOn: '#FFFFFF',
    success: '#15803D',
    successSoft: '#DCFCE7',
    warning: '#B45309',
    warningSoft: '#FEF3C7',
    info: '#1D4ED8',
    infoSoft: '#DBEAFE',
    danger: '#C62828',
    dangerSoft: '#FEE2E2',
    tabBar: '#FFFFFF',
  },
};

export const darkTheme: AppTheme = {
  isDark: true,
  colors: {
    canvas: '#0E1713',
    surface: '#16221C',
    surfaceSubtle: '#1E2E26',
    border: '#273A30',
    textPrimary: '#ECF3EF',
    textSecondary: '#A8BCB1',
    textMuted: '#7E9689',
    primary: '#34D399',
    primarySoft: '#123628',
    primaryOn: '#0A2117',
    success: '#4ADE80',
    successSoft: '#133522',
    warning: '#FBBF24',
    warningSoft: '#3B2B10',
    info: '#60A5FA',
    infoSoft: '#152A47',
    danger: '#F87171',
    dangerSoft: '#3F171A',
    tabBar: '#121D18',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
} as const;

export function getStatusPalette(
  status: CollectionStatus,
  theme: AppTheme
): { color: string; bg: string; icon: 'time-outline' | 'person-outline' | 'construct-outline' | 'checkmark-circle-outline' } {
  switch (status) {
    case 'PENDING':
      return { color: theme.colors.warning, bg: theme.colors.warningSoft, icon: 'time-outline' };
    case 'ASSIGNED':
      return { color: theme.colors.info, bg: theme.colors.infoSoft, icon: 'person-outline' };
    case 'IN_PROGRESS':
      return { color: theme.colors.primary, bg: theme.colors.primarySoft, icon: 'construct-outline' };
    case 'COMPLETED':
      return { color: theme.colors.success, bg: theme.colors.successSoft, icon: 'checkmark-circle-outline' };
  }
}
