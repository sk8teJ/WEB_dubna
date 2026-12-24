const cards=[...document.querySelectorAll('.floating-photo')];
const tiles=[...document.querySelectorAll('.ribbon-photo')];
const scene=document.querySelector('.gallery-scene');
const dialog=document.querySelector('dialog');
const pauseButton=document.querySelector('#pause');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let angle=0,target=0,paused=reducedMotion.matches,last=0,selected=0;
let tiltX=0,tiltY=0,mouseX=0,mouseY=0;
function render(time){
 const elapsed=Math.min((time-last)||16,40);last=time;
 if(!paused&&!dialog.open)target+=elapsed*.00017;
 angle+=(target-angle)*.075;
 tiltX+=(mouseX-tiltX)*.045;tiltY+=(mouseY-tiltY)*.045;
 const w=scene.clientWidth,h=scene.clientHeight;
 cards.forEach((card,i)=>{
  const a=angle+i*Math.PI*2/cards.length;
  const depth=(Math.sin(a)+1)/2;
  const x=Math.cos(a)*w*.36+tiltX*(depth-.4);
  const y=Math.sin(a*2)*h*.245+tiltY*(depth-.4);
  const scale=.64+depth*.46;
  card.style.transform='translate3d(calc(-50% + '+x+'px),calc(-50% + '+y+'px),0) rotateY('+Math.cos(a)*-28+'deg) rotateZ('+Math.cos(a)*7+'deg) scale('+scale+')';
  card.style.zIndex=String(depth>.67?8+Math.round(depth*5):1+Math.round(depth*3));
  card.style.opacity=String(.63+depth*.37);
  card.style.filter='blur('+Math.max(0,.35-depth)*3+'px)';
 });
 requestAnimationFrame(render);
}
function setPaused(value){paused=value;pauseButton.textContent=value?'Продолжить':'Пауза';pauseButton.setAttribute('aria-pressed',String(value));}
setPaused(paused);
pauseButton.addEventListener('click',()=>setPaused(!paused));
document.querySelector('#backward').addEventListener('click',()=>{target-=Math.PI*2/cards.length;});
document.querySelector('#forward').addEventListener('click',()=>{target+=Math.PI*2/cards.length;});
scene.addEventListener('pointermove',event=>{if(reducedMotion.matches)return;const r=scene.getBoundingClientRect();mouseX=(event.clientX-r.left-r.width/2)*.10;mouseY=(event.clientY-r.top-r.height/2)*.10;});
scene.addEventListener('pointerleave',()=>{mouseX=0;mouseY=0;});
let touchX=0;scene.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX;},{passive:true});scene.addEventListener('touchend',e=>{const delta=e.changedTouches[0].clientX-touchX;if(Math.abs(delta)>30)target+=Math.sign(-delta)*Math.PI*2/cards.length;},{passive:true});
function show(i){selected=(i+cards.length)%cards.length;const img=cards[selected].querySelector('img');dialog.querySelector('img').src=img.src;dialog.querySelector('img').alt=img.alt;document.querySelector('#caption').textContent=img.alt+' · '+(selected+1)+' / '+cards.length;}
[...cards,...tiles].forEach(card=>card.addEventListener('click',()=>{show(Number(card.dataset.index));dialog.showModal();}));
document.querySelector('#prev').onclick=()=>show(selected-1);document.querySelector('#next').onclick=()=>show(selected+1);document.querySelector('#close').onclick=()=>dialog.close();
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(selected-1);if(e.key==='ArrowRight')show(selected+1);});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.12});
tiles.forEach((tile,i)=>{tile.style.transitionDelay=(i%3)*80+'ms';observer.observe(tile);});requestAnimationFrame(render);
