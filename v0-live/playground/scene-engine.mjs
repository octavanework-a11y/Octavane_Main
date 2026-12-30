/** Dependency-free canvas renderer: 2D perspective, depth layers and procedural motion. */
import {createMotionFrame} from '../motion-frame.mjs';

const PI = Math.PI;
const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, Number.isFinite(v) ? v : min));
const lerp = (a, b, t) => a + (b - a) * t;
const easing = t => { t = clamp(t); return t * t * (3 - 2 * t); };

export class PlaygroundScene {
  constructor(canvas, { reducedMotion = false } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false, desynchronized: false });
    this.reducedMotion = reducedMotion;
    this.width = 1; this.height = 1; this.dpr = 1;
    this.current = 0; this.previous = 0; this.changedAt = -2000;
    this.pointer = { x: 0, y: 0 }; this.smooth = { x: 0, y: 0 };
    this.active = false;
    this.motion = createMotionFrame(this.tick);
    this.resize();
  }
  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const nextWidth=Math.max(1,Math.round(rect.width)),nextHeight=Math.max(1,Math.round(rect.height));
    if(this.canvas.width>1&&this.width===nextWidth&&this.height===nextHeight)return;
    this.width=nextWidth;this.height=nextHeight;
    this.compact=matchMedia('(pointer:coarse)').matches||this.width<720;
    // Cap DPR and physical pixels. Higher DPR on large phones burns battery for no benefit.
    this.dpr = Math.min(this.compact?1:1.7, window.devicePixelRatio || 1, Math.sqrt((this.compact?750000:1700000) / (this.width * this.height)));
    this.canvas.width = Math.max(1, Math.round(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.round(this.height * this.dpr));
    this.draw(performance.now());
  }
  setPointer(x, y) { this.pointer.x = clamp(x, -1, 1); this.pointer.y = clamp(y, -1, 1); if(this.reducedMotion) this.draw(performance.now()); }
  setService(index) {
    if(index===this.current)return;
    // Freeze the visible outgoing composition once, rather than render two worlds per frame.
    this.outgoing=document.createElement('canvas');
    this.outgoing.width=this.canvas.width;this.outgoing.height=this.canvas.height;
    this.outgoing.getContext('2d').drawImage(this.canvas,0,0);
    this.previous=this.current;this.current=index;this.changedAt=performance.now();
    this.draw(this.changedAt);
  }
  setActive(active) {
    this.active = active;
    if(!active) this.motion.cancel();
    else if(!this.reducedMotion) this.motion.schedule();
    else this.draw(performance.now());
  }
  start() { this.setActive(true); }
  stop() { this.setActive(false); }
  destroy() { this.stop(); this.canvas.width = this.canvas.height = 1; }
  tick = now => {
    if(!this.active || !this.canvas.isConnected) return;
    // Follow display cadence; a lower pixel budget keeps phone frames inexpensive.
    this.draw(now);
    this.motion.schedule();
  };
  rect(x, y, w, h, r = 0, fill = null, stroke = null, lineWidth = 1) {
    const c = this.ctx;
    if(![x,y,w,h,r].every(Number.isFinite)) return;
    if(w<0){x+=w;w=-w;} if(h<0){y+=h;h=-h;}
    w = Math.max(.01,w);h = Math.max(.01,h);r = Math.max(0,Math.min(r,w/2,h/2));
    c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lineWidth;c.stroke();}
  }
  circle(x,y,r,fill,stroke=null,width=1){const c=this.ctx;c.beginPath();c.arc(x,y,Math.max(.01,r),0,PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
  ellipse(x,y,rx,ry,rot,stroke,width=1){const c=this.ctx;c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),rot,0,PI*2);c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  poly(points,stroke,width=1){const c=this.ctx;c.beginPath();points.forEach((point,i)=>i?c.lineTo(...point):c.moveTo(...point));c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
  background(now){
    const c=this.ctx,{width:w,height:h}=this;
    const grad=c.createRadialGradient(w*.76,h*.36,12,w*.74,h*.48,Math.max(w,h)*.8);
    grad.addColorStop(0,'#392318');grad.addColorStop(.45,'#101416');grad.addColorStop(1,'#090b0c');c.fillStyle=grad;c.fillRect(0,0,w,h);
    for(let i=0;i<32;i++){
      const x=(i*97.19+Math.sin(now*.00022+i)*11)%w,y=(i*193.37+Math.cos(now*.00018+i)*9)%h;
      this.circle(x,y,i%5===0?1.5:.8,i%3===0?'#ffa56a72':'#ffb78538');
    }
  }
  rings(cx,cy,r,now){for(let i=0;i<4;i++)this.ellipse(cx,cy,r*(.83+i*.19),r*(.22+i*.055),-.4+i*.17+now*.00001,`rgba(255,118,26,${.26-i*.048})`,1.3);}
  browser(x,y,w,h,rotate,isFront=false,kind=0){
    const c=this.ctx; c.save();c.translate(x,y);c.rotate(rotate);
    c.shadowColor=isFront?'#ff761a55':'#000000bd';c.shadowBlur=this.compact?0:(isFront?22:30);c.shadowOffsetY=16;
    this.rect(-w/2,-h/2,w,h,10,isFront?'#29221e':'#1c2223',isFront?'#ff9d60':'#77726a',1.5);
    c.shadowBlur=0;c.shadowOffsetY=0;
    this.rect(-w/2+1,-h/2+1,w-2,23,8,'#3b3f3e');
    for(let i=0;i<3;i++)this.circle(-w/2+14+i*11,-h/2+12,2.6,i===0?'#ff761a':'#8b8d8b');
    if(kind===0){
      this.rect(-w/2+16,-h/2+43,w*.49,8,0,'#f4eee5');
      this.rect(-w/2+16,-h/2+62,w*.38,5,0,'#bbb8b1');
      this.rect(-w/2+16,-h/2+82,w*.23,12,4,'#ff761a');
      this.rect(w*.14,-h/2+43,w*.32,h*.45,5,'#654130');
      this.circle(w*.29,-h/2+88,Math.min(19,h*.12),'#ff9450');
    } else {
      this.rect(-w/2+16,-h/2+43,w*.35,8,0,'#e7e2dc');
      for(let i=0;i<5;i++)this.rect(-w/2+20+i*25,h*.18-(i%3+1)*13,15,(i%3+1)*16,2,i===3?'#ff761a':'#7b6557');
      this.poly(Array.from({length:8},(_,i)=>[-w/2+20+i*(w-40)/7,h*.29-Math.sin(i*.78)*13]),'#ff9c62',2);
    }
    for(let i=0;i<3;i++)this.rect(-w/2+16+i*(w-42)/3,h*.25,(w-60)/3,h*.13,3,'#333a39');
    c.restore();
  }
  // Each world has a different motion grammar; they're not six copies of the same object.
  world(which, opacity, now){
    if(opacity<.005)return;
    const c=this.ctx,w=this.width,h=this.height,mobile=w<720;
    // Reserve the left editorial overhang while retaining the same service artwork.
    const scale=(mobile?Math.min(w/520,h/760):Math.min(w/1120,h/650)*.72)*1.17;
    const cx=w*(mobile?.52:.82)+this.smooth.x*17,cy=h*(mobile?.285:.49)+this.smooth.y*14;
    const r=175*scale,t=now*.001;
    c.save();c.globalAlpha=opacity;
    const glow=c.createRadialGradient(cx,cy,5,cx,cy,r*1.8);glow.addColorStop(0,'#ff761a24');glow.addColorStop(1,'#ff761a00');c.fillStyle=glow;c.beginPath();c.arc(cx,cy,r*1.8,0,PI*2);c.fill();
    if(which===0){
      this.rings(cx,cy,r,now);
      this.browser(cx+90*scale,cy-64*scale+Math.sin(t)*8*scale,260*scale,179*scale,.17,false,0);
      this.browser(cx-78*scale,cy+42*scale+Math.cos(t*.87)*8*scale,284*scale,205*scale,-.13,true,0);
      this.browser(cx+120*scale,cy+130*scale,134*scale,93*scale,.12,false,1);
      this.ellipse(cx,cy,r*1.5,r*.37,t*.016,'#ff9d614f',2);
    }else if(which===1){
      this.rings(cx,cy,r*.8,now);
      this.browser(cx,cy,330*scale,233*scale,-.065,true,1);
      this.browser(cx-151*scale,cy+95*scale+Math.cos(t)*8*scale,135*scale,112*scale,-.17,false,0);
      this.browser(cx+153*scale,cy-90*scale+Math.sin(t)*9*scale,126*scale,100*scale,.14,false,1);
      for(let i=0;i<5;i++){const a=t*.55+i*PI*2/5;this.circle(cx+Math.cos(a)*r*1.38,cy+Math.sin(a)*r*.7,3.3*scale,'#ffb573');}
    }else if(which===2){
      const rot=t*.35+this.smooth.x*.3,pts=[];
      for(let i=0;i<100;i++){
        const y=1-2*(i+.5)/100,rr=Math.sqrt(1-y*y),a=i*2.399963+rot;
        const x=Math.cos(a)*rr,z=Math.sin(a)*rr;
        pts.push({x:cx+(x*Math.cos(rot*.3)+z*Math.sin(rot*.3))*r,y:cy+y*r*.92,z:z*Math.cos(rot*.3)-x*Math.sin(rot*.3)});
      }
      pts.forEach((p,i)=>{const q=pts[(i+11)%pts.length];this.poly([[p.x,p.y],[q.x,q.y]],'rgba(255,135,64,.17)',1);});
      pts.sort((a,b)=>a.z-b.z);pts.forEach((p,i)=>this.circle(p.x,p.y,(1.2+1.9*(p.z+1)/2)*scale,i%11===0?'#fff1df':'#ff894b'));
      this.ellipse(cx,cy,r*1.22,r*.39,-.4+t*.1,'#ffb57285',1.5);
      this.circle(cx,cy,14*scale,'#ff761a');this.circle(cx,cy,7*scale,'#ffe9cc');
    }else if(which===3){
      const nodes=[[-1.2,-.6],[-.54,-.15],[.1,-.53],[.72,-.04],[1.17,.56],[-.5,.75],[.47,.9]],order=[0,1,2,3,4,6,5,1];
      this.poly(order.map(i=>[cx+nodes[i][0]*r,cy+nodes[i][1]*r*.82]),'#ff761a9e',3*scale);
      nodes.forEach((p,i)=>{
        const x=cx+p[0]*r,y=cy+p[1]*r*.82,rr=(i%3===0?23:17)*scale;
        this.rect(x-rr,y-rr,rr*2,rr*2,7*scale,'#1c2525','#ff995b',2*scale);
        this.circle(x,y,4*scale,'#ffc499');
      });
      for(let i=0;i<5;i++){
        const n=(t*.32+i*.2)%(order.length-1),j=Math.floor(n),v=n-j,a=nodes[order[j]],b=nodes[order[j+1]];
        this.circle(cx+lerp(a[0],b[0],v)*r,cy+lerp(a[1],b[1],v)*r*.82,5*scale,'#fff1d8');
      }
    }else if(which===4){
      this.rings(cx,cy,r*.8,now);
      this.browser(cx-99*scale,cy-59*scale+Math.sin(t)*7*scale,155*scale,220*scale,-.18,false,0);
      this.browser(cx+93*scale,cy-66*scale+Math.cos(t*.9)*8*scale,155*scale,220*scale,.15,false,0);
      c.save();c.translate(cx,cy+63*scale);c.rotate(Math.sin(t*.5)*.035);
      this.rect(-83*scale,-157*scale,166*scale,286*scale,19*scale,'#1c2224','#ff9854',3*scale);
      this.rect(-72*scale,-145*scale,144*scale,264*scale,12*scale,'#eae3d7');
      this.rect(-56*scale,-130*scale,112*scale,39*scale,6*scale,'#181c1d');
      this.rect(-56*scale,-78*scale,112*scale,8*scale,1,'#ff761a');
      for(let i=0;i<3;i++){
        this.rect(-56*scale,(-53+i*48)*scale,36*scale,36*scale,5*scale,i%2?'#d3a486':'#c97f51');
        this.rect(-9*scale,(-43+i*48)*scale,60*scale,5*scale,0,'#55463d');
        this.rect(-9*scale,(-29+i*48)*scale,43*scale,4*scale,0,'#77685b');
      }
      c.restore();
    }else{
      this.rings(cx,cy,r,now);
      for(let i=0;i<4;i++)this.ellipse(cx,cy,(63+i*31)*scale,(63+i*31)*scale,0,`rgba(255,118,26,${.48-i*.085})`,i===1?2.4:1.3);
      const a=t*.55;
      this.circle(cx,cy,31*scale,'#ff761a');this.circle(cx,cy,19*scale,'#161b1c');
      c.save();c.translate(cx,cy);c.rotate(a);this.poly([[0,0],[r,0]],'#ffdfbf',3*scale);c.restore();
      for(let i=0;i<5;i++){
        const x=cx-110*scale+i*55*scale;
        const barHeight=Math.max(2*scale,(24+25*Math.sin(t*1.4+i))*scale); // no negative heights
        this.rect(x,cy+r*1.26-barHeight,26*scale,barHeight,3*scale,i===3?'#ffe3c9':'#ff761a93');
      }
    }
    c.restore();
  }
  draw(now){
    if(!this.ctx)return;
    this.smooth.x+=(this.pointer.x-this.smooth.x)*.08;
    this.smooth.y+=(this.pointer.y-this.smooth.y)*.08;
    const c=this.ctx;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,this.width,this.height);
    this.background(now);
    const k=this.reducedMotion?1:easing((now-this.changedAt)/650);
    c.save();c.translate((1-k)*18,0);this.world(this.current,1,now);c.restore();
    if(k<1&&this.outgoing){
      c.save();c.globalAlpha=1-k;
      c.drawImage(this.outgoing,-k*18,0,this.width,this.height);c.restore();
    }else this.outgoing=null;
  }
}
