// @vitest-environment jsdom
import { expect, test, vi } from 'vitest';

test('gates the library, navigates serials and standalone stories, filters and clears expired access', async () => {
  document.body.innerHTML = '<div id="root"></div>';
  const api = vi.fn(async (url: string, init: RequestInit) => {
    if (url.endsWith('/access')) {
      expect(init.method).toBe('POST');
      expect(JSON.parse(String(init.body))).toEqual({ over18: true });
      return Response.json({ token: 'test-confirmation', expires: Math.floor(Date.now() / 1000) + 3600 });
    }
    expect(new Headers(init.headers).get('X-DD-Access')).toBe('test-confirmation');
    const story = {
      title: 'Test collection',
      slug: 'test',
      genres: [
        { name: 'Mystery', slug: 'mystery' },
        { name: 'Romance', slug: 'romance' },
        { name: 'Drama', slug: 'drama' },
      ],
      format: 'multi',
      adult: true,
      chapter_count: 3,
      words: 12346,
      minutes: 50,
      synopsis: '<p>A fictional harbour</p>',
      state: 'ongoing',
      warnings: [
        { name: 'Strong language', slug: 'language' },
        { name: 'Grief and loss', slug: 'grief' },
      ],
      updated: '2026-01-01 00:00:00',
      cover: null,
      before: '<p>Story intro</p><script>bad()</script>',
      after: '<p>Story end</p>',
    };
    const chapter = { number: 1, title: 'Opening chapter', words: 12345, minutes: 50, adult: true };
    if (url.endsWith('/test/chapters/1'))
      return Response.json({
        ...chapter,
        content: '<p>On the shore.</p><script>bad()</script><img src="/leak">',
        before: 'Chapter intro',
        after: 'Chapter end',
        next: 3,
        previous: null,
      });
    if (url.endsWith('/test'))
      return Response.json({ ...story, chapters: [chapter, { ...chapter, number: 3, title: 'Return', words: 1, minutes: 1 }] });
    if (url.endsWith('/other'))
      return Response.json({
        ...story,
        slug: 'other',
        title: 'Another tale',
        format: 'single',
        adult: false,
        chapters: [],
        content: '',
      });
    return Response.json(
      url.includes('sfw=1') ? [] : [story, { ...story, title: 'Another tale', slug: 'other', adult: false, format: 'single', state: 'complete' }],
    );
  });
  vi.stubGlobal('fetch', api);
  vi.stubGlobal('scrollTo', vi.fn());
  try {
    await import('./main');
    await vi.waitFor(() => expect(document.body.textContent).toContain('I’m over 18'));
    expect(api).not.toHaveBeenCalled();
    expect(document.querySelector('a[href="https://www.google.com/"]')).toBeTruthy();
    document.querySelector<HTMLButtonElement>('.gate__enter')!.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Story library'));
    expect(sessionStorage.getItem('tol:access')).toContain('test-confirmation');
    await vi.waitFor(() => expect(document.querySelectorAll('.story')).toHaveLength(2));
    expect(document.querySelector('.story .kicker')?.textContent).toContain('Mystery | Romance | Drama');
    expect(document.querySelector('.badge')?.textContent).toBe('18+');
    expect(document.querySelector('a[href="/stories/test"]')).toBeTruthy();
    expect(document.querySelector('.story .status--ongoing')?.textContent).toBe('Ongoing');
    expect(document.querySelector('.story .status--complete')?.textContent).toBe('Completed');
    async function click(selector: string) {
      await vi.waitFor(() => expect(document.querySelector(selector)).toBeTruthy());
      document.querySelector<HTMLElement>(selector)!.click();
    }
    expect(Array.from(document.querySelectorAll('.library__tabs button'), (button) => button.textContent)).toEqual([
      'All Stories',
      'Single Chapter',
      'Multi-Chapter',
    ]);
    await click('.library__tabs button:nth-child(2)');
    await vi.waitFor(() => expect(document.querySelectorAll('.story')).toHaveLength(1));
    expect(document.querySelector('.story .info')?.textContent).toContain('Single Chapter');
    await click('.library__tabs button:last-child');
    await click('a[href="/stories/test"]');
    await vi.waitFor(() => expect(document.querySelector('.summary .status--ongoing')?.textContent).toBe('Ongoing'));
    expect(document.querySelector('.summary .story-info')?.textContent).toContain('12,346 words');
    expect(Array.from(document.querySelectorAll('.contents__chapter .word-count'), (node) => node.textContent)).toEqual(['12,345 words', '1 word']);
    expect(document.querySelector('.summary .kicker')?.textContent).toContain('Mystery | Romance | Drama');
    expect(document.querySelector('.summary .warnings h2')?.textContent).toBe('This story contains:');
    expect(Array.from(document.querySelectorAll('.summary .warnings li'), (node) => node.textContent)).toEqual(['Strong language', 'Grief and loss']);
    await click('.contents__chapter');
    await vi.waitFor(() => expect(document.body.textContent).toContain('On the shore.'));
    expect(document.querySelector('.prose script,.prose img')).toBeNull();
    expect(document.querySelector('.warnings')).toBeNull();
    expect(Array.from(document.querySelectorAll('.reader__note'), (n) => n.textContent)).toEqual(['Story intro', 'Chapter intro', 'Chapter end']);
    expect(document.querySelector('.bookshelf .cover')).toBeTruthy();
    expect(document.querySelector('.bookshelf__book')?.textContent).toContain('Test collection');
    expect(document.querySelector('.bookshelf [aria-current="page"]')?.textContent).toContain('Opening chapter');
    expect(document.querySelector('.bookshelf a[href="/stories/test/3"]')?.textContent).toContain('Return');
    await click('.reader__back');
    await vi.waitFor(() => expect(document.body.textContent).toContain('Resume chapter 1'));
    await click('.contents__back');
    await vi.waitFor(() => expect(document.querySelector('.library__tabs button:last-child')?.getAttribute('aria-pressed')).toBe('true'));
    await click('.library__tabs button:first-child');
    await click('a[href="/stories/other"]');
    await vi.waitFor(() => expect(document.body.textContent).toContain('This story has no text yet.'));
    expect(document.querySelector('.reader__meta')?.textContent).toContain('Mystery | Romance | Drama');
    expect(document.querySelector('.warnings + .reader__note + .prose + .reader__note')).toBeTruthy();
    expect(Array.from(document.querySelectorAll('.reader__note'), (n) => n.textContent)).toEqual(['Story intro', 'Story end']);
    await click('.reader__back');
    await vi.waitFor(() => expect(document.querySelector('.library__toggle')).toBeTruthy());
    document.querySelector<HTMLButtonElement>('.library__toggle')!.click();
    await vi.waitFor(() => expect(document.querySelector('input[type=checkbox]')).toBeTruthy());
    document.querySelector<HTMLInputElement>('input[type=checkbox]')!.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('No matching stories'));
    expect(api.mock.calls.at(-1)?.[0]).toContain('sfw=1');
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 4000000);
    window.dispatchEvent(new Event('pageshow'));
    await vi.waitFor(() => expect(document.body.textContent).toContain('I’m over 18'));
    expect(sessionStorage.getItem('tol:access')).toBeNull();
  } finally {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  }
});
