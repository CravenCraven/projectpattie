import { getCollection } from 'astro:content';
import labs from '../data/runbooks.json';

export interface Runbook { slug: string; title: string; short: string; text: string }

/** Both homelabs with their runbooks in groups. Names come from src/data/runbooks.json, the text from src/content/runbooks. */
export async function runbookLabs() {
  const docs = await getCollection('runbooks');
  const named = new Set(labs.flatMap((l) => l.groups.flatMap((g) => g.items.map((i) => i.slug))));
  return labs.map((lab) => {
    // A runbook nobody has put in a group yet still shows up.
    const fresh: Runbook[] = docs
      .filter((d) => d.data.lab === lab.key && !named.has(d.slug))
      .map((d) => ({ slug: d.slug, title: d.data.title, short: d.data.title, text: '' }));
    return { ...lab, groups: fresh.length ? [...lab.groups, { name: 'New', items: fresh }] : lab.groups };
  });
}
