import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** Every published post, newest first. */
export const allPosts = async () =>
  (await getCollection('blog', ({ data }) => !data.draft)).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export const day = (d: Date, year = true) =>
  d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: year ? 'numeric' : undefined, timeZone: 'UTC' });

/** "Dec 22, 2026 · 15 min read" */
export const meta = (p: Post) => `${day(p.data.date)}${p.data.readTime ? ` · ${p.data.readTime} min read` : ''}`;

/** Series among these posts: parts in order, the most recently updated series first. */
export function seriesIn(posts: Post[]) {
  const groups = new Map<string, Post[]>();
  for (const p of posts) if (p.data.series) groups.set(p.data.series, [...(groups.get(p.data.series) ?? []), p]);
  const newest = (list: Post[]) => Math.max(...list.map((p) => p.data.date.valueOf()));
  return [...groups]
    .map(([name, parts]) => ({ name, parts: parts.sort((a, b) => (a.data.seriesOrder ?? 0) - (b.data.seriesOrder ?? 0)) }))
    .sort((a, b) => newest(b.parts) - newest(a.parts));
}

/** The first real paragraph of a post, as plain text. */
export function opening(p: Post) {
  const strip = (s: string) =>
    s.replace(/<[^>]+>/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*`]|&nbsp;/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const good = (s: string) => s.length > 60 && !s.endsWith(':') && s !== p.data.description;
  const blocks = p.body.split(/\n\s*\n/).filter((b) => !/^\s*(<(?!p>)|#|[-*>|]|\d+\.|```|import |!\[)/.test(b));
  return blocks.map(strip).find(good) ?? p.data.description;
}
