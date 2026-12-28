import { useCover, type Story } from '@/api/stories';
import { Link } from '@tanstack/react-router';
import DOMPurify from 'dompurify';

export function plainText(value: string) {
  const doc = new DOMParser().parseFromString(DOMPurify.sanitize(value, { ALLOWED_TAGS: ['p', 'br'], ALLOWED_ATTR: [] }), 'text/html');
  return doc.body.textContent?.trim() ?? '';
}
export function Cover({ story }: { story: Story }) {
  const { data } = useCover(story);
  const index = Array.from(story.slug).reduce((sum, c) => sum + c.charCodeAt(0), 0) % 6;
  return <img className="cover" alt="" width="120" height="160" src={data?.image ?? `/covers/${index}.svg`} />;
}
export function Rating() {
  return (
    <span className="badge" aria-label="Adult content">
      18+
    </span>
  );
}
export function genreLabel(story: Story) {
  return story.genres.map((genre) => genre.name).join(' | ') || 'Fiction';
}
export function Category({ story }: { story: Story }) {
  return (
    <div className="kicker">
      {genreLabel(story)}
      {story.adult && <Rating />}
    </div>
  );
}
const statuses = new Map([
  ['ongoing', 'Ongoing'],
  ['complete', 'Completed'],
  ['hiatus', 'Hiatus'],
  ['abandoned', 'Abandoned'],
]);

export function WordCount({ words }: { words: number | undefined }) {
  if (words === undefined) return null;
  return (
    <span className="word-count">
      {words.toLocaleString('en-AU')} {words === 1 ? 'word' : 'words'}
    </span>
  );
}
export function StoryInfo({ story, showWords = false }: { story: Story; showWords?: boolean }) {
  const status = statuses.get(story.state);
  return (
    <div className="info story-info">
      <span>{story.format === 'single' ? 'Single Chapter' : `${story.chapter_count} chapter${story.chapter_count === 1 ? '' : 's'}`}</span>
      {showWords && <WordCount words={story.words} />}
      <span>{story.minutes} min</span>
      {status && <span className={`status status--${story.state}`}>{status}</span>}
    </div>
  );
}
export function Unavailable() {
  return (
    <main className="notice">
      <p>This story or chapter isn’t available.</p>
      <Link to="/">Back to library</Link>
    </main>
  );
}
