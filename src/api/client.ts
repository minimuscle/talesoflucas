import { z } from 'zod';

const base = 'https://cms.joshandnathan.au/stories/wp-json/dd-stories/v1/';
export const passSchema = z.object({ token: z.string().min(1), expires: z.number().int() });
export type Pass = z.infer<typeof passSchema>;
export type Access = { pass: Pass; safe: boolean; lock: () => void };

export async function confirmAdult() {
  const response = await fetch(base + 'access', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ over18: true }),
    cache: 'no-store',
    credentials: 'omit',
    redirect: 'error',
  });
  if (!response.ok) throw new Error('Confirmation failed');
  return passSchema.parse(await response.json());
}

export async function read(path: string, access: Access, signal: AbortSignal, params: Record<string, string> = {}) {
  const url = new URL(base + path);
  if (!url.href.startsWith(base)) throw new Error('Invalid reader path');
  url.search = new URLSearchParams(access.safe ? { ...params, sfw: '1' } : params).toString();
  if (access.pass.expires * 1000 <= Date.now()) {
    access.lock();
    throw new Error('Session expired');
  }
  const response = await fetch(url.href, {
    signal,
    cache: 'no-store',
    credentials: 'omit',
    redirect: 'error',
    headers: { 'X-DD-Access': access.pass.token },
  });
  if (response.status === 403 || response.status === 401) access.lock();
  if (!response.ok) throw new Error(response.status === 404 ? 'Not available' : 'Could not load stories');
  return response;
}
