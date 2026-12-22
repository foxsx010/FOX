'use strict';
// FOX's supplied StaggeredMenu timing, adapted from React and GSAP to the existing static site.
// Single white panel, staggered item/number reveals, footer, revolving toggle.
(()=>{
 const wrapper=document.querySelector('.staggered-menu-wrapper'), panel=document.querySelector('#staggered-menu-panel');
 const toggle=document.querySelector('.sm-toggle'), text=toggle?.querySelector('.sm-toggle-textInner'), icon=toggle?.querySelector('.sm-icon');
 const main=document.querySelector('body>main'), backdrop=wrapper?.querySelector('.sm-backdrop');
 if(!wrapper||!panel||!toggle||!text||!icon||!main||!backdrop)return;
 const layers=[...wrapper.querySelectorAll('.sm-prelayer')],labels=[...panel.querySelectorAll('.sm-panel-itemLabel')],nums=[...panel.querySelectorAll('.sm-panel-number')];
 const socialTitle=panel.querySelector('.sm-socials-title'),socials=[...panel.querySelectorAll('.sm-socials-link')];
 const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)'),links=[...panel.querySelectorAll('.sm-panel-item')];
 // Existing, verified contact targets are read from the portfolio instead of including placeholder social accounts.
 for(const [k,proto] of [['email','mailto:'],['phone','tel:']]){
  const source=document.querySelector('#contact a[href^="'+proto+'"]'),target=panel.querySelector('[data-contact="'+k+'"]');
  if(source&&target)target.href=source.getAttribute('href');
 }
 const easeOut='cubic-bezier(.16,1,.3,1)',easeIn='cubic-bezier(.55,.055,.675,.19)',ease2='cubic-bezier(.25,.46,.45,.94)';
 let open=false,seq=0,tweens=[],savedInert=false,locked=false,closeTimer=0;
 const motion=(el,frames,duration,delay=0,easing=easeOut)=>{
  const anim=el.animate(frames,{duration:reduce.matches?0:duration,delay:reduce.matches?0:delay,easing,fill:'both'});
  tweens.push(anim);return anim;
 };
 const stop=()=>{for(const a of tweens){try{a.commitStyles();a.cancel()}catch{a.cancel()}}tweens=[]};
 const from=(e,p)=>getComputedStyle(e)[p];
 const active=()=>{const anchor=window.innerHeight*.33;let i=0;links.forEach((a,j)=>{const s=document.querySelector(a.hash);if(s&&s.getBoundingClientRect().top<=anchor)i=j});links.forEach((a,j)=>j===i?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))};
 // Localize the entire menu immediately on the existing site-wide language event.
 const copy={
  zh:{menu:'Menu',close:'Close',openLabel:'打开菜单',closeLabel:'关闭菜单',dialog:'网站导航',nav:'主导航',items:['首页','关于我','作品集','联系我'],footer:'联系方式',foot:['邮箱','电话','简历']},
  en:{menu:'Menu',close:'Close',openLabel:'Open menu',closeLabel:'Close menu',dialog:'Site menu',nav:'Main navigation',items:['HOME','ABOUT','PROJECTS','CONTACT'],footer:'Contact',foot:['Email','Phone','Résumé']}
 };
 const wording=()=>copy[window.FoxLanguage?.current==='en'?'en':'zh'];
 function syncMenu(){
  const w=wording();
  links.forEach((a,i)=>{a.querySelector('.sm-panel-itemLabel').textContent=w.items[i];a.setAttribute('aria-label',w.items[i]);});
  socialTitle.textContent=w.footer;socials.forEach((a,i)=>a.textContent=w.foot[i]);
  panel.setAttribute('aria-label',w.dialog);panel.querySelector('nav').setAttribute('aria-label',w.nav);
  panel.querySelector('.sm-socials').setAttribute('aria-label',w.footer);
  toggle.setAttribute('aria-label',open?w.closeLabel:w.openLabel);
  text.querySelectorAll('.sm-toggle-line').forEach(el=>el.textContent=w[el.dataset.smWord||'menu']);
 }
 const setToggle=(opening)=>{
  const target=opening?'close':'menu',first=opening?'menu':'close',w=wording();
  text.replaceChildren(...[first,target,first,target,target].map(v=>{const s=document.createElement('span');s.className='sm-toggle-line';s.dataset.smWord=v;s.textContent=w[v];return s}));
  motion(text,[{transform:'translateY(0)'},{transform:'translateY(-80%)'}],850);
  motion(icon,[{transform:from(icon,'transform')==='none'?'rotate(0deg)':from(icon,'transform')},{transform:opening?'rotate(225deg)':'rotate(0deg)'}],opening?800:350,0,opening?easeOut:'ease-in-out');
  toggle.setAttribute('aria-expanded',String(opening));toggle.setAttribute('aria-label',opening?w.closeLabel:w.openLabel);
 };
 syncMenu();document.addEventListener('fox:language-change',syncMenu);
 function show(){
  if(open||document.querySelector('dialog[open]')||root.classList.contains('fox-opening'))return;
  open=true;seq++;clearTimeout(closeTimer);stop();if(!locked){savedInert=main.inert;locked=true;}main.inert=true;active();
  wrapper.setAttribute('data-visible','');wrapper.setAttribute('data-open','');root.classList.add('fox-menu-open');
  panel.inert=false;panel.setAttribute('aria-hidden','false');
  layers.forEach((e,i)=>motion(e,[{transform:from(e,'transform')},{transform:'translateX(0)'}],500,i*70));
  motion(panel,[{transform:from(panel,'transform')},{transform:'translateX(0)'}],650,0);
  labels.forEach((e,i)=>motion(e,[{transform:'translateY(140%) rotate(10deg)'},{transform:'translateY(0) rotate(0)'}],1000,98+i*100));
  nums.forEach((e,i)=>motion(e,[{opacity:0},{opacity:1}],600,198+i*80,ease2));
  motion(socialTitle,[{opacity:0},{opacity:1}],500,260,ease2);
  socials.forEach((e,i)=>motion(e,[{opacity:0,transform:'translateY(25px)'},{opacity:1,transform:'translateY(0)'}],550,300+i*80));
  setToggle(true);
  toggle.focus({preventScroll:true});
 }
 function hide(after){
  if(!open){after?.();return}
  open=false;const id=++seq;stop();
  wrapper.removeAttribute('data-open');
  panel.inert=true;panel.setAttribute('aria-hidden','true');toggle.focus({preventScroll:true});
  [...layers,panel].forEach(e=>motion(e,[{transform:from(e,'transform')},{transform:'translateX(100%)'}],320,0,easeIn));
  setToggle(false);
  closeTimer=setTimeout(()=>{
    if(id!==seq||open)return;
    wrapper.removeAttribute('data-visible');root.classList.remove('fox-menu-open');main.inert=savedInert;locked=false;
    labels.forEach(e=>e.style.transform='translateY(140%) rotate(10deg)');
    nums.forEach(e=>e.style.opacity='0');socialTitle.style.opacity='0';
    socials.forEach(e=>{e.style.opacity='0';e.style.transform='translateY(25px)'});
    after?.();
  },reduce.matches?0:340)
 }
 toggle.addEventListener('click',()=>open?hide():show());
 backdrop.addEventListener('click',()=>hide());
 links.forEach(a=>a.addEventListener('click',e=>{const dest=document.querySelector(a.hash);if(!dest)return;e.preventDefault();hide(()=>{dest.scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'});history.replaceState(null,'',a.hash);});}));
 panel.querySelector('[data-resume]')?.addEventListener('click',()=>hide(()=>document.querySelector('.about-resume')?.click()));
 document.addEventListener('keydown',e=>{
  if(!open)return;
  if(e.key==='Escape'){e.preventDefault();hide();return;}
  if(e.key==='Tab'){const targets=[toggle,...panel.querySelectorAll('a[href],button:not([disabled])')];const i=targets.indexOf(document.activeElement);
   if(e.shiftKey&&i<=0){e.preventDefault();targets.at(-1).focus()}else if(!e.shiftKey&&(i===targets.length-1||i<0)){e.preventDefault();targets[0].focus()}}
 });
 // Do not let the background scroll or interact through the blur.
 wrapper.addEventListener('wheel',e=>{if(open&&!panel.contains(e.target))e.preventDefault()},{passive:false});
 wrapper.addEventListener('touchmove',e=>{if(open&&!panel.contains(e.target))e.preventDefault()},{passive:false});
})();
