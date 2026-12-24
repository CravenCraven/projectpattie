// The talking frog: says one quote at a time. A new one comes every 7 seconds, or when you tap the button.
// The quotes live in src/data/quotes.json.
import quotes from '../data/quotes.json';

const ink = { G: '#7bc043', k: '#1c1a1a', P: '#f28c8c', D: '#2f5a2a', c: '#f6efc9' };
const draw = (rows, px) => `<svg width="${rows[0].length * px}" height="${rows.length * px}" viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true">${rows.map((r, y) => [...r].map((c, x) => (c === '.' ? '' : `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${ink[c]}"/>`)).join('')).join('')}</svg>`;
const SHUT = ['.GG...GG.', '.GkG.GkG.', 'GGGGGGGGG', 'GPGGGGGPG', 'GGGDDDGGG', 'GGcccccGG', 'GGcccccGG', 'DDD...DDD'];
const OPEN = [...SHUT.slice(0, 4), 'GGDDDDDGG', 'GGDPPPDGG', 'GGcccccGG', 'DDD...DDD'];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

for (const el of document.querySelectorAll('[data-quotes]')) {
  el.innerHTML = `<div class="fg"><div class="mo">${draw(SHUT, 13)}</div><button class="nx" type="button">another one</button></div><div class="bub"></div>`;
  const bubble = el.querySelector('.bub'), mouth = el.querySelector('.mo');
  let i = 0, busy = false, since = 0, seen = false, width = innerWidth;

  // Short quotes get bigger letters, and the bubble hugs the words.
  const show = () => {
    const p = document.createElement('p'), by = document.createElement('span'), box = document.createElement('div');
    p.textContent = `"${quotes[i].text}"`;
    by.className = 'by';
    by.textContent = quotes[i].by;
    box.append(p, by);
    bubble.replaceChildren(box);
    const phone = innerWidth <= 700, room = phone ? 124 : 104;
    let size = phone ? 32 : 46;
    for (p.style.fontSize = size + 'px'; size > 17 && (p.offsetHeight > room || p.scrollWidth > p.clientWidth);) p.style.fontSize = --size + 'px';
    const range = document.createRange();
    const wide = (n) => { range.selectNodeContents(n); return Math.max(...[...range.getClientRects()].map((r) => r.width)); };
    box.style.width = Math.ceil(Math.max(wide(p.firstChild), wide(by.firstChild))) + 2 + 'px';
  };
  const next = async () => {
    if (busy) return;
    busy = true;
    i = (i + 1) % quotes.length;
    show();
    if (!still) {
      const p = bubble.querySelector('p'), words = p.textContent.split(' ');
      p.replaceChildren(...words.map((w, n) => { const s = document.createElement('i'); s.textContent = w + ' '; s.style.animationDelay = n * 110 + 'ms'; return s; }));
      for (let n = 0; n < words.length; n++) { mouth.innerHTML = draw(n % 2 ? SHUT : OPEN, 13); await wait(110); }
      mouth.innerHTML = draw(SHUT, 13);
    }
    busy = false;
    since = 0;
  };
  const again = () => { if (!busy) show(); };

  show();
  document.fonts?.ready.then(again);
  addEventListener('resize', () => { if (width !== innerWidth) { width = innerWidth; again(); } });
  el.querySelector('.nx').addEventListener('click', next);
  if (!still) {
    new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(el);
    setInterval(() => { if (seen && !document.hidden && (since += 0.5) > 7) next(); }, 500);
  }
}
