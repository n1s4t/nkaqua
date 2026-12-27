export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export const THEME_KEY = 'nkaqua-theme';
export function normalizeTheme(value: string | null): ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system' ? value : 'system';
}
export function resolveTheme(preference: ThemePreference, systemDark: boolean): ResolvedTheme {
  return preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;
}
// Synchronous static bootstrap runs before hydration and before the body paints.
export const themeBootstrap = `(() => {
  let theme = 'system';
  try {
    const saved = localStorage.getItem('nkaqua-theme');
    if (saved === 'dark' || saved === 'light' || saved === 'system') theme = saved;
  } catch {}
  const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
})();`;
