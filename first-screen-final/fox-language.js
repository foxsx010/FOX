/* Translate text nodes in place: artwork, SVG ink paths and event listeners stay intact. */
(()=>{
 const dictionary=window.FoxTranslations||{},textRecords=new WeakMap(),attrRecords=new WeakMap();
 let current='zh';try{current=localStorage.getItem('fox-language')==='en'?'en':'zh'}catch{}
 const query=new URLSearchParams(location.search).get('lang');if(query==='en'||query==='zh')current=query;
 document.documentElement.lang=current==='en'?'en':'zh-CN';
 const chinese=/[\u3400-\u9fff]/,skip='script,style,noscript,textarea,[data-no-translate],.fox-language-button,.opening-type-container,.opening-type-announcement';
 function translate(value){const trimmed=value.trim();if(dictionary[trimmed])return value.replace(trimmed,dictionary[trimmed]);
  // Presentation captions and counts include filenames or numeric prefixes.
  if(/^\d+\s*个项目/.test(trimmed))return value.replace(/个项目/g,'Projects').replace(/张画面/g,'Visuals');
  if(/^\d+\s*张画面$/.test(trimmed))return value.replace('张画面','Visuals');
  if(trimmed.endsWith('：在样机内滚动查看完整作品'))return translate(trimmed.replace('：在样机内滚动查看完整作品',''))+': scroll inside the mockup to explore the full artwork';
  return value;
 }
 function textNode(node){if(node.parentElement?.closest(skip))return;
  let record=textRecords.get(node);
  if(!record||node.nodeValue!==record.last){const value=node.nodeValue;if(!chinese.test(value))return;record={zh:value,en:translate(value)};textRecords.set(node,record)}
  const next=record[current];record.last=next;if(node.nodeValue!==next)node.nodeValue=next;
 }
 function element(el){if(el.matches(skip)||el.closest(skip))return;
  let records=attrRecords.get(el);if(!records){records={};attrRecords.set(el,records)}
  for(const attr of ['aria-label','alt','title','placeholder',...(el.matches('meta[name=description]')?['content']:[])]){
   const value=el.getAttribute(attr);if(!value)continue;let rec=records[attr];
   if(!rec||value!==rec.last){if(!chinese.test(value))continue;rec=records[attr]={zh:value,en:translate(value)}}
   rec.last=rec[current];if(value!==rec.last)el.setAttribute(attr,rec.last);
  }
 }
 function apply(root=document.documentElement){if(root.nodeType===3){textNode(root);return}if(root.nodeType!==1)return;element(root);const walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);while(walker.nextNode()){const node=walker.currentNode;if(node.nodeType===3)textNode(node);else element(node)}}
 const observer=new MutationObserver(mutations=>{for(const m of mutations){if(m.type==='characterData')textNode(m.target);else if(m.type==='childList')m.addedNodes.forEach(apply);else element(m.target)}});
 observer.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-label','alt','title','placeholder']});
 function set(lang){if(!['en','zh'].includes(lang)||lang===current)return;current=lang;document.documentElement.lang=lang==='en'?'en':'zh-CN';try{localStorage.setItem('fox-language',lang)}catch{}
  const url=new URL(location.href);if(url.searchParams.has('lang')){url.searchParams.set('lang',lang);history.replaceState(null,'',url)}
  apply();document.dispatchEvent(new CustomEvent('fox:language-change',{detail:{language:lang}}));document.fonts?.ready.then(()=>window.FoxScrollMotion?.refresh());window.dispatchEvent(new Event('resize'));
 }
 window.FoxLanguage={get current(){return current},set,translate,apply};apply();
 document.addEventListener('DOMContentLoaded',()=>apply());
})();
