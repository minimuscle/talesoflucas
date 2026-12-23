import { createFileRoute } from '@tanstack/react-router';
import { useStory } from '@/api/stories';
import { Contents } from '@/components/Contents';
import { Reader } from '@/components/Reader';
import { Unavailable } from '@/components/Story';
export const Route = createFileRoute('/stories/$slug/')({ component: StoryPage });
function StoryPage() {
  const { slug } = Route.useParams();
  const { data, isPending } = useStory(slug);
  if (isPending) return <output className="notice">Loading story…</output>;
  if (!data) return <Unavailable />;
  return data.format === 'single' ? <Reader key={slug} story={data} /> : <Contents key={slug} story={data} />;
}
