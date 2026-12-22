'use strict';
(()=>{
 const root=document.documentElement,layer=document.querySelector('.fox-opening-layer');
 if(!layer)return;
 if(!root.classList.contains('fox-opening')){layer.remove();return;}
 // The head watchdog covers a controller that never loads, not an active animation.
 clearTimeout(window.foxOpeningWatchdog);window.foxOpeningWatchdog=null;
 const svg=layer.querySelector('svg'),mask=layer.querySelector('mask'),paper=layer.querySelector('.opening-mask-paper'),backdrop=layer.querySelector('.opening-backdrop'),cutout=layer.querySelector('.opening-cutout'),mark=layer.querySelector('.opening-mark'),skip=layer.querySelector('.opening-skip'),typing=layer.querySelector('.opening-type-container'),announcement=layer.querySelector('.opening-type-announcement');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),locked=[...document.querySelectorAll('body>main,body>.site-header')].filter(e=>!e.inert);
 let frame=0,start=null,ended=false,textReady=false,logoStarted=false;const timers=new Set();
 const delay=(fn,ms)=>{const timer=setTimeout(()=>{timers.delete(timer);if(!ended)fn()},ms);timers.add(timer);return timer};
 locked.forEach(e=>{e.inert=true;e.setAttribute('data-opening-inert','')});
 layer.dataset.phase='loading';cutout.style.opacity='0';mark.style.opacity='0';layer.style.background='#000';
 function swallow(e){if(e.type==='keydown'&&e.key==='Escape'){finish();return}if(e.type==='keydown'&&(e.key==='Tab'||(e.target===skip&&['Enter',' '].includes(e.key))))return;e.preventDefault();e.stopImmediatePropagation()}
 const inputs=['wheel','touchmove','keydown'];inputs.forEach(name=>window.addEventListener(name,swallow,{capture:true,passive:false}));
 function finish(){if(ended)return;ended=true;cancelAnimationFrame(frame);for(const timer of timers)clearTimeout(timer);timers.clear();clearTimeout(window.foxOpeningWatchdog);root.classList.remove('fox-opening','fox-opening-hold');locked.forEach(e=>{e.inert=false;e.removeAttribute('data-opening-inert')});inputs.forEach(name=>window.removeEventListener(name,swallow,true));window.removeEventListener('resize',resize);reduced.removeEventListener('change',onReduced);document.removeEventListener('fox:opening-abort',finish);document.removeEventListener('fox:opening-type-typed',onTyped);document.removeEventListener('fox:opening-welcome-deleted',onDeleted);window.removeEventListener('error',onTypingFailure,true);layer.remove();document.dispatchEvent(new Event('fox:opening-finished'))}
 let w=innerWidth,h=innerHeight,base=1,scale=1;
 function resize(){w=innerWidth;h=innerHeight;base=Math.min(1,w*.38/220);svg.setAttribute('viewBox',`0 0 ${w} ${h}`);mask.setAttribute('x','0');mask.setAttribute('y','0');mask.setAttribute('width',w);mask.setAttribute('height',h);[paper,backdrop].forEach(e=>{e.setAttribute('width',w);e.setAttribute('height',h)});paint()}
 function paint(){const transform=`translate(${w/2} ${h/2}) scale(${base*scale})`;cutout.setAttribute('transform',transform);mark.setAttribute('transform',transform)}
 // Retain the original brief logo contraction and zoom-through reveal after the typed introduction.
 function tick(now){if(start===null)start=now;const elapsed=now-start,t=elapsed-300;mark.style.opacity=String(Math.min(1,elapsed/200));
  if(t<360)scale=1;
  else if(t<620){const p=(t-360)/260;scale=1-.1*(1-Math.pow(1-p,3))}
  else{layer.dataset.phase='reveal';layer.style.background='transparent';cutout.style.opacity='1';root.classList.remove('fox-opening-hold');const p=Math.min(1,(t-620)/760),ease=p*p*p;scale=.9*Math.pow(1+Math.max(w,h)/95,ease);mark.style.opacity=String(1-Math.min(1,p*4));layer.style.opacity=String(1-Math.max(0,(p-.62)/.38));skip.style.opacity=String(1-Math.min(1,p*3))}
  paint();if(t>=1380)finish();else frame=requestAnimationFrame(tick)
 }
 function startLogo(){if(ended||logoStarted)return;logoStarted=true;window.scrollTo({top:0,behavior:'instant'});layer.dataset.phase='text-fade';typing?.classList.add('is-fading');delay(()=>{if(typing)typing.hidden=true;layer.dataset.phase='logo';if(announcement)announcement.textContent='FOX';start=null;frame=requestAnimationFrame(tick)},240)}
 function onTyped(e){if(logoStarted)return;const {index,text}=e.detail;if(announcement)announcement.textContent=text.replace(/\n/g,' ');layer.dataset.phase=index===0?'welcome-hold':'invitation-hold';if(index===1)delay(startLogo,1100)}
 function onDeleted(){if(!logoStarted){layer.dataset.phase='invitation';if(announcement)announcement.textContent=''}}
 function onTypingFailure(e){const source=e.target?.src||e.filename||'';if(source.includes('fox-type-opening.js'))startLogo()}
 function onReduced(e){if(e.matches)finish()}
 window.FoxOpening={textReady(){if(ended||logoStarted)return;textReady=true;layer.dataset.phase='welcome'},get phase(){return ended?'finished':layer.dataset.phase}};
 skip.addEventListener('click',finish);window.addEventListener('resize',resize);reduced.addEventListener('change',onReduced);document.addEventListener('fox:opening-type-typed',onTyped);document.addEventListener('fox:opening-welcome-deleted',onDeleted);document.addEventListener('fox:opening-abort',finish);window.addEventListener('error',onTypingFailure,true);resize();
 const logo=new Image();logo.src='assets/brand/logo.svg';logo.decode().catch(()=>{});
 // A stalled download may fall back, but never interrupt text that has started.
 delay(()=>{if(!textReady&&!logoStarted)startLogo()},30000);
})();
