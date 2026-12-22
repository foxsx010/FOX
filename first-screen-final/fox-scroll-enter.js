'use strict';
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),root=document.documentElement,about=document.querySelector('#about'),portfolio=document.querySelector('#portfolio'),contact=document.querySelector('#contact');
 if(!about||!portfolio||!contact)return;
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t;
 let started=false,frame=0;
 // Each identical half must cover the whole strip, even on ultra-wide screens.
 const strip=document.querySelector('.fox-marquee'),track=strip?.querySelector('.fox-marquee-track');
 function fitMarquee(){
  if(!track||strip.clientWidth===0)return;
  const groups=[...track.children],first=groups[0],token='FOX’S\u00a0 ';
  const animation=track.getAnimations()[0],timing=animation?.effect.getTiming();
  const phase=animation&&timing.duration?((animation.currentTime||0)%timing.duration)/timing.duration:0;
  first.textContent=token;
  const unit=Math.max(1,first.getBoundingClientRect().width-10);
  let count=Math.ceil((strip.clientWidth+unit)/unit);
  first.textContent=token.repeat(count);
  while(first.getBoundingClientRect().width<strip.clientWidth+unit)first.textContent=token.repeat(++count);
  groups.forEach(group=>{group.textContent=first.textContent;group.setAttribute('aria-hidden','true')});
  const duration=first.getBoundingClientRect().width/36;
  track.style.setProperty('--marquee-duration',duration+'s');
  const updated=track.getAnimations()[0];if(updated)updated.currentTime=phase*duration*1000;
 }
 if(strip){new ResizeObserver(fitMarquee).observe(strip);document.fonts?.ready.then(fitMarquee);fitMarquee()}

 function paint(){frame=0;if(!started||document.querySelector('dialog[open]'))return;
  const h=innerHeight,y=scrollY,a=about.getBoundingClientRect().top+y,p=portfolio.getBoundingClientRect().top+y,c=contact.getBoundingClientRect().top+y;
  const intoAbout=ease(clamp((y-(a-h*.82))/(h*.64))),intoWork=ease(clamp((y-(p-h*.72))/(h*.7))),intoContact=ease(clamp((y-(c-h*.72))/(h*.7)));
  let bg=mix(0,38,intoAbout);bg=mix(bg,238,intoWork);bg=mix(bg,0,intoContact);
  const dark=clamp((238-bg)/200);document.body.classList.toggle('flow-dark',dark>.5);const ink=mix(9,255,dark),muted=mix(102,164,dark);
  root.style.setProperty('--page-bg',bg.toFixed(2));root.style.setProperty('--page-ink',ink.toFixed(2));root.style.setProperty('--page-muted',muted.toFixed(2));root.style.setProperty('--logo-invert',dark.toFixed(4));
  document.querySelector('.fox-marquee-track').style.animationPlayState=reduced.matches||contact.getBoundingClientRect().top>=h?'paused':'running';
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
 function start(){if(started)return;started=true;paint()}
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});reduced.addEventListener('change',schedule);
 document.addEventListener('fox:opening-finished',start,{once:true});
 // Update after a dialog unlocks the document, without shifting its saved scroll position.
 new MutationObserver(schedule).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']});
 if(!root.classList.contains('fox-opening'))start();
 window.FoxScrollTheme={get started(){return started}};
})();
