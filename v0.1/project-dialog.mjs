import {projects} from './projects.mjs';

const rectFrame=rect=>({left:`${rect.left}px`,top:`${rect.top}px`,width:`${rect.width}px`,height:`${rect.height}px`});
const valid=rect=>rect&&rect.width>3&&rect.height>3;

export function setupProjectDialog(reduced){
  const dialog=document.getElementById('project-dialog');
  if(typeof dialog?.showModal!=='function')return {open:id=>window.open(projects.find(p=>p.id===id)?.url,'_blank','noopener')};
  const closeButton=dialog.querySelector('.project-dialog-close');
  const layout=dialog.querySelector('.project-dialog-layout');
  const image=dialog.querySelector('.project-dialog-image img');
  const copy=dialog.querySelector('.project-dialog-copy');
  const isReduced=()=>reduced.matches&&!document.documentElement.classList.contains('motion-opt-in');
  let opener=null,source=null,proxy=null,closing=false,deadline=0,previousOverflow='',animations=[];
  function clearMotion(){clearTimeout(deadline);animations.forEach(a=>a.cancel());animations=[];}
  function animate(element,frames,options){
    const animation=element.animate(frames,{fill:'both',...options});animations.push(animation);return animation;
  }
  function removeProxy(){proxy?.remove();proxy=null;}
  function flightFrames(from,to,opening){
    const base=opening?to:from;
    Object.assign(proxy.style,rectFrame(base),{transformOrigin:'top left'});
    const pose=r=>`translate3d(${r.left-base.left}px,${r.top-base.top}px,0) scale(${r.width/base.width},${r.height/base.height})`;
    return [{transform:pose(from),opacity:1},{transform:pose(to),opacity:1}];
  }
  function makeProxy(rect){
    removeProxy();proxy=document.createElement('div');proxy.className='project-zoom-proxy';proxy.setAttribute('aria-hidden','true');
    Object.assign(proxy.style,rectFrame(rect),{borderRadius:'6px'});
    const clone=document.createElement('img');clone.src=image.src;clone.alt='';proxy.append(clone);dialog.append(proxy);
  }
  function finishOpen(){
    clearMotion();removeProxy();dialog.classList.remove('is-morphing');
    dialog.dataset.state='open';closeButton.focus({preventScroll:true});
  }
  function finalize(){
    clearMotion();removeProxy();source?.classList.remove('is-zoom-source');source=null;
    dialog.classList.remove('is-morphing','is-closing');
    if(dialog.open)dialog.close();
    dialog.dataset.state='closed';closing=false;document.body.style.overflow=previousOverflow;
    if(opener?.isConnected)opener.focus({preventScroll:true});
  }
  function dialogTokens(){
    const s=getComputedStyle(document.documentElement);
    return {
      bg:s.getPropertyValue('--dialog-bg').trim()||'#fbf9f4',
      border:s.getPropertyValue('--dialog-border').trim()||'rgba(20, 22, 22, 0.16)',
      shadow:s.getPropertyValue('--dialog-shadow').trim()||'0 30px 90px rgba(20, 22, 22, 0.22)',
    };
  }
  function close(){
    if(!dialog.open||closing)return;
    closing=true;
    const from=proxy?.getBoundingClientRect()||image.getBoundingClientRect();
    const to=source?.getBoundingClientRect();
    const copyOpacity=getComputedStyle(copy).opacity;
    const shellStyle=getComputedStyle(dialog);
    const shellColor=shellStyle.backgroundColor;
    const tokens=dialogTokens();
    clearMotion();
    if(isReduced()||typeof dialog.animate!=='function'){finalize();return;}
    dialog.classList.add('is-morphing','is-closing');dialog.dataset.state='closing';
    makeProxy(from);
    animate(copy,[{opacity:copyOpacity,transform:'translateY(0)'},{opacity:0,transform:'translateY(10px)'}],{duration:180,easing:'ease-in'});
    animate(closeButton,[{opacity:1},{opacity:0}],{duration:180});
    animate(dialog,[{backgroundColor:shellColor,borderColor:tokens.border,boxShadow:tokens.shadow},{backgroundColor:'transparent',borderColor:'transparent',boxShadow:'0 0 0 #0000'}],{duration:230,easing:'ease-in'});
    const destination=valid(to)?{...rectFrame(to),borderRadius:'2px',opacity:1}:{...rectFrame(from),borderRadius:'12px',opacity:0};
    const flight=animate(proxy,valid(to)?flightFrames(from,to,false):[{opacity:1},{opacity:0}],{duration:560,easing:'cubic-bezier(.65,0,.2,1)'});
    flight.onfinish=finalize;deadline=setTimeout(finalize,680);
  }
  function open(id,trigger,sourceElement){
    const project=projects.find(p=>p.id===id);if(!project||dialog.open)return;
    opener=trigger;source=sourceElement||trigger?.querySelector('img');closing=false;
    const from=source?.getBoundingClientRect();
    image.src=`assets/${project.image}`;image.alt=`${project.name} website preview`;
    dialog.querySelector('.project-dialog-category').textContent=project.category;
    dialog.querySelector('h2').textContent=project.name;
    dialog.querySelector('#project-dialog-brief').textContent=project.brief;
    dialog.querySelector('ul').replaceChildren(...project.highlights.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
    dialog.querySelector('.project-dialog-visit').href=project.url;
    dialog.querySelector('.project-dialog-domain').textContent=new URL(project.url).hostname;
    previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
    dialog.showModal();dialog.scrollTop=0;dialog.dataset.state='opening';
    if(isReduced()||typeof dialog.animate!=='function'||!valid(from)){finishOpen();return;}
    const to=image.getBoundingClientRect();
    source.classList.add('is-zoom-source');dialog.classList.add('is-morphing');makeProxy(from);
    const tokens=dialogTokens();
    animate(dialog,[{backgroundColor:'transparent',borderColor:'transparent',boxShadow:'0 0 0 #0000'},{backgroundColor:tokens.bg,borderColor:tokens.border,boxShadow:tokens.shadow}],{duration:440,delay:140,easing:'ease-out'});
    animate(copy,[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],{duration:440,delay:230,easing:'cubic-bezier(.22,1,.36,1)'});
    animate(closeButton,[{opacity:0},{opacity:1}],{duration:240,delay:350});
    const flight=animate(proxy,flightFrames(from,to,true),{duration:720,easing:'cubic-bezier(.2,.85,.2,1)'});
    flight.onfinish=finishOpen;deadline=setTimeout(finishOpen,850);
  }
  document.addEventListener('click',event=>{
    const trigger=event.target.closest('[data-open-project]');
    if(!trigger||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button>0)return;
    event.preventDefault();open(trigger.dataset.openProject,trigger,trigger.querySelector('img'));
  });
  closeButton.addEventListener('click',close);
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close();
  });
  window.addEventListener('pagehide',()=>{if(dialog.open)finalize();});
  window.addEventListener('resize',()=>{if(dialog.open&&!closing&&dialog.dataset.state==='opening')finishOpen();});
  reduced.addEventListener('change',()=>{if(isReduced()&&dialog.open){if(closing)finalize();else finishOpen();}});
  return {open,close};
}
