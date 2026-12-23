// @vitest-environment jsdom
import { expect, test, vi } from 'vitest';

test('boots the blank home route without fetching reader content', async () => {
  document.body.innerHTML = '<div id="root"></div>';
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  vi.stubGlobal('scrollTo', vi.fn());
  try {
    await import('./main');
    await vi.waitFor(() => expect(document.querySelector('main.site__main')).not.toBeNull());
    expect(document.body.textContent?.trim()).toBe('');
    expect(fetch).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});
