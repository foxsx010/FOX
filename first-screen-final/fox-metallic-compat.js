'use strict';
// Compatibility renderer for the original MetallicPaint. Its original WebGL shader
// stays active on capable browsers. The same logo alpha and contour depth are used
// for the software stripe/refraction animation on file:// or GPU-less browsers.
(()=>{
 const host=document.querySelector('#contact-metallic'),src=window.FoxMetallicDepth;
 if(!host||!src)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let visible=false,ready=false,canvas,ctx,frame=0,pixels=[],image,W,H,start=0,prev=0,held=0;
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
 const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
 const fract=x=>x-Math.floor(x);
 const gpuReady=()=>!!host.querySelector('.fox-metal-logo.is-ready');
 function stripes(stripe,w0,w1,w2,blur,bump,white,dark){
  let c=lerp(dark,white,smooth(0,2*blur,stripe));
  let border=w0;c=lerp(c,dark,smooth(border,border+2*blur,stripe));
  const b=smooth(.2,.8,bump);
  border=w0+.4*(1-b)*w1;c=lerp(c,white,smooth(border,border+2*blur,stripe));
  border=w0+.5*(1-b)*w1;c=lerp(c,dark,smooth(border,border+2*blur,stripe));
  border=w0+w1;c=lerp(c,white,smooth(border,border+2*blur,stripe));
  c=lerp(c,lerp(white,dark,smooth(0,1,(stripe-border)/Math.max(.01,w2))),smooth(border,border+.5*blur,stripe));return clamp(c);
 }
 function awake(){
  if(!ready||!visible||document.hidden||gpuReady()||frame||document.documentElement.classList.contains('fox-opening'))return;
  prev=0;frame=requestAnimationFrame(draw);
 }
 function stop(){cancelAnimationFrame(frame);frame=0;prev=0;}
 function draw(now){
  frame=0;if(!visible||document.hidden||gpuReady())return;
  if(!start)start=now;
  if(prev && now-prev<28){frame=requestAnimationFrame(draw);return;}
  if(prev)held+=Math.min(.06,(now-prev)/1000);prev=now;
  const t=.3*((reduced.matches?0:held)+2.8),a=image.data;
  for(const p of pixels){
   // Original shader's diagonal, contour bend, broad alternating chrome stripe and
   // highlight bands; a small time-varying perturbation replaces GPU simplex noise.
   const noise=.65*Math.sin(p.nx-t*3.8)*Math.cos(p.ny+t*2.3)+.35*Math.sin(p.nx*1.9+p.ny*.7+t*1.5);
   const edge=p.edge+(1-p.edge)*.07*noise,es=smooth(0,1,edge);
   let d=p.dir-2*noise*p.diag*es*(1-es);
   d*=lerp(1,1-edge,.104);d-=1.7*edge*.104;d+=.2*.6**4*(1-es);
   d*=.1+(1.1-edge)*p.bump;d*=.4+.6*(1-smooth(.5,1,edge));d+=p.extra;
   d*=p.yfac*2;d-=t;
   const w0=.12*(1-.4*p.bump0),w1=.07*(1+.4*p.bump0)-.02*smooth(0,1,edge+p.bump),w2=1-(w0+.07*(1+.4*p.bump0))/2;
   const blur=.012+.13*edge,red=.015*(clamp(1-p.bump)+.03*p.bump*noise+p.dispR-p.diag),blue=.015*(clamp(1-p.bump)*1.3+p.dispB-.2*edge);
   a[p.i]=Math.round(255*stripes(fract(d+red),w0,w1,w2,blur,p.bump,.98,.1));
   a[p.i+1]=Math.round(255*stripes(fract(d),w0,w1,w2,blur,p.bump,.98,.1));
   a[p.i+2]=Math.round(255*stripes(fract(d-blue),w0,w1,w2,blur,p.bump,1,p.darkB));
   a[p.i+3]=p.alpha;
  }
  ctx.putImageData(image,0,0);host.setAttribute('data-cpu-ready','');
  if(!reduced.matches)frame=requestAnimationFrame(draw);
 }
 function attachCanvas(){
  if(!ready||!host.querySelector('.fox-metal-logo'))return;
  if(!canvas.isConnected)host.append(canvas);
  if(gpuReady())stop();else awake();
 }
 const tex=new Image();
 tex.onload=()=>{
  W=tex.naturalWidth;H=tex.naturalHeight;canvas=document.createElement('canvas');canvas.className='metallic-compat';canvas.width=W;canvas.height=H;canvas.setAttribute('aria-hidden','true');
  ctx=canvas.getContext('2d',{alpha:true,willReadFrequently:true});
  if(!ctx)return;
  ctx.drawImage(tex,0,0);const m=ctx.getImageData(0,0,W,H).data;image=ctx.createImageData(W,H);ctx.clearRect(0,0,W,H);
  const get=(x,y)=>m[(clamp(y,0,H-1)*W+clamp(x,0,W-1))*4]/255;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const i=(y*W+x)*4,alpha=m[i+1];if(!alpha)continue;
   const u=x/(W-1),v=y/(H-1),diag=u-v;
   const edge0=(4*get(x,y)+2*(get(x-2,y)+get(x+2,y)+get(x,y-2)+get(x,y+2))+get(x-2,y-2)+get(x+2,y-2)+get(x-2,y+2)+get(x+2,y+2))/16;
   const edge=Math.pow(edge0,1.6);
   const gx=u-.5,gy=v-.5;const dist=Math.hypot(gx,gy+.2*diag),angle=(.25-.2*diag)*Math.PI;
   const bump0=(1-Math.pow(1.8*dist,1.2))*Math.pow(v,.3),bump=bump0*clamp(Math.pow(v,.1),.3,1);
   const dir=gx*Math.cos(angle)+gy*Math.sin(angle)+diag;
   const extra=.18*smooth(.1,.2,v)*(1-smooth(.2,.4,v))+.03*smooth(.1,.2,1-v)*(1-smooth(.2,.4,1-v));
   pixels.push({i,alpha,edge,diag,dir,bump0,bump,extra,yfac:.5+.5*v*v,nx:8*u+3*v,ny:9*v-2*u,
    darkB:.1+.1*smooth(.7,1.3,u+v),dispR:5*smooth(-.1,.2,v)*(1-smooth(.1,.5,v))*smooth(.4,.6,bump)*(1-smooth(.4,1,bump)),
    dispB:smooth(0,.4,v)*(1-smooth(.1,.8,v))*smooth(.4,.6,bump)*(1-smooth(.4,.8,bump))});
  }
  ready=true;attachCanvas();
 };
 tex.src=src;
 new MutationObserver(attachCanvas).observe(host,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)awake();else stop()},{threshold:.01}).observe(host);
 document.addEventListener('visibilitychange',()=>document.hidden?stop():awake());
 document.addEventListener('fox:opening-finished',awake);document.addEventListener('fox:opening-abort',awake);
 reduced.addEventListener('change',()=>{stop();awake()});
})();
