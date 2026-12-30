import {orbitTarget,heroOrbitPose} from './hero-orbit.mjs';
import {clamp,mix,sceneAt} from './motion-model.mjs';
import {heroFrame,HERO_DURATION} from './hero-playback.mjs';
import {createMotionFrame} from './motion-frame.mjs';
import {setupProjectDialog} from './project-dialog.mjs?v=editorial-v2b';
import {setupBookshelf} from './bookshelf.mjs?v=scroll-fix';

const root=document.documentElement;
const journey=document.querySelector('.journey');
const scene=document.querySelector('.scene');
const hero=document.querySelector('.hero-copy');
const field=document.querySelector('.orange-field');
const orbitSvg=field.querySelector('.hero-orbit');
const sheetsLayer=document.querySelector('.sheets');
const sheets=[...document.querySelectorAll('.sheet')];
const sheetFronts=sheets.map(sheet=>sheet.querySelector('.paper-front'));
const handoff=document.querySelector('.handoff');
const work=document.getElementById('work');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const fullMotion=new URLSearchParams(location.search).get('motion')!=='reduced';
const desktop=matchMedia('(min-height: 500px)');
const finePointer=matchMedia('(hover: hover) and (pointer: fine)');
let enabled=false;
let visualProgress=0,playback,playbackDeadline=0,measured=[];
const timeline={running:false};
let heroPlayed=false;
try{heroPlayed=!!sessionStorage.getItem('octavane:hero:seen:v4');}catch{}
if(new URLSearchParams(location.search).has('replayHero'))heroPlayed=false;
function rememberHero(){heroPlayed=true;scene.dataset.played='true';try{sessionStorage.setItem('octavane:hero:seen:v4','1');}catch{}}
function expose(element,visible){element.inert=!visible;element.setAttribute('aria-hidden',String(!visible));}
function measure(){measured=sheets.map((s,i)=>({x:s.offsetLeft,y:s.offsetTop,w:s.offsetWidth,h:s.offsetHeight,orbit:heroOrbitPose(i,orbitRotation,scene.clientWidth,scene.clientHeight,scene.clientWidth<700)}));}
function paint(){
  scene.dataset.playing=String(timeline.running);
  scene.dataset.progress=visualProgress.toFixed(4);
  scene.dataset.phase=timeline.running?'handoff':'hero';
  if(!enabled)return;
  const state=sceneAt(visualProgress);
  hero.style.opacity=state.heroFade;
  hero.style.transform=`translateY(${-state.flip*70}px)`;
  field.style.opacity=state.heroFade;
  sheetsLayer.style.opacity=state.sheetsFade;
  if(!timeline.running)return;
  sheets.forEach((sheet,i)=>{
    const box=measured[i];if(!box)return;
    const expansion=clamp(state.expand*(i?1.05:1));
    const sx=mix(box.orbit.scale,innerWidth*1.12/box.w,expansion),sy=mix(box.orbit.scale,innerHeight*1.16/box.h,expansion);
    const dx=mix(box.orbit.x,-innerWidth*.06+innerWidth*1.12/2-(box.x+box.w/2),expansion),dy=mix(box.orbit.y,-innerHeight*.08+innerHeight*1.16/2-(box.y+box.h/2),expansion);
    sheet.style.transformOrigin='50% 50%';
    sheet.style.transform=`translate3d(${dx}px,${dy}px,0) scale(${sx},${sy}) rotateY(${state.flip*(i%2?-360:360)}deg) rotateZ(${mix(box.orbit.rotate,0,state.flip)}deg)`;
    sheetFronts[i].style.opacity=1-clamp((state.expand-.58)/.35);
    sheet.style.background=state.expand>.65?'var(--orange)':'transparent';
  });
  handoff.style.visibility=state.handoff>.001?'visible':'hidden';handoff.style.opacity=state.handoff;
  expose(hero,visualProgress<.05);expose(sheetsLayer,visualProgress<.045);
}
function reset(){
  journey.classList.remove('is-playing');
  syncOrbitMotion();
  scene.style.removeProperty('opacity');
  [hero,field,sheetsLayer,handoff,...sheets].forEach(el=>{el.removeAttribute('style');el.removeAttribute('aria-hidden');el.inert=false;});
  sheets.forEach(s=>s.querySelector('.paper-front').removeAttribute('style'));
  handoff.setAttribute('aria-hidden','true');
}
function cancelPlayback(){playback?.cancel();playback=null;clearTimeout(playbackDeadline);playbackDeadline=0;timeline.running=false;visualProgress=0;reset();if(enabled){measure();paint();}}
function requestPaint(){if(enabled&&!timeline.running){measure();paint();}}
function playHero(){
  if(reduce.matches&&!fullMotion){rememberHero();showcase.open();return;}
  if(!enabled||heroPlayed||timeline.running)return;
  timeline.running=true;resetHover(true);journey.classList.add('is-playing');syncOrbitMotion();measure();
  let revealed=false;
  const started=performance.now();const startScroll=scrollY;
  const destination=work.getBoundingClientRect().top+scrollY;
  const finish=()=>{
    if(!timeline.running)return;
    if(!revealed)showcase.reveal();
    rememberHero();cancelPlayback();resetHover();
    window.scrollTo({top:work.getBoundingClientRect().top+scrollY,behavior:'instant'});
  };
  const tick=now=>{
    if(!timeline.running)return;
    const frame=heroFrame(now-started);visualProgress=frame.progress;paint();
    scene.style.opacity=String(1-clamp((frame.scroll-.35)/.65));
    if(frame.scroll>.15&&!revealed){revealed=true;showcase.reveal();}
    if(frame.scroll>0)window.scrollTo({top:mix(startScroll,destination,frame.scroll),behavior:'instant'});
    if(!frame.done){playback.schedule();return;}
    finish();
  };
  playback=createMotionFrame(tick);
  playback.schedule();
  playbackDeadline=setTimeout(finish,HERO_DURATION+500);
}
function configure(){
  enabled=desktop.matches;
  root.classList.toggle('motion-opt-in',fullMotion||!reduce.matches);root.classList.toggle('motion-enabled',enabled);
  scene.dataset.played=String(heroPlayed);
  cancelPlayback();resetHover();
  showcase.configure();
}
window.addEventListener('wheel',event=>{
  if(!enabled||event.ctrlKey||event.metaKey||Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
  if(document.querySelector('dialog[open]'))return;
  if(event.target.closest?.('input,textarea,select,[contenteditable="true"]'))return;
  if(root.classList.contains('intro-active')){event.preventDefault();return;}
  if(timeline.running){event.preventDefault();return;}
  if(heroPlayed||event.deltaY<=0)return;
  const top=journey.getBoundingClientRect().top;
  if(top>2||top<-innerHeight*.35)return;
  event.preventDefault();playHero();
},{passive:false});
window.addEventListener('keydown',event=>{
  if(!enabled||heroPlayed||event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey)return;
  if(event.target.closest?.('input,textarea,select,button,a,[contenteditable="true"]'))return;
  if(!['ArrowDown','PageDown',' '].includes(event.key)||event.shiftKey)return;
  if(root.classList.contains('intro-active'))return;
  const top=journey.getBoundingClientRect().top;if(top>2||top<-innerHeight*.35)return;
  event.preventDefault();playHero();
});
// Native touch/scrollbar scrolling can trigger the same first-visit handoff.
window.addEventListener('scroll',()=>{
  if(!enabled||heroPlayed||timeline.running||root.classList.contains('intro-active')||document.querySelector('dialog[open]'))return;
  const top=journey.getBoundingClientRect().top;
  if(top<-8&&top>-innerHeight*.35)playHero();
},{passive:true});
window.addEventListener('touchmove',event=>{
  if(timeline.running&&event.touches.length===1)event.preventDefault();
},{passive:false});
document.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{
  if(link.getAttribute('href')==='#work'){
    event.preventDefault();rememberHero();cancelPlayback();
    history.pushState(null,'','#work');showcase.open();return;
  }
  cancelPlayback();
}));
desktop.addEventListener('change',configure);
reduce.addEventListener('change',configure);
window.addEventListener('resize',requestPaint,{passive:true});
window.addEventListener('pageshow',requestPaint);
window.addEventListener('pagehide',cancelPlayback);

// The flip runs once; the physical project shelf remains independently browsable.
const projectDialog=setupProjectDialog(reduce);
const showcase=setupBookshelf(work,{isEnabled:()=>enabled,isHeroPlaying:()=>timeline.running,openProject:projectDialog.open});


const papers=[...document.querySelectorAll('.paper')];
const surfaces=papers.map(paper=>paper.querySelector('.paper-surface'));
let hovered=-1, hoverFrame=0, hoverExit=0, promotion=0;
let remembered=-1;
try{const id=sessionStorage.getItem('octavane:hero:front');remembered=papers.findIndex(p=>p.dataset.openProject===id);}catch{}
const pointer={x:0,y:0};
let orbitRotation=remembered>=0?orbitTarget(remembered,0):0,orbitDestination=orbitRotation;
let hoverLast=0,selectionPoint={x:-1000,y:-1000};
function canHover(){return !(enabled&&(visualProgress>.035||timeline.running));}
function resetHover(neutral=false){
  pointer.x=pointer.y=0;
  hovered=neutral?-1:(remembered<0?0:remembered);
  if(!neutral)orbitDestination=orbitTarget(hovered,orbitRotation);
  papers.forEach((p,i)=>p.classList.toggle('is-active',i===hovered));animateHover();
}
function animateHover(){if(!hoverFrame)hoverFrame=requestAnimationFrame(hoverTick);}
function hoverTick(now){
  hoverFrame=0;
  if(!canHover()){surfaces.forEach(s=>s.style.transform='');hoverLast=0;return;}
  const dt=Math.min(.04,(now-(hoverLast||now-16))/1000);hoverLast=now;
  const remaining=orbitDestination-orbitRotation;
  orbitRotation+=(reduce.matches&&!fullMotion)?remaining:remaining*(1-Math.exp(-5.2*dt));
  if(Math.abs(remaining)<.0005)orbitRotation=orbitDestination;
  const width=scene.clientWidth,height=scene.clientHeight,compact=width<700;
  papers.forEach((paper,i)=>{
    const pose=heroOrbitPose(i,orbitRotation,width,height,compact);
    sheets[i].style.zIndex=String(pose.z);
    sheets[i].style.transform=`translate3d(${pose.x}px,${pose.y}px,0) rotateZ(${pose.rotate}deg) scale(${pose.scale})`;
    surfaces[i].style.transform=`translate3d(${pointer.x*12}px,${pointer.y*9}px,0) rotateX(${-pointer.y*3}deg) rotateY(${pointer.x*4}deg)`;
  });
  if(Math.abs(orbitDestination-orbitRotation)>.0005)hoverFrame=requestAnimationFrame(hoverTick);else hoverLast=0;
}
function selectOrbit(index,event){
  if(!canHover()||index===hovered)return;
  if(event?.type.startsWith('pointer')){
    if(!finePointer.matches||Math.abs(orbitDestination-orbitRotation)>.035)return;
    if(Math.hypot(event.clientX-selectionPoint.x,event.clientY-selectionPoint.y)<10)return;
    selectionPoint={x:event.clientX,y:event.clientY};
  }
  hovered=remembered=index;root.dataset.featured=papers[index].dataset.openProject;
  try{sessionStorage.setItem('octavane:hero:front',papers[index].dataset.openProject);}catch{}
  orbitDestination=orbitTarget(index,orbitRotation);
  papers.forEach((p,n)=>p.classList.toggle('is-active',n===index));animateHover();
}
papers.forEach((paper,i)=>{
 paper.addEventListener('pointerenter',event=>selectOrbit(i,event));
 paper.addEventListener('pointermove',event=>selectOrbit(i,event));
 paper.addEventListener('focus',event=>selectOrbit(i,event));
});
scene.addEventListener('pointermove',event=>{
 if(!canHover()||event.pointerType==='touch'||!finePointer.matches)return;
 const box=scene.getBoundingClientRect();pointer.x=clamp((event.clientX-box.left)/box.width)-.5;pointer.y=clamp((event.clientY-box.top)/box.height)-.5;
 field.style.setProperty('--orbit-x',`${pointer.x*24}px`);field.style.setProperty('--orbit-y',`${pointer.y*16}px`);animateHover();
},{passive:true});
scene.addEventListener('pointerleave',()=>{pointer.x=pointer.y=0;selectionPoint={x:-1000,y:-1000};field.style.setProperty('--orbit-x','0px');field.style.setProperty('--orbit-y','0px');animateHover();});
window.addEventListener('resize',animateHover,{passive:true});

try { configure(); document.fonts?.ready.then(()=>{if(enabled){measure();requestPaint();}}); }
catch(error) { enabled=false;root.classList.remove('motion-enabled');reset();console.error('Motion disabled; standard project layout restored.',error); }

// Horizontal gestures select one orbit stop; vertical gestures retain page navigation.
let orbitTouch=null;
sheetsLayer.addEventListener('touchstart',event=>{
 if(event.touches.length!==1||timeline.running)return;
 const t=event.touches[0];orbitTouch={x:t.clientX,y:t.clientY,handled:false};
},{passive:true});
sheetsLayer.addEventListener('touchmove',event=>{
 if(!orbitTouch||event.touches.length!==1)return;
 const dx=event.touches[0].clientX-orbitTouch.x,dy=event.touches[0].clientY-orbitTouch.y;
 if(orbitTouch.handled){if(Math.abs(dx)>Math.abs(dy))event.preventDefault();return;}
 if(Math.abs(dx)>18&&Math.abs(dx)>Math.abs(dy)*1.2){
  event.preventDefault();orbitTouch.handled=true;
  selectOrbit(((remembered<0?0:remembered)+(dx<0?1:-1)+papers.length)%papers.length);
 }else if(dy< -18&&Math.abs(dy)>Math.abs(dx)&&!heroPlayed&&enabled){
  event.preventDefault();orbitTouch.handled=true;playHero();
 }
},{passive:false});
sheetsLayer.addEventListener('touchend',()=>{orbitTouch=null;},{passive:true});
sheetsLayer.addEventListener('touchcancel',()=>{orbitTouch=null;},{passive:true});

// Mobile section links remain available without taking space in the header.
const menuToggle=document.querySelector('.mobile-menu-toggle');
const mobileMenu=document.querySelector('#mobile-menu');
if(menuToggle && mobileMenu){
  const compact=matchMedia('(max-width: 899px)');
  const closeMenu=(restoreFocus=false)=>{
    mobileMenu.hidden=true;
    menuToggle.setAttribute('aria-expanded','false');
    menuToggle.setAttribute('aria-label','Open navigation');
    if(restoreFocus)menuToggle.focus();
  };
  const syncMenu=()=>{menuToggle.hidden=!compact.matches;if(!compact.matches)closeMenu();};
  menuToggle.addEventListener('click',()=>{
    const opening=mobileMenu.hidden;
    mobileMenu.hidden=!opening;
    menuToggle.setAttribute('aria-expanded',String(opening));
    menuToggle.setAttribute('aria-label',opening?'Close navigation':'Open navigation');
  });
  mobileMenu.addEventListener('click',event=>{if(event.target.closest('a'))closeMenu();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!mobileMenu.hidden){event.preventDefault();closeMenu(true);}});
  document.addEventListener('pointerdown',event=>{if(!mobileMenu.hidden&&!event.target.closest('.site-header'))closeMenu();});
  compact.addEventListener?.('change',syncMenu);syncMenu();
}

// Suspend decorative CSS and SVG orbit motion while Home is off-screen.
function syncOrbitMotion(){
 if(document.hidden||timeline.running||scene.classList.contains('orbit-paused'))orbitSvg?.pauseAnimations?.();
 else orbitSvg?.unpauseAnimations?.();
}
if('IntersectionObserver' in window){
 const visibility=new IntersectionObserver(entries=>{
  const visible=entries.some(entry=>entry.isIntersecting);
  scene.classList.toggle('orbit-paused',!visible);
  syncOrbitMotion();
 });
 visibility.observe(scene);
 document.addEventListener('visibilitychange',syncOrbitMotion);
 window.addEventListener('pagehide',()=>visibility.disconnect());
 window.addEventListener('pageshow',event=>{if(event.persisted)visibility.observe(scene);});
}
