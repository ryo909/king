import { darkRoyalTemplate, laReineTemplate } from './templates';

export type Theme = 'dark-royal' | 'la-reine';

type ThemeChangeListener = (theme: Theme) => void;

class ThemeManager {
    private currentTheme: Theme = 'dark-royal';
    private listeners: ThemeChangeListener[] = [];

    constructor() {
        // Initial setup if needed
    }

    public getTheme(): Theme {
        return this.currentTheme;
    }

    public setTheme(theme: Theme) {
        if (this.currentTheme === theme && document.body.classList.contains(`theme-${theme}`)) {
            return;
        }

        const root = document.getElementById('theme-root');
        if (!root) {
            console.error('Theme root element not found!');
            return;
        }

        // 1. Remove old theme class and add new one to body
        document.body.classList.remove('theme-dark-royal', 'theme-la-reine');
        document.body.classList.add(`theme-${theme}`);

        // 2. Inject HTML content
        if (theme === 'dark-royal') {
            root.innerHTML = darkRoyalTemplate;
        } else {
            root.innerHTML = laReineTemplate;
        }

        this.currentTheme = theme;
        this.notifyListeners();
    }

    public onThemeChange(listener: ThemeChangeListener) {
        this.listeners.push(listener);
    }

    private notifyListeners() {
        this.listeners.forEach(l => l(this.currentTheme));
    }

    public toggleTheme() {
        const newTheme = this.currentTheme === 'dark-royal' ? 'la-reine' : 'dark-royal';
        this.setTheme(newTheme);
    }
}

export const themeManager = new ThemeManager();
