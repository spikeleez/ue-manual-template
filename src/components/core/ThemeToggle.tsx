import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

interface ThemeToggleProps {
  defaultMode: 'dark' | 'light' | 'system';
}

export default function ThemeToggle({ defaultMode }: ThemeToggleProps) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme');
    if (current === 'light' || current === 'dark') {
      setTheme(current);
    } else if (defaultMode === 'system') {
      setTheme(
        window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
      );
    } else {
      setTheme(defaultMode);
    }
  }, [defaultMode]);

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('ue-kit-theme', next);
    } catch {
      // Ignore storage errors in private contexts
    }
  };

  return (
    <button
      id="theme-toggle-btn"
      type="button"
      onClick={toggle}
      className="icon-btn"
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {theme === 'dark' ? <Sun size={18} strokeWidth={1.8} /> : <Moon size={18} strokeWidth={1.8} />}
    </button>
  );
}
