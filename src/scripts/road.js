// Draws the road and river the frog crosses on <canvas>, in chunky pixels, with the site's own colours.
{
const css=getComputedStyle(document.documentElement),v=n=>css.getPropertyValue('--'+n).trim();
const C={G:v('frog'),D:v('frogdk'),k:v('bg2'),P:v('a3'),c:v('cream'),y:v('a1'),o:v('a4'),r:v('truck'),R:'#8a0d16',O:'#b97c00',t:'#9fd3cc',w:'#7a4a2a',W:'#5a3319',g:v('grass'),h:v('grass2'),n:v('dim'),q:v('river'),Q:v('river2'),l:'#3a7d77',a:v('card')};
const S={
frog:`.GG...GG.
.GkG.GkG.
GGGGGGGGG
GPGGGGGPG
GGGDDDGGG
GGcccccGG
GGcccccGG
DDD...DDD`,
car:`....BBBBBB....
...BttBtttB...
..BtttBttttB..
yBBBBBBBBBBBBB
BBBBBBBBBBBBBr
BBkkBBBBBBkkBB
..kk......kk..`,
van:`.BBBBBBBBBBBBB..
.BBBBBBBBBBttB..
.BccccccBBBtttB.
.BBBBBBBBBBBBBBy
.BBBBBBBBBBBBBBB
.BkkBBBBBBBkkBB.
..kk.......kk...`,
semi:`BBBBBBBBBBBBBB.....
BBBBBBBBBBBBBB.AAA.
BccccccccccccB.AttA
BBBBBBBBBBBBBB.AttA
BBBBBBBBBBBBBBAAAAA
kBBBBBBBBBBBBkAAAAy
.kk.kk.....kk..kk..
.kk.kk.....kk..kk..`,
log:`.wwwwwwwwwwwwwwwwww.
wwwwWwwwwwwwWwwwwwoo
wWwwwwwwWwwwwwwWwoWo
.wwwwwwwwwwwwwwwwww.`,
pad:`..GGGG..
.GGGGGG.
GGGGG..G
GGGGGG.G
.GGGGGG.
..GGGG..`,
flower:`..P..
.PyP.
..P..
..D..
.DD..`,
reed:`.w...
.w.w.
.D.w.
.D.D.
DD.D.
.DDD.`,
bee:`..cc...
.yOyOy.
OyOyOyO
.yOyOy.`,
tuft:`g.g..g.
g.gg.gg
ggggggg`};
S.blink=S.frog.replace(/k/g,'G');S.jump=S.frog.replace('DDD...DDD','D.......D');
S.heart=`P.P
PPP
.P.`;
const cache={};
function spr(name,sub={},fx=false,fy=false){
  const key=name+JSON.stringify(sub)+fx+fy;if(cache[key])return cache[key];
  const L=S[name].split('\n').map(s=>s.trim()),w=Math.max(...L.map(s=>s.length)),c=document.createElement('canvas');c.width=w;c.height=L.length;
  const g=c.getContext('2d');
  L.forEach((s,y)=>[...s].forEach((ch,x)=>{if(ch==='.')return;g.fillStyle=C[sub[ch]||ch];g.fillRect(fx?w-1-x:x,fy?L.length-1-y:y,1,1)}));
  return cache[key]=c}
const RED={B:'r',A:'R'},ORG={B:'o',A:'O'},CRM={B:'c',A:'n'},GRN={B:'G',A:'D'};
const FACE={car:-1,van:1,semi:1};                       // which way each sprite is drawn
const FLEET=[['car',ORG],['semi',RED],['van',CRM],['car',RED],['semi',ORG],['car',GRN]];
const mod=(a,b)=>((a%b)+b)%b,R=(a,b)=>a+Math.random()*(b-a);
const HOP=.32,REST=.14;
const river=(h,dir,s)=>({k:'river',h,dir,s}),grass=(h,deco=[])=>({k:'grass',h,deco}),road=(h,dir,s,o=0)=>({k:'road',h,dir,s,o});
const KINDS={
  strip:w=>({px:w<700?2:3,lanes:[river(10,-1,6),grass(4,[[.12,'reed'],[.47,'flower'],[.79,'reed'],[.93,'tuft']]),road(9,1,24),grass(7)]})
};
function crossing(cv,kind){
  let W,H,L,px,t=0,g=cv.getContext('2d'),frog;
  function size(){
    const w=cv.clientWidth||cv.parentElement.clientWidth,d=KINDS[kind](w);px=d.px;L=d.lanes;const easy='calm'in cv.dataset;if(easy)for(const l of L){if(l.k==='road')l.s*=.5;if(l.k==='river')l.s*=.7}W=Math.ceil(w/px);
    H=L.reduce((a,l)=>a+l.h,0);
    if(d.fill){const room=Math.floor(cv.clientHeight/px);if(room>H){L[L.length-1].h+=room-H;H=room}}
    let y=0;for(const l of L){l.y=y;y+=l.h;l.items=[];
      if(l.k==='grass')continue;
      const gap=l.k==='river'?32:easy?130:50,n=Math.ceil((W+40)/gap);l.len=n*gap;
      for(let i=0;i<n;i++){const f=l.k==='river'?[i%3?'pad':'log',{}]:FLEET[(i+l.o)%FLEET.length];
        const s=spr(f[0],f[1],l.k==='road'&&FACE[f[0]]!==l.dir);
        l.items.push({s,k:f[0],x:i*gap+(l.k==='road'?[0,7,-5,4][i%4]:[0,3,-2][i%3])})}}
    cv.width=W;cv.height=H;if(!d.fill)cv.style.height=H*px+'px';g=cv.getContext('2d');
    if(!d.nofrog)frog={l:L.length-1,x:W*.3,dir:-1,wait:.6,hop:null,plan:[],heart:0,blink:0};
  }
  const ix=(l,o,tt)=>mod(o.x+l.dir*l.s*tt,l.len)-22;
  const hits=(l,x,a,b)=>{for(let q=a;q<=b;q+=.05)for(const o of l.items){const p=ix(l,o,q);if(x+6>p&&x-6<p+o.s.width)return true}return false};
  const under=(l,x,tt)=>l.items.find(o=>{const p=ix(l,o,tt);return x>p+2&&x<p+o.s.width-2});
  const feet=l=>l.k==='river'?l.y+Math.round(l.h/2)+3:l.k==='road'?l.y+l.h-1:l.y+Math.min(l.h,l===L[L.length-1]||l===L[0]?8:5);
  function plan(){ // the whole road is planned before stepping off the grass, so the frog never gets hit
    let i=frog.l,q=t,p=[];
    for(;;){i+=frog.dir;const l=L[i];if(!l)return null;q+=HOP;
      if(l.k==='road'){if(hits(l,frog.x,q-.16,q+REST+.18))return null;p.push(i);q+=REST;continue}
      if(l.k==='river'&&(!under(l,frog.x,q)||frog.x<16||frog.x>W-16))return null;
      p.push(i);return p}}
  const start=(i,x)=>{frog.hop={from:feet(L[frog.l]),to:feet(L[i]),x0:frog.x,x1:x,i,t:0}};
  function step(dt){
    t+=dt;if(!frog)return;const f=frog;f.heart=Math.max(0,f.heart-dt);f.blink-=dt;if(f.blink<-3)f.blink=.14;
    if(f.hop){const h=f.hop;h.t+=dt/HOP;f.x=h.x0+(h.x1-h.x0)*Math.min(1,h.t);
      if(h.t>=1){f.l=h.i;f.hop=null;f.on=L[f.l].k==='river'&&under(L[f.l],f.x,t);f.wait=f.plan.length?REST:R(.5,1.3);
        if(!f.plan.length&&(f.l===0||f.l===L.length-1)&&h.i!==undefined&&h.from!==h.to){f.dir=f.l?-1:1;f.wait=1.6;if(!f.l)f.heart=1.5}}
      return}
    const l=L[f.l];if(l.k==='river')f.x+=l.dir*l.s*dt;
    f.wait-=dt;if(f.wait>0&&!(l.k==='river'&&(f.x<10||f.x>W-10)))return;
    if(f.plan.length){start(f.plan.shift(),f.x);return}
    const p=plan();if(p){f.plan=p;f.idle=0;start(f.plan.shift(),f.x);return}
    if(l.k==='river'){f.dir*=-1;return}
    f.idle=(f.idle||0)+dt;if(f.idle>1.4){f.idle=0;const s=f.x>W*.75?-1:f.x<W*.2?1:Math.random()<.5?-1:1;start(f.l,f.x+s*9)}
  }
  function draw(){
    for(const l of L){
      if(l.k==='river'){g.fillStyle=C.q;g.fillRect(0,l.y,W,l.h);const o=Math.floor(t*l.s*l.dir);
        for(let x=mod(o,39)-39;x<W;x+=39){g.fillStyle=C.Q;g.fillRect(x+20,l.y,2,l.h);g.fillStyle=C.l;g.fillRect(x+37,l.y,2,l.h)}
        for(const i of l.items)g.drawImage(i.s,Math.round(ix(l,i,t)),l.y+Math.round((l.h-i.s.height)/2)+(i.k==='pad'&&mod(t+i.x,2)<1?1:0))}
      if(l.k==='grass'){for(let y=0;y<l.h;y+=2)for(let x=0;x<W;x+=2){g.fillStyle=((x+y)/2)%2?C.h:C.g;g.fillRect(x,l.y+y,2,Math.min(2,l.h-y))}}
      if(l.k==='road'){g.fillStyle=C.a;g.fillRect(0,l.y,W,l.h);const up=L[L.indexOf(l)-1],dn=L[L.indexOf(l)+1];
        g.fillStyle=C.y;const y=up&&up.k==='road'?l.y:dn&&dn.k==='road'?-9:l.y+(l.h>>1);for(let x=2;x<W;x+=18)g.fillRect(x,y,8,1);}
    }
    for(const l of L){if(l.k==='road')for(const i of l.items)g.drawImage(i.s,Math.round(ix(l,i,t)),l.y+l.h-1-i.s.height);
      if(l.deco)for(const[a,n]of l.deco){const s=spr(n),x=Math.round(a*W),y=l.y+Math.min(l.h,5)-s.height,sw=n!=='flower'&&mod(t+a*9,2.4)<1.2?1:0;
        g.drawImage(s,0,0,s.width,2,x+sw,y,s.width,2);g.drawImage(s,0,2,s.width,s.height-2,x,y+2,s.width,s.height-2)}}
    if(frog){const f=frog,h=f.hop;let y=feet(L[f.l]);if(h)y=h.from+(h.to-h.from)*h.t-Math.sin(Math.min(1,h.t)*Math.PI)*4;
      const s=spr(h?'jump':f.blink>0?'blink':'frog');g.drawImage(s,Math.round(f.x-4.5),Math.round(y-8));
      if(f.heart>0)g.drawImage(spr('heart'),Math.round(f.x+5),Math.max(0,Math.round(y-9-(1.5-f.heart)*1.5)))}
  }
  return{size,step,draw,warm(){for(let i=0;i<120;i++)step(.05)},hit:()=>{if(!frog||frog.hop)return false;const l=L[frog.l];return l.k==='road'&&l.items.some(o=>{const p=ix(l,o,t);return frog.x+4>p&&frog.x-4<p+o.s.width})},state:()=>frog&&{l:frog.l,x:frog.x}}
}
const all=[...document.querySelectorAll('canvas[data-scene]')].map(cv=>{const k=cv.dataset.scene,s=crossing(cv,k);cv.style.imageRendering='pixelated';s.cv=cv;s.seen=true;return s});
const boot=s=>{if(!s.cv.offsetParent)return s.ok=false;s.size();s.warm();s.draw();s.ok=true};
all.forEach(boot);
let w0=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w0){w0=innerWidth;all.forEach(boot)}});
const eye=new IntersectionObserver(es=>es.forEach(e=>{const s=all.find(a=>a.cv===e.target);s.seen=e.isIntersecting}));all.forEach(s=>eye.observe(s.cv));
// a visitor who asked their device for less motion gets still pictures
const calm=matchMedia('(prefers-reduced-motion: reduce)');let on=!calm.matches;
const root=document.documentElement;
function set(x){on=x;root.classList.toggle('still',!x);last=0}
let last=0;function tick(n){const dt=last?Math.min(.05,(n-last)/1000):0;last=n;if(on)for(const s of all)if(s.ok&&s.seen){s.step(dt);s.draw()}requestAnimationFrame(tick)}
calm.addEventListener('change',()=>set(!calm.matches));set(on);requestAnimationFrame(tick);
addEventListener('scroll',()=>{if(!on)all.forEach(s=>s.ok&&s.draw())},{passive:true});
}
