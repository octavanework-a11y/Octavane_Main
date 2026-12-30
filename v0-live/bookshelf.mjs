import {clamp} from './motion-model.mjs';
import {bookPose,wrapShelf} from './bookshelf-model.mjs';
import {createMotionFrame} from './motion-frame.mjs';

export function setupBookshelf(work,{isEnabled,isHeroPlaying,openProject}){
  const gallery=work.querySelector('.bookshelf-gallery');
  const stage=work.querySelector('.bookshelf-stage');
  const books=[...stage.querySelectorAll('.shelf-book')];
  const count=books.length;
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  const status=work.querySelector('.bookshelf-status');
  const prompt=work.querySelector('.bookshelf-hover-label');
  const ledge=work.querySelector('.bookshelf-ledge');
  let metrics={height:300,spine:45,depth:186,gap:8};
  let cursor=0,target=0,active=0,clock=0,visible=true;
  let hovered=-1,lastWheel=-Infinity;
  let drag=null,wasDragged=false,pendingOpen=null,openDeadline=0,entrance=null;
  const lifts=books.map(()=>0),pointer={x:0,y:0};
  const modal=()=>!!document.querySelector('dialog[open]');
  const top=()=>work.getBoundingClientRect().top+scrollY;
  const travel=()=>Math.max(0,work.offsetHeight-innerHeight);
  const pinned=()=>isEnabled()&&scrollY>=top()-3&&scrollY<=top()+travel()+3;
  const moving=()=>Math.abs(target-cursor)>.012;
  const motion=createMotionFrame(tick);
  const wake=()=>{if(visible&&!modal())motion.schedule();};
  function announce(){
    status.textContent=`Showing ${books[active].querySelector('.book-cover-title').textContent}. Hover to lift a book; click to centre it and explore the project.`;
    work.dataset.active=String(active+1);
  }
  function selectBook(index,{syncPage=false,immediate=false}={}){
    index=clamp(index,0,count-1);
    active=clamp(index,0,count-1);
    const center=active;
    target+=wrapShelf(center-target,count);
    if(immediate)cursor=target;
    if(syncPage&&isEnabled())window.scrollTo({top:top()+active/Math.max(1,count-1)*travel(),behavior:'instant'});
    announce();wake();
  }
  function openSelected(){
    if(pendingOpen===null)return;
    clearTimeout(openDeadline);
    const book=books[pendingOpen];pendingOpen=null;
    hovered=-1;prompt.classList.remove('is-visible');
    openProject(book.dataset.project,book,book.querySelector('.book-preview'));
  }
  function queueProject(index){
    selectBook(index,{syncPage:pinned()});
    pendingOpen=index;
    clearTimeout(openDeadline);
    openDeadline=setTimeout(()=>{
      if(pendingOpen!==index||modal())return;
      cursor=target;
      if(visible){
        motion.cancel();
        tick(performance.now());
      }else openSelected();
    },1500);
    wake();
  }
  function resize(){
    const rect=gallery.getBoundingClientRect();
    const height=Math.max(160,Math.min(rect.height*.78,rect.width*(rect.width<700?.72:.31),420));
    metrics={height,spine:height*.15,depth:height*.62,gap:height*.028};
    work.style.setProperty('--book-height',`${height}px`);
    work.style.setProperty('--book-spine',`${metrics.spine}px`);
    work.style.setProperty('--book-depth',`${metrics.depth}px`);
    work.style.setProperty('--shelf-width',`${Math.min(rect.width*.98,metrics.depth+metrics.spine*(count-1)+metrics.gap*(count+1)+44)}px`);
    wake();
  }
  function tick(now){
    if(modal()||!visible){clock=0;return;}
    const dt=Math.min(.065,(now-(clock||now-16))/1000);clock=now;
    const damping=1-Math.exp(-(drag?12:6.6)*dt);
    cursor+=(target-cursor)*damping;
    if(Math.abs(target-cursor)<.0005)cursor=target;
    let unsettled=moving();
    books.forEach((book,index)=>{
      const pose=bookPose(index,cursor,metrics,count);
      const wanted=hovered===index?1:0;
      lifts[index]+=(wanted-lifts[index])*(1-Math.exp(-10*dt));
      if(Math.abs(wanted-lifts[index])>.002)unsettled=true;
      const lift=lifts[index];
      book.classList.toggle('is-hovered',hovered===index);
      book.style.zIndex=String(Math.round(200-Math.abs(pose.relative)*8+lift*5));
      book.style.transform=`translate3d(${pose.x}px,${pose.y-lift*metrics.height*.065}px,${pose.z+lift*metrics.height*.07}px) rotateZ(${pose.rotateZ}deg) rotateX(${-pointer.y*3*pose.turn}deg) rotateY(${pose.rotateY+pointer.x*3*pose.turn}deg)`;
      book.style.visibility=Math.abs(pose.x)<gallery.clientWidth*.65+metrics.depth?'visible':'hidden';
      book.querySelector('.book-cover').classList.toggle('face-visible',pose.turn>.035);
      book.style.setProperty('--shade-spine',String(pose.turn*.45));
      book.style.setProperty('--shade-cover',String((1-pose.turn)*.3));
      book.setAttribute('aria-current',String(Math.abs(pose.relative)<.3));
    });
    // Perspective changes the projected width and feet, so measure the painted row.
    if(matchMedia('(pointer:coarse)').matches){
      ledge.style.left='0px';ledge.style.width='100%';
      ledge.style.top=`${gallery.clientHeight/2+metrics.height/2+8}px`;
    }else{
    const galleryBox=gallery.getBoundingClientRect();
    const bounds=books.map(book=>book.querySelector(book.getAttribute('aria-current')==='true'?'.book-cover':'.book-spine').getBoundingClientRect());
    const left=Math.min(...bounds.map(r=>r.left))-galleryBox.left-16;
    const right=Math.max(...bounds.map(r=>r.right))-galleryBox.left+16;
    ledge.style.left=`${left}px`;ledge.style.width=`${right-left}px`;
    ledge.style.top=`${Math.max(...bounds.map(r=>r.bottom))-galleryBox.top+2}px`;
    }
    prompt.classList.toggle('is-visible',hovered>=0);
    if(hovered>=0){
      const book=books[hovered],face=book.querySelector(book.getAttribute('aria-current')==='true'?'.book-cover':'.book-spine');
      const r=face.getBoundingClientRect(),g=gallery.getBoundingClientRect();
      prompt.style.left=`${clamp(r.left+r.width/2-g.left,94,g.width-94)}px`;
      prompt.style.top=`${Math.max(40,r.top-g.top-18)}px`;
    }
    work.dataset.settled=String(!moving());
    if(pendingOpen!==null&&!moving()){
      openSelected();
      clock=0;return;
    }
    if(unsettled||drag)wake();else clock=0;
  }
  // Projected faces of a zero-size 3D anchor have inconsistent browser hit testing.
  // Resolve their visible geometry while retaining the real links for keyboard use.
  function hitBook(x,y){
    return books.map((book,index)=>({book,index,z:Number(book.style.zIndex)||0})).sort((a,b)=>b.z-a.z).find(({book})=>{
      if(book.style.visibility==='hidden')return false;
      const face=book.querySelector(book.getAttribute('aria-current')==='true'?'.book-cover':'.book-spine');
      const r=face.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;
    })?.index??-1;
  }
  function hoverAt(index,event){
    if(index===hovered)return;
    hovered=index;wake();
  }
  books.forEach((book,index)=>{
    book.addEventListener('pointerenter',event=>{
      if(!fine.matches||drag||modal()||event.pointerType==='touch')return;
      hoverAt(index,event);
    });
    book.addEventListener('pointerleave',()=>{if(hovered===index)hovered=-1;wake();});
    book.addEventListener('focus',()=>{hovered=index;wake();});
    book.addEventListener('blur',()=>{hovered=-1;wake();});
    book.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||event.button>0)return;
      event.preventDefault();event.stopPropagation();
      if(wasDragged||modal())return;
      queueProject(index);
    });
  });
  gallery.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||modal())return;
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();pendingOpen=null;
    selectBook(event.key==='Home'?0:event.key==='End'?count-1:clamp(active+(event.key==='ArrowRight'?1:-1),0,count-1),{syncPage:pinned()});
  });
  window.addEventListener('wheel',event=>{
    if(event.defaultPrevented||event.ctrlKey||event.metaKey||modal()||isHeroPlaying()||!pinned())return;
    const horizontal=Math.abs(event.deltaX)>Math.abs(event.deltaY);
    const delta=horizontal?event.deltaX:event.deltaY;if(!delta)return;
    const now=performance.now();
    if(moving()||now-lastWheel<180){lastWheel=now;event.preventDefault();return;}
    const next=active+Math.sign(delta);
    if(next<0||next>=count)return;
    event.preventDefault();lastWheel=now;pendingOpen=null;hovered=-1;
    selectBook(next,{syncPage:true});
  },{passive:false});
  window.addEventListener('scroll',()=>{
    const bounds=gallery.getBoundingClientRect();
    if(!visible&&bounds.bottom>=-100&&bounds.top<=innerHeight+100){visible=true;wake();}
    if(!pinned()||moving()||modal()||isHeroPlaying())return;
    const pair=Math.round(clamp((scrollY-top())/Math.max(1,travel()))*(count-1));
    if(pair!==active){pendingOpen=null;selectBook(pair);}
  },{passive:true});
  gallery.addEventListener('pointerdown',event=>{
    if(event.button!==0||modal())return;
    if(event.pointerType!=='touch'){event.preventDefault();gallery.focus({preventScroll:true});}
    if(event.target.closest('.bookshelf-hover-label'))return;
    pendingOpen=null;wasDragged=false;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,start:target};
  });
  gallery.addEventListener('pointermove',event=>{
    if(modal())return;
    if(event.target.closest('.bookshelf-hover-label'))return;
    const rect=gallery.getBoundingClientRect();
    pointer.x=clamp((event.clientX-rect.left)/rect.width)-.5;
    pointer.y=clamp((event.clientY-rect.top)/rect.height)-.5;
    if(drag&&drag.id===event.pointerId){
      const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
      if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)){wasDragged=true;gallery.setPointerCapture(event.pointerId);}
      if(wasDragged)target=drag.start-dx/(metrics.spine+metrics.gap)*.4;
    }
    if(!drag){const hit=hitBook(event.clientX,event.clientY);hoverAt(hit,event);gallery.style.cursor=hit>=0?'pointer':'grab';}
    wake();
  });
  gallery.addEventListener('click',event=>{
    if(event.target.closest('.shelf-book')||wasDragged||modal())return;
    const index=hitBook(event.clientX,event.clientY);if(index<0)return;
    event.preventDefault();event.stopPropagation();
    if(event.ctrlKey||event.metaKey){window.open(books[index].href,'_blank','noopener');return;}
    queueProject(index);
  });
  function endDrag(event){
    if(!drag||drag.id!==event.pointerId)return;
    if(wasDragged){
      const index=((Math.round(target)%count)+count)%count;
      selectBook(index,{syncPage:pinned()});
    }
    drag=null;setTimeout(()=>{wasDragged=false;},0);wake();
  }
  gallery.addEventListener('pointerup',endDrag);gallery.addEventListener('pointercancel',endDrag);
  gallery.addEventListener('pointerleave',()=>{pointer.x=0;pointer.y=0;hovered=-1;wake();});
  prompt.addEventListener('click',event=>{
    event.preventDefault();event.stopPropagation();if(hovered<0)return;
    queueProject(hovered);
  });
  document.querySelector('dialog')?.addEventListener('close',()=>{
    work.dataset.bookState='open';wake();
  });
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)wake();},{rootMargin:'100px'});
  observer.observe(gallery);
  function configure(){
    work.classList.add('bookshelf-ready');work.classList.toggle('is-showcase',isEnabled());
    work.style.setProperty('--shelf-steps',String(count-1));resize();announce();wake();
  }
  let shelfWidth=innerWidth;
  window.addEventListener('resize',()=>{
    if(matchMedia('(pointer:coarse)').matches&&Math.abs(innerWidth-shelfWidth)<2)return;
    shelfWidth=innerWidth;configure();
  },{passive:true});
  window.addEventListener('pagehide',()=>{motion.cancel();clearTimeout(openDeadline);pendingOpen=null;observer.disconnect();entrance?.cancel();});
  window.addEventListener('pageshow',event=>{if(event.persisted){observer.observe(gallery);wake();}});
  configure();
  return {
    configure,
    open(){selectBook(0,{immediate:true});window.scrollTo({top:top(),behavior:'instant'});work.focus({preventScroll:true});wake();},
    reveal(){selectBook(0,{immediate:true});lastWheel=performance.now();entrance?.cancel();entrance=gallery.animate?.([{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'translateY(0)'}],{duration:850,easing:'cubic-bezier(.22,1,.36,1)'});wake();},
  };
}
