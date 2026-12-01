export const themeBootstrap = `(() => {
  let theme = 'dark';
  try {
    const saved = localStorage.getItem('site-theme');
    if (saved === 'light' || saved === 'dark') theme = saved;
    else localStorage.setItem('site-theme', theme);
  } catch {}
  document.documentElement.dataset.theme = theme;
})();`;
