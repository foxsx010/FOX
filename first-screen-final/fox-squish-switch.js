'use strict';
// SquishSwitch supplied by FOX, ported to a small native language control.
// Preserve the supplied velocity spring, elastic stretch, and pointer drag behavior.
(()=>{
 const button=document.querySelector('.fox-squish-switch'), language=window.FoxLanguage;
 if(!button||!language)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'), min=3,max=33,mid=(min+max)/2;
 const FLOW={stiffness:320,damping:40,mass:.6},SWELL={stiffness:520,damping:34,mass:.6};
 const main={stiffness:320,damping:29,mass:.9}, clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 let checked=language.current==='en',x=checked?max:min,v=0,flow=0,fv=0,swell=1,sv=0,swellTarget=1,grip=null,skip=false,raf=0,last=0;
 function state(){button.toggleAttribute('data-on',checked);button.setAttribute('aria-checked',String(checked));button.setAttribute('aria-label',checked?'Language: English; switch to Chinese':'Language: Chinese; switch to English')}
 function paint(){const stretch=reduce.matches?1:1+Math.min(.4,Math.abs(flow)/600)*.36;button.style.setProperty('--ss-x',x.toFixed(3)+'px');button.style.setProperty('--ss-sx',(stretch*swell).toFixed(3));button.style.setProperty('--ss-sy',(swell/stretch).toFixed(3));}
 function spring(value,vel,target,{stiffness,damping,mass},dt){vel+=((target-value)*stiffness-damping*vel)/mass*dt;return[value+vel*dt,vel]}
 function animate(now){raf=0;const dt=Math.min(.032,(now-last)/1000||1/60);last=now;const target=checked?max:min;
  if(reduce.matches){x=grip?x:target;v=flow=0;swell=1;paint();return}
  const steps=Math.max(1,Math.ceil(dt/(1/240))),h=dt/steps;
  for(let i=0;i<steps;i++){
   if(!grip)[x,v]=spring(x,v,target,main,h);
   [flow,fv]=spring(flow,fv,v,FLOW,h);[swell,sv]=spring(swell,sv,swellTarget,SWELL,h);
  }
  paint();if(grip||Math.abs(x-target)+Math.abs(v)+Math.abs(flow)+Math.abs(fv)+Math.abs(swell-swellTarget)+Math.abs(sv)>.025)raf=requestAnimationFrame(animate);
  else{x=target;v=flow=fv=0;swell=swellTarget;sv=0;paint()}
 }
 function wake(){if(!raf){last=performance.now();raf=requestAnimationFrame(animate)}}
 function commit(next){if(next===checked)return;checked=next;state();language.set(checked?'en':'zh');wake()}
 function local(client){const b=button.getBoundingClientRect();return (client-b.left)*64/Math.max(1,b.width)}
 button.addEventListener('pointerdown',e=>{if(e.button!==0||grip)return;grip={id:e.pointerId,start:e.clientX,grab:local(e.clientX)-x,old:checked,moved:false,time:performance.now()};try{button.setPointerCapture(e.pointerId)}catch{}swellTarget=1.09;wake()});
 button.addEventListener('pointermove',e=>{if(!grip||grip.id!==e.pointerId)return;if(!grip.moved&&Math.abs(e.clientX-grip.start)>(e.pointerType==='touch'?8:4))grip.moved=true;if(!grip.moved)return;
 const nx=clamp(local(e.clientX)-grip.grab,min,max),now=performance.now();v=(nx-x)/Math.max(.008,(now-grip.time)/1000);grip.time=now;x=nx;commit(x>mid);paint();wake()});
 function up(e,cancel){if(!grip||e.pointerId!==grip.id)return;const g=grip;grip=null;try{button.releasePointerCapture(e.pointerId)}catch{}if(cancel)commit(g.old);else if(!g.moved)commit(!checked);skip=true;setTimeout(()=>skip=false,0);swellTarget=button.matches(':hover')?1.035:1;wake()}
 button.addEventListener('pointerup',e=>up(e,false));button.addEventListener('pointercancel',e=>up(e,true));button.addEventListener('lostpointercapture',e=>up(e,true));
 button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){swellTarget=1.035;wake()}});
 button.addEventListener('pointerleave',()=>{swellTarget=1;wake()});
 button.addEventListener('click',()=>{if(skip){skip=false;return}commit(!checked)});
 document.addEventListener('fox:language-change',()=>{checked=language.current==='en';state();wake()});
 state();paint();
})();
