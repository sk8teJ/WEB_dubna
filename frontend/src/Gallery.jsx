import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {CSS3DRenderer,CSS3DObject} from 'three/addons/renderers/CSS3DRenderer.js';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {ArrowLeft,ArrowRight,Pause,Play,X} from 'lucide-react';
gsap.registerPlugin(ScrollTrigger);
const names=['Горы','Лес','Море','Озеро','Пустыня','Водопад'];
const image=(i)=>'/assets/photo-'+i+'.jpg';
export default function Gallery(){
 const stage=useRef(null),ribbon=useRef(null),dialog=useRef(null),motion=useRef(null);
 const [paused,setPaused]=useState(false),[selected,setSelected]=useState(0);
 function open(i){setSelected(i);dialog.current.showModal();}
 function select(delta){setSelected(i=>(i+delta+names.length)%names.length);}
 useEffect(()=>{
  const host=stage.current,scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,1,1,6000),renderer=new CSS3DRenderer();
  renderer.domElement.className='world';host.appendChild(renderer.domElement);
  const state={angle:0,target:0,paused:matchMedia('(prefers-reduced-motion: reduce)').matches,px:0,py:0,layout:0};
  motion.current=state;setPaused(state.paused);
  const objects=names.map((name,i)=>{
   const element=document.createElement('button');element.className='orbit-card';element.setAttribute('aria-label','Открыть фотографию '+name);
   const img=document.createElement('img');img.src=image(i);img.alt=name;const caption=document.createElement('span');caption.textContent=name;element.append(img,caption);
   element.addEventListener('click',()=>open(i));const object=new CSS3DObject(element);scene.add(object);return object;
  });
  const resize=()=>{const {clientWidth:w,clientHeight:h}=host;camera.aspect=w/h;camera.position.z=w<650?1100:1020;camera.updateProjectionMatrix();renderer.setSize(w,h);};resize();
  const observer=new ResizeObserver(resize);observer.observe(host); const scroll=ScrollTrigger.create({trigger:host.closest(".gallery-track"),start:"top top",end:"bottom bottom",scrub:1,onUpdate:self=>{state.layout=state.paused?0:self.progress;}});
  const move=e=>{const r=host.getBoundingClientRect();state.px=(e.clientX-r.left-r.width/2)*.08;state.py=(e.clientY-r.top-r.height/2)*.08};const leave=()=>{state.px=0;state.py=0};host.addEventListener('pointermove',move);host.addEventListener('pointerleave',leave);
  let frame,last=performance.now();function animate(t){const dt=Math.min(40,t-last);last=t;if(!state.paused&&!dialog.current?.open)state.target+=dt*.00024;state.angle+=(state.target-state.angle)*.07;const small=host.clientWidth<650;const horizontal=small?170:460;objects.forEach((obj,i)=>{const a=state.angle+i*Math.PI*2/objects.length;const depth=Math.sin(a);const mix=state.layout;const orbitX=Math.cos(a)*horizontal+state.px;const orbitY=Math.sin(a*2)*150+state.py;const spread=small?105:250;const slot=i-(objects.length-1)/2;const ribbonX=slot*spread;const ribbonY=slot*(small?28:55);obj.position.set(THREE.MathUtils.lerp(orbitX,ribbonX,mix),THREE.MathUtils.lerp(orbitY,ribbonY,mix),THREE.MathUtils.lerp(depth*190,Math.cos(slot*.65)*170,mix));obj.rotation.set(Math.sin(a)*.12*(1-mix),THREE.MathUtils.lerp(Math.cos(a)*-.48,-.58,mix),THREE.MathUtils.lerp(Math.cos(a)*.08,-.13,mix));obj.scale.setScalar(small?.55:.91);obj.element.style.opacity=String(.72+(depth+1)*.14);});renderer.render(scene,camera);frame=requestAnimationFrame(animate)}frame=requestAnimationFrame(animate);
  return()=>{cancelAnimationFrame(frame);scroll.kill();observer.disconnect();host.removeEventListener('pointermove',move);host.removeEventListener('pointerleave',leave);renderer.domElement.remove();motion.current=null};
 },[]);
 useEffect(()=>{const ctx=gsap.context(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;gsap.from('.ribbon-item',{scrollTrigger:{trigger:ribbon.current,start:'top 85%'},x:100,y:55,rotationY:-35,rotationZ:-9,opacity:0,duration:1,stagger:.13,ease:'power3.out'});},ribbon);return()=>ctx.revert()},[]);
 function toggle(){if(motion.current){motion.current.paused=!motion.current.paused;setPaused(motion.current.paused)}}
 function shift(delta){if(motion.current)motion.current.target+=delta*Math.PI/3;}
 return <section className="gallery-page"><div className="gallery-heading wrap"><span className="eyebrow">Задание 02</span><h1>Фотографии<br/><em>в движении.</em></h1></div><div className="gallery-track"><div className="gallery-showcase"><div className="gallery-center"><h2>За пределами<br/>кадра.</h2><p>Шесть взглядов на мир</p></div><div className="gallery-stage" ref={stage}/><div className="gallery-controls"><button onClick={()=>shift(-1)} aria-label="Назад"><ArrowLeft/></button><button onClick={toggle} aria-label={paused?'Продолжить':'Пауза'} aria-pressed={paused}>{paused?<Play/>:<Pause/>}</button><button onClick={()=>shift(1)} aria-label="Вперед"><ArrowRight/></button></div><p className="gallery-scroll-cue">Прокрутите, чтобы изменить композицию ↓</p></div></div><div className="wrap gallery-ribbon" ref={ribbon}><div className="section-title"><span className="eyebrow">Коллекция 01</span><h2>Природа <em>в деталях</em></h2></div><div className="grid grid-cols-2 md:grid-cols-3 gap-5">{names.map((name,i)=><button className="ribbon-item" key={name} onClick={()=>open(i)}><img alt={name} src={image(i)}/><span>0{i+1} / {name}</span></button>)}</div></div><dialog ref={dialog} className="lightbox" onKeyDown={e=>{if(e.key==='ArrowRight')select(1);if(e.key==='ArrowLeft')select(-1)}}><button className="close" onClick={()=>dialog.current.close()} aria-label="Закрыть"><X/></button><img src={image(selected)} alt={names[selected]}/><div className="actions"><button aria-label="Назад" onClick={()=>select(-1)}><ArrowLeft/></button><span>{names[selected]} · {selected+1} / {names.length}</span><button aria-label="Вперед" onClick={()=>select(1)}><ArrowRight/></button></div></dialog></section>;
}

