export type Theme = 'day' | 'night';

export const THEME_EVENT = 'themechange';

export const currentTheme = (): Theme =>
  document.documentElement.dataset.theme === 'night' ? 'night' : 'day';

/** Applies and persists a theme, then notifies listeners such as the 3D island. */
export const applyTheme = (theme: Theme): void => {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // Storage can be blocked (private mode); the theme still applies for this visit.
  }
  document.dispatchEvent(new CustomEvent<Theme>(THEME_EVENT, { detail: theme }));
};
