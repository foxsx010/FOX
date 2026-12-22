'use strict';
/* Keep a full long artwork inside a bounded device; the image remains intact. */
(()=>{
const copy={
'30':{label:'COMMERCE / FOOD',title:'把食欲，变成第一眼的吸引力。',intro:'围绕餐饮商品的天猫详情设计，以食物摄影和绿色品牌视觉建立第一印象，再把产品信息逐步展开。',focus:[['视觉方向','食物质感 × 品牌绿色'],['信息组织','从商品呈现到图文层级'],['呈现方式','电商详情 / 移动端阅读']],type:'commerce',name:'商品详情'},
'13':{label:'BRAND / NEW ARRIVAL',title:'新品的故事，需要自己的阅读节奏。',intro:'用白色留白串联新品图片与文字，控制图文比例和段落转换，让一篇品牌内容拥有连贯的视觉语言。',focus:[['视觉方向','留白 × 产品焦点'],['内容节奏','图文交替 / 分段叙事'],['呈现方式','品牌公众号 / 移动端']],type:'editorial',name:'新品主题'},
'14':{label:'BRAND / JEWELLERY',title:'让珠宝的细节，在画面里慢慢被看见。',intro:'通过人物、珠宝与留白建立视觉层次，在品牌氛围和产品细节之间，让阅读有停顿，也有衔接。',focus:[['视觉方向','人物 × 珠宝细节'],['内容节奏','氛围与细节交替'],['呈现方式','品牌公众号 / 移动端']],type:'editorial',name:'珠宝主题'}
};
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
function enhancePosters(root){root.querySelectorAll('article.project').forEach(project=>{
 if(!project.querySelector('img[data-src*="poster-accessory-"],img[src*="poster-accessory-"]'))return;
 project.classList.add('poster-gallery');project.querySelector('.art-list')?.classList.add('poster-grid');
 project.querySelectorAll('.art-block').forEach((figure,index)=>{const img=figure.querySelector('img');if(!img)return;figure.classList.add(Number(img.getAttribute('width'))>Number(img.getAttribute('height'))?'poster-landscape':'poster-portrait');const caption=figure.querySelector('figcaption');if(caption&&!caption.querySelector('span'))caption.replaceChildren(el('span',null,caption.textContent),el('span',null,String(index+1).padStart(2,'0')+' / 08'))});
});}
function enhance(root,category){if(category==='visual-works'){enhancePosters(root);return}if(!['product-details','brand-wechat'].includes(category))return;
root.querySelectorAll('.art-block').forEach(figure=>{
if(figure.dataset.presented)return;const img=figure.querySelector('img'),w=Number(img?.getAttribute('width')),h=Number(img?.getAttribute('height'));if(!img||!w||h/w<=1.25)return;
figure.dataset.presented='true';figure.classList.add('case-presentation');const source=img.dataset.src||img.getAttribute('src'),key=source.match(/(?:\/|^)(\d+)(?:-fast)?\./)?.[1],project=figure.closest('.project'),heading=project?.querySelector('h2')?.textContent||'视觉设计';
const data=copy[key]||{label:category==='product-details'?'COMMERCE / DESIGN':'BRAND / EDITORIAL',title:heading,intro:project?.querySelector('.project-intro p')?.textContent||'在完整画面中查看视觉层次、图文比例与设计细节。',focus:[['设计主题',heading],['呈现方式','移动端视觉 / 完整作品']],type:category==='product-details'?'commerce':'editorial',name:heading};
const originalLink=figure.querySelector('.frame a')?.getAttribute('href')||source;img.classList.add('case-artwork');img.alt=img.alt||heading;
const row=el('div','case-row'),brief=el('div','case-brief');brief.append(el('span','case-kicker',data.label),el('h3',null,data.title),el('p','case-intro',data.intro));const dl=el('dl','case-facts');data.focus.forEach(([k,v])=>{const item=el('div');item.append(el('dt',null,k),el('dd',null,v));dl.append(item)});brief.append(dl);
const actions=el('div','case-actions'),reset=el('button','case-reset','回到作品开头 ↑');reset.type='button';const full=el('a','case-original','在新窗口查看完整画面 ↗');full.href=originalLink;full.target='_blank';full.rel='noopener';actions.append(reset,full);brief.append(actions);
const stage=el('div','case-stage case-'+data.type),note=el('div','case-stage-label',data.type==='commerce'?'PRODUCT DETAIL / MOBILE VIEW':'BRAND STORY / MOBILE VIEW'),phone=el('div','case-device'),bar=el('div','case-device-bar'),screen=el('div','case-device-screen');screen.tabIndex=0;screen.setAttribute('role','region');screen.setAttribute('aria-label',heading+'：在样机内滚动查看完整作品');bar.append(el('span',null,'9:41'),el('span',null,'● ▰'));const app=el('div','case-app-header');app.append(el('span',null,'‹'),el('span',null,data.name),el('span',null,'···'));screen.append(img);phone.append(bar,app,screen,el('div','case-home-indicator'));stage.append(note,phone,el('p','case-scroll-hint','在画面内滚动，查看完整作品 ↓'));reset.onclick=()=>screen.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});row.append(brief,stage);
const caption=figure.querySelector('figcaption');figure.replaceChildren(row);if(caption)figure.append(caption);if(project?.querySelectorAll('.art-block').length===1)project.classList.add('project-has-case');
});}
window.FoxPresentation={enhance};document.addEventListener('fox:panel-ready',e=>enhance(e.detail.root,e.detail.category));const cat=location.pathname.split('/').pop().replace('.html','');enhance(document,cat);
})();
