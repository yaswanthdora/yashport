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
const STORAGE_KEY = 'theme';

const listeners = new Set();

function getStoredTheme() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === 'light' || saved === 'dark' ? saved : null;
  } catch {
    return null;
  }
}

const getDeviceTheme = () =>
  typeof window !== 'undefined' && window.matchMedia?.(DARK_QUERY).matches ? 'dark' : 'light';

const getInitialTheme = () => getStoredTheme() ?? getDeviceTheme();

let currentTheme = getInitialTheme();

function applyTheme(theme) {
  currentTheme = theme;
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = theme;
  }
}

applyTheme(currentTheme);

function setTheme(theme) {
  applyTheme(theme);
  listeners.forEach((listener) => listener(theme));
}

// Saves the user's choice and switches to the other theme.
export function toggleTheme() {
  const next = currentTheme === 'dark' ? 'light' : 'dark';
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage can be blocked; the theme still changes for this visit.
  }
  setTheme(next);
}

// Tracks the saved choice, or the OS color scheme when there is no saved choice.
export function useTheme() {
  const [theme, setThemeState] = useState(currentTheme);

  useEffect(() => {
    listeners.add(setThemeState);
    setThemeState(currentTheme);

    const mediaQuery = window.matchMedia(DARK_QUERY);
    const handleChange = (event) => {
      if (getStoredTheme()) return;
      setTheme(event.matches ? 'dark' : 'light');
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => {
      listeners.delete(setThemeState);
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  return { theme, colors: THEME_COLORS[theme], toggleTheme };
}
