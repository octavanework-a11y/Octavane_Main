const STORAGE_KEY = 'octavane:theme';
const THEME_COLORS = {
  light: '#f6f2ea',
  dark: '#111213',
};

function normalizeTheme(value) {
  return value === 'dark' ? 'dark' : 'light';
}

export function getTheme() {
  return normalizeTheme(document.documentElement.dataset.theme);
}

function syncToggleButtons(theme) {
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  document.querySelectorAll('.theme-toggle').forEach((button) => {
    button.setAttribute('aria-pressed', String(isDark));
    button.setAttribute('aria-label', label);
    button.title = label;
  });
}

export function applyTheme(theme, { persist = true } = {}) {
  const next = normalizeTheme(theme);
  const root = document.documentElement;
  root.dataset.theme = next;

  const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  if (colorSchemeMeta) colorSchemeMeta.content = next;

  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) themeColorMeta.content = THEME_COLORS[next];

  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage may be blocked in restricted browser contexts.
    }
  }

  syncToggleButtons(next);
  window.dispatchEvent(new CustomEvent('octavane:theme-change', { detail: { theme: next } }));
}

export function toggleTheme() {
  applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
}

function initThemeToggle() {
  const current = getTheme();
  applyTheme(current, { persist: false });

  document.querySelectorAll('.theme-toggle').forEach((button) => {
    button.addEventListener('click', toggleTheme);
  });

  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return;
    applyTheme(normalizeTheme(event.newValue), { persist: false });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initThemeToggle, { once: true });
} else {
  initThemeToggle();
}
