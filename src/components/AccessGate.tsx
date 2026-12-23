import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { confirmAdult, passSchema, type Pass, type Access } from '@/api/client';
import { usePreference } from '@/preferences';
import { Brand, ThemeButton } from './Header';

const sessionKey = 'tol:access';
const Context = createContext<(Access & { setSafe: (value: boolean) => void }) | null>(null);
export function useAccess() {
  const value = useContext(Context);
  if (!value) throw new Error('Reader access required');
  return value;
}
function storedPass() {
  try {
    const pass = passSchema.parse(JSON.parse(sessionStorage.getItem(sessionKey) ?? 'null'));
    return pass.expires * 1000 > Date.now() ? pass : null;
  } catch {
    return null;
  }
}
export function AccessGate({ children }: { children: ReactNode }) {
  const cache = useQueryClient();
  const [pass, setPass] = useState<Pass | null>(storedPass);
  const [safe, setSafe] = usePreference<boolean>('sfw', false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const lock = useCallback(() => {
    setPass(null);
    cache.clear();
    try {
      sessionStorage.removeItem(sessionKey);
    } catch {
      /* Session stays in memory only. */
    }
  }, [cache]);
  useEffect(() => {
    if (!pass) return;
    function check() {
      if (pass && Date.now() >= pass.expires * 1000) lock();
    }
    const timer = setTimeout(check, Math.max(0, pass.expires * 1000 - Date.now()));
    window.addEventListener('pageshow', check);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pageshow', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, [pass, lock]);
  async function enter() {
    setBusy(true);
    setError(false);
    try {
      const result = await confirmAdult();
      if (result.expires * 1000 <= Date.now()) throw new Error('Expired');
      try {
        sessionStorage.setItem(sessionKey, JSON.stringify(result));
      } catch {
        /* Storage is optional. */
      }
      setPass(result);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  if (pass) return <Context.Provider value={{ pass, safe, setSafe, lock }}>{children}</Context.Provider>;
  return (
    <main className="gate">
      <ThemeButton />
      <section>
        <Brand />
        <h1>Before you enter</h1>
        <p>Some stories contain explicit material intended for adults. By entering, you confirm that you’re at least 18 years old.</p>
        <button className="primary gate__enter" onClick={enter} disabled={busy}>
          {busy ? 'Entering…' : 'I’m over 18'}
        </button>
        <a
          className="gate__leave"
          href="https://www.google.com/"
          rel="noreferrer"
          onClick={(e) => {
            e.preventDefault();
            window.location.replace(e.currentTarget.href);
          }}
        >
          Leave
        </a>
        {error && <p role="alert">We couldn’t confirm access. Please try again.</p>}
      </section>
    </main>
  );
}
