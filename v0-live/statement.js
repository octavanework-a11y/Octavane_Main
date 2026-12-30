import {nextStatementBeat, statementScrollFrame, STATEMENT_END} from './statement-beats.mjs';
import {createMotionFrame} from './motion-frame.mjs';

(()=>{
const root=document.getElementById('octV5');if(!root||root.dataset.ready)return;root.dataset.ready='1';
const elements=new Map([...root.querySelectorAll('[id]')].map(element=>[element.id,element]));
const $=id=>elements.get(id), stage=$('v5-stage');
const clamp=x=>Math.max(0,Math.min(1,x)),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)},win=(a,b,c,d,x)=>sm(a,b,x)*(1-sm(c,d,x));
let p=0,lastRendered=-1,mx=0,my=0; const letters=[];
$('v5-i3').setAttribute('aria-label','ORDINARY.');
for(const ch of 'ORDINARY.'){const e=document.createElement('span');e.textContent=ch;if(!letters.length)e.className='oct-italic';e.setAttribute('aria-hidden','true');$('v5-i3').appendChild(e);letters.push(e)}
// Decorative examples from public WordPress theme previews, shuffled per visit.
const previews=["twentytwentyfive.png", "hello-elementor.png", "astra.jpg", "twentytwentyfour.png", "kadence.png", "twentytwentythree.png", "extendable.png", "hello-biz.png", "oceanwp.png", "blocksy.jpg", "generatepress.png", "twentytwentyone.png"];
for(let i=previews.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[previews[i],previews[j]]=[previews[j],previews[i]];}
const cards=[];for(let i=0;i<11;i++) {const el=document.createElement('div');el.className='browser';const bar=document.createElement('div');bar.className='browserTop';for(let k=0;k<3;k++)bar.appendChild(document.createElement('i'));const img=document.createElement('img');img.className='tunnel-preview';img.src=`assets/tunnel-examples/${previews[i%previews.length]}`;img.alt='';img.decoding='async';img.loading='lazy';el.append(bar,img);$('v5-browserstack').appendChild(el);cards.push(el)}
const nav=[...root.querySelectorAll('#v5-chapters button')];
function put(id,o,y=0,scale=1){const e=$(id);e.style.opacity=String(clamp(o));e.style.transform=`translate3d(0,${y}px,0) scale(${scale})`}
function rev(id,a,b){const t=sm(a,b,p);put(id,t,55*(1-t),.94+.06*t)}
const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
function render(){
 const rect=root.getBoundingClientRect();
 if(rect.bottom < -innerHeight || rect.top > innerHeight * 2) return;
 p=clamp(-rect.top/Math.max(1,root.offsetHeight-stage.clientHeight))*STATEMENT_END;
 if(p===lastRendered)return;
 lastRendered=p;
 $('v5-intro').style.opacity=String(1-sm(.21,.30,p));
 put('v5-i1',.75+.25*sm(0,.08,p),20*(1-sm(0,.08,p)));rev('v5-i2',.055,.14);rev('v5-i3',.105,.205);
 $('v5-ibody').style.opacity=String(win(.12,.21,.19,.28,p));
 const breakIt=sm(.20,.305,p),x=[-125,-86,-42,-22,25,53,84,131,174],y=[-45,44,-74,27,65,-52,46,-90,67];letters.forEach((e,i)=>{e.style.transform=`translate3d(${x[i]*breakIt}px,${y[i]*breakIt}px,0) rotate(${(i%2?1:-1)*18*breakIt}deg)`;e.style.opacity=String(1-sm(.25,.31,p))});
 $('v5-ghost').style.opacity=String(win(.01,.09,.25,.34,p)*.8);$('v5-ghost').style.transform=`translateX(${-p*250}px)`;
 const pattern=win(.20,.26,.345,.43,p);$('v5-pattern').style.opacity=String(pattern);rev('v5-p1',.19,.28);rev('v5-p2',.23,.32);rev('v5-p3',.27,.37);
 $('v5-ticker').style.opacity=String(win(.23,.29,.38,.48,p));$('v5-tickermove').style.transform=`translateX(${-p*920}px)`;
 $('v5-grid').style.transform=`perspective(700px) rotateX(${15+sm(.25,.60,p)*42}deg) scale(${1.18+sm(.25,.60,p)*1.15})`;
 const tunnel=win(.335,.39,.655,.73,p);$('v5-tunnel').style.opacity=String(tunnel);const u=clamp((p-.33)/.35);
 cards.forEach((e,i)=>{const z=-150-i*290+u*3600,xx=Math.sin(i*2.2)*39+mx*15,yy=Math.cos(i*2.6)*25+my*14;e.style.transform=`translate3d(calc(-50% + ${xx}px),calc(-50% + ${yy}px),${z}px) rotateZ(${Math.sin(i*1.8)*3}deg) rotateY(${mx*5}deg)`;e.style.opacity=String(clamp(sm(-1900,-370,z)*(1-sm(250,830,z))*tunnel))});
 $('v5-target').style.transform=`translate(-50%,-50%) scale(${.25+u*4}) rotate(${u*60}deg)`;
 const question=win(.48,.54,.625,.69,p);$('v5-question').style.opacity=String(question);rev('v5-q1',.46,.535);rev('v5-q2',.50,.57);rev('v5-q3',.54,.61);$('v5-q4').style.opacity=String(sm(.55,.63,p));
 const creamIn=sm(.615,.715,p),creamOut=sm(.785,.855,p);$('v5-cream').style.clipPath=`inset(${(1-creamIn)*100}% 0 ${creamOut*100}% 0)`;
 const cr=win(.66,.73,.80,.85,p);['v5-c0','v5-c4'].forEach(id=>$(id).style.opacity=String(cr));rev('v5-c1',.66,.73);rev('v5-c2',.685,.75);rev('v5-c3',.71,.78);$('v5-ribbon').style.transform=`translate3d(${-80+sm(.65,.82,p)*160}px,${-50+sm(.65,.82,p)*55}px,0)`;
 const wipe=sm(.795,.89,p);$('v5-wipe').style.clipPath=`circle(${wipe*160}% at 83% 72%)`;
 const final=win(.825,.885,.952,.99,p);$('v5-final').style.opacity=String(final);rev('v5-f1',.815,.88);rev('v5-f2',.85,.91);rev('v5-f3',.88,.955);$('v5-under').style.width=(sm(.88,.955,p)*130)+'px';$('v5-f4').style.opacity=String(sm(.90,.955,p));
 const next=sm(.960,.997,p);$('v5-services').style.opacity=String(next);put('v5-next',next,(1-next)*55);
 const lineOpacity=win(.035,.16,.7,.86,p);for(const id of ['v5-waveline','v5-waveblur']){const el=$(id);el.style.strokeDasharray='1700';el.style.strokeDashoffset=String(1700*(1-sm(.09,.76,p)));el.style.opacity=String(lineOpacity)}
 $('v5-cross').style.opacity=String(win(.07,.14,.57,.67,p)*.65);
 stage.classList.toggle('lite',p>.68 && p<.9 || p>.91);
 const pct=String(Math.round(p*100)).padStart(2,'0');$('v5-count').textContent=pct;
 let chapter='THE THOUGHT',phase='01 / THE STATEMENT',n=0;
 if(p>.2){chapter='COPY / PASTE / REPEAT';phase='02 / BREAK THE PATTERN';n=1}
 if(p>.35){chapter='THE GENERIC TUNNEL';phase='03 / THROUGH THE SAME';n=2}
 if(p>.64){chapter='YOUR STORY IS DIFFERENT';phase='04 / THE INTERRUPTION';n=3}
 if(p>.815){chapter='BUILD SOMETHING DIFFERENT';phase='05 / THE BREAKTHROUGH';n=4}
 if(p>.96){chapter='NEXT / WHAT WE DO';phase='06 / NEXT CHAPTER'}
 if($('v5-chapter').textContent!==chapter){$('v5-chapter').textContent=chapter;$('v5-phase').textContent=phase;nav.forEach((b,i)=>b.classList.toggle('active',n===i));}
}
let entryArmed=false,flingUntil=0;
window.addEventListener('touchstart',e=>{
 entryArmed=!e.target.closest('a,button,input,textarea,select,dialog,.opg__overlay')&&root.getBoundingClientRect().top>0;
 flingUntil=performance.now()+1800;
},{passive:true});
function guardEntry(){
 if(!entryArmed||playing||performance.now()>flingUntil||!motionEnabled())return;
 if(root.getBoundingClientRect().top<0){
  entryArmed=false;
  window.scrollTo({top:scrollY+root.getBoundingClientRect().top,behavior:'instant'});
  moveBeat(1);
 }
}
const renderFrame=createMotionFrame(render);
function update(){guardEntry();if(!playing)renderFrame.schedule();}
window.addEventListener('scroll',update,{passive:true}); window.addEventListener('resize',update); motionPreference.addEventListener?.('change',update);
// Each gesture advances to a complete composition. The document itself moves,
// so the existing sticky scene and the orange handoff remain in normal flow.

let playing=false, animation, touchY=null, touchHandled=false, touchStartTop=null, lastWheel=-Infinity, pendingDirection=0;
function inScene(){const r=root.getBoundingClientRect();return r.top<=innerHeight*.9 && r.bottom>=innerHeight-2 && root.offsetHeight>innerHeight+10;}
function motionEnabled(){return !motionPreference.matches||document.documentElement.classList.contains('motion-opt-in');}
function moveBeat(direction){
  if(!motionEnabled())return false;
  if(!inScene() || (direction<0 && root.getBoundingClientRect().top>2))return false;
  if(playing)return true;
  const rect=root.getBoundingClientRect(), distance=Math.max(1,root.offsetHeight-stage.clientHeight);
  const current=clamp(-rect.top/distance)*STATEMENT_END;
  const next=nextStatementBeat(current,direction);
  if(next===undefined)return false;
  const from=window.scrollY, to=from+rect.top+distance*(next/STATEMENT_END);
  const started=performance.now(),duration=direction>0?2100:1750;
  playing=true;
  renderFrame.cancel();
  animation=createMotionFrame(now=>{
    const {progress,eased}=statementScrollFrame(now-started,duration);
    window.scrollTo({top:from+(to-from)*eased,behavior:'instant'});
    render();
    if(progress<1){animation.schedule();return;}
    playing=false;animation=null;
    const pending=pendingDirection;pendingDirection=0;
    if(pending)moveBeat(pending);
  });
  animation.schedule();
  return true;
}
window.addEventListener('wheel',event=>{
  if(event.defaultPrevented||event.ctrlKey||event.metaKey||!motionEnabled()||Math.abs(event.deltaY)<2||Math.abs(event.deltaY)<Math.abs(event.deltaX)||event.target.closest?.('input,textarea,select,[contenteditable="true"]')||document.querySelector('dialog[open],.opg__overlay.is-open')||!inScene())return;
  const now=performance.now(), continuation=now-lastWheel<180;
  const direction=Math.sign(event.deltaY);
  lastWheel=now;
  if(playing){
    if(!continuation)pendingDirection=direction;
    event.preventDefault();
    return;
  }
  if(continuation){
    if(nextStatementBeat(p,direction)!==undefined)event.preventDefault();
    return;
  }
  if(moveBeat(direction))event.preventDefault();
},{passive:false});
window.addEventListener('touchstart',event=>{touchY=event.touches.length===1?event.touches[0].clientY:null;touchHandled=false;touchStartTop=event.target.closest('a,button,input,textarea,select')?null:root.getBoundingClientRect().top;},{passive:true});
window.addEventListener('touchmove',event=>{if(touchY===null||event.touches.length!==1||document.querySelector('dialog[open],.opg__overlay.is-open'))return;const delta=touchY-event.touches[0].clientY;if(Math.abs(delta)<12)return;if(touchHandled){if(playing)event.preventDefault();return;}if(playing){pendingDirection=Math.sign(delta);touchHandled=true;event.preventDefault();return;}if(moveBeat(Math.sign(delta))){touchHandled=true;event.preventDefault();}},{passive:false});
window.addEventListener('touchend',()=>{
 // Catch a momentum fling crossing the section before the next touchmove arrives.
 if(motionEnabled()&&!touchHandled&&!playing&&touchStartTop>innerHeight*.9&&root.getBoundingClientRect().top<0){
  window.scrollTo({top:scrollY+root.getBoundingClientRect().top,behavior:'instant'});moveBeat(1);
 }
 touchY=null;touchHandled=false;touchStartTop=null;
},{passive:true});
window.addEventListener('keydown',event=>{if(event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.target.closest('input,textarea,select,button,a,[contenteditable="true"]')||document.querySelector('dialog[open],.opg__overlay.is-open'))return;const direction=['ArrowDown','PageDown',' '].includes(event.key)?1:['ArrowUp','PageUp'].includes(event.key)?-1:0;if(direction&&moveBeat(direction))event.preventDefault();});
window.addEventListener('touchcancel',()=>{touchY=null;touchHandled=false;touchStartTop=null;entryArmed=false;},{passive:true});
function cancelBeat(){animation?.cancel();animation=null;playing=false;pendingDirection=0;}
window.addEventListener('pagehide',()=>{cancelBeat();renderFrame.cancel();});
window.addEventListener('pageshow',update);
let statementWidth=innerWidth;
window.addEventListener('resize',()=>{
 // Mobile browser chrome changes height while scrolling; it must not cancel a beat.
 if(Math.abs(innerWidth-statementWidth)>2){statementWidth=innerWidth;cancelBeat();}
});
motionPreference.addEventListener?.('change',cancelBeat);
window.addEventListener('keydown',event=>{if(['Escape','Home','End'].includes(event.key))cancelBeat();});
document.addEventListener('click',event=>{const link=event.target.closest?.('a[href^="#"]');if(link&&link.hash!=='#big-statement')cancelBeat();});
stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5;stage.style.setProperty('--mx',((mx+.5)*100)+'%');stage.style.setProperty('--my',((my+.5)*100)+'%')});
render();
})();

