'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { settingsRepository } from '@/lib/repositories/settingsRepository';

type Theme = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue>({ theme: 'light', setTheme: () => {} });

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  root.classList.toggle('dark', isDark);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('light');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    settingsRepository.get().then((s) => {
      setThemeState(s.theme);
      applyTheme(s.theme);
      setLoaded(true);
    });
  }, []);

  function setTheme(next: Theme) {
    setThemeState(next);
    applyTheme(next);
    settingsRepository.update({ theme: next });
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <div style={{ visibility: loaded ? 'visible' : 'hidden' }}>{children}</div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
