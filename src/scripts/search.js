// Search over blog posts and runbooks: titles, descriptions and tags. Grows out of the titles-only search in the site's Nav.astro.
{
let P=[],R=[],loaded;
const load=()=>loaded??=fetch('/search.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{P=d.posts;R=d.runbooks}).catch(()=>{loaded=null});   // the list is fetched the first time someone opens search
const btn=document.querySelector('.sb'),dlg=document.querySelector('.fx'),inp=dlg.querySelector('input'),out=dlg.querySelector('.rs'),say=dlg.querySelector('[role=status]');
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const lit=(s,w)=>{if(!w.length)return esc(s);const re=new RegExp('('+w.map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','gi');return s.split(re).map((x,i)=>i%2?`<mark>${esc(x)}</mark>`:esc(x)).join('')};
const all={p:false,r:false};
// every word has to be there; matches in the title come first
const find=(L,w)=>{const hit=L.filter(x=>{const h=(x.t+' '+x.x+' '+x.k).toLowerCase();return w.every(q=>h.includes(q))}),top=x=>w.every(q=>x.t.toLowerCase().includes(q));return[...hit.filter(top),...hit.filter(x=>!top(x))]};
const group=(name,key,L,w)=>{if(!L.length)return'';const n=all[key]?L.length:w.length&&innerWidth<700?3:5;
  return`<h2 class="${key}">${name}${w.length?` (${L.length})`:''}</h2>`+L.slice(0,n).map(x=>`<a href="${esc(x.u)}"><b>${lit(x.t,w)}</b><span>${key==='p'?esc(x.m):lit(x.x,w)}</span></a>`).join('')+(w.length&&L.length>n?`<button class="al" type="button" data-all="${key}">show all ${L.length}</button>`:'')};
const draw=()=>{const w=inp.value.toLowerCase().split(/\s+/).filter(Boolean);
  if(!w.length){out.innerHTML=group('Latest posts','p',P.slice(0,5),w);say.textContent='';return}
  const p=find(P,w),r=find(R,w);say.textContent=`${p.length} posts and ${r.length} runbooks`;
  out.innerHTML=p.length+r.length?group('Blog posts','p',p,w)+group('Runbooks','r',r,w):`<p>Nothing for "${esc(inp.value.trim())}". Try one word, like flux.</p>`};
const open=()=>{if(dlg.open)return;dlg.showModal();inp.focus();if(P.length)draw();else load().then(()=>P.length?draw():out.innerHTML='<p>Search did not load. Close this and try again.</p>')};
btn.addEventListener('click',open);dlg.querySelector('.cl').addEventListener('click',()=>dlg.close());
dlg.addEventListener('click',e=>{if(e.target===dlg)return dlg.close();const b=e.target.closest('[data-all]');if(b){all[b.dataset.all]=true;draw();return}if(e.target.closest('a'))dlg.close()});
dlg.addEventListener('close',()=>{inp.value='';all.p=all.r=false});
inp.addEventListener('input',()=>{all.p=all.r=false;out.scrollTop=0;draw()});
dlg.querySelector('form').addEventListener('submit',e=>{e.preventDefault();inp.blur()});   // the phone keyboard's "search" key just hides the keyboard
addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dlg.open?dlg.close():open()}});
}
