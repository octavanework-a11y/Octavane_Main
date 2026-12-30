import { SERVICES } from './services.mjs';
import { PlaygroundScene } from './scene-engine.mjs?v=scroll-fix';

/**
 * Mount as a native section of the existing Octavane site.
 * No framework, iframe, remote assets, extra header, or scroll interception.
 * Returns {selectService, setHandoffProgress, destroy, openService, closeService}.
 */
export function mountPlayground(root, options = {}) {
  if(!(root instanceof HTMLElement)) throw new TypeError('mountPlayground expects an HTMLElement');
  if(root.dataset.opgMounted === 'true') throw new Error('Playground already mounted in this root');
  root.classList.add('opg');root.dataset.opgMounted = 'true';
  root.setAttribute('aria-labelledby','opg-section-title');
  const ac = new AbortController(); const signal = ac.signal;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = prefersReduced.matches && !document.documentElement.classList.contains('motion-opt-in');
  root.innerHTML = `
    <h2 class="opg__sr" id="opg-section-title">What We Do</h2>
    <div class="opg__world" aria-label="Explore Octavane services">
      <canvas class="opg__canvas" aria-hidden="true"></canvas>
      <p class="opg__studio">Digital Studio</p>
      <div class="opg__ghost" aria-hidden="true">CREATE</div>
      <div class="opg__grid" aria-hidden="true"></div>
      <div class="opg__ambient" aria-hidden="true"></div>
      <div class="opg__headline" id="opg-service-panel" role="tabpanel">
        <div class="opg__hero-copy">
          <div class="opg__category"></div>
          <h2 class="opg__service-title"><span></span><span></span></h2>
          <p class="opg__description"></p>
          <button type="button" class="opg__action" aria-haspopup="dialog">Explore this service ↗</button>
        </div>
      </div>
      <div class="opg__rail" role="tablist" aria-label="Services"></div>
    </div>
    <div class="opg__under" aria-hidden="true"></div>
    
    <div class="opg__sr" aria-live="polite"></div>`;

  // Portals the modal to body: avoids stacking-context clipping by shelf/hero transforms.
  const portal = document.createElement('div');portal.className='opg opg__portal';
  portal.innerHTML = `<div class="opg__overlay" aria-hidden="true">
    <div class="opg__dialog" role="dialog" aria-modal="true" tabindex="-1" aria-labelledby="opg-dialog-name" aria-describedby="opg-dialog-intro">
      <div class="opg__dialog-header"><strong id="opg-dialog-name"></strong><button type="button" class="opg__close" aria-label="Close service details">×</button></div>
      <div class="opg__dialog-hero">
        <div><div class="opg__manifesto"></div><p id="opg-dialog-intro"></p></div>
        <div class="opg__word-art" aria-hidden="true"><div class="opg__word-art-body"><span></span><span></span></div></div>
      </div>
      <div class="opg__detail"><h3>What we could create.</h3><div class="opg__options">
        <div class="opg__options-list"></div><div class="opg__detail-output"><h4></h4><p></p></div>
      </div></div>
      <div class="opg__dialog-footer"><button type="button" class="opg__all">Back to services</button><button type="button" class="opg__next">Explore next service →</button></div>
    </div></div>`;
  document.body.appendChild(portal);
  const $ = selector => root.querySelector(selector);
  const $$ = selector => portal.querySelector(selector);
  const world = $('.opg__world');
  const scene = new PlaygroundScene($('.opg__canvas'), { reducedMotion: reduced });
  const tabs = $('.opg__rail');
  let active = 0, modalOpen = false, priorFocus = null, previousOverflow = '', ro;
  let startX = 0, startY = 0, scrollActive = true;
  const cleanups=[]; const inertBefore=new Map();
  const listen=(target,event,handler,opts={})=>target.addEventListener(event,handler,{...opts,signal});
  const output=$$('.opg__detail-output');

  function selectService(index, { focus = false } = {}) {
    active = (index + SERVICES.length) % SERVICES.length;
    const s = SERVICES[active];
    $('.opg__headline').setAttribute('aria-labelledby',`opg-tab-${s.id}`);
    $('.opg__category').textContent = s.name;
    $('.opg__service-title').setAttribute('aria-label',s.title.join(' '));
    const compositions={
      websites:[['WEBSITES','strong'],['WITH','normal'],['PRESENCE.','fancy']],
      products:[['IDEAS INTO','normal'],['WORKING','strong'],['TOOLS.','large']],
      ai:[['MAKE','normal'],['KNOWLEDGE','strong'],['INTERACTIVE.','fancy long']],
      automation:[['LESS','normal'],['REPETITION.','strong'],[['MORE ','FLOW.'],'mixed']],
      ordering:[['DISCOVER.','medium'],['CHOOSE.','strong'],['ORDER.','large']],
      care:[['BUILT TO KEEP','medium'],['EVOLVING.','fancy']]
    };
    const heading=$('.opg__service-title');heading.dataset.world=s.id;heading.replaceChildren();
    compositions[s.id].forEach(([text,role])=>{
      const line=document.createElement('span');line.className='world-line ty-'+role.replaceAll(' ',' ty-');line.setAttribute('aria-hidden','true');
      if(role==='mixed'){line.append(document.createTextNode(text[0]));const em=document.createElement('em');em.className='oct-italic';em.textContent=text[1];line.append(em);}
      else if(role.startsWith('fancy')){const em=document.createElement('em');em.className='oct-italic';em.textContent=text;line.append(em);}
      else line.textContent=text;
      heading.append(line);
    });
    $('.opg__description').textContent = s.description;
    $('.opg__ghost').textContent = s.ghost;
    $('.opg__sr[aria-live]').textContent = s.name;
    scene.setService(active);
    [...tabs.children].forEach((btn,i)=>{
      btn.setAttribute('aria-selected',String(i===active));btn.tabIndex=i===active?0:-1;
    });
    const btn=tabs.children[active];
    if(btn) { const left=Math.max(0,btn.offsetLeft-tabs.clientWidth/2+btn.clientWidth/2); tabs.scrollTo({left,behavior:reduced?'instant':'smooth'});if(focus) btn.focus({preventScroll:true}); }
    const copy=$('.opg__hero-copy');copy.classList.remove('is-changing');
    if(!reduced){void copy.offsetWidth;copy.classList.add('is-changing');}
    root.dispatchEvent(new CustomEvent('octavane:service-change',{detail:{index:active,id:s.id,name:s.name},bubbles:true}));
  }
  SERVICES.forEach((s,i)=>{
    const btn=document.createElement('button');btn.type='button';btn.className='opg__tab';
    btn.setAttribute('role','tab');btn.id=`opg-tab-${s.id}`;btn.setAttribute('aria-controls','opg-service-panel');btn.textContent=s.nav;
    listen(btn,'click',()=>selectService(i));tabs.append(btn);
  });
  function setHandoffProgress(value){
    const t=Math.max(0,Math.min(1,Number(value)||0));
    // 1 means V5 is fully released, 0 means orange handoff still covers the scene.
    world.style.setProperty('--opg-cover',`${Math.round((1-t)*165)}%`);
    world.style.setProperty('--opg-handoff',t.toFixed(3));
  }
  setHandoffProgress(1);
  function renderOutcome(index){
    const s=SERVICES[active],o=s.outcomes[index];
    const [x,y]=$$('.opg__word-art-body').children;x.textContent=o.words[0];y.textContent=o.words[1];
    x.className='outcome-support';y.className='outcome-main';
    if((s.id==='websites'&&index===1)||(['products','ai','automation','ordering','care'].includes(s.id)&&index===2))y.classList.add('oct-italic');
    if(s.id==='automation'&&index===1){x.textContent='STAY IN';y.textContent='SYNC.';}
    if(s.id==='ordering'&&index===2){x.textContent='MAKE IT';y.textContent='EASY.';}
    output.querySelector('h4').textContent=o.title;
    output.querySelector('p').textContent=o.description;
    [...$$('.opg__options-list').children].forEach((el,i)=>el.setAttribute('aria-pressed',String(index===i)));
    output.classList.remove('is-switching');if(!reduced){void output.offsetWidth;output.classList.add('is-switching');}
  }
  function fillService(index){
    active=(index+SERVICES.length)%SERVICES.length;
    selectService(active);
    const s=SERVICES[active];
    $$('#opg-dialog-name').textContent=s.name;
    $$('#opg-dialog-intro').textContent=s.intro;
    const manifesto=$$('.opg__manifesto');manifesto.replaceChildren();
    const displayLines=s.id==='websites'?['NOT ANOTHER','WEBSITE.','SOMETHING TO','REMEMBER.']:s.id==='care'?['LAUNCH','ISN\u2019T','THE END.','IT\u2019S THE','START.']:s.manifesto;
    manifesto.dataset.service=s.id;
    displayLines.forEach((line,i)=>{
      const wrap=document.createElement('div');wrap.className='opg__manifesto-line';wrap.style.setProperty('--line',i);
      const inner=document.createElement('span');
      wrap.classList.add(i===displayLines.length-1?'manifesto-payoff':(i===(s.id==='care'?2:1)?'manifesto-heavy':'manifesto-support'));
      const accents={websites:{'REMEMBER.':['','REMEMBER.']},products:{'POSSIBILITY.':['','POSSIBILITY.']},ai:{'INTERACTION.':['','INTERACTION.']},automation:{'MOMENTUM.':['','MOMENTUM.']},ordering:{'EFFORTLESS.':['','EFFORTLESS.']},care:{'START.':['','START.']}};
      const run=accents[s.id]?.[line];
      if(run){inner.setAttribute('aria-label',line);const plain=document.createElement('span');plain.textContent=run[0];plain.setAttribute('aria-hidden','true');const em=document.createElement('em');em.className='oct-italic';em.style.setProperty('--expressive-scale',({websites:'1.65em',products:'1.45em',ai:'1.5em',automation:'1.6em',ordering:'1.55em',care:'1.85em'})[s.id]);em.textContent=run[1];em.setAttribute('aria-hidden','true');inner.append(plain,em);}
      else inner.textContent=line;
      wrap.append(inner);manifesto.append(wrap);
    });
    const list=$$('.opg__options-list');list.replaceChildren();
    s.outcomes.forEach((o,i)=>{
      const button=document.createElement('button');button.type='button';button.className='opg__option';
      const t=document.createElement('span');t.textContent=o.title;
      const arr=document.createElement('span');arr.textContent='↗';button.append(t,arr);
      listen(button,'click',()=>renderOutcome(i));list.append(button);
    });
    renderOutcome(0);
    const dialog=$$('.opg__dialog');dialog.scrollTop=0;dialog.classList.remove('is-entering');
    if(!reduced){void dialog.offsetWidth;dialog.classList.add('is-entering');}
  }
  function openService(index=active){
    if(modalOpen){fillService(index);return;}
    priorFocus=root.contains(document.activeElement)?document.activeElement:$('.opg__action');modalOpen=true;fillService(index);
    const overlay=$$('.opg__overlay');overlay.classList.add('is-open');overlay.setAttribute('aria-hidden','false');
    previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
    for(const sibling of document.body.children){if(sibling===portal||['SCRIPT','STYLE','LINK'].includes(sibling.tagName))continue;inertBefore.set(sibling,sibling.inert);sibling.inert=true;}
    scene.stop();
    $$('.opg__close').focus({preventScroll:true});
  }
  function closeService(){
    if(!modalOpen)return;
    modalOpen=false;
    const overlay=$$('.opg__overlay');overlay.classList.remove('is-open');
    document.body.style.overflow=previousOverflow;for(const [element,wasInert] of inertBefore)element.inert=wasInert;inertBefore.clear();
    if(scrollActive)scene.start();
    if(priorFocus&&priorFocus.isConnected)priorFocus.focus({preventScroll:true});
    overlay.setAttribute('aria-hidden','true');
  }
  listen($('.opg__action'),'click',()=>openService());
  listen($$('.opg__close'),'click',closeService);
  listen($$('.opg__all'),'click',closeService);
  listen($$('.opg__next'),'click',()=>fillService(active+1));
  listen($$('.opg__overlay'),'click',e=>{if(e.target===$$('.opg__overlay'))closeService();});
  listen(document,'keydown',e=>{
    if(!modalOpen)return;
    if(e.key==='Escape'){e.preventDefault();closeService();return;}
    if(e.key!=='Tab')return;
    const focusable=[...$$('.opg__dialog').querySelectorAll('button:not(:disabled),a[href]')];
    if(!focusable.length)return;
    const first=focusable[0],last=focusable[focusable.length-1];
    if(!portal.contains(document.activeElement)){e.preventDefault();(e.shiftKey?last:first).focus();}
    else if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  });
  listen(tabs,'keydown',e=>{
    if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
    e.preventDefault();
    const next=e.key==='Home'?0:e.key==='End'?SERVICES.length-1:active+(e.key==='ArrowRight'?1:-1);
    selectService(next,{focus:true});
  });
  listen(world,'pointermove',e=>{
    if(e.pointerType==='touch')return;
    const box=world.getBoundingClientRect(),x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
    scene.setPointer((x-.5)*2,(y-.5)*2);
    world.style.setProperty('--opg-x',`${Math.round(x*100)}%`);
    world.style.setProperty('--opg-y',`${Math.round(y*100)}%`);
  },{passive:true});
  listen(world,'pointerleave',()=>scene.setPointer(0,0));
  const wordArt=$$('.opg__word-art');
  listen(wordArt,'pointermove',e=>{
    if(reduced||e.pointerType==='touch')return;
    const r=wordArt.getBoundingClientRect(),x=((e.clientX-r.left)/r.width-.5)*2,y=((e.clientY-r.top)/r.height-.5)*2;
    wordArt.style.setProperty('--opg-rot-x',`${-y*6}deg`);
    wordArt.style.setProperty('--opg-rot-y',`${x*7}deg`);
  },{passive:true});
  listen(wordArt,'pointerleave',()=>{wordArt.style.setProperty('--opg-rot-x','0deg');wordArt.style.setProperty('--opg-rot-y','0deg');});
  listen(world,'touchstart',e=>{if(e.touches.length!==1)return;startX=e.touches[0].clientX;startY=e.touches[0].clientY;},{passive:true});
  listen(world,'touchend',e=>{
    if(e.target.closest('button,.opg__rail')||modalOpen)return;
    const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;
    if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.25)selectService(active+(dx<0?1:-1));
  },{passive:true});
  function syncSceneVisibility(){
    if(document.hidden){if(scene.active)scene.stop();scrollActive=false;return;}
    const bounds=world.getBoundingClientRect();
    const visible=bounds.bottom>0&&bounds.top<innerHeight;
    const shouldRun=visible&&!document.hidden&&!modalOpen&&!reduced;
    if(scene.active!==shouldRun)scene.setActive(shouldRun);
    scrollActive=visible&&!document.hidden&&!reduced;
  }
  listen(window,'scroll',syncSceneVisibility,{passive:true});
  listen(window,'resize',syncSceneVisibility);
  listen(window,'pageshow',syncSceneVisibility);
  listen(document,'visibilitychange',syncSceneVisibility);
  const visibilityTimer=setInterval(syncSceneVisibility,160);
  if(typeof ResizeObserver!=='undefined') {ro=new ResizeObserver(()=>{scene.resize();syncSceneVisibility();});ro.observe(world);}
  selectService(0);syncSceneVisibility();
  // Optional move to contact uses the existing #contact route; no fake backend.
  function destroy(){
    closeService();ac.abort();clearInterval(visibilityTimer);ro?.disconnect();scene.destroy();portal.remove();
    root.innerHTML='';root.classList.remove('opg');delete root.dataset.opgMounted;
  }
  return { selectService, setHandoffProgress, openService, closeService, destroy, get currentService(){return SERVICES[active];} };
}
