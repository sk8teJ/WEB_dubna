import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, Pause, Play, X } from "lucide-react";
const names = ["Горы", "Лес", "Море", "Озеро", "Пустыня", "Водопад"];
const image = (i) => `/assets/photo-${i}.jpg`;
const lerp = THREE.MathUtils.lerp;
const smooth = (t) => THREE.MathUtils.smoothstep(t, 0, 1);
const vertex = `varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const fragment = `uniform sampler2D photo;uniform float amount;uniform int effect;varying vec2 vUv;void main(){vec2 uv=vUv;vec2 p=uv-.5;float r=dot(p,p);if(effect==3)uv=.5+p*(1.+amount*(2.*r-.4));vec4 c=texture2D(photo,clamp(uv,0.,1.));if(effect==2){vec2 d=p*amount*.07;c.r=texture2D(photo,clamp(uv+d,0.,1.)).r;c.b=texture2D(photo,clamp(uv-d,0.,1.)).b;}if(effect==1)c.rgb+=amount*.32*exp(-abs(uv.x+uv.y-1.1)*12.);gl_FragColor=c; #include <colorspace_fragment> }`;
export default function Gallery() {
  const host = useRef(null),
    dialog = useRef(null),
    state = useRef({
      paused: false,
      progress: 0,
      effect: 0,
      amount: 0,
      open: false,
      angle: 0,
      manual: false,
    }),
    focus = useRef(null),
    touch = useRef(null);
  const [selected, setSelected] = useState(0),
    [paused, setPaused] = useState(false),
    [effect, setEffect] = useState(0),
    [amount, setAmount] = useState(0),
    [fallback, setFallback] = useState(false);
  const open = (i) => {
    focus.current = document.activeElement;
    setSelected(i);
    state.current.open = true;
    dialog.current.showModal();
    document.body.style.overflow = "hidden";
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      requestAnimationFrame(() =>
        gsap.fromTo(
          dialog.current.querySelector("img"),
          { scale: 0.68, clipPath: "inset(12% 13% 12% 13%)" },
          {
            scale: 1,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.55,
            ease: "power3.out",
            clearProps: "transform,clipPath",
          },
        ),
      );
  };
  const close = () => {
    gsap.killTweensOf(dialog.current.querySelector("img"));
    state.current.open = false;
    document.body.style.overflow = "";
    focus.current?.focus({ preventScroll: true });
  };
  const shift = (d) => setSelected((i) => (i + d + 6) % 6);
  useEffect(() => {
    const el = host.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFallback(true);
      return;
    }
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      setFallback(true);
      return;
    }
    renderer.setPixelRatio(Math.min(1.7, devicePixelRatio));
    renderer.setClearColor(0, 0);
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene(),
      camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.z = 10;
    const loader = new THREE.TextureLoader(),
      meshes = [];
    const target = new THREE.WebGLRenderTarget(1, 1, {
      depthBuffer: true,
      samples: Math.min(4, renderer.capabilities.maxSamples),
    });
    const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
      postScene = new THREE.Scene();
    const postMaterial = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: { frame: { value: target.texture }, warp: { value: 0 } },
      vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `uniform sampler2D frame;uniform float warp;varying vec2 vUv;void main(){vec2 p=vUv-.5;vec2 uv=.5+p*(1.+warp*dot(p,p)*2.5);gl_FragColor=texture2D(frame,uv);\n#include <colorspace_fragment>\n}`,
    });
    const postPlane = new THREE.PlaneGeometry(2, 2);
    postScene.add(new THREE.Mesh(postPlane, postMaterial));
    for (let i = 0; i < 6; i++) {
      const texture = loader.load(image(i));
      texture.colorSpace = THREE.SRGBColorSpace;
      const material = new THREE.ShaderMaterial({
        uniforms: {
          photo: { value: texture },
          amount: { value: 0 },
          effect: { value: 0 },
        },
        vertexShader: vertex,
        fragmentShader: fragment.replace(
          "#include <colorspace_fragment>",
          "\n#include <colorspace_fragment>\n",
        ),
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(2.5, 1.8, 20, 20),
        material,
      );
      mesh.userData.index = i;
      meshes.push(mesh);
      scene.add(mesh);
    }
    const resize = () => {
      if (!el.clientHeight) return;
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
      target.setSize(
        Math.round(el.clientWidth * renderer.getPixelRatio()),
        Math.round(el.clientHeight * renderer.getPixelRatio()),
      );
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    const trigger = ScrollTrigger.create({
      trigger: el.closest(".gallery-track"),
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        state.current.progress = self.progress;
        const current = state.current;
        if (!current.manual) {
          const e =
            self.progress < 0.66
              ? 0
              : self.progress < 0.78
                ? 1
                : self.progress < 0.89
                  ? 2
                  : 3;
          const strength = e
            ? Math.round(smooth((self.progress - 0.66) / 0.34) * 65)
            : 0;
          if (current.effect !== e) {
            current.effect = e;
            setEffect(e);
          }
          if (current.amount !== strength) {
            current.amount = strength;
            setAmount(strength);
          }
        }
      },
    });
    const ray = new THREE.Raycaster(),
      pointer = new THREE.Vector2();
    const click = (e) => {
      const r = el.getBoundingClientRect();
      pointer.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -(((e.clientY - r.top) / r.height) * 2 - 1),
      );
      const radius = pointer.lengthSq() * 0.25;
      pointer.multiplyScalar(
        1 + postMaterial.uniforms.warp.value * radius * 2.5,
      );
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(meshes)[0];
      if (hit) open(hit.object.userData.index);
    };
    el.addEventListener("click", click);
    let frame,
      angle = 0,
      last = 0,
      progress = 0;
    function animate(t) {
      const s = state.current;
      if (!s.paused && !s.open) {
        angle += Math.min(40, t - last) * 0.00013;
        progress = lerp(progress, s.progress, 0.075);
      }
      last = t;
      const a = smooth(progress / 0.38),
        b = smooth((progress - 0.38) / 0.43),
        mobile = camera.aspect < 0.8;
      camera.position.z = lerp(11, 8, b);
      meshes.forEach((m, i) => {
        const slot = i - 2.5,
          theta = angle + s.angle + (i * Math.PI) / 3;
        let x = slot * (mobile ? 1.15 : 2.25),
          y = slot * 0.15,
          z = Math.cos(slot) * 0.4,
          ry = -0.5;
        const radius = mobile ? 2.2 : 3.35;
        x = lerp(x, Math.cos(theta) * radius, a);
        y = lerp(y, Math.sin(theta) * 2.1, a);
        z = lerp(z, Math.sin(theta * 2) * 0.7, a);
        ry = lerp(ry, Math.sin(theta) * 0.55, a);
        const cols = mobile ? 2 : 3,
          rows = 6 / cols;
        x = lerp(x, ((i % cols) - (cols - 1) / 2) * (mobile ? 2.15 : 2.75), b);
        y = lerp(y, ((rows - 1) / 2 - Math.floor(i / cols)) * 2, b);
        z = lerp(z, 0, b);
        ry = lerp(ry, 0, b);
        m.position.set(x, y, z);
        m.rotation.set(0, ry, lerp(Math.cos(theta) * 0.12, 0, b));
        m.scale.setScalar(mobile ? 0.8 : 1);
        m.material.uniforms.amount.value = lerp(
          m.material.uniforms.amount.value,
          s.amount / 100,
          0.12,
        );
        m.material.uniforms.effect.value = s.effect;
      });
      postMaterial.uniforms.warp.value =
        Math.sin(Math.PI * smooth((progress - 0.42) / 0.38)) * 0.32;
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(postScene, postCamera);
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      trigger.kill();
      ro.disconnect();
      el.removeEventListener("click", click);
      meshes.forEach((m) => {
        m.geometry.dispose();
        m.material.uniforms.photo.value.dispose();
        m.material.dispose();
      });
      target.dispose();
      postMaterial.dispose();
      postPlane.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      document.body.style.overflow = "";
    };
  }, []);
  const toggle = () => {
    state.current.paused = !paused;
    setPaused(!paused);
  };
  return (
    <section className="gallery-page">
      <div className="gallery-heading wrap">
        <a className="back-link" href="#/home">
          ← Все задания
        </a>
        <span className="eyebrow">Задание 02</span>
        <h1>Фотогалерея.</h1>
      </div>
      <div className={"gallery-track " + (fallback ? "fallback" : "")}>
        <div className="gallery-showcase">
          <span className="gallery-stage-label">Фотогалерея / 06</span>
          <div className="gallery-stage" ref={host} />
          <div className="gallery-controls">
            <button
              onClick={() => (state.current.angle -= Math.PI / 3)}
              aria-label="Назад"
            >
              <ArrowLeft />
            </button>
            <button
              onClick={toggle}
              aria-label={paused ? "Продолжить" : "Пауза"}
              aria-pressed={paused}
            >
              {paused ? <Play /> : <Pause />}
            </button>
            <button
              onClick={() => (state.current.angle += Math.PI / 3)}
              aria-label="Вперёд"
            >
              <ArrowRight />
            </button>
          </div>
          <div className="effect-controls">
            <div>
              {["Без эффекта", "Свет", "Призма", "Изгиб"].map((label, i) => (
                <button
                  key={i}
                  aria-pressed={effect === i}
                  onClick={() => {
                    state.current.manual = true;
                    state.current.effect = i;
                    setEffect(i);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <label>
              Сила {amount}%{" "}
              <input
                type="range"
                min="0"
                max="100"
                value={amount}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  state.current.manual = true;
                  setAmount(value);
                  state.current.amount = value;
                }}
              />
            </label>
          </div>
        </div>
      </div>
      <div className="wrap gallery-ribbon">
        <div className="section-title">
          <h2>Шесть взглядов на мир.</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
          {names.map((name, i) => (
            <button className="ribbon-item" key={name} onClick={() => open(i)}>
              <img alt={name} src={image(i)} />
              <span>
                0{i + 1} / {name}
              </span>
            </button>
          ))}
        </div>
      </div>
      <dialog
        ref={dialog}
        className="lightbox"
        onClose={close}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") shift(1);
          if (e.key === "ArrowLeft") shift(-1);
        }}
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const d = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(d) > 40) shift(d > 0 ? -1 : 1);
        }}
      >
        <button
          className="close"
          onClick={() => dialog.current.close()}
          aria-label="Закрыть"
        >
          <X />
        </button>
        <img src={image(selected)} alt={names[selected]} />
        <div className="actions">
          <button aria-label="Назад" onClick={() => shift(-1)}>
            <ArrowLeft />
          </button>
          <span>
            {names[selected]} · 0{selected + 1} / 06
          </span>
          <button aria-label="Вперёд" onClick={() => shift(1)}>
            <ArrowRight />
          </button>
        </div>
      </dialog>
    </section>
  );
}
