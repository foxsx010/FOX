'use strict';
(()=>{
 const root=document.querySelector('#portfolio-accordion');if(!root)return;
 const cards=[...root.querySelectorAll('.work-category-card')];let tapOnly=false;
 function select(category){const selected=cards.find(card=>card.dataset.category===category)||cards[0];cards.forEach(card=>{const active=card===selected;card.dataset.active=String(active);card.querySelector('.work-card-details').setAttribute('aria-hidden',String(!active))});return selected}
 cards.forEach((card,i)=>{
  card.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'&&matchMedia('(hover: hover) and (pointer: fine)').matches){select(card.dataset.category);window.FoxGallery?.preloadCategory(card.dataset.category)}});
  card.addEventListener('focus',()=>select(card.dataset.category));
  card.addEventListener('pointerdown',event=>{tapOnly=event.pointerType!=='mouse'&&card.dataset.active!=='true';select(card.dataset.category)});
  card.addEventListener('click',event=>{if(event.detail&&tapOnly){tapOnly=false;return}tapOnly=false;window.FoxGallery.openCategory(card.dataset.category,card)});
  card.addEventListener('keydown',event=>{let next=null;if(['ArrowRight','ArrowDown'].includes(event.key))next=(i+1)%cards.length;if(['ArrowLeft','ArrowUp'].includes(event.key))next=(i-1+cards.length)%cards.length;if(event.key==='Home')next=0;if(event.key==='End')next=cards.length-1;if(next!==null){event.preventDefault();cards[next].focus({preventScroll:true})}});
 });
 window.FoxAccordion={select};window.FoxPortfolioSelectors={async origin(category){const card=select(category);await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));return card}};
})();
