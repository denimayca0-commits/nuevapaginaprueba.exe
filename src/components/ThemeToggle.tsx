import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'aula-web-theme';

function getCurrentTheme(): ThemeMode {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode>(getCurrentTheme);

  useEffect(() => {
    setTheme(getCurrentTheme());

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemChange = (event: MediaQueryListEvent) => {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return;
      const next: ThemeMode = event.matches ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      document.documentElement.style.colorScheme = next;
      setTheme(next);
    };

    media.addEventListener('change', handleSystemChange);
    return () => media.removeEventListener('change', handleSystemChange);
  }, []);

  const toggleTheme = () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.classList.add('theme-transition');
    document.documentElement.setAttribute('data-theme', next);
    document.documentElement.style.colorScheme = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Silencioso en modo privado
    }
    setTheme(next);
    window.setTimeout(() => {
      document.documentElement.classList.remove('theme-transition');
    }, 200);
  };

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      className="aw-btn-ghost inline-flex h-8 w-8 items-center justify-center whitespace-nowrap shrink-0 sm:w-auto sm:gap-1.5 sm:px-2.5 text-xs"
    >
      {isDark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-[var(--accent-gold)]" strokeWidth={1.6} aria-hidden="true" />
          <span className="hidden md:inline">Claro</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.6} aria-hidden="true" />
          <span className="hidden md:inline">Oscuro</span>
        </>
      )}
    </button>
  );
}
