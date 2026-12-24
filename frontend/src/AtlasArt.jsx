import React,{useEffect,useRef} from 'react';
export default function AtlasArt(){
 const canvas=useRef(null);
 useEffect(()=>{
  const el=canvas.current,ctx=el.getContext('2d');
  function draw(){
   const width=el.clientWidth,height=el.clientHeight,dpr=Math.min(devicePixelRatio,2);
   el.width=width*dpr;el.height=height*dpr;ctx.scale(dpr,dpr);
   const cx=width*.53,cy=height*.53,rx=width*.58,ry=height*.48;
   let seed=9421;
   const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
   ctx.fillStyle='#eee4ce';ctx.fillRect(0,0,width,height);
   for(let i=0;i<80000;i++){
    const a=rand()*Math.PI*2,r=Math.sqrt(rand())*1.27;
    const wave=Math.sin(r*48+a*2.7+Math.sin(a*4)*.7);
    if(wave<-.22+rand()*.65)continue;
    const x=cx+Math.cos(a)*r*rx+Math.sin(a*3)*r*9;
    const y=cy+Math.sin(a)*r*ry;
    ctx.globalAlpha=.13+rand()*.76;ctx.fillStyle=rand()<.22?'#3565ca':'#1435a0';
    const size=.35+rand()*1.7;ctx.fillRect(x,y,size,size);
   }
   ctx.globalAlpha=1;
   ctx.fillStyle='#142a79';ctx.font='600 12px Arial';ctx.textAlign='center';ctx.fillText('WEB / ДУБНА',cx,cy-15);
   ctx.beginPath();ctx.arc(cx,cy+4,4,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle='#142a79';ctx.lineWidth=1;ctx.beginPath();ctx.arc(cx,cy+4,11,0,Math.PI*2);ctx.stroke();
  }
  const observer=new ResizeObserver(draw);observer.observe(el);draw();return()=>observer.disconnect();
 },[]);
 return <div className="atlas-art" aria-hidden="true"><canvas ref={canvas}/></div>;
}
