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

// Header: slides away once the footer reaches it, and comes back on the way up
const bar=$('.top'),end=$('footer');
const clear=()=>root.classList.toggle('away',end.getBoundingClientRect().top<bar.offsetHeight+40);
addEventListener('scroll',clear,{passive:true});addEventListener('resize',clear);clear();

// Footer logo builds itself when it comes on screen
const big=$('footer .big');
if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();big.classList.add('go')}},{threshold:.3});io.observe(big)}else big.classList.add('go');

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

// Sideways card rows: move on by themselves in an endless loop, one whole card at a time. Hover, focus, touch or the pause button holds them.
// .rail always slides. .mrail is a normal grid that turns into the same slider on phones.
const phone=matchMedia('(max-width:760px)'),mouse=matchMedia('(hover:hover)').matches;
const arrow=(d,t)=>`<button type="button" aria-label="${t}"><svg viewBox="0 0 16 16"><path d="${d}"/></svg></button>`;
$$('.rail,.mrail').forEach(rail=>{
 const only=rail.classList.contains('mrail'),set=[...rail.children],n=set.length;let ctl=$('.ctl',rail.closest('section'));
 if(only){ctl=document.createElement('div');ctl.className='ctl mc';ctl.innerHTML=arrow('M13 8H3m4.5-4.5L3 8l4.5 4.5','Previous card')+arrow('M3 8h10M8.500 3.500 13 8l-4.500 4.500','Next card');rail.after(ctl)}
 const [prev,next]=$$('button',ctl);
 for(let c=Math.ceil(3000/(n*300));c>0;c--)set.forEach(li=>{const k=li.cloneNode(true);k.classList.add('k');k.setAttribute('aria-hidden','true');$$('a,button',k).forEach(a=>a.tabIndex=-1);rail.append(k)});
 rail.classList.toggle('pair',n<3);
 const live=()=>!only||phone.matches,step=()=>set[1].offsetLeft-set[0].offsetLeft,loop=()=>step()*n;
 const jump=x=>rail.scrollTo({left:x,behavior:'instant'});
 const to=x=>rail.scrollTo({left:x,behavior:calm?'instant':'smooth'});
 const go=d=>{const w=loop(),x=rail.scrollLeft;if(d>0&&x>=w-4)jump(x-w);if(d<0&&x<4)jump(x+w);to((Math.round(rail.scrollLeft/step())+d)*step())};
 let still=0,off=false,seen=false,touch=false,rest;const wait=()=>still=Date.now()+8000;
 // Dots: one for each card
 const dots=document.createElement('div');dots.className='dots';
 set.forEach((_,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',`Show ${i+1} of ${n}`);b.onclick=()=>{wait();const x=rail.scrollLeft;if(x>=loop()-4)jump(x-loop());to(i*step())};dots.append(b)});ctl.prepend(dots);
 const mark=()=>{if(!live())return;const k=Math.round(rail.scrollLeft/step())%n;[...dots.children].forEach((b,i)=>i===k?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))};
 // Once it stops: back to the first set, and always square on a card
 const settle=()=>{if(touch||!live())return;const w=loop(),x=rail.scrollLeft;if(x>=w-4)jump(x-w);if(phone.matches){const t=Math.round(rail.scrollLeft/step())*step();if(Math.abs(t-rail.scrollLeft)>1)to(t)}};
 rail.addEventListener('scroll',()=>{mark();clearTimeout(rest);rest=setTimeout(settle,180)},{passive:true});
 rail.addEventListener('touchstart',()=>{touch=true;wait()},{passive:true});
 for(const t of ['touchend','touchcancel'])rail.addEventListener(t,()=>{touch=false;wait();clearTimeout(rest);rest=setTimeout(settle,180)},{passive:true});
 rail.addEventListener('wheel',wait,{passive:true});
 let wide=innerWidth;addEventListener('resize',()=>{if(innerWidth!==wide){wide=innerWidth;jump(0);mark()}});
 if(only){const f=()=>phone.matches?rail.tabIndex=0:rail.removeAttribute('tabindex');f();phone.addEventListener('change',f)}
 mark();
 prev.onclick=()=>{wait();go(-1)};next.onclick=()=>{wait();go(1)};
 rail.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d&&e.target===rail&&live()){e.preventDefault();wait();go(d)}});
 if(calm||!('IntersectionObserver'in window))return;
 const b=document.createElement('button');b.type='button';b.className='hold';
 const face=()=>{b.setAttribute('aria-label',off?'Start moving':'Stop moving');b.innerHTML=`<svg viewBox="0 0 16 16"><path d="${off?'M5 3v10l8-5z':'M5.5 3.5v9M10.5 3.5v9'}"/></svg>`};
 b.onclick=()=>{off=!off;still=0;face()};face();prev.after(b);
 new IntersectionObserver(es=>{seen=es.at(-1).isIntersecting},{threshold:.35}).observe(rail);
 setInterval(()=>{if(live()&&seen&&!off&&!rail.dataset.hold&&!touch&&!document.hidden&&Date.now()>still&&!(mouse&&rail.matches(':hover'))&&!rail.matches(':focus-visible'))go(1)},4000);
});

// Instagram reels: the ones on screen play silently. A click plays that reel from the start with sound and holds the carousel; a second click mutes it.
$$('.igr').forEach(rail=>{
 const reels=$$('.reel',rail);let loud=null,near=false,rest;
 const vid=li=>{let v=$('video',li);if(!v){v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.preload='metadata';v.setAttribute('aria-hidden','true');v.tabIndex=-1;v.src=li.dataset.v;
  v.addEventListener('playing',()=>li.classList.add('on'));
  v.addEventListener('timeupdate',()=>[...$('.pg',li).children].forEach((c,i)=>c.classList.toggle('f',v.currentTime/v.duration*10>i)));
  v.addEventListener('ended',()=>{quiet();v.currentTime=0;look()});
  v.addEventListener('error',()=>{if(loud===li)quiet();li.classList.add('dead')});
  $('img',li).after(v)}return v};
 const face=(li,on)=>{li.classList.toggle('loud',on);$('.snd span',li).textContent=on?'Sound on':'Tap for sound';$('.snd',li).setAttribute('aria-label',on?'Sound on, mute this reel':'Tap for sound, play this reel')};
 const quiet=()=>{if(!loud)return;const v=vid(loud);v.muted=true;v.loop=true;if(calm)v.pause();face(loud,false);loud=null;delete rail.dataset.hold};
 const speak=(li,at)=>{quiet();loud=li;rail.dataset.hold='1';const v=vid(li);v.loop=false;v.muted=false;v.currentTime=at;face(li,true);$$('video').forEach(o=>{if(o!==v&&!o.muted)o.pause()});v.play().catch(()=>{if(loud===li)quiet()})};
 const shown=li=>{const a=li.getBoundingClientRect(),b=rail.getBoundingClientRect();return Math.min(a.right,b.right)-Math.max(a.left,b.left)>a.width*.6};
 const look=()=>{
  const see=near&&!document.hidden?reels.filter(shown):[];
  // the row loops: if the reel with sound jumped to its copy, the sound goes with it
  if(loud&&!see.includes(loud)){const at=vid(loud).currentTime,t=see.find(l=>l.dataset.v===loud.dataset.v);t?speak(t,at):quiet()}
  reels.forEach(li=>{if(see.includes(li)){if(calm)return;const v=vid(li);if(v.paused){const t=reels.find(o=>o!==li&&o.dataset.v===li.dataset.v&&$('video',o)&&!$('video',o).paused);if(t)v.currentTime=$('video',t).currentTime;v.play().catch(()=>{})}}
   else{const v=$('video',li);if(v&&!v.paused)v.pause()}})};
 reels.forEach(li=>{const g=document.createElement('div');g.className='pg';g.innerHTML='<i></i>'.repeat(10);li.append(g);face(li,false);
  $('.snd',li).onclick=()=>{if(li.classList.contains('dead')){location.href=$('.out',li).href;return}li===loud?quiet():speak(li,0)}});
 rail.addEventListener('scroll',()=>{clearTimeout(rest);rest=setTimeout(look,230)},{passive:true});
 document.addEventListener('visibilitychange',look);
 document.addEventListener('play',e=>{if(loud&&!e.target.muted&&!rail.contains(e.target))quiet()},true);
 if('IntersectionObserver'in window)new IntersectionObserver(es=>{near=es.at(-1).isIntersecting;look()},{threshold:.3}).observe(rail);else{near=true;look()}
});

// Motion: each kind of element gets its own move, played the moment it comes on screen
if(!calm&&'IntersectionObserver'in window){
 root.classList.add('mo');
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting||e.boundingClientRect.top<0){io.unobserve(e.target);e.target.classList.add('seen')}}),{rootMargin:'0px 0px -4% 0px'});
 for(const [fx,sel] of Object.entries({
  up:'main h2:not(.vh,li h2,.sv-pan h2,.ab-tri h2),.mega,.head .txt,.big1,.sub2,.grow li,.wy .qa,.faq .qa,.acc li,.clients li',
  card:'.pack,.cities li,.duo article,.six article,.who4 article,.four article,.guar ol>li,.steps li,.card,.inc li,.svc6 li,.case,.card2,.map,.posts article,.form,.vid,.ab-tri article,.ab-two>*,.ab-pan,.bl article,.co-map>.d,.co-card,.sv-q li,.sv-posts article,.kt,.nd,.bt',
  wipe:'.mosaic .sk>img,.two .sk>img,.stick img,.wy>img,.faq .wrap img,.office>img,.grow .sk>img',
  side:'.rail',cells:'.gl,.cells'
 }))$$(sel).forEach(el=>{if(el.closest('.k')||(phone.matches&&el.closest('.mrail')))return;el.dataset.fx=fx;io.observe(el)});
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
