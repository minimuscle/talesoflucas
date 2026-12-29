import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { read, type Access } from './client';
import { useAccess } from '@/components/AccessGate';

const term = z.object({ name: z.string(), slug: z.string() });
const story = z.object({
  title: z.string(),
  slug: z.string().min(1),
  genres: z.array(term),
  series: z.array(term).default([]),
  tags: z.array(term).default([]),
  warnings: z.array(term).default([]),
  format: z.enum(['single', 'multi']),
  adult: z.boolean(),
  chapter_count: z.number(),
  words: z.number().int().nonnegative().optional(),
  minutes: z.number(),
  synopsis: z.string(),
  state: z.string(),
  updated: z.string(),
  cover: z.string().nullable(),
});
const chapter = z.object({
  number: z.number().int().positive(),
  title: z.string(),
  words: z.number().int().nonnegative().optional(),
  minutes: z.number(),
  adult: z.boolean(),
});
const details = story.extend({
  before: z.string().default(''),
  after: z.string().default(''),
  content: z.string().optional(),
  chapters: z.array(chapter),
});
const fullChapter = chapter.extend({
  content: z.string(),
  before: z.string(),
  after: z.string(),
  next: z.number().nullable(),
  previous: z.number().nullable(),
});
export type Story = z.infer<typeof story>;
export type Details = z.infer<typeof details>;
export type Chapter = z.infer<typeof fullChapter>;

async function catalogue(access: Access, signal: AbortSignal) {
  const result: Story[] = [];
  let pages = 1;
  for (let page = 1; page <= pages; page++) {
    const response = await read('recent', access, signal, { per_page: '100', page: String(page) });
    pages = Number(response.headers.get('X-WP-TotalPages') || 1);
    result.push(...story.array().parse(await response.json()));
  }
  return access.safe ? result.filter((item) => !item.adult) : result;
}
export function useCatalogue() {
  const access = useAccess();
  return useQuery({ queryKey: ['catalogue', access.safe], queryFn: ({ signal }) => catalogue(access, signal), staleTime: 300000, retry: 1 });
}
const storyPath = (slug: string) => 'stories/' + encodeURIComponent(slug);
function useReaderData<T>(path: string, schema: z.ZodType<T>, enabled = true) {
  const access = useAccess();
  return useQuery({
    queryKey: [path, access.safe],
    enabled,
    staleTime: 300000,
    retry: false,
    queryFn: async ({ signal }) => {
      const res = await read(path, access, signal);
      const value = schema.parse(await res.json());
      if (access.safe && value && typeof value === 'object' && 'adult' in value && value.adult) throw new Error('Not available');
      return value;
    },
  });
}
export const useStory = (slug: string) => useReaderData(storyPath(slug), details);
export const useChapter = (slug: string, number: number, enabled: boolean) =>
  useReaderData(`${storyPath(slug)}/chapters/${number}`, fullChapter, enabled);
const imageSchema = z.object({ image: z.string().startsWith('data:image/jpeg;base64,') });
export const useCover = (item: Story) => useReaderData(storyPath(item.slug) + '/cover', imageSchema, !!item.cover);
