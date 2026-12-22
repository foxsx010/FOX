'use strict';
(()=>{
 const canvas=document.querySelector('.rocket-orbit'),title=document.querySelector('.journey-title'),curtain=document.querySelector('.curtain');if(!canvas||!title)return;const ctx=canvas.getContext('2d');if(!ctx)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),period=18000,TAU=Math.PI*2;let width=0,height=0,cx=0,cy=0,rx=0,ry=0,frame=0,last=0,time=0,ready=false;
 const active=()=>ready&&!document.hidden&&!document.body.classList.contains('curtain-open')&&!document.querySelector('dialog[open]');
 function resize(){const r=curtain.getBoundingClientRect(),t=title.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);width=r.width;height=r.height;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);cx=t.left-r.left+t.width/2;cy=t.top-r.top+t.height/2;rx=Math.min(t.width/2+(width<600?32:80),width/2-25);ry=t.height/2+8;paint();wake();}
 function position(a){const c=Math.cos(a),s=Math.sin(a),round=Math.pow(Math.pow(Math.abs(c),6)+Math.pow(Math.abs(s),6),-1/6);return{x:cx+rx*c*round,y:cy+ry*s*round};}
 function rocket(p,a){ctx.save();ctx.translate(p.x,p.y);const ahead=position(a+.002),behind=position(a-.002);ctx.rotate(Math.atan2(ahead.y-behind.y,ahead.x-behind.x));const scale=width<600?.73:1;ctx.scale(scale,scale);ctx.lineWidth=1.7;ctx.strokeStyle='#111';ctx.fillStyle='#fff';ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(18,0);ctx.bezierCurveTo(8,-10,-6,-9,-12,-5);ctx.lineTo(-12,5);ctx.bezierCurveTo(-6,9,8,10,18,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-5,-7);ctx.lineTo(-12,-14);ctx.lineTo(-14,-5);ctx.moveTo(-5,7);ctx.lineTo(-12,14);ctx.lineTo(-14,5);ctx.stroke();ctx.strokeStyle='#2459ff';ctx.beginPath();ctx.arc(5,0,3.2,0,TAU);ctx.stroke();ctx.beginPath();ctx.moveTo(-16,-3);ctx.lineTo(-23,0);ctx.lineTo(-16,3);ctx.stroke();ctx.restore();}
 function paint(){ctx.clearRect(0,0,width,height);const angle=-Math.PI*.45+(time/period)*TAU,n=42,span=TAU*.115;
  if(!motion.matches)for(let i=0;i<n;i++){if(i%3===2)continue;const u=i/n,a=angle-span*u,p=position(a),q=position(a-span/n*.72);ctx.strokeStyle=`rgba(36,89,255,${(.52*Math.pow(1-u,1.7)).toFixed(3)})`;ctx.lineWidth=1.35;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}
  rocket(position(angle),angle);
 }
 function tick(now){frame=0;if(!active()){last=0;return;}if(last)time=(time+Math.min(80,now-last))%period;last=now;paint();if(!motion.matches)frame=requestAnimationFrame(tick);}
 function wake(){if(!active())return;if(motion.matches){paint();return;}if(!frame){last=0;frame=requestAnimationFrame(tick);}}
 function start(){if(ready)return;ready=true;resize();}
 new ResizeObserver(resize).observe(curtain);new ResizeObserver(resize).observe(title);new MutationObserver(wake).observe(document.body,{attributes:true,attributeFilter:['class']});document.querySelectorAll('dialog').forEach(d=>{d.addEventListener('close',wake);new MutationObserver(wake).observe(d,{attributes:true,attributeFilter:['open']});});document.addEventListener('visibilitychange',wake);motion.addEventListener('change',()=>{cancelAnimationFrame(frame);frame=0;wake();});document.fonts.ready.then(resize);
 if(document.documentElement.classList.contains('fox-opening')){document.addEventListener('fox:opening-finished',start,{once:true});setTimeout(start,4200);}else start();
 window.FoxOrbit={get state(){return{running:!!frame,period,time,center:{x:cx,y:cy},radii:{x:rx,y:ry},trailSeconds:period*.115/1000,trailEndOpacity:0,ready};}};
})();
