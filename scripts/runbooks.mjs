#!/usr/bin/env node
// Brings the runbooks from the two homelab repos on GitHub into src/content/runbooks.
// GitHub is the only place to write them. Don't edit the copies here, the next run replaces them.
//
//   npm run runbooks
//
// It leaves out pictures, and takes out two private values (see clean() below).
// Names and groups on the Runbooks page come from src/data/runbooks.json.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT } from './lib.mjs';

const OUT = path.join(ROOT, 'src/content/runbooks');
const labs = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/runbooks.json'), 'utf8'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'runbooks-'));
const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/gi;
const OK_EMAILS = ['you@example.com', 'bot@renovateapp.com', 'git@github.com'];

// Runs fn on the text outside code blocks only.
const outsideCode = (text, fn) =>
  text.split(/(^[ \t]*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]*\2[ \t]*$)/m).map((part, i) => (i % 3 === 0 ? fn(part) : i % 3 === 1 ? part : '')).join('');

function clean(text) {
  text = text
    .replace(/(name: AUTHENTIK_BOOTSTRAP_EMAIL\s+value: *)("?)[^\s"]+@[^\s"]+\2/g, '$1$2you@example.com$2')
    .replace(new RegExp(`(The tunnel is \`[\\w-]+\`)[^\\n]*${UUID}[^\\n]*`, 'g'), '$1.');
  return outsideCode(text, (t) => t
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^[ \t]*!\[[^\]]*\]\([^)]*\)[ \t]*\n/gm, '')                       // pictures: not in the repo yet
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/^Screenshots referenced above go in .*\n?/gm, '')
    .replace(/^## Screenshots\n[\s\S]*?(?=^## |(?![\s\S]))/gm, '')               // the lists of picture file names
    .replace(/\n{3,}/g, '\n\n'));
}

const docs = new Map();
try {
  for (const lab of labs) {
    const dir = path.join(tmp, lab.key);
    execFileSync('git', ['clone', '--quiet', '--filter=blob:none', lab.repo, dir], { stdio: ['ignore', 'ignore', 'inherit'] });
    const from = path.join(dir, 'docs/runbooks');
    for (const file of fs.readdirSync(from).filter((f) => f.endsWith('.md') && !/^(readme|index|template)/i.test(f))) {
      const slug = file.replace(/\.md$/, '');
      if (docs.has(slug)) throw new Error(`Both homelabs have a runbook called ${file}. Rename one of them.`);
      const changed = execFileSync('git', ['-C', dir, 'log', '-1', '--format=%as', '--', `docs/runbooks/${file}`], { encoding: 'utf8' }).trim();
      docs.set(slug, { lab, slug, changed, raw: fs.readFileSync(path.join(from, file), 'utf8') });
    }
  }

  const listed = new Set(labs.flatMap((l) => l.groups.flatMap((g) => g.items.map((i) => i.slug))));
  const files = new Map();
  for (const { lab, slug, changed, raw } of docs.values()) {
    const blob = `${lab.repo}/blob/main/docs/runbooks/`;
    let body = clean(raw);
    const title = body.match(/^\s*# (?:Runbook: )?(.+)\n/)?.[1].trim() ?? slug;
    body = body.replace(/^\s*# .+\n+/, '');
    // Links to another runbook stay on the site. Links to any other file go to GitHub.
    body = outsideCode(body, (t) => t.replace(/\]\(([^)\s]+)\)/g, (all, url) => {
      const other = url.replace(blob, '').match(/^(?:\.\/)?([\w-]+)\.md(#.*)?$/);
      if (other && docs.has(other[1])) return `](/runbooks/${other[1]}/${other[2] ?? ''})`;
      if (/^(\w+:|\/|#)/.test(url)) return all;
      return `](${new URL(url, blob)})`;
    }));
    const secret = [...body.matchAll(EMAIL)].map((m) => m[0]).find((m) => !OK_EMAILS.includes(m.toLowerCase()));
    if (secret) throw new Error(`${slug}.md has an email address in it: line ${body.slice(0, body.indexOf(secret)).split('\n').length}. Take it out on GitHub, or allow it in scripts/runbooks.mjs.`);
    if (new RegExp(`tunnel[^\\n]*${UUID}|${UUID}[^\\n]*tunnel`, 'i').test(body)) throw new Error(`${slug}.md has a tunnel ID in it. Take it out on GitHub.`);
    files.set(`${slug}.md`, `---\ntitle: ${JSON.stringify(title)}\nlab: ${lab.key}\nchanged: ${changed}\nsource: ${blob}${slug}.md\n---\n\n${body.trim()}\n`);
    if (!listed.has(slug)) console.log(`New: ${slug}. It shows under "New" until you give it a group in src/data/runbooks.json.`);
  }
  for (const slug of listed) if (!docs.has(slug)) throw new Error(`${slug}.md is in src/data/runbooks.json but not on GitHub any more.`);

  // Nothing is replaced until every runbook has been read and checked.
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  for (const [name, text] of files) fs.writeFileSync(path.join(OUT, name), text);
  console.log(`${files.size} runbooks brought in.`);
} catch (error) {
  console.error(`\nRunbooks not changed. ${error.message}\n`);
  process.exitCode = 1;
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
