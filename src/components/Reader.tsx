import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowUp, ArrowRight, List } from 'lucide-react';
import DOMPurify from 'dompurify';
import { usePreference } from '@/preferences';
import type { Details, Chapter } from '@/api/stories';
import { Bookshelf } from './Bookshelf';
import { Header } from './Header';
import { ContentWarnings } from './ContentWarnings';
import { Scene } from './Scene';
import { genreLabel, Rating } from './Story';

function Prose({ html, note = false }: { html: string; note?: boolean }) {
  const clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'p',
      'br',
      'strong',
      'em',
      'i',
      'b',
      'u',
      's',
      'a',
      'ul',
      'ol',
      'li',
      'blockquote',
      'cite',
      'h2',
      'h3',
      'h4',
      'hr',
      'pre',
      'code',
      'sup',
      'sub',
      'small',
      'mark',
    ],
    ALLOWED_ATTR: ['href', 'title'],
    ALLOW_DATA_ATTR: false,
  });
  return <div className={note ? 'reader__note' : 'prose'} dangerouslySetInnerHTML={{ __html: clean }} />;
}
function usePosition(slug: string, number: number) {
  useLayoutEffect(() => {
    const key = `tol:position:${slug}:${number}`;
    const root = document.documentElement;
    const range = () => Math.max(0, root.scrollHeight - window.innerHeight);
    let fraction = 0;
    try {
      if (number) localStorage.setItem(`tol:last:${slug}`, String(number));
      fraction = Number(localStorage.getItem(key)) || 0;
    } catch {
      /* Optional storage. */
    }
    function record() {
      if (!range()) return;
      fraction = Math.max(0, Math.min(1, window.scrollY / range()));
      root.style.setProperty('--progress', `${fraction * 100}%`);
    }
    function save() {
      try {
        localStorage.setItem(key, String(fraction));
      } catch {
        /* Optional storage. */
      }
    }
    const frame = requestAnimationFrame(() => {
      window.scrollTo(0, Math.round(fraction * range()));
      record();
      window.addEventListener('scroll', record, { passive: true });
    });
    window.addEventListener('pagehide', save);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', record);
      window.removeEventListener('pagehide', save);
      save();
      root.style.removeProperty('--progress');
    };
  }, [slug, number]);
}
export function Reader({ story, chapter }: { story: Details; chapter?: Chapter }) {
  const [size, setSize] = usePreference<number>('scale', 100);
  const [sans, setSans] = usePreference<boolean>('sans', false);
  const [loose, setLoose] = usePreference<boolean>('loose', false);
  const [open, setOpen] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  usePosition(story.slug, chapter?.number ?? 0);
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
        setQuiet(false);
      }
    }
    function outside(e: PointerEvent) {
      if (!panel.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', outside);
    };
  }, []);
  const params = { slug: story.slug };
  const style = { '--scale': size / 100, '--leading': loose ? 2.05 : 1.76, '--body': sans ? 'Sans' : 'SerifText' } as CSSProperties;
  const neighbour = (number: number) => ({ ...params, chapter: String(number) });
  return (
    <div className={quiet ? 'reader reader--quiet' : 'reader'} style={style}>
      {quiet ? (
        <button className="reader__restore" onClick={() => setQuiet(false)}>
          Show controls
        </button>
      ) : (
        <Header>
          {chapter && (
            <Link className="reader__list" to="/stories/$slug" params={params} aria-label="Chapters">
              <List size={21} />
              <span>Chapters</span>
            </Link>
          )}
          <div ref={panel}>
            <button className="reader__aa" aria-label="Reading settings" aria-expanded={open} onClick={() => setOpen(!open)}>
              Aa
            </button>
            {open && (
              <aside className="settings">
                <strong>Reading settings</strong>
                <div>
                  Text size{' '}
                  <span>
                    <button aria-label="Smaller text" disabled={size <= 85} onClick={() => setSize(Math.max(85, size - 10))}>
                      A−
                    </button>
                    <button aria-label="Larger text" disabled={size >= 160} onClick={() => setSize(Math.min(160, size + 10))}>
                      A+
                    </button>
                  </span>
                </div>
                <div>
                  Typeface <button onClick={() => setSans(!sans)}>{sans ? 'Sans' : 'Serif'}</button>
                </div>
                <div>
                  Line spacing <button onClick={() => setLoose(!loose)}>{loose ? 'Relaxed' : 'Regular'}</button>
                </div>
                <button
                  onClick={() => {
                    setQuiet(true);
                    setOpen(false);
                  }}
                >
                  Hide distractions
                </button>
              </aside>
            )}
          </div>
        </Header>
      )}
      {chapter && !quiet && <Bookshelf story={story} current={chapter.number} />}
      <main className="reader__page">
        <div className="reader__intro">
          {chapter ? (
            <Link className="reader__back kicker" to="/stories/$slug" params={params}>
              {story.title}
            </Link>
          ) : (
            <Link className="reader__back kicker" to="/">
              ← Story library
            </Link>
          )}
          <h1>{chapter?.title ?? story.title}</h1>
          <div className="reader__meta">
            {chapter ? `Chapter ${story.chapters.findIndex((c) => c.number === chapter.number) + 1} of ${story.chapters.length}` : genreLabel(story)}
            {story.adult && <Rating />}
          </div>
          <Scene />
        </div>
        {!chapter && <ContentWarnings warnings={story.warnings} />}
        {(!chapter || chapter.number === story.chapters[0]?.number) && story.before.trim() && <Prose note html={story.before} />}
        {chapter?.before && <Prose note html={chapter.before} />}
        <Prose html={(chapter?.content ?? story.content)?.trim() || (chapter ? 'This chapter has no text yet.' : 'This story has no text yet.')} />
        {chapter?.after && <Prose note html={chapter.after} />}
        {(!chapter || chapter.number === story.chapters.at(-1)?.number) && story.after.trim() && <Prose note html={story.after} />}
        <footer className="reader__footer">
          {chapter?.previous ? (
            <Link to="/stories/$slug/$chapter" params={neighbour(chapter.previous)}>
              ← Previous chapter
            </Link>
          ) : (
            <button onClick={() => window.scrollTo(0, 0)}>
              Back to top <ArrowUp size={16} />
            </button>
          )}
          {chapter?.next ? (
            <Link to="/stories/$slug/$chapter" params={neighbour(chapter.next)}>
              Next chapter <ArrowRight size={16} />
            </Link>
          ) : chapter ? (
            <Link to="/stories/$slug" params={params}>
              All chapters
            </Link>
          ) : (
            <Link to="/">Story library</Link>
          )}
        </footer>
      </main>
    </div>
  );
}
