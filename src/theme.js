import { useEffect, useState } from 'react';

// The page's colors live in CSS variables (src/index.css). React Bits
// components need hex values instead, so these mirror those variables exactly.
export const THEME_COLORS = {
  light: {
    background: '#e8edf2',
    surface: '#f6f8fa',
    text: '#14213d',
    muted: '#4d5b73',
    border: '#c3ccd8',
    accent: '#2b4eff',
    highlight: '#f2a900'
  },
  dark: {
    background: '#0f1a30',
    surface: '#17243f',
    text: '#e8eefb',
    muted: '#a3b1cb',
    border: '#2b3a5c',
    accent: '#8fa3ff',
    highlight: '#ffc53d'
  }
};

const DARK_QUERY = '(prefers-color-scheme: dark)';

const getInitialTheme = () =>
  typeof window !== 'undefined' && window.matchMedia?.(DARK_QUERY).matches ? 'dark' : 'light';

// Tracks the OS color scheme and updates when the user switches it.
export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    const mediaQuery = window.matchMedia(DARK_QUERY);
    const handleChange = (event) => setTheme(event.matches ? 'dark' : 'light');

    handleChange(mediaQuery);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return { theme, colors: THEME_COLORS[theme] };
}
