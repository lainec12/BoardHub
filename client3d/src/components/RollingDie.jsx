import React,{useRef,useLayoutEffect} from 'react';
import {newDiceMotion,stepDiceMotion,DICE_FLOOR} from '../games/dicePhysics.js';
import {diceStyle} from '../metagame/diceAppearance.js';
export function paintDie(c,value,t,previous,skin,texture){
const TAU=2*Math.PI,dieY=220,gold='#f0c986',animation={previous};
c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,420,300);c.translate(-240,0);
function rect(x,y,w,h,r,fill,line,sw=1){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(line){c.strokeStyle=line;c.lineWidth=sw;c.stroke()}}
function circle(x,y,r,fill,line,sw=1){c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(line){c.lineWidth=sw;c.strokeStyle=line;c.stroke()}}
function grad(x,y,X,Y,...colors){let g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function glow(col,blur,dy=0){c.shadowColor=col;c.shadowBlur=blur;c.shadowOffsetY=dy}
function reset(){glow('transparent',0)}
function cube(value,t){
 const rotations=[[0,0],[Math.PI/2,0],[0,-Math.PI/2],[0,Math.PI/2],[-Math.PI/2,0],[Math.PI,0]];
 const [rx0,ry0]=rotations[(animation?.previous??value)-1];
 const [rx1,ry1]=rotations[value-1];
 let rx=rx0,ry=ry0,rz=0;
 const ease=1-(1-t)**2;
 rx+=(rx1-rx0+TAU*2)*ease;ry+=(ry1-ry0+TAU)*ease;rz+=Math.sin(t*TAU)*.7;
 function rotate([x,y,z],a,b,d){
 let Y=y*Math.cos(a)-z*Math.sin(a),Z=z*Math.cos(a)+y*Math.sin(a);
 let X=x*Math.cos(b)+Z*Math.sin(b);Z=Z*Math.cos(b)-x*Math.sin(b);
 return [X*Math.cos(d)-Y*Math.sin(d),X*Math.sin(d)+Y*Math.cos(d),Z]
 }
 function point(v){return rotate(rotate(v,rx,ry,rz),.135+.31*Math.sin(Math.PI*t),.37*Math.sin(Math.PI*t),0)}
 const faces=[[[0,0,1],[1,0,0],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,-1],[-1,0,0],[0,1,0]]];
 let phys=newDiceMotion();for(let dt=0;dt<t*1.24;dt+=.01)phys=stepDiceMotion(phys,.01);
 const lift=t===1?0:(phys.height-DICE_FLOOR)*107;
 const x=450+Math.sin(t*TAU)*97*(1-t),y=dieY-14-lift;
 c.save();c.translate(450,dieY+16);c.scale(1,.38);
 glow('#efaaff',24);circle(0,0,110,grad(0,-110,0,100,'#46147c','#ac77e8','#45196e'),gold,4);reset();circle(0,0,99,null,'#ffecff80',2);glow('#130924',16);circle(x-450,0,65-lift*.28,'#11042977');reset();c.restore();
 c.save();c.translate(x,y);let zoom=49+lift*.12;c.scale(zoom,zoom);
 const pattern=[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
 // Each projected face has its own local coordinate system and light.
 let side=faces.map(([n,u,v],j)=>[point(n),point(u),point(v),j]).filter(a=>a[0][2]>.0001);
 for(const [n,u,v,j] of side){
 c.save();c.transform(u[0],u[1],v[0],v[1],n[0],n[1]);
 let light=n[2]>.97?1:Math.min(1,.66+n[2]*.27-n[1]*.29-n[0]*.1);
 let shade=q=>'rgb('+[255,243,223].map(t=>Math.round(t*light*q)).join(',')+')';
 rect(-1.01,-1.01,2.02,2.02,.16,grad(0,-1,0,1,shade(1.08),shade(.98),shade(.88)),shade(1),.04);
 if(skin){c.save();c.clip();c.globalAlpha=.92;c.fillStyle=skin.backgroundColor;c.fillRect(-1,-1,2,2);if(texture)c.drawImage(texture,-1,-1,2,2);c.restore()}
 if(n[2]>.22)for(let p of pattern[j]){let a=(p%3-1)*.57,b=(Math.floor(p/3)-1)*.57;circle(a,b,.169,'#fff7');circle(a,b-.014,.157,skin?.['--pip-color']||grad(a,b-.16,a,b+.16,'#080519','#392237'))}
 c.restore()}
 c.restore()
}
cube(value,t)
}
export default function RollingDie({animation,value,offset,skinId}){
 const canvas=useRef(null),memory=useRef({id:null,value:1,previous:1});
 const result=value??animation?.value??1;
 useLayoutEffect(()=>{
   const m=memory.current;
   if(m.id!==animation?.id){m.previous=m.value;m.id=animation?.id}
   m.value=result;
   const el=canvas.current, fallback=el.nextElementSibling;
   const simple=()=>{el.hidden=true;fallback.hidden=false};
   let c;
   try{c=el.getContext('2d')}catch{simple();return}
   if(!c||typeof c.roundRect!=='function'){simple();return}
   el.hidden=false;fallback.hidden=true;
   const skin=skinId==='classic'?null:diceStyle(skinId);
   let frame=0,texture=null,closed=false;
   const paint=()=>{
     if(closed)return;
     const now=performance.now()+offset;
     const t=animation&&Number.isFinite(now)?Math.max(0,Math.min(1,(now-animation.startsAt)/Math.max(1,animation.endsAt-animation.startsAt))):1;
     try{paintDie(c,result,t,m.previous,skin,texture)}catch{simple();return}
     canvas.current.dataset.face=t===1?String(result):'rolling';
     if(t<1)frame=requestAnimationFrame(paint);
   };
   const src=skin?.backgroundImage?.match(/^url\(['"]?([^'")]+)/)?.[1];
   if(src){const img=new Image();img.onload=()=>{if(!closed){texture=img;cancelAnimationFrame(frame);paint()}};img.src=src}
   paint();
   return ()=>{closed=true;cancelAnimationFrame(frame)};
 },[animation?.id,animation?.startsAt,animation?.endsAt,result,offset,skinId]);
 return <><canvas width="420" height="300" ref={canvas} aria-hidden="true"/><strong className="die-numeric" hidden>{result}</strong></>;
}
