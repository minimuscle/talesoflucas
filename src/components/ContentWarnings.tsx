import { TriangleAlert } from 'lucide-react';
import type { Story } from '@/api/stories';

export function ContentWarnings({ warnings }: Pick<Story, 'warnings'>) {
  if (!warnings.length) return null;
  return (
    <aside className="warnings" aria-label="Content warnings">
      <h2>
        <TriangleAlert size={21} aria-hidden="true" />
        This story contains:
      </h2>
      <ul>
        {warnings.map((warning) => (
          <li key={warning.slug}>{warning.name}</li>
        ))}
      </ul>
    </aside>
  );
}
