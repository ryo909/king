import './style.css';
import './themes/dark-royal.css';
import './themes/la-reine.css';
import { themeManager } from './themes/theme-manager';
import { initConverterUI } from './ui/converter-ui';

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
  // Listen for theme changes to re-inject UI
  themeManager.onThemeChange(() => {
    initConverterUI();
  });

  // Default to Dark Royal or load from local storage (TODO)
  themeManager.setTheme('dark-royal');
});
