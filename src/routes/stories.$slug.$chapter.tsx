import { createFileRoute } from '@tanstack/react-router';
import { useChapter, useStory } from '@/api/stories';
import { Reader } from '@/components/Reader';
import { Unavailable } from '@/components/Story';
export const Route = createFileRoute('/stories/$slug/$chapter')({ component: ChapterPage });
function ChapterPage() {
  const { slug, chapter } = Route.useParams();
  const number = Number(chapter);
  const story = useStory(slug);
  const valid = !!story.data?.chapters.some((c) => c.number === number);
  const entry = useChapter(slug, number, valid);
  if (story.isPending || (valid && entry.isPending)) return <output className="notice">Loading chapter…</output>;
  if (!valid || !story.data || !entry.data) return <Unavailable />;
  return <Reader key={`${slug}:${chapter}`} story={story.data} chapter={entry.data} />;
}
