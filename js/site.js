{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

// Menu
const burger=$('.burger'),root=document.documentElement;
const menu=o=>{root.classList.toggle('nav-open',o);burger.setAttribute('aria-expanded',o)};
burger.onclick=()=>menu(!root.classList.contains('nav-open'));
const sub=$('.sub'),sb=$('button',sub);
const drop=o=>{sub.classList.toggle('open',o);sb.setAttribute('aria-expanded',o)};
sb.onclick=()=>drop(!sub.classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){drop(false);menu(false)}});
document.addEventListener('click',e=>{const a=e.target.closest('#nav a');if(a||!sub.contains(e.target))drop(false);if(a)menu(false)});

// Hero: each word brings up its photo. Stops for good once someone picks one.
const words=$$('.wd button'),slides=$$('.scn');let at=0,timer;
const show=i=>{at=i;words.forEach((w,j)=>w.setAttribute('aria-pressed',j===i));slides.forEach((s,j)=>s.classList.toggle('on',j===i))};
words.forEach((w,i)=>w.onclick=()=>{clearInterval(timer);show(i)});
if(!calm&&words.length)timer=setInterval(()=>{if(!document.hidden)show((at+1)%words.length)},5000);

// Video
if($('.play'))$('.play').onclick=e=>{e.preventDefault();const v=$('.vid video');$('#intro-video').scrollIntoView({behavior:calm?'auto':'smooth'});v.play().catch(()=>{})};
if($('.pb')){const v=$('.vid video');$('.pb').onclick=()=>{v.play().catch(()=>{});v.focus()};v.controls=false;v.addEventListener('play',()=>{v.controls=true;v.parentElement.classList.add('on')})}

// Plotted cells: the logo arrow on the node grid, one amber
if($('.cells'))$('.cells').innerHTML=[[1,0],[2,0],[3,0],[3,1],[3,2],[2,1,'#ffa800'],[1,2,'#fff'],[0,1,'rgb(45 226 210/.35)']]
 .map(([x,y,c])=>`<i style="left:${x*120+16}px;top:${y*120+16}px${c?`;background:${c}`:''}"></i>`).join('');

// Grid backgrounds: the footer, the same on every page, sets the box size; every other dark section matches it with whole, square boxes
const grids=$$('.grid'),foot=$('footer.grid');let box=0,boxW=0;
const fit=(w,h,size,lo,hi)=>{let best;
 for(let c=Math.max(3,Math.floor(w/(size*hi)));c<=Math.ceil(w/(size*lo));c++){
  const x=w/c,y=h/Math.max(1,Math.round(h/x)),cost=Math.abs(y/x-1)*4+Math.abs(x/size-1);
  if(!best||cost<best[0])best=[cost,x,y]}
 return best};
const fitGrids=()=>{
 const W=foot?.offsetWidth;if(!W)return;
 if(W!==boxW||!$('.areas[open]',foot)){boxW=W;box=fit(W,foot.offsetHeight,Math.min(78,Math.max(56,W/6)),.8,1.25)[1]}
 grids.forEach(el=>{if(!el.offsetHeight)return;const[,x,y]=fit(el.offsetWidth,el.offsetHeight,box,.85,1.18);
  el.style.setProperty('--gx',x+'px');el.style.setProperty('--gy',y+'px')});
};
fitGrids();
if('ResizeObserver'in window){const ro=new ResizeObserver(fitGrids);grids.forEach(el=>ro.observe(el))}

// Motion: each kind of element gets its own move, played the moment it comes on screen
if(!calm&&'IntersectionObserver'in window){
 root.classList.add('mo');
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting||e.boundingClientRect.top<0){io.unobserve(e.target);e.target.classList.add('seen')}}),{rootMargin:'0px 0px -4% 0px'});
 for(const [fx,sel] of Object.entries({
  up:'main h2:not(.vh),.mega,.head .txt,.big1,.sub2,.grow li,.wy .qa,.faq .qa,.acc li,.clients li',
  card:'.pack,.cities li,.duo article,.six article,.who4 article,.four article,.guar ol>li,.steps li,.card,.inc li,.svc6 li,.case,.card2,.map,.posts article,.ig li,.form,.vid,.ab-tri article,.ab-two>*,.ab-pan,.bl article,.gv-how ol>li,.gv-bon article,.gv-why>div,.gv-form,.co-map>.d,.co-card,.sv-q li,.sv-posts article,.sm-p,.kt,.nd,.bt',
  wipe:'.ab-pic img,.gv-why>img,.mosaic .sk>img,.two .sk>img,.stick img,.wy>img,.faq .wrap img,.office>img,.grow .sk>img',
  side:'.rail',ink:'.big',cells:'.gl,.cells'
 }))$$(sel).forEach(el=>{el.dataset.fx=fx;io.observe(el)});
}

// Rolling figures. Without script (or with reduced motion) the plain number stays.
if(!calm&&'IntersectionObserver'in window){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);
  $$('.dg span',e.target).forEach((s,i)=>{s.style.transform=`translateY(-${s.dataset.d}em)`})}),{threshold:.4});
 $$('.stats .num,.strip .num').forEach(n=>{const em=($('em',n)?.textContent?$('em',n).outerHTML:''),t=n.dataset.n;
  n.setAttribute('role','img');n.setAttribute('aria-label',n.textContent);
  n.innerHTML=[...t].map(c=>/\d/.test(c)?`<span class="dg"><span data-d="${c}">${[...'0123456789'].map(d=>`<b>${d}</b>`).join('')}</span></span>`:`<span>${c}</span>`).join('')+em;
  io.observe(n)});
}

// Sideways card rows: move on by themselves in an endless loop. Hover, focus, touch or the pause button holds them.
$$('.rail').forEach(rail=>{
 const ctl=$('.ctl',rail.closest('section')),[prev,next]=$$('button',ctl),set=[...rail.children],n=set.length;
 for(let c=Math.ceil(3000/(n*300));c>0;c--)set.forEach(li=>{const k=li.cloneNode(true);k.setAttribute('aria-hidden','true');$$('a',k).forEach(a=>a.tabIndex=-1);rail.append(k)});
 rail.classList.toggle('pair',n<3);
 const loop=()=>rail.children[n].offsetLeft-set[0].offsetLeft;
 const jump=x=>rail.scrollTo({left:x,behavior:'instant'});
 const go=d=>{const w=loop(),x=rail.scrollLeft;if(d>0&&x>=w-4)jump(x-w);if(d<0&&x<4)jump(x+w);
  rail.scrollBy({left:d*(set[1].offsetLeft-set[0].offsetLeft),behavior:calm?'auto':'smooth'})};
 let still=0,off=false,seen=false;const wait=()=>still=Date.now()+8000;
 prev.onclick=()=>{wait();go(-1)};next.onclick=()=>{wait();go(1)};
 rail.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d&&e.target===rail){e.preventDefault();wait();go(d)}};
 for(const t of ['touchstart','wheel'])rail.addEventListener(t,wait,{passive:true});
 if(calm||!('IntersectionObserver'in window))return;
 const b=document.createElement('button');b.type='button';b.className='hold';
 const face=()=>{b.setAttribute('aria-label',off?'Start moving':'Stop moving');b.innerHTML=`<svg viewBox="0 0 16 16"><path d="${off?'M5 3v10l8-5z':'M5.5 3.5v9M10.5 3.5v9'}"/></svg>`};
 b.onclick=()=>{off=!off;still=0;face()};face();prev.after(b);
 new IntersectionObserver(es=>{seen=es.at(-1).isIntersecting},{threshold:.35}).observe(rail);
 setInterval(()=>{if(seen&&!off&&!document.hidden&&Date.now()>still&&!rail.matches(':hover,:focus-within'))go(1)},4000);
});

// Accordions: the line runs left to right, then the next answer opens. A click opens that answer and its line starts from the beginning.
$$('.qa:not(.still)').forEach(qa=>{
 const ds=$$('details',qa);
 if(calm||!('IntersectionObserver'in window))return;
 qa.classList.add('auto','rest');
 new IntersectionObserver(es=>qa.classList.toggle('rest',!es.at(-1).isIntersecting),{rootMargin:'-25% 0px -25% 0px'}).observe(qa);
 qa.addEventListener('animationend',e=>{if(e.animationName!=='run')return;const i=ds.findIndex(d=>d.open);ds[(i+1)%ds.length].open=true});
});

// Map: loads when it is nearly on screen. If the host page blocks it, the address panel underneath stays.
$$('[data-map]').forEach(m=>{
 const put=()=>{const f=document.createElement('iframe');f.src=m.dataset.map;f.title='Map to the Build Metric office';f.referrerPolicy='no-referrer-when-downgrade';f.allowFullscreen=true;m.append(f)};
 document.addEventListener('securitypolicyviolation',e=>{if(/^(frame|child|default)-src/.test(e.effectiveDirective))$('iframe',m)?.remove()});
 if(!('IntersectionObserver'in window))return put();
 const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();put()}},{rootMargin:'400px'});io.observe(m);
});

// Enquiry form: sends to the same HubSpot form the live site embeds
const form=$('.form');
if(form)form.onsubmit=async e=>{
 e.preventDefault();const msg=$('.msg',form),b=$('button',form);
 const say=(t,bad)=>{msg.textContent=t;msg.classList.toggle('bad',!!bad)};
 if(!form.checkValidity()){say('Please fill in the required fields marked *.',true);form.reportValidity();return}
 const fields=[...new FormData(form)].filter(([,v])=>v.trim()).map(([name,value])=>({objectTypeId:'0-1',name,value}));
 const hutk=document.cookie.match(/hubspotutk=([^;]+)/)?.[1];
 b.disabled=true;say('Sending…');
 try{
  const r=await fetch(form.dataset.to||'https://api-ap1.hsforms.com/submissions/v3/integration/submit/443163223/c764edd4-3013-4301-842b-012dbed04b90',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields,context:{pageUri:location.href,pageName:document.title,...(hutk&&{hutk})}})});
  if(!r.ok)throw 0;form.reset();say(form.dataset.ok||'Form submitted. Thank you, we’ll be in touch soon.');
 }catch{say((form.dataset.no||'Your enquiry didn’t send.')+' Please call 1300 819 112 or email sales@buildmetric.com.au.',true)}
 b.disabled=false;
};
}

/* Contact form: Project Type and How can we help open as dropdowns around HubSpot's own fields */
const hs=document.querySelector('.f .hs-form-html');
if(hs){
  const shut=(b,back)=>{if(b.getAttribute('aria-expanded')==='true'){b.setAttribute('aria-expanded','false');if(back)b.focus()}};
  const sync=(b,g)=>{const v=[...g.querySelectorAll('input:checked')].map(i=>i.value);b.firstChild.textContent=v.join(', ')||'Select';b.classList.toggle('has',!!v.length)};
  let tap=false;hs.addEventListener('pointerdown',()=>{tap=true},true);hs.addEventListener('keydown',()=>{tap=false},true);
  const build=()=>hs.querySelectorAll('.hsfc-CheckboxFieldGroup__Options,.hsfc-RadioFieldGroup__Options').forEach(g=>{
    if(g.previousElementSibling?.classList.contains('dd'))return;
    const b=document.createElement('button'),lab=g.getAttribute('aria-labelledby');
    b.type='button';b.className='dd';b.id=lab+'-dd';b.innerHTML='<span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    b.setAttribute('aria-expanded','false');b.setAttribute('aria-labelledby',lab+' '+b.id);
    g.before(b);sync(b,g);
    const open=()=>{const y=b.getBoundingClientRect().top;hs.querySelectorAll('.dd').forEach(o=>o!==b&&shut(o));b.setAttribute('aria-expanded','true');scrollBy({top:b.getBoundingClientRect().top-y,behavior:'instant'})};
    b.onclick=()=>b.getAttribute('aria-expanded')==='true'?shut(b):open();
    b.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();open();(g.querySelector('input:checked')||g.querySelector('input')).focus()}if(e.key==='Escape')shut(b)};
    g.addEventListener('change',()=>sync(b,g));
    g.addEventListener('click',e=>{if(e.detail&&e.target.closest('label')&&g.querySelector('[type=radio]'))setTimeout(()=>shut(b,1),120)});
    g.addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();shut(b,1)}});
    b.parentElement.addEventListener('focusout',e=>{if(!tap&&e.relatedTarget&&!b.parentElement.contains(e.relatedTarget))shut(b)});
  });
  new MutationObserver(build).observe(hs,{childList:true,subtree:true});build();
  document.addEventListener('click',e=>hs.querySelectorAll('.dd').forEach(b=>b.parentElement.contains(e.target)||shut(b)));
}

/* Privacy and Terms: mark the section being read; the list starts closed on small screens */
const toc=document.querySelector('.toc');
if(toc){
  const small=matchMedia('(max-width:900px)');if(small.matches)toc.open=false;
  const ls=[...toc.querySelectorAll('a')],ss=ls.map(a=>document.querySelector(a.getAttribute('href')));
  const mark=()=>{let k=0;ss.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.35)k=i});ls.forEach((a,i)=>a.classList.toggle('now',i===k))};
  addEventListener('scroll',mark,{passive:true});mark();
  toc.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||!small.matches)return;e.preventDefault();toc.open=false;history.replaceState(null,'',a.hash);const s=document.querySelector(a.hash);setTimeout(()=>s.scrollIntoView(),380)});
}
