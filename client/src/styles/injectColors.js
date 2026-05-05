import colors from './colors';

export const injectColors = () => {
  const root = document.documentElement;

  root.style.setProperty('--color-primary',    colors.primary);
  root.style.setProperty('--color-secondary',  colors.secondary);
  root.style.setProperty('--color-background', colors.background);
  root.style.setProperty('--color-text',       colors.text);
  root.style.setProperty('--color-highlight',  colors.highlight);

  root.style.setProperty('--color-success',    colors.success);
  root.style.setProperty('--color-error',      colors.error);
  root.style.setProperty('--color-warning',    colors.warning);
  root.style.setProperty('--color-info',       colors.info);

  root.style.setProperty('--color-white',      colors.white);
  root.style.setProperty('--color-border',     colors.border);
  root.style.setProperty('--color-muted',      colors.muted);
  root.style.setProperty('--color-subtle',     colors.subtle);

  root.style.setProperty('--color-primary-light',
    colors.primary + '15');
  root.style.setProperty('--color-highlight-light',
    colors.highlight + '20');
  root.style.setProperty('--color-secondary-light',
    colors.secondary + '20');
};