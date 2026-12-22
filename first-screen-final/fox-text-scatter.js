'use strict';
(()=>{
 const title=document.querySelector('.journey-title'),curtain=document.querySelector('.curtain');
 if(!title||!curtain)return;
 const text=title.getAttribute('aria-label')||title.textContent.trim();
 const reference=document.createElement('span');reference.className='scatter-reference';reference.textContent=text;reference.setAttribute('aria-hidden','true');title.replaceChildren(reference);
 const letters=Array.from(text).map((char,i)=>{const node=document.createElement('span');node.className='scatter-letter';node.textContent=char;node.setAttribute('aria-hidden','true');title.append(node);return{node,char,index:i,x:0,y:0,r:0,vx:0,vy:0,vr:0,cx:0,cy:0,width:0}});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)');
 let frame=0,last=0,fontSize=0,rect=null,ready=false,pointer={x:0,y:0,inside:false};
 const available=()=>ready&&curtain.getBoundingClientRect().bottom>0&&curtain.getBoundingClientRect().top<innerHeight&&!curtain.inert&&!document.hidden&&!document.documentElement.classList.contains('fox-opening')&&!document.querySelector('dialog[open]');
 function paint(body){body.node.style.transform=`translate3d(${body.x.toFixed(3)}px,${body.y.toFixed(3)}px,0) rotate(${body.r.toFixed(3)}deg)`}
 function restore(){pointer.inside=false;if(frame)cancelAnimationFrame(frame);frame=0;for(const b of letters){b.x=b.y=b.r=b.vx=b.vy=b.vr=0;paint(b)}}
 function measure(){restore();rect=title.getBoundingClientRect();fontSize=parseFloat(getComputedStyle(title).fontSize);const ref=reference.getBoundingClientRect(),range=document.createRange();let offset=0;
  for(const b of letters){range.setStart(reference.firstChild,offset);offset+=b.char.length;range.setEnd(reference.firstChild,offset);const box=range.getBoundingClientRect();b.node.style.left=(box.left-rect.left)+'px';b.node.style.top=(ref.top-rect.top)+'px';b.width=box.width;b.cx=box.left-rect.left+box.width/2;b.cy=ref.top-rect.top+ref.height*.5;}
  ready=rect.width>0;title.classList.toggle('scatter-ready',ready);
 }
 function tick(now){frame=0;if(!available()||reduced.matches||!fine.matches){restore();return}const dt=Math.min(.032,last?(now-last)/1000:1/60);last=now;const radius=Math.min(250,fontSize*1.7),strength=Math.min(122,fontSize*.85);let moving=false;
  for(const b of letters){let tx=0,ty=0,tr=0;if(pointer.inside&&b.char.trim()){let dx=b.cx-pointer.x,dy=b.cy-pointer.y,d=Math.hypot(dx,dy);if(d<radius){if(d<1){dx=Math.cos(b.index*2.4);dy=Math.sin(b.index*2.4);d=1}const force=Math.pow(1-d/radius,2);tx=dx/d*strength*force;ty=dy/d*strength*force;tr=(b.index%2?1:-1)*force*17;}}
   const steps=Math.ceil(dt/(1/120)),h=dt/steps;for(let n=0;n<steps;n++){b.vx+=((tx-b.x)*125-b.vx*19)*h;b.vy+=((ty-b.y)*125-b.vy*19)*h;b.vr+=((tr-b.r)*125-b.vr*19)*h;b.x+=b.vx*h;b.y+=b.vy*h;b.r+=b.vr*h;}
   if(Math.abs(tx-b.x)+Math.abs(ty-b.y)+Math.abs(tr-b.r)+Math.abs(b.vx)+Math.abs(b.vy)+Math.abs(b.vr)>.025)moving=true;else{b.x=tx;b.y=ty;b.r=tr;b.vx=b.vy=b.vr=0}paint(b);
  }if(moving)frame=requestAnimationFrame(tick);
 }
 function wake(){if(!frame){last=0;frame=requestAnimationFrame(tick)}}
 function move(event){if(event.pointerType!=='mouse'||!available()||reduced.matches||!fine.matches)return;const bounds=title.getBoundingClientRect(),radius=Math.min(250,fontSize*1.7);pointer.x=event.clientX-bounds.left;pointer.y=event.clientY-bounds.top;pointer.inside=pointer.x>-radius&&pointer.x<bounds.width+radius&&pointer.y>-radius&&pointer.y<bounds.height+radius;wake()}
 function leave(){pointer.inside=false;if(available())wake();else restore()}
 window.addEventListener('pointermove',move,{passive:true});document.addEventListener('pointerleave',leave,{passive:true});window.addEventListener('blur',leave);window.addEventListener('scroll',leave,{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)restore()});reduced.addEventListener('change',restore);fine.addEventListener('change',restore);
 const observer=new ResizeObserver(measure);observer.observe(reference);
 new MutationObserver(()=>{if(!available())restore()}).observe(curtain,{attributes:true,attributeFilter:['inert']});
 new MutationObserver(()=>{if(document.querySelector('dialog[open]'))restore()}).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']});
 document.addEventListener('fox:opening-finished',measure);document.fonts?.ready.then(measure);measure();
 window.FoxTextScatter={get state(){return{ready,running:!!frame,active:pointer.inside,displacement:Math.max(...letters.map(b=>Math.hypot(b.x,b.y)))}},reset:restore};
})();
