import { useTheme } from '../context/ThemeContext';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label="Dark theme"
      onClick={toggleTheme}
      className="theme-toggle"
      aria-pressed={theme === 'dark'}
    >
      {theme === 'light' ? 'Dark mode' : 'Light mode'}
    </button>
  );
}
