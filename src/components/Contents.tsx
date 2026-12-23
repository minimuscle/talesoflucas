import { Link } from '@tanstack/react-router';
import { ChevronRight, ArrowRight, ArrowLeft } from 'lucide-react';
import { usePreference } from '@/preferences';
import type { Details } from '@/api/stories';
import { Category, Cover, Length, plainText } from './Story';
import { Header } from './Header';

export function Contents({ story }: { story: Details }) {
  const [last] = usePreference<number>(`last:${story.slug}`, 0);
  const current = story.chapters.find((c) => c.number === last);
  const start = current ?? story.chapters[0];
  const params = (n: number) => ({ slug: story.slug, chapter: String(n) });
  return (
    <>
      <Header />
      <main className="contents">
        <Link to="/" className="contents__back">
          <ArrowLeft size={16} /> Story library
        </Link>
        <section className="summary">
          <Cover story={story} />
          <div className="summary__copy">
            <div>
              <Category story={story} />
              <h1>{story.title}</h1>
              <div className="info">
                <Length story={story} /> &nbsp;·&nbsp; <span className="summary__state">{story.state}</span>
              </div>
            </div>
            <div className="summary__description">
              <p>{plainText(story.synopsis)}</p>
              {story.warnings.length > 0 && <p className="info">Content warnings: {story.warnings.map((w) => w.name).join(', ')}</p>}
              {start && (
                <Link className="primary" to="/stories/$slug/$chapter" params={params(start.number)}>
                  {current ? `Resume chapter ${current.number}` : 'Start reading'} <ArrowRight size={18} />
                </Link>
              )}
            </div>
          </div>
        </section>
        <div className="contents__heading">
          <h2>Chapters</h2>
          <span className="info">
            {story.chapters.length} {story.chapters.length === 1 ? 'chapter' : 'chapters'}
          </span>
        </div>
        {!start && <p>No chapters published yet.</p>}
        {story.chapters.map((c) => (
          <Link key={c.number} className="contents__chapter" to="/stories/$slug/$chapter" params={params(c.number)}>
            <b>{String(c.number).padStart(2, '0')}</b>
            <span>
              {c.title}
              {c === current && <small>Last opened</small>}
            </span>
            <span className="info">{c.minutes} min</span>
            <ChevronRight size={17} />
          </Link>
        ))}
      </main>
    </>
  );
}
