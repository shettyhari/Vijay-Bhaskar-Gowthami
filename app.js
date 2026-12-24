const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const head=$('header'),main=$('main');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const enter=$('#open');

const music=$('#soundtrack'),toggle=$('#music');
function updateMusic(){
 const silent=music.muted||music.paused||!!music.error;
 toggle.classList.toggle('quiet',silent);
 toggle.title=music.paused||music.error?'Play music':silent?'Unmute music':'Mute music';
 toggle.setAttribute('aria-label',toggle.title);
}
function startMusic(){
 if(music.error)music.load();
 music.play().catch(updateMusic);
}
for(const event of ['play','pause','volumechange','error','playing'])music.addEventListener(event,updateMusic);
toggle.onclick=()=>{
 if(music.paused||music.error){music.muted=false;startMusic()}
 else music.muted=!music.muted;
 updateMusic();
};
let sequence;
function intro(){ head.classList.remove("starting");
  window.scrollTo(0,0);
  if (!window.gsap || reduce.matches) return;
  sequence=gsap.timeline({defaults:{ease:'power2.out',duration:.84}});
  sequence.from('.hall',{opacity:0,scale:1.035,duration:1.7,ease:'power2.inOut'},0)
    .from('header .ganesh',{autoAlpha:0,scale:.84},.36)
    .from('.initials',{autoAlpha:0,y:9},.68)
    .from('h1',{autoAlpha:0,y:12},1.02)
    .from('.couple',{autoAlpha:0,y:9},1.46)
    .from('.entry',{autoAlpha:0,y:8},1.84);
}
intro();
enter.onclick=()=>{
  if(enter.disabled)return;
  enter.disabled=true;
  startMusic();

  sequence?.progress(1);
  main.hidden=false;
  function finish(){
    head.hidden=true;welcome();activeLink();
    main.focus({preventScroll:true});
    window.scrollTo(0,0);
    enter.disabled=false;
  }
  if (!window.gsap || reduce.matches) return finish();
  gsap.timeline({onComplete:finish})
    .to('.titles',{opacity:0,y:-12,duration:.46},0)
    .to('.hall',{scale:1.22,duration:1.05,ease:'power2.inOut'},0)
    .to(head,{opacity:0,duration:.71,ease:'sine.inOut'},.32)
    .fromTo(main,{scale:.97},{scale:1,duration:.8,transformOrigin:'50% 0%',clearProps:'transform'},.28);
};
$('#again').onclick=()=>{

  music.pause();music.currentTime=0;
  observer.disconnect();main.hidden=true;
  head.hidden=false;
  sequence?.kill();
  window.gsap?.set([head,$('.titles'),$('.hall'),...all('.titles > *')],{clearProps:'all'});
  intro();
  enter.focus({preventScroll:true});
};
function reveal(button){
 button.querySelector('canvas')?.remove();
 button.disabled=true;button.setAttribute('aria-label',button.textContent);rise(button.querySelector('span'));
 if(!$('.tiles canvas')){$('#date').hidden=false;$('#show').hidden=true;$('.hint').hidden=true;rise($('#date'))}
}
all('.tiles button').forEach(button=>{
 const c=document.createElement('canvas');c.width=c.height=200;button.append(c);
 const ctx=c.getContext('2d'),gold=ctx.createLinearGradient(0,0,200,200);
 ['#ad5a08','#ffd778','#fff0ab','#ce821b','#ffda81'].forEach((color,i)=>gold.addColorStop(i/4,color));
 ctx.fillStyle=gold;ctx.fillRect(0,0,200,200);
 ctx.translate(100,100);
 ctx.strokeStyle='#95511b';ctx.lineWidth=2;
 for(const radius of [89,82,27,22]){ctx.beginPath();ctx.arc(0,0,radius,0,2*Math.PI);ctx.stroke()}
 for(let i=0;i<16;i++){
  ctx.rotate(Math.PI/8);ctx.beginPath();ctx.moveTo(0,26);ctx.bezierCurveTo(-25,46,-4,60,0,77);ctx.bezierCurveTo(4,60,25,46,0,26);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,31);ctx.lineTo(0,54);ctx.stroke();
 }
 ctx.resetTransform();ctx.fillStyle='#882039';ctx.beginPath();ctx.arc(100,100,13,0,Math.PI*2);ctx.fill();ctx.globalCompositeOperation='destination-out';
 let distance=0,last;
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);last=e};
 c.onpointermove=e=>{
  if(!c.hasPointerCapture(e.pointerId))return;
  const rect=c.getBoundingClientRect();
  distance+=Math.hypot(e.clientX-last.clientX,e.clientY-last.clientY);last=e;
  ctx.beginPath();ctx.arc((e.clientX-rect.left)*200/rect.width,(e.clientY-rect.top)*200/rect.height,35,0,7);ctx.fill();
  if(distance>rect.width*1.2)reveal(button)
 };
 button.onclick=()=>reveal(button)
});
$('#show').onclick=()=>all('.tiles button').forEach(reveal);
const pull=$('#pull');
function unroll(){ if(pull.getAttribute('aria-expanded')==='true')return;$('.prompt').textContent='The wedding ceremony begins at';$('#parchment').setAttribute('aria-hidden','false'); $('.roll').classList.add('open');pull.setAttribute('aria-expanded','true') }
pull.onclick=unroll;
let y;
pull.onpointerdown=e=>{y=e.clientY;pull.setPointerCapture(e.pointerId)};
pull.onpointermove=e=>{if(pull.hasPointerCapture(e.pointerId)&&e.clientY-y>22)unroll()};
const start=new Date(wedding.events[0][1]+'+05:30');
function tick(){
 const left=Math.max(0,Math.floor((start-Date.now())/1000));
 all("#count b").forEach((node,i)=>node.textContent=String([Math.floor(left/86400),Math.floor(left/3600)%24,Math.floor(left/60)%60,left%60][i]).padStart(2,"0"));
 if(!left)$("#count").textContent="30 December 2026 · With love and blessings";
 let t=Math.floor((start-Date.now())/1000);
 $('#clock').textContent=t>0?Math.floor(t/86400)+'d '+Math.floor(t/3600%24)+'h '+Math.floor(t/60%60)+'m '+t%60+'s':'With love and blessings'
}
tick();setInterval(tick,1000);
const place=wedding.venue+', Jammigadda, '+wedding.city+' 508213';
$('#maps').href='https://www.google.com/maps/dir/?api=1&destination=17.1338671%2C79.6318543&destination_place_id=ChIJAXrDaunbNDoRGwz_43uRpqk';
const stamp=d=>d.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
const cal=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Wedding//EN'];
for(const [event,date] of wedding.events){
 const dt=stamp(new Date(date+'+05:30'));
 cal.push('BEGIN:VEVENT','UID:'+dt+'@wedding.local','DTSTAMP:'+stamp(new Date()),'DTSTART:'+dt,'SUMMARY:Vijay Bhaskar & Gowthami - '+event,'GEO:17.1338671;79.6318543','LOCATION:'+place.replaceAll(',','\\,'),'END:VEVENT')
}
cal.push('END:VCALENDAR','');
$('#calendar').href=URL.createObjectURL(new Blob([cal.join('\r\n')],{type:'text/calendar'}));



function cleanEmblem(){const copy=ganesh.cloneNode(true);copy.removeAttribute("style");copy.removeAttribute("transform");return copy}
const ganesh=$('header .ganesh');
$('#symbol').append(cleanEmblem());
const pot='<svg viewBox="0 0 80 80" aria-hidden="true" fill="#fae6a3" stroke-width="1.6"><circle cx="40" cy="39" r="35" fill="none" stroke-dasharray="2 2" stroke-width="4"/><circle cx="40" cy="39" r="31" fill="none"/><path d="M40 38Q20 34 22 22Q30 23 40 38Q50 23 58 22Q56 35 40 38" fill="#718431"/><path d="M40 35Q28 28 40 14Q52 28 40 35" fill="#ce7933"/><path d="M27 35H53Q47 38 54 44Q62 61 40 61Q18 61 26 44Q33 38 27 35M24 45H56M24 53H56M19 65Q40 57 61 65L55 70Q40 65 25 70Z"/></svg>';
all('.names').forEach((el,i)=>{for(let j=0;j<2;j++)if(i)el.append(cleanEmblem());else el.insertAdjacentHTML('beforeend',pot)});
$('#secondcal').href=$('#calendar').href;
$('#directions').href=$('#maps').href;



const languages=$('#languages'), cards=$('#cards');
const compact=matchMedia('(max-width:960px)');
const animate=()=>window.gsap&&!reduce.matches;
function rise(nodes,offset=15){
 if(!animate())return;
 gsap.killTweensOf(nodes);
 gsap.fromTo(nodes,{opacity:0,y:offset},{opacity:1,y:0,duration:.62,stagger:.065,ease:'power2.out',clearProps:'opacity,transform'});
}
languages.onclick=e=>{
 const button=e.target.closest('button');
 if(!button||button.getAttribute('aria-pressed')==='true')return;
 for(const item of languages.children)item.setAttribute('aria-pressed',item===button);
 cards.dataset.lang=button.dataset.lang;
 rise([...cards.children[button.dataset.lang==='te'?1:0].children],9)
};
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(!entry.isIntersecting)continue;
  observer.unobserve(entry.target);
  rise(entry.target,22);entry.target.classList.add('arrived');
 }
},{threshold:.07});
function welcome(){
 observer.disconnect();
 for(const el of all('#cards,#count,#details,#location,.stage'))observer.observe(el);
 if(!animate())return;
 rise(all('.intro>* ,#languages'),12);
 gsap.fromTo('#symbol path',{strokeDasharray:320,strokeDashoffset:320},{strokeDashoffset:0,duration:1.35,ease:'power2.out',clearProps:'strokeDasharray,strokeDashoffset'});
 if(compact.matches)rise($('nav'),24);
}
const destinations=all('#links a');
function activeLink(){
 if(main.hidden||!compact.matches)return;
 const current=['home','celebrations','location'].filter(id=>$('#'+id).getBoundingClientRect().top<innerHeight*.55).pop()||'home';
 for(const link of destinations)if(link.hash==='#'+current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
}
window.addEventListener('scroll',activeLink,{passive:true});
compact.addEventListener('change',activeLink);
for(const a of all('main a[href^="#"]')){
 a.onclick=e=>{
  e.preventDefault();
  const target=$(a.hash);
  if(target)target.scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'});
 };
}
$('details').addEventListener('toggle',e=>{
 const opened=e.target.open;
 $('summary small').textContent=opened?'Tap to close':'Tap to open';
 $('summary strong').textContent=opened?'Date & Celebrations':'Reveal the Date & Celebrations';
 if(opened){
   rise($('.night'));rise(all('.dateBody > .kicker,.night h2,.tiles > div'));
   e.target.scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'});
 }
});



const highlight=new IntersectionObserver(entries=>{
 if(entries.some(e=>e.isIntersecting)){
  $('summary').classList.add('glisten');
  highlight.disconnect();
 }
},{threshold:.8});
highlight.observe($('summary'));
