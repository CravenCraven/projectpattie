// Pond motion: a frog that hops between lily pads, one that follows you down the page, butterflies, and the frog that eats flies.
{
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.toggle('still',calm);
// hopping frog: rests on anything marked data-hop inside [data-hops]; follows your mouse or keyboard to it
for(const box of document.querySelectorAll('[data-hops]')){
  const frog=box.querySelector('.jump'),all=[...box.querySelectorAll('[data-hop]')],on=box.dataset.hops==='pads';
  let at=null,x=0,y=0,busy=false,next=null,held=0;
  const spot=t=>{const b=box.getBoundingClientRect(),r=t.getBoundingClientRect();
    return[r.left-b.left+r.width*(on?.5:+t.dataset.hop||.8)-frog.offsetWidth/2,r.top-b.top+(on?r.height*.42:3)-frog.offsetHeight]};
  const put=()=>{if(!at||busy)return;[x,y]=spot(at);frog.style.transform=`translate(${x}px,${y}px)`};
  const go=t=>{if(t===at)return;if(busy){next=t;return}
    if(calm){at=t;put();return}
    const[a,b]=spot(t),lift=Math.min(y,b)-46;busy=true;at=t;
    const an=frog.animate([{transform:`translate(${x}px,${y}px) scale(1.12,.8)`,easing:'ease-out'},{transform:`translate(${(x+a)/2}px,${lift}px) scale(.94,1.08)`,easing:'ease-in'},{transform:`translate(${a}px,${b}px) scale(1.12,.8)`,offset:.86},{transform:`translate(${a}px,${b}px)`}],{duration:520});
    an.onfinish=()=>{busy=false;put();ripple(a+frog.offsetWidth/2,b+frog.offsetHeight);if(next){const n=next;next=null;go(n)}}};
  const ripple=(a,b)=>{if(!on)return;const r=document.createElement('span');r.className='rip';r.style.cssText=`left:${a-32}px;top:${b+36}px`;box.append(r);
    r.animate([{opacity:.9,transform:'scale(.5)'},{opacity:0,transform:'scale(2.6)'}],{duration:900}).onfinish=()=>r.remove()};
  frog.style.transformOrigin='bottom';at=all[0];put();document.fonts?.ready.then(put);addEventListener('resize',put);
  for(const t of all){const f=()=>{held=Date.now();go(t)};t.addEventListener('pointerenter',f);t.addEventListener('focusin',f)}
  if(!calm)setInterval(()=>{if(document.hidden||Date.now()-held<4000)return;const i=all.indexOf(at);go(all[(i+1)%all.length])},2600);
  if(on&&!calm)(function bob(){put();requestAnimationFrame(bob)})();
}
// frog that travels down the page: it hops to the top edge of whichever section you have scrolled to
for(const box of document.querySelectorAll('[data-down]')){
  const frog=box.querySelector('.jump'),all=[...box.querySelectorAll('[data-perch]')];let at=0,x=0,y=0,side=0,dir=1,busy=false,rest=0;
  const spot=()=>{const t=all[at],b=box.getBoundingClientRect(),r=(t.querySelector('.in')||t).getBoundingClientRect();
    return[Math.max(4,Math.min(b.width-frog.offsetWidth-4,r.left-b.left+r.width*t.dataset.perch-frog.offsetWidth/2+side)),r.top-b.top+3-frog.offsetHeight]};
  const put=()=>{if(busy)return;[x,y]=spot();frog.style.transform=`translate(${x}px,${y}px)`};
  const want=()=>{let n=0;all.forEach((t,i)=>{if(t.getBoundingClientRect().top<innerHeight*.86)n=i});if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)n=all.length-1;return n};
  const hop=()=>{const[a,b]=spot(),far=Math.abs(b-y),up=Math.min(y,b)-(far>60?50:20),ms=far>60?Math.min(900,480+far*.5):340;busy=true;rest=0;
    const P=(X,Y,s='')=>`translate(${X}px,${Y}px) ${s}`;
    frog.animate([{transform:P(x,y,'scale(1.15,.75)'),easing:'ease-out'},{transform:P(x+(a-x)*.35,up,'scale(.92,1.12)'),offset:.35,easing:'ease-in'},{transform:P(a,b,'scale(1.18,.74)'),offset:.88},{transform:P(a,b)}],{duration:ms}).onfinish=()=>{busy=false;put()}};
  frog.style.transformOrigin='bottom';put();document.fonts?.ready.then(put);addEventListener('load',put);addEventListener('resize',put);
  const check=()=>{if(busy)return;const n=want();if(n===at)return;at+=Math.sign(n-at);side=0;calm?put():hop()};
  addEventListener('scroll',check,{passive:true});
  setInterval(()=>{check();if(calm||busy||document.hidden)return;rest+=.2;
    if('stroll'in all[at].dataset){ // on the last band it hops from one end to the other and back
      if(rest>.7){const st=innerWidth<700?46:72,lim=innerWidth*.42;if(Math.abs(side+dir*st)>lim)dir*=-1;side+=dir*st;hop()}}
    else if(rest>2.4){side=side?0:(at%2?1:-1)*(innerWidth<700?30:54);hop()}},200);
}
// butterflies: they live behind the panels, so they only show in the empty spaces and never cover words
if(document.querySelector('[data-down]')){
  const F=['....k.k....','AAA..k..AAA','AABA.k.ABAA','AAAAAkAAAAA','.AAAAkAAAA.','..BAAkAAB..','.BBA.k.ABB.','.BB..k..BB.'],C=[['#f28c8c','#fff4dc'],['#f4d35e','#f4a300'],['#9fd3cc','#fff4dc'],['#f6efc9','#f28c8c']];
  const pic=c=>`<svg width="44" height="32" viewBox="0 0 11 8" shape-rendering="crispEdges">${F.map((r,y)=>[...r].map((q,x)=>q==='.'?'':`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${q==='k'?'#c9bf9a':c[q==='A'?0:1]}"/>`).join('')).join('')}</svg>`;
  const gaps=[...document.querySelectorAll('.gap')],B=[];
  const add=o=>{const e=document.createElement('div');e.className='fly';e.innerHTML=pic(C[B.length%4]);document.body.append(e);B.push({e,s:B.length*2.1,...o})};
  gaps.forEach((g,i)=>add({g,v:i%2?-1:1}));                                  // one crossing each space between sections
  if(innerWidth>1230)[.2,.36,.5,.66,.8].forEach((h,i)=>add({h,left:i%2}));   // and a few up and down the sides on wide screens
  const at=(b,t)=>{const W=document.documentElement.clientWidth;
    if(b.g){const top=b.g.getBoundingClientRect().top+scrollY,p=((t*.022+b.s*.17)%1+1)%1,x=(b.v>0?p:1-p)*(W+80)-40;return[x,top-64+Math.sin(t*1.5+b.s)*11]}
    const m=(W-1072)/2,c=b.left?m/2:W-m/2;return[c-22+Math.sin(t*.5+b.s)*Math.max(0,m/2-30),document.documentElement.scrollHeight*b.h+Math.sin(t*.33+b.s)*120+Math.sin(t*1.7)*8]};
  let t=20,last=0,L=0;const lay=()=>B.forEach(b=>{const[x,y]=at(b,t);b.e.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`});lay();document.fonts?.ready.then(lay);
  if(!calm)requestAnimationFrame(function f(n){t+=last?Math.min(.05,(n-last)/1000):0;last=n;if(n-L>40){L=n;lay()}requestAnimationFrame(f)});
}
// frog on a log, catching flies; its eyes follow the pointer
for(const cv of document.querySelectorAll('canvas[data-flies]')){
  const g=cv.getContext('2d'),W=cv.width,H=cv.height,F=['.GG...GG.','.GkG.GkG.','GGGGGGGGG','GPGGGGGPG','GGGDDDGGG','GGcccccGG','GGcccccGG','DDD...DDD'],K={G:'#7bc043',k:'#1c1a1a',P:'#f28c8c',D:'#2f5a2a',c:'#f6efc9'};
  const fx=Math.round(W/2)-9,fy=H-24;let t=1,fly={x:12,y:9},lick=0,hit=null,wait=2.4,gone=0,look=0,yum=0;
  addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect(),d=e.clientX-r.left-r.width/2;look=Math.abs(d)<30?0:Math.sign(d)});
  const draw=()=>{g.clearRect(0,0,W,H);
    g.fillStyle='#7a4a2a';g.fillRect(3,H-8,W-6,7);g.fillRect(2,H-7,W-4,5);g.fillStyle='#5a3319';for(const[a,b,c]of[[8,H-6,9],[27,H-4,12],[W-19,H-6,7]])g.fillRect(a,b,c,1);g.fillStyle='#f4a300';g.fillRect(W-6,H-7,4,5);g.fillStyle='#5a3319';g.fillRect(W-5,H-5,2,1);
    const up=yum>0&&Math.sin(yum*18)>0?1:0,shut=t%3.6<.13;
    F.forEach((s,r)=>[...s].forEach((c,i)=>{if(c==='.')return;g.fillStyle=c==='k'&&shut?K.G:K[c];g.fillRect(fx+i*2,fy+r*2-(r<7?up:0),2,2)}));
    if(!shut){for(const e of[3,7]){g.fillStyle=K.G;g.fillRect(fx+(e-1)*2,fy+2-up,2,2);g.fillStyle=K.k;g.fillRect(fx+(e-1)*2+look,fy+2-up,2,2)}}
    if(lick>0&&hit){const k=Math.sin((1-lick/.3)*Math.PI),x0=fx+9,y0=fy+9,n=Math.max(Math.abs(hit.x-x0),Math.abs(hit.y-y0));g.fillStyle=K.P;for(let i=0;i<=n*k;i++)g.fillRect(Math.round(x0+(hit.x-x0)*i/n),Math.round(y0+(hit.y-y0)*i/n),2,2)}
    if(gone<=0){const X=Math.round(fly.x),Y=Math.round(fly.y);g.fillStyle='#f4d35e';g.fillRect(X,Y,3,2);g.fillStyle='#fff4dc';if(t%.16<.08){g.fillRect(X-1,Y-1,2,1);g.fillRect(X+2,Y-1,2,1)}else{g.fillRect(X-1,Y,1,1);g.fillRect(X+3,Y,1,1)}}};
  let last=0;const tick=n=>{const d=last?Math.min(.05,(n-last)/1000):0;last=n;t+=d;yum-=d;gone-=d;
    fly.x=W/2+Math.sin(t*.9)*(W/2-8);fly.y=8+Math.sin(t*2.3)*5;
    if(lick>0){lick-=d;if(lick<.15&&gone<=0){gone=1.5;yum=.7}}else{wait-=d;if(wait<0&&gone<=0&&Math.abs(fly.x-W/2)<20){lick=.3;hit={...fly};wait=3+Math.random()*2.5}}
    draw();requestAnimationFrame(tick)};
  draw();if(!calm)requestAnimationFrame(tick);
}
}
