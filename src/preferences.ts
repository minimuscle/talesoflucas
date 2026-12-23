import { useEffect, useState } from 'react';

export function usePreference<T extends number | string | boolean>(name: string, initial: T) {
  const key = 'tol:' + name;
  const [value, set] = useState<T>(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
      return typeof stored === typeof initial ? (stored as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* Private browsing may disable storage. */
    }
  }, [key, value]);
  return [value, set] as const;
}
