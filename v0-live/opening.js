(() => {
  'use strict';
  const opening=document.getElementById('octavane-opening');
  if(!opening)return;
  const root=document.documentElement;
  const timers=[];
  const animations=[];
  let disposed=false;
  let source='vector';
  const started=Date.now();
  const dismiss=()=>{
    if(disposed)return;
    disposed=true;
    timers.forEach(clearTimeout);
    animations.forEach(a=>a.cancel());
    opening.remove();
    root.classList.remove('intro-active');
    root.classList.add('home-ready');
    root.dataset.introSource=source;root.dataset.introMs=String(Date.now()-started);
  };
  const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
  const animate=(element,frames,options)=>{
    if(!element?.animate)return null;
    const animation=element.animate(frames,{fill:'both',...options});
    animations.push(animation);return animation;
  };
  try{
    const params=typeof location!=='undefined'?new URLSearchParams(location.search):null;
    const replay=!!params?.has('intro');
    const key='octavane:opening:seen:v4';
    if(!replay&&sessionStorage.getItem(key)){source='skipped';dismiss();return;}
    sessionStorage.setItem(key,'1');
    const preference=matchMedia('(prefers-reduced-motion: reduce)');
    window.addEventListener('pagehide',dismiss,{once:true});
    preference.addEventListener('change',dismiss,{once:true});
    opening.hidden=false;
    // Explicit visual-review URL only; normal visits always use the timed sequence.
    if(params?.get('intro')==='still'){
      source='vector-still';opening.style.animation='none';root.classList.add('intro-active');return;
    }
    // The studio's selected experience always plays the full opening.
    opening.classList.add('replay-intro');
    root.classList.add('intro-active');
    later(dismiss,6100);
    const mark=opening.querySelector('.opening__mark');
    const wordmark=opening.querySelector('.opening__wordmark');
    const tagline=opening.querySelector('.opening__tagline');
    const curtain=opening.querySelector('.opening__curtain');
    const ease='cubic-bezier(.22,1,.36,1)';
    for(const [selector,sign] of [['.opening__half--left',-1],['.opening__half--right',1]]){
      animate(opening.querySelector(selector),[
        {opacity:0,transform:`translate(${sign*24}px,-5px) rotate(${sign*68}deg)`},
        {opacity:1,transform:`translate(${sign*10}px,-3px) rotate(${sign*30}deg)`,offset:.4},
        {opacity:1,transform:'translate(0,0) rotate(0deg)'}
      ],{duration:2350,delay:150,easing:ease});
    }
    animate(wordmark.querySelector('span'),[{transform:'translateY(115%)',opacity:0},{transform:'translateY(0)',opacity:1}],{duration:1000,delay:2200,easing:ease});
    animate(tagline,[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:900,delay:2800,easing:ease});
    later(()=>{
      if(disposed)return;
      // Measure only at handoff: fonts and viewport have settled by now.
      const moveToHeader=(element,target)=>{
        if(!target)return;
        const from=element.getBoundingClientRect(),to=target.getBoundingClientRect();
        const scale=to.width/from.width;
        const dx=to.left-from.left,dy=to.top+(to.height-from.height*scale)/2-from.top;
        animate(element,[{transform:'translateX(-50%)'},{transform:`translateX(-50%) translate(${dx}px,${dy}px) scale(${scale})`}],{duration:950,easing:'cubic-bezier(.76,0,.24,1)'});
      };
      moveToHeader(mark,document.querySelector('.brand svg'));
      moveToHeader(wordmark,document.querySelector('.brand span'));
      animate(tagline,[{opacity:1},{opacity:0,transform:'translateY(-8px)'}],{duration:350,easing:'ease-out'});
      const exit=animate(curtain,matchMedia('(pointer:coarse)').matches?[{transform:'translate3d(0,0,0)'},{transform:'translate3d(-105%,0,0)'}]:[
        {clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)'},
        {clipPath:'polygon(0 0,58% 0,36% 100%,0 100%)',offset:.5},
        {clipPath:'polygon(0 0,0 0,-24% 100%,0 100%)'}
      ],{duration:950,easing:'cubic-bezier(.76,0,.24,1)'});
      if(exit)exit.onfinish=dismiss;
    },4900);
  }catch{
    source='fallback';dismiss();
  }
})();
