{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const menu=$('#menu'),nav=$('nav');
menu.onclick=()=>{const o=nav.classList.toggle('open');menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu'};

// Filters on Projects and Products
$$('.filters').forEach(f=>{
  const items=$$('[data-cat]',$(f.dataset.for)),btns=$$('button',f);
  const set=c=>{btns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c));items.forEach(i=>i.hidden=c!=='all'&&!i.dataset.cat.split(' ').includes(c))};
  btns.forEach(b=>b.onclick=()=>set(b.dataset.c));
  const h=location.hash.slice(1);if(btns.some(b=>b.dataset.c===h))set(h);
});

// Project viewer
const dlg=$('dialog');
if(dlg){
  const P=JSON.parse($('#projects').textContent);let cur=0;
  const photo=(p,i)=>{const m=$('#d-img');m.src=p.img[i];m.alt=p.name+', photo '+(i+1);m.className=p.tl?'tl':'';$$('.thumbs button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))};
  const show=n=>{
    cur=(n+P.length)%P.length;const p=P[cur];
    $('#d-name').textContent=p.name;$('#d-text').textContent=p.text;
    $('#d-spec').replaceChildren(...Object.entries(p.spec).flatMap(([k,v])=>{const a=document.createElement('dt'),b=document.createElement('dd');a.textContent=k;b.textContent=v;return[a,b]}));
    $('.thumbs').replaceChildren(...p.img.map((s,i)=>{const b=document.createElement('button'),m=new Image;m.src=s;m.alt='';b.append(m);b.setAttribute('aria-label','Photo '+(i+1));b.onclick=()=>photo(p,i);return b}));
    photo(p,0);
  };
  $$('[data-p]').forEach(b=>b.onclick=()=>{show(+b.dataset.p);dlg.showModal()});
  $('#d-next').onclick=()=>show(cur+1);
  $('#d-close').onclick=()=>dlg.close();
  dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
  dlg.onkeydown=e=>{if(e.key==='ArrowRight')show(cur+1);if(e.key==='ArrowLeft')show(cur-1)};
  const q=new URLSearchParams(location.search).get('p');
  if(q!==null&&P[+q]){show(+q);dlg.showModal()}
}

// Enquiry list: products picked here are carried to the contact form
const KEY='bc-enquiry';let list=[];
try{list=JSON.parse(localStorage.getItem(KEY))||[]}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(list))}catch{}};
const tray=$('.tray'),adds=$$('[data-add]'),picked=$('.picked');
const draw=()=>{
  adds.forEach(b=>{const on=list.includes(b.dataset.add);b.setAttribute('aria-pressed',on);b.textContent=on?'Added, tap to remove':'Add to enquiry'});
  if(tray){tray.hidden=!list.length;$('span',tray).textContent=list.length+(list.length===1?' product':' products')+' in your enquiry'}
  if(picked){picked.hidden=!list.length;$('ul',picked).replaceChildren(...list.map(n=>{const l=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent='Remove';b.setAttribute('aria-label','Remove '+n);b.onclick=()=>{list=list.filter(x=>x!==n);save();draw()};l.append(n,b);return l}))}
};
adds.forEach(b=>b.onclick=()=>{const n=b.dataset.add;list=list.includes(n)?list.filter(x=>x!==n):[...list,n];save();draw()});
draw();
addEventListener('bc-add',e=>{if(!list.includes(e.detail)){list=[...list,e.detail];save();draw()}});

// Contact form: opens the visitor's email app with everything filled in
const form=$('form');
if(form){
  const s=new URLSearchParams(location.search).get('about');
  if(s==='brochure')$('#about').value='Brochure request';
  form.onsubmit=e=>{
    e.preventDefault();const v=n=>form.elements[n].value.trim();
    const body=['Name: '+v('name'),'Email: '+v('email'),'Phone: '+v('phone'),list.length?'Products: '+list.join(', '):'','',v('message')].join('\n');
    location.href='mailto:info@builtcustom.in?subject='+encodeURIComponent(v('about'))+'&body='+encodeURIComponent(body);
    $('#sent').textContent='Your email app should now be open with this message ready to send. If it isn’t, write to info@builtcustom.in.';
  };
}

// ---- Motion ----
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(hover:hover)').matches;
const head=$('header'),build=$('.build'),ride=$('.ride'),track=$('.track'),say=$('.say2'),svg=$('.make svg');
if(say)say.innerHTML=say.textContent.split(' ').map(w=>'<i>'+w+'</i>').join(' ');

// Sections rise, photos wipe open
const rise=$$('main .band h2,main .band .head p,.card,.svc>div,.flow li,.years li,.nums>div,.lines a,.brands span,.sectors li,.two>div,.make>div,.cta>div>*,.panel>*,.grid3>.proj'),wipe=$$('.svc .shot');
const io=new IntersectionObserver(a=>a.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add('in-view');const n=e.target.querySelector('[data-n]');if(n)count(n)}),{rootMargin:'0px 0px -8% 0px'});
[['rise',rise],['wipe',wipe]].forEach(([c,l])=>l.forEach(x=>{x.classList.add(c);x.style.setProperty('--d',Math.min([...x.parentNode.children].indexOf(x)%4,3)*.08+'s');io.observe(c==='wipe'?x.parentNode:x)}));
const count=n=>{if(still)return;const end=+n.dataset.n,plus=n.textContent.includes('+')?'+':'',t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/1500);n.textContent=Math.round(end*(1-(1-k)**4))+plus;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)};

// Projects slide sideways while the page scrolls down
let span=0;
const measure=()=>{if(!ride)return;const on=innerWidth>820&&innerHeight>560&&!still;ride.classList.toggle('slide',on);span=on?Math.max(0,track.scrollWidth-innerWidth):0;ride.style.height=on?innerHeight+span+'px':'';if(!on)track.style.transform=''};
measure();addEventListener('resize',measure);addEventListener('load',measure);
if(track)track.addEventListener('focusin',e=>{if(!span||!e.target.matches(':focus-visible'))return;$('.in',ride).scrollLeft=0;scrollTo({top:ride.offsetTop+Math.min(span,Math.max(0,e.target.offsetLeft-80)),behavior:'auto'})});

let x=0,last=scrollY,busy=false;
const tick=()=>{
  const vh=innerHeight,y=scrollY;
  if(build)head.classList.toggle('air',y<build.offsetHeight-vh*.12-80);
  const over=!nav.classList.contains('open')&&y>last+4&&y>(build?build.offsetHeight:300);if(over)head.classList.add('up');else if(y<last-4||nav.classList.contains('open'))head.classList.remove('up');last=y;
  if(say){const r=say.getBoundingClientRect(),k=(vh*.85-r.top)/(vh*.2+r.height),w=$$('i',say);w.forEach((s,i)=>s.classList.toggle('lit',still||i/w.length<k))}
  if(svg&&!still){const r=svg.getBoundingClientRect(),k=Math.min(1,Math.max(0,(vh*.95-r.top)/(vh*.62)));$$('g[data-l]',svg).forEach(g=>g.style.setProperty('--dy',(1-k)*(1.5-g.dataset.l)*84+'px'))}
  let more=false;
  if(span){const want=Math.min(span,Math.max(0,-ride.getBoundingClientRect().top));x+=(want-x)*.12;more=Math.abs(want-x)>.4;track.style.transform=`translate3d(${-x}px,0,0)`;
    $$('.proj',track).forEach(p=>{const r=p.getBoundingClientRect();p.style.setProperty('--px',-8-((r.left+r.width/2)/innerWidth-.5)*9+'%')})}
  if(more)requestAnimationFrame(tick);else busy=false;
};
const go=()=>{if(!busy){busy=true;requestAnimationFrame(tick)}};
addEventListener('scroll',go,{passive:true});addEventListener('resize',go);go();

if(fine&&!still){
  // Cards lean towards the pointer
  $$('.proj .shot,.card .shot').forEach(c=>{c.classList.add('tilt');
    c.onpointermove=e=>{const r=c.getBoundingClientRect(),a=(e.clientX-r.left)/r.width-.5,b=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(1000px) rotateY(${a*9}deg) rotateX(${-b*9}deg)`};
    c.onpointerleave=()=>c.style.transform=''});
  // Buttons pull towards the pointer
  $$('main .btn:not(.see .btn)').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.28}px)`});b.addEventListener('pointerleave',()=>b.style.transform='')});
  // Service photo follows the pointer
  const ghost=$('.ghost'),lines=$('.lines');
  if(ghost){let gx=0,gy=0,tx=0,ty=0,run=false;
    const move=()=>{const dx=tx-gx;gx+=dx*.13;gy+=(ty-gy)*.13;ghost.style.transform=`translate(${gx}px,${gy}px) rotate(${Math.max(-12,Math.min(12,dx*.06))}deg)`;if(run)requestAnimationFrame(move)};
    lines.onpointermove=e=>{tx=Math.min(e.clientX+30,innerWidth-340);ty=e.clientY-250<90?e.clientY+24:e.clientY-250};
    lines.onpointerenter=e=>{lines.onpointermove(e);gx=tx;gy=ty;run=true;ghost.classList.add('on');move()};
    lines.onpointerleave=()=>{run=false;ghost.classList.remove('on')};
    $$('a',lines).forEach((a,i)=>a.addEventListener('pointerenter',()=>$$('img',ghost).forEach((m,k)=>m.classList.toggle('on',i===k))));
  }
}
}
