"use client";
import { createContext, useContext, useEffect, useSyncExternalStore } from 'react';
type Theme = 'dark' | 'light' | 'system';
interface ThemeContextType { theme: Theme; resolved: 'dark' | 'light'; setTheme: (theme: Theme) => void; toggle: () => void; }
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
let fallback: Theme = 'light';
function getSnapshot() {
  let theme: Theme = fallback;
  try { const value = localStorage.getItem('nkaqua-theme'); if (value === 'dark' || value === 'light' || value === 'system') theme = value; } catch {}
  const resolved = theme === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : theme;
  return `${theme}:${resolved}`;
}
function subscribe(listener: () => void) {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  window.addEventListener('storage', listener);
  window.addEventListener('nkaqua-theme-change', listener);
  media.addEventListener('change', listener);
  return () => { window.removeEventListener('storage', listener); window.removeEventListener('nkaqua-theme-change', listener); media.removeEventListener('change', listener); };
}
function setTheme(theme: Theme) {
  fallback = theme;
  try { localStorage.setItem('nkaqua-theme', theme); } catch {}
  window.dispatchEvent(new Event('nkaqua-theme-change'));
}
export function ThemeProvider({children}: {children: React.ReactNode}) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => 'light:light');
  const [theme, resolved] = snapshot.split(':') as [Theme, 'light'|'dark'];
  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolved === 'dark');
    document.documentElement.classList.toggle('light', resolved === 'light');
  }, [resolved]);
  return <ThemeContext.Provider value={{theme, resolved, setTheme, toggle: () => setTheme(resolved === 'dark' ? 'light' : 'dark')}}>{children}</ThemeContext.Provider>;
}
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be inside ThemeProvider');
  return context;
}
