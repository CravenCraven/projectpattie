// Everything the search box looks through. The page only fetches it when someone opens search.
import { allPosts, day } from '../lib/posts';
import { runbookLabs } from '../lib/runbooks';

export async function GET() {
  const posts = (await allPosts()).map((p) => ({
    t: p.data.title,
    x: p.data.description,
    // tags are in the posts' frontmatter or in their pp-tag boxes
    k: [p.data.category, p.data.series ?? '', p.data.homelab ?? '', ...[...p.body.matchAll(/class="pp-tag">([^<]+)</g)].map((m) => m[1])].join(' '),
    m: `${p.data.category} · ${day(p.data.date)}`,
    u: `/blog/${p.slug}/`,
  }));
  const runbooks = (await runbookLabs()).flatMap((lab) => lab.groups.flatMap((g) => g.items.map((r) => ({
    t: r.title,
    x: r.text,
    k: `${lab.name} ${g.name} ${r.short}`,
    u: `/runbooks/${r.slug}/`,
  }))));
  return new Response(JSON.stringify({ posts, runbooks }), { headers: { 'Content-Type': 'application/json' } });
}
