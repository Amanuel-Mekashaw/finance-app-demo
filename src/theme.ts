import {useColorScheme} from 'react-native';

const light = {
  isDark: false,
  colors: {
    background: '#F6F4F0',
    surface: '#FFFFFF',
    surfaceAlt: '#EFEAE2',
    textPrimary: '#1B1B1B',
    textSecondary: '#4B4B4B',
    accent: '#1F6FEB',
    accentSoft: '#D6E4FF',
    success: '#1E7F5F',
    warning: '#B7791F',
    danger: '#B42318',
    border: '#D7D1C7',
    chartA: '#1F6FEB',
    chartB: '#2F855A',
    chartC: '#D97706',
    chartD: '#7C3AED',
  },
  typography: {
    display: 'serif',
    ui: 'sans-serif-medium',
    mono: 'monospace',
  },
};

const dark = {
  isDark: true,
  colors: {
    background: '#0F1115',
    surface: '#161922',
    surfaceAlt: '#1D2230',
    textPrimary: '#F0F1F5',
    textSecondary: '#B7BCC9',
    accent: '#7CC4FF',
    accentSoft: '#1A2A3F',
    success: '#4FD1A5',
    warning: '#F6AD55',
    danger: '#F97066',
    border: '#2C313E',
    chartA: '#7CC4FF',
    chartB: '#4FD1A5',
    chartC: '#F6AD55',
    chartD: '#A78BFA',
  },
  typography: {
    display: 'serif',
    ui: 'sans-serif-medium',
    mono: 'monospace',
  },
};

export type AppTheme = typeof light;

export function useAppTheme(): AppTheme {
  const scheme = useColorScheme();
  return scheme === 'dark' ? dark : light;
}
