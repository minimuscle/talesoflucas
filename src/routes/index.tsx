import { createFileRoute, Link } from '@tanstack/react-router';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useLibraryFilters } from '@/components/LibraryFilters';
import { useCatalogue, type Story } from '@/api/stories';
import { useAccess } from '@/components/AccessGate';
import { Header } from '@/components/Header';
import { Cover, Category, Length, plainText } from '@/components/Story';

export const Route = createFileRoute('/')({ component: Library });
const tabs = { all: 'All Stories', single: 'Single Chapter', multi: 'Multi-Chapter' };
function StoryRow({ story }: { story: Story }) {
  return (
    <Link to="/stories/$slug" params={{ slug: story.slug }} className="story">
      <Cover story={story} />
      <div className="story__copy">
        <Category story={story} />
        <h2>{story.title}</h2>
        <p>{plainText(story.synopsis)}</p>
        <div className="info">
          <Length story={story} />
        </div>
      </div>
    </Link>
  );
}
function Library() {
  const { safe, setSafe } = useAccess();
  const { data: stories = [], isPending, isError, refetch } = useCatalogue();
  const { query, setQuery, tab, setTab, filters, setFilters, genre, setGenre, sort, setSort } = useLibraryFilters();
  function clear() {
    setQuery('');
    setGenre('');
    setSort('recent');
    setTab('all');
  }
  const genres = Array.from(new Set(stories.flatMap((s) => s.genres.map((g) => g.name)))).sort();
  const term = query.trim().toLocaleLowerCase();
  const matches = stories.filter((s) => {
    if (tab !== 'all' && s.format !== tab) return false;
    if (genre && !s.genres.some((g) => g.name === genre)) return false;
    return (
      !term ||
      [s.title, plainText(s.synopsis), ...[...s.genres, ...s.tags, ...s.series].map((t) => t.name)].join(' ').toLocaleLowerCase().includes(term)
    );
  });
  if (sort === 'title') matches.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === 'minutes') matches.sort((a, b) => a.minutes - b.minutes);
  return (
    <>
      <Header />
      <main className="library">
        <div className="library__heading">
          <h1>Story library</h1>
          <label className="search">
            <Search size={19} />
            <input type="search" aria-label="Search stories" placeholder="Search stories…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </div>
        <div className="library__bar">
          <div className="library__tabs">
            {Object.entries(tabs).map(([key, label]) => (
              <button key={key} aria-pressed={tab === key} onClick={() => setTab(key)}>
                {label}
              </button>
            ))}
          </div>
          <button className="library__toggle" aria-label="Filters" aria-expanded={filters} onClick={() => setFilters(!filters)}>
            <SlidersHorizontal />
            <span>{safe || genre ? 'Filtered' : 'Filters'}</span>
          </button>
        </div>
        {filters && (
          <div className="filters">
            <select aria-label="Genre" value={genre} onChange={(e) => setGenre(e.target.value)}>
              <option value="">All genres</option>
              {genres.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
            <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="recent">Recently updated</option>
              <option value="title">Title A–Z</option>
              <option value="minutes">Shortest first</option>
            </select>
            <label>
              <input
                type="checkbox"
                checked={safe}
                onChange={(e) => {
                  setGenre('');
                  setSafe(e.target.checked);
                }}
              />
              SFW only
            </label>
            <button onClick={clear}>Reset</button>
          </div>
        )}
        {isPending ? (
          <output>Loading stories…</output>
        ) : isError ? (
          <p role="alert">
            Couldn’t load the library. <button onClick={() => refetch()}>Retry</button>
          </p>
        ) : matches.length ? (
          <div className="library__books">
            {matches.map((s) => (
              <StoryRow key={s.slug} story={s} />
            ))}
          </div>
        ) : (
          <div className="library__empty">
            {!stories.length && !safe ? (
              'No stories published yet.'
            ) : (
              <>
                No matching stories. <button onClick={clear}>Clear filters</button>
                {safe && <p>SFW only is on. Change it under Filters.</p>}
              </>
            )}
          </div>
        )}
      </main>
    </>
  );
}
