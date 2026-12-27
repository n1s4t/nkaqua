"use client";
import { createContext, useContext, useEffect, useSyncExternalStore } from 'react';
import { normalizeTheme, resolveTheme, THEME_KEY, type ThemePreference, type ResolvedTheme } from '@/lib/theme';

interface ThemeContextType {
  theme: ThemePreference;
  resolved: ResolvedTheme;
  setTheme: (theme: ThemePreference) => void;
  toggle: () => void;
}
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
const MEDIA_QUERY = '(prefers-color-scheme: dark)';
const CHANGE_EVENT = 'nkaqua-theme-change';
let fallback: ThemePreference = 'system';
let memoryOnly = false;

function getPreference(): ThemePreference {
  if (memoryOnly) return fallback;
  try { return normalizeTheme(localStorage.getItem(THEME_KEY)); }
  catch { return fallback; }
}
function getResolved(theme: ThemePreference) {
  return resolveTheme(theme, window.matchMedia(MEDIA_QUERY).matches);
}
function applyTheme(theme: ResolvedTheme) {
  document.documentElement.dataset.theme = theme;
}
function getSnapshot() {
  const theme = getPreference();
  return `${theme}:${getResolved(theme)}`;
}
function subscribe(listener: () => void) {
  const media = window.matchMedia(MEDIA_QUERY);
  const synchronize = () => { applyTheme(getResolved(getPreference())); listener(); };
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_KEY || event.key === null) {
      memoryOnly = false;
      synchronize();
    }
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(CHANGE_EVENT, listener);
  media.addEventListener('change', synchronize);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(CHANGE_EVENT, listener);
    media.removeEventListener('change', synchronize);
  };
}
function setTheme(theme: ThemePreference) {
  fallback = theme;
  try { localStorage.setItem(THEME_KEY, theme); memoryOnly = false; } catch { memoryOnly = true; }
  applyTheme(getResolved(theme));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => 'system:light');
  const [theme, resolved] = snapshot.split(':') as [ThemePreference, ResolvedTheme];
  useEffect(() => { applyTheme(getResolved(getPreference())); }, [resolved]);
  return <ThemeContext.Provider value={{ theme, resolved, setTheme, toggle: () => setTheme(getResolved(getPreference()) === 'dark' ? 'light' : 'dark') }}>{children}</ThemeContext.Provider>;
}
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be inside ThemeProvider');
  return context;
}
