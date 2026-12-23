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
export function Category({ story }: { story: Story }) {
  return (
    <div className="kicker">
      {story.genres[0]?.name || 'Fiction'}
      {story.adult && <Rating />}
    </div>
  );
}
export function Length({ story }: { story: Story }) {
  return (
    <>
      {story.format === 'single' ? 'Single Chapter' : `${story.chapter_count} chapter${story.chapter_count === 1 ? '' : 's'}`} &nbsp;·&nbsp;{' '}
      {story.minutes} min
    </>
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
