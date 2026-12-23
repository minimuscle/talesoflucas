import { useLayoutEffect, useRef } from 'react';
import { Link } from '@tanstack/react-router';
import { Bookmark, ArrowUpRight } from 'lucide-react';
import type { Details } from '@/api/stories';
import { Cover, StoryInfo } from './Story';

export function Bookshelf({ story, current }: { story: Details; current: number }) {
  const shelf = useRef<HTMLElement>(null);
  const active = useRef<HTMLAnchorElement>(null);
  useLayoutEffect(() => {
    const container = shelf.current;
    const link = active.current;
    if (!container || !link) return;
    // Scroll only the chapter list, never the reader's saved page position.
    function reveal() {
      if (container && link && container.clientHeight) {
        container.scrollTop = Math.max(0, link.offsetTop - container.clientHeight / 2);
      }
    }
    reveal();
    window.addEventListener('resize', reveal);
    return () => window.removeEventListener('resize', reveal);
  }, [current, story.slug]);

  return (
    <aside className="bookshelf" aria-label="Story navigation">
      <Link className="bookshelf__book" activeOptions={{ exact: true }} to="/stories/$slug" params={{ slug: story.slug }}>
        <Cover story={story} />
        <div>
          <span className="bookshelf__label">Now reading</span>
          <h2>{story.title}</h2>
        </div>
      </Link>
      <StoryInfo story={story} />
      <Link className="bookshelf__overview" activeOptions={{ exact: true }} to="/stories/$slug" params={{ slug: story.slug }}>
        Story overview <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
      <nav ref={shelf} aria-label="Jump to chapter">
        {story.chapters.map((item, index) => {
          const selected = item.number === current;
          return (
            <Link
              key={item.number}
              ref={selected ? active : undefined}
              className="bookshelf__chapter"
              to="/stories/$slug/$chapter"
              params={{ slug: story.slug, chapter: String(item.number) }}
              aria-current={selected ? 'page' : undefined}
            >
              <span>{String(index + 1).padStart(2, '0')}</span>
              {item.title}
              {selected && <Bookmark size={15} fill="currentColor" aria-hidden="true" />}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
