// Static, synchronous bootstrap prevents a flash of the wrong theme before hydration.
export const themeBootstrap = `(() => {
  let theme = 'light';
  try {
    const saved = localStorage.getItem('nkaqua-theme');
    if (saved === 'dark' || saved === 'light' || saved === 'system') theme = saved;
  } catch {}
  const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.classList.toggle('light', !dark);
})();`;
