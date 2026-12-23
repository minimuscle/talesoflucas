import { Link } from '@tanstack/react-router';
import { Moon, Sun } from 'lucide-react';
import { useLayoutEffect, type ReactNode } from 'react';
import { usePreference } from '@/preferences';
export function Brand() {
  return (
    <Link to="/" className="brand">
      <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.8">
        <path d="M2 10Q11 10 18 16Q25 10 34 10V27Q25 27 18 32Q11 27 2 27Z M18 16V32M6 15L14 18M6 20L14 23M30 15L22 18M30 20L22 23" />
        <path d="M18 0 Q19 6 24 7Q19 8 18 13Q17 8 12 7Q17 6 18 0" fill="currentColor" stroke="none" />
      </svg>
      Tales of Lucas
    </Link>
  );
}
export function ThemeButton() {
  const [dark, setDark] = usePreference('dark', window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false);
  useLayoutEffect(() => {
    document.documentElement.toggleAttribute('data-dark', dark);
  }, [dark]);
  return (
    <button className="theme" aria-label={dark ? 'Use light mode' : 'Use dark mode'} onClick={() => setDark(!dark)}>
      {dark ? <Sun /> : <Moon />}
    </button>
  );
}
export function Header({ children }: { children?: ReactNode }) {
  return (
    <header className="masthead">
      <Brand />
      <nav>
        {children ?? (
          <Link className="masthead__link" to="/">
            Library
          </Link>
        )}
        <ThemeButton />
      </nav>
    </header>
  );
}
