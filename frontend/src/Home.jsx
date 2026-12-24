import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowRight } from "lucide-react";

const colors = [
  "#f54a37",
  "#baddf3",
  "#ede9dc",
  "#1c1c1c",
  "#f54a37",
  "#dce75c",
  "#baddf3",
];
const titles = [
  "КОНФЕРЕНЦИЯ",
  "ФОТОГАЛЕРЕЯ",
  "АККАУНТ",
  "МИНИТВИТЕР",
  "ТЕСТ",
  "WORDPRESS",
  "ВЁРСТКА",
];
const numbers = ["01", "02", "03", "04", "05", "06", "07"];
let lastActive = 0;
const photo = (i) => `/assets/photo-${i}.jpg`;
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
};
function sheet(i, kind) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");
  const foreground = i === 3 && kind === 0 ? "#fff" : "#181818";
  ctx.fillStyle = kind === 1 ? "#f9f8f2" : colors[i];
  ctx.fillRect(0, 0, 512, 640);
  ctx.fillStyle = foreground;
  const text = (value, x, y, size, weight = 500) => {
    ctx.font = `${weight} ${size}px Arial`;
    ctx.fillText(value, x, y);
  };
  const line = (y, width = 456) => ctx.fillRect(28, y, width, 2);
  text("WEB / ДУБНА", 28, 48, 25);
  line(66);
  if (kind === 1) {
    switch (i) {
      case 0:
        text("01", 28, 250, 176, 700);
        text("УЧАСТНИК", 28, 332, 42, 600);
        text("Научная секция", 28, 390, 25);
        line(450);
        text("Информатика", 28, 495, 32);
        break;
      case 1:
        text("02", 28, 250, 176, 700);
        for (let n = 0; n < 6; n++) {
          ctx.fillStyle = ["#bad8ec", "#d4e5cf", "#e9c9b0"][n % 3];
          ctx.fillRect(
            28 + (n % 3) * 154,
            320 + Math.floor(n / 3) * 104,
            146,
            96,
          );
        }
        ctx.fillStyle = foreground;
        break;
      case 2:
        text("@", 22, 325, 245, 600);
        text("Логин", 28, 390, 25);
        line(415);
        text("Пароль", 28, 475, 25);
        line(500);
        break;
      case 3:
        text("04 /", 28, 160, 80, 600);
        for (let n = 0; n < 4; n++) {
          ctx.fillStyle = n % 2 ? "#c2dff4" : "#e5e5e1";
          ctx.fillRect(n % 2 ? 108 : 28, 200 + n * 83, 376, 63);
          ctx.fillStyle = "#252525";
          ctx.fillRect(n % 2 ? 132 : 52, 225 + n * 83, 195, 3);
        }
        break;
      case 4:
        text("05", 28, 200, 142, 700);
        for (let n = 0; n < 4; n++) {
          ctx.strokeStyle = "#282828";
          ctx.strokeRect(28, 263 + n * 58, 26, 26);
          if (n === 1) {
            ctx.fillStyle = "#282828";
            ctx.fillRect(34, 269 + n * 58, 14, 14);
          }
          ctx.fillRect(73, 275 + n * 58, 310 - n * 32, 3);
        }
        break;
      case 5:
        ctx.fillStyle = "#dce75c";
        ctx.fillRect(28, 110, 456, 390);
        ctx.fillStyle = "#1d1d1f";
        text("W", 48, 280, 150, 700);
        text("Идеи становятся", 48, 360, 35, 600);
        text("сайтами.", 48, 410, 40, 600);
        break;
      case 6:
        ctx.fillStyle = "#d5d5d5";
        ctx.fillRect(28, 125, 456, 92);
        ctx.fillStyle = "#888";
        ctx.fillRect(28, 217, 456, 42);
        ctx.fillStyle = "#e7e7e7";
        ctx.fillRect(28, 259, 456, 165);
        ["#cccced", "#c8d8bc", "#f2d9bf"].forEach((color, j) => {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(93 + j * 132, 345, 58, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = "#888";
        ctx.fillRect(28, 440, 120, 110);
        ctx.fillRect(163, 455, 284, 4);
        ctx.fillRect(163, 479, 284, 4);
        ctx.fillRect(163, 503, 218, 4);
        break;
    }
  } else {
    text(numbers[i], 23, 275, 190, 700);
    text(titles[i], 28, 365, 34, 600);
    text("Практическая работа", 28, 405, 24);
    for (let n = 0; n < 4; n++) {
      ctx.globalAlpha = 0.6;
      line(459 + n * 34, 430 - n * 80);
    }
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = foreground;
  text("УНИВЕРСИТЕТ ДУБНА", 28, 607, 22);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
function PaperWorld({ state, onUnavailable, onLoad }) {
  const host = useRef(null);
  useEffect(() => {
    const el = host.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onUnavailable();
      return;
    }
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      onUnavailable();
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
    renderer.setClearColor(0, 0);
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene(),
      camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.z = 12;
    const loader = new THREE.TextureLoader();
    const cards = [];
    let disposed = false;
    let ready = 0;
    const pointer = new THREE.Vector2(100, 100),
      prev = new THREE.Vector2(100, 100);
    let speed = 0;
    for (let i = 0; i < 20; i++) {
      const index = i < 14 ? i % 7 : i - 14,
        kind = i < 7 ? 0 : i < 14 ? 1 : 2;
      let texture = sheet(index, kind);
      if (kind === 2 || (kind === 1 && index === 6)) {
        loader.load(
          kind === 2 ? photo(index) : "/assets/template-preview.jpg",
          (t) => {
            if (disposed) {
              t.dispose();
              return;
            }
            t.colorSpace = THREE.SRGBColorSpace;
            texture.dispose();
            cards[i].material.map = t;
            cards[i].material.needsUpdate = true;
            ready++;
            state.current.loaded = ready;
            onLoad(ready);
          },
          undefined,
          () => {
            if (disposed) return;
            ready++;
            state.current.loaded = ready;
            onLoad(ready);
          },
        );
      }
      const material = new THREE.MeshBasicMaterial({
        map: texture,
        side: THREE.DoubleSide,
      });
      const optical = { value: 0 };
      material.onBeforeCompile = (shader) => {
        shader.uniforms.optical = optical;
        shader.fragmentShader =
          "uniform float optical;\n" + shader.fragmentShader;
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <map_fragment>",
          `#ifdef USE_MAP
 vec2 uv=vMapUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
 vec2 offset=vec2(optical*.017,optical*.003);
 vec4 sampleColor=texture2D(map,uv);
 vec3 blurred=(texture2D(map,uv-offset).rgb+sampleColor.rgb+texture2D(map,uv+offset).rgb)/3.;
 blurred.r=mix(blurred.r,texture2D(map,uv+offset).r,optical);
 blurred.b=mix(blurred.b,texture2D(map,uv-offset).b,optical);
 diffuseColor*=vec4(blurred,sampleColor.a);
 #endif`,
        );
      };
      const geo = new THREE.PlaneGeometry(1.48, 1.85, 24, 28);
      const mesh = new THREE.Mesh(geo, material);
      const base = new Float32Array(geo.attributes.position.array);
      scene.add(mesh);
      cards.push({ mesh, geo, material, base, optical, bend: 0, velocity: 0 });
    }
    const resize = () => {
      const w = el.clientWidth,
        h = el.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    const move = (e) => {
      const r = el.getBoundingClientRect();
      pointer.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -(((e.clientY - r.top) / r.height) * 2 - 1),
      );
      speed = Math.min(2, pointer.distanceTo(prev) * 9);
      prev.copy(pointer);
    };
    const leave = () => pointer.set(100, 100);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerleave", leave);
    let frame,
      first = performance.now(),
      introStart = null;
    const projected = new THREE.Vector3();
    const targetPosition = new THREE.Vector3();
    function draw(now) {
      const t = (now - first) / 1000,
        p = state.current.progress,
        active = state.current.active,
        aspect = camera.aspect;
      const a0 = ease(p / 0.22),
        a1 = ease((p - 0.22) / 0.3),
        a2 = ease((p - 0.65) / 0.35);
      if (ready === 7 && introStart === null) introStart = now;
      const intro = introStart === null ? 0 : ease((now - introStart) / 1050);
      const phase = aspect < 0.9 ? 12 : mix(12, 9.0, a0 * (1 - a2));
      camera.position.z = phase;
      const mask = ease((p - 0.27) / 0.2) * (1 - ease((p - 0.65) / 0.2));
      el.style.clipPath =
        aspect > 0.9
          ? `inset(0 ${mask * 47}% 0 0)`
          : `inset(0 0 ${mask * 49}% 0)`;
      for (let i = 0; i < cards.length; i++) {
        const c = cards[i],
          m = c.mesh,
          angle = (i / 20) * Math.PI * 2 + t * 0.055,
          ring = (i / 20) * Math.PI * 2 + t * 0.045;
        const mobile = aspect < 0.9;
        const rx = mobile ? 1.6 : Math.max(3, aspect * 4.65),
          ry = mobile ? 1.67 : 3.45;
        let x = Math.cos(angle) * rx,
          y = Math.sin(angle) * ry - (mobile ? 0.65 : 0),
          z = Math.sin(angle * 2 + i) * 1.25,
          rotZ = Math.sin(angle + i) * 0.44,
          rotY = Math.cos(angle) * 0.8,
          rotX = Math.sin(angle * 1.6) * 0.42,
          scale = (1 + (i % 3) * 0.17) * (mobile ? 0.52 : 1);
        if (mobile && i % 4 === 0) scale *= 0.05;
        x *= 0.35 + 0.65 * intro;
        y *= 0.35 + 0.65 * intro;
        const cx = Math.cos(ring) * (mobile ? 1.55 : 2.55),
          cz = Math.sin(ring) * (mobile ? 1.3 : 2.25);
        x = mix(x, cx, a0);
        y = mix(y, Math.sin(ring * 2) * 0.22, a0);
        z = mix(z, cz, a0);
        rotY = mix(rotY, Math.PI / 2 - ring, a0);
        rotZ = mix(rotZ, 0, a0);
        rotX = mix(rotX, 0.06, a0);
        scale = mix(scale, mobile ? 0.75 : 1.04, a0);
        const col = i % 7,
          row = Math.floor(i / 7);
        x = mix(x, (col - 2.5) * 1.35 - aspect * 1.3, a1);
        y = mix(
          y,
          (row - 1) * 1.6 - (col - 2.5) * 0.24 + (mobile ? 2.0 : 0),
          a1,
        );
        z = mix(z, (col - 2.5) * -0.35, a1);
        rotY = mix(rotY, 0.55, a1);
        rotZ = mix(rotZ, -0.23, a1);
        rotX = mix(rotX, -0.25, a1);
        scale = mix(scale, 0.88, a1);
        const cx2 = mobile ? 0 : aspect * 1.95;
        const j = i < 14 ? i % 7 : i - 14,
          k = i < 7 ? 0 : i < 14 ? 1 : 2,
          ang = (j * Math.PI * 2) / (k === 2 ? 6 : 7) + t * 0.22;
        let tx = Math.cos(ang) * 1.8 + cx2,
          ty = Math.sin(ang) * 1.3,
          tz = Math.cos(ang) * 0.5,
          ry2 = Math.sin(ang) * 0.7,
          rz2 = ang * 0.12,
          s = k === 0 ? 1.12 : 0.52;
        if (active === 1) {
          const radius = k === 2 ? 2.2 : k === 1 ? 1.45 : 0.85;
          tx = cx2 + Math.cos(ang + k * 0.35) * radius;
          ty = Math.sin(ang + k * 0.35) * radius;
          rz2 = ang + k * 0.25;
          s = k === 2 ? 1.05 : 0.65;
          ry2 = 0;
        } else if (active === 2) {
          tx = cx2 + ((j % 3) - 1) * 1.3;
          ty = (Math.floor(j / 3) - 0.5) * 1.7;
          ry2 = 0;
          rz2 = 0;
        } else if (active === 3) {
          tx = cx2 + Math.cos(ang) * 0.7;
          ty = (j - 2.5) * 0.72;
          tz = Math.sin(ang);
          ry2 = ang;
        } else if (active === 4) {
          tx = cx2 + (j - 2.5) * 0.48;
          ty = Math.sin(ang) * 0.7;
          ry2 = -0.4;
          rz2 = -0.15;
        } else if (active >= 5) {
          tx = cx2 + (j - 2.5) * 0.29;
          ty = (j - 2.5) * 0.17;
          tz = j * 0.16;
          ry2 = -0.48;
          rz2 = 0.07;
        }
        if (active === 6 && k === 1 && j === 6) {
          tx = cx2;
          ty = 0;
          tz = 2.5;
          ry2 = 0;
          rz2 = 0;
          s = 2.15;
        } else if (active === 5 && k === 1 && j === 5) {
          tx = cx2;
          ty = 0;
          tz = 2.2;
          ry2 = 0;
          rz2 = 0;
          s = 1.65;
        } else if (active === 2 && k === 1 && j === 2) {
          tx = cx2;
          ty = 0.15;
          tz = 1.6;
          ry2 = 0;
          rz2 = 0;
          s = 1.45;
        } else if (active === 3 && k === 1 && j === 3) {
          tx = cx2;
          ty = 0;
          tz = 2;
          ry2 = 0;
          rz2 = 0;
          s = 1.55;
        } else if (active === 0 && k === 1 && j === 0) {
          tx = cx2 + Math.cos(ang) * 1.3;
          ty = 0.1;
          tz = 2.0;
          ry2 = Math.sin(ang) * 0.5;
          rz2 = 0;
          s = 1.35;
        } else if (active === 4 && k === 1 && j === 4) {
          tx = cx2;
          ty = 0;
          tz = 2;
          ry2 = 0;
          rz2 = 0;
          s = 1.45;
        }
        if (mobile) {
          ty -= 1.0;
          tx *= 0.68;
          s *= 0.65;
        }
        if (k !== 0 && active !== 1 && !(k === 1 && j === active)) {
          tx += Math.cos(i) * 0.45;
          ty += Math.sin(i) * 0.45;
          tz -= 2;
          s = mobile ? 0.32 : 0.5;
        }
        x = mix(x, tx, a2);
        y = mix(y, ty, a2);
        z = mix(z, tz, a2);
        rotY = mix(rotY, ry2, a2);
        rotZ = mix(rotZ, rz2, a2);
        rotX = mix(rotX, 0, a2);
        scale = mix(scale, s, a2);
        if (!c.initialized) {
          m.position.set(x, y, z);
          m.rotation.set(rotX, rotY, rotZ);
          m.scale.setScalar(scale);
          c.initialized = true;
        } else {
          m.position.lerp(targetPosition.set(x, y, z), 0.14);
          m.rotation.x = mix(m.rotation.x, rotX, 0.14);
          m.rotation.y = mix(m.rotation.y, rotY, 0.14);
          m.rotation.z = mix(m.rotation.z, rotZ, 0.14);
          m.scale.setScalar(mix(m.scale.x, scale, 0.14));
        }
        projected.copy(m.position).project(camera);
        const d = Math.hypot(projected.x - pointer.x, projected.y - pointer.y);
        c.optical.value =
          Math.max(
            0,
            Math.abs(z) * 0.25 + Math.abs(Math.sin(rotY)) * 0.35 - 0.2,
          ) *
          (1 - a2 * 0.5);
        const force = Math.exp(-d * d * 13) * (0.32 + speed * 0.32) * (1 - a2);
        c.velocity += (force - c.bend) * 0.09;
        c.velocity *= 0.84;
        c.bend += c.velocity;
        m.position.x += Math.sign(projected.x - pointer.x) * c.bend * 0.025;
        m.position.y += Math.sign(projected.y - pointer.y) * c.bend * 0.02;
        m.rotation.z += c.bend * 0.045;
        const pos = c.geo.attributes.position;
        for (let n = 0; n < pos.count; n++) {
          const q = n * 3,
            bx = c.base[q],
            by = c.base[q + 1];
          pos.array[q + 2] =
            Math.sin(bx * 2 + by * 0.85 + t * 0.7) *
            (0.055 + c.bend) *
            Math.pow(Math.abs(bx) / 0.74, 1.5);
        }
        pos.needsUpdate = true;
      }
      speed *= 0.94;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerleave", leave);
      cards.forEach((c) => {
        c.geo.dispose();
        c.material.map.dispose();
        c.material.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);
  return <div ref={host} className="paper-world" aria-hidden="true" />;
}
function PracticeWord() {
  const word = "практик";
  const [visible, setVisible] = useState(word);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const timer = window.setInterval(() => {
      frame++;
      if (frame > 6) {
        setVisible(word);
        window.clearInterval(timer);
        return;
      }
      const a = word.split("");
      const shift = frame % a.length;
      setVisible(a.slice(shift).concat(a.slice(0, shift)).join(""));
    }, 95);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <b className="practice-word" aria-label="практик">
      <span aria-hidden="true">({visible})</span>
    </b>
  );
}
export default function Home({ tasks, link }) {
  const scope = useRef(null),
    state = useRef({ progress: 0, active: 0, loaded: 0 });
  const [progress, setProgress] = useState(0),
    [active, setActive] = useState(lastActive),
    [fallback, setFallback] = useState(false),
    [loaded, setLoaded] = useState(0);
  const choose = (i) => {
    lastActive = i;
    state.current.active = i;
    setActive(i);
  };
  state.current.active = active;
  useEffect(() => {
    const el = scope.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from(".hero-title span", {
        yPercent: 102,
        stagger: 0.13,
        duration: 1.05,
        ease: "power3.out",
      });
      ScrollTrigger.create({
        trigger: el.querySelector(".story-track"),
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const p = Math.min(1, self.progress / 0.68);
          state.current.progress = p;
          setProgress(p);
          if (self.progress > 0.68) {
            const next = Math.min(
              tasks.length - 1,
              Math.floor(((self.progress - 0.68) / 0.32) * tasks.length),
            );
            choose(next);
          }
        },
      });
    }, el);
    return () => ctx.revert();
  }, []);
  const jump = () => {
    if (fallback) {
      scope.current.querySelector(".direct-index").scrollIntoView();
      return;
    }
    const t = scope.current.querySelector(".story-track");
    window.scrollTo({
      top: t.offsetTop + (t.offsetHeight - window.innerHeight) * 0.69,
      behavior: "smooth",
    });
  };
  const selected = tasks[active];
  return (
    <div ref={scope} className={"home " + (fallback ? "home-fallback" : "")}>
      <div className="story-track">
        <div className="story-stage">
          <PaperWorld
            state={state}
            onUnavailable={() => setFallback(true)}
            onLoad={setLoaded}
          />
          {fallback && (
            <div className="static-papers" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <img key={i} src={photo(i)} alt="" />
              ))}
            </div>
          )}
          {!fallback && loaded < 7 && (
            <div className="scene-loader" aria-label="Загрузка фотографий">
              <span>W</span>
              <small>{Math.round((loaded / 7) * 100)}%</small>
            </div>
          )}
          <div
            className="hero-copy"
            style={{
              opacity: 1 - ease(progress / 0.19),
              visibility: progress > 0.21 ? "hidden" : "visible",
            }}
          >
            <div className="hero-title">
              <h1>
                <span>
                  Веб /<br />
                  Дубна.
                </span>
              </h1>
              <h2>
                <span>
                  Семь
                  <br />
                  <PracticeWord />
                </span>
              </h2>
            </div>
            <div className="hero-bottom">
              <p>
                Университет «Дубна»
                <br />
                Веб-программирование
              </p>
              <p>Казак Никита Александрович</p>
              <button className="button" onClick={jump}>
                К заданиям <ArrowDown size={18} />
              </button>
            </div>
          </div>
          <div
            className="library-copy"
            style={{
              opacity:
                ease((progress - 0.37) / 0.12) *
                (1 - ease((progress - 0.66) / 0.15)),
              visibility:
                progress > 0.36 && progress < 0.83 ? "visible" : "hidden",
            }}
          >
            <h2>
              Выберите
              <br />
              задание.
            </h2>
            <p>От регистрации на конференцию до вёрстки по макету.</p>
            <button className="button" onClick={jump}>
              Открыть список <ArrowRight size={18} />
            </button>
          </div>
          <div
            id="tasks"
            className="catalog"
            style={{
              opacity: ease((progress - 0.78) / 0.18),
              visibility: progress > 0.78 ? "visible" : "hidden",
            }}
          >
            <div className="catalog-links">
              <p>Практические работы / 01—07</p>
              {tasks.map(([num, title, page], i) => (
                <a
                  key={page}
                  className={active === i ? "selected" : ""}
                  href={link(page)}
                  onMouseEnter={() => choose(i)}
                  onFocus={() => choose(i)}
                >
                  <span className="catalog-arrow">→</span>
                  <sup>{num}</sup>
                  {title}
                </a>
              ))}
            </div>
            <div className="catalog-detail">
              <p>{selected[3]}</p>
              <a className="button" href={link(selected[2])}>
                Открыть задание <ArrowRight size={18} />
              </a>
            </div>
          </div>
        </div>
      </div>
      <section className="direct-index">
        <h2>Все задания.</h2>
        {tasks.map(([n, t, p]) => (
          <a href={link(p)} key={p}>
            {n}　{t} <ArrowRight />
          </a>
        ))}
      </section>
      <section className="gallery-invite">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <img key={i} style={{ "--i": i }} src={photo(i)} alt="" />
        ))}
        <div>
          <h2>
            Природа
            <br />
            (в кадре)
          </h2>
          <a className="button" href="#/gallery">
            Открыть галерею <ArrowRight size={18} />
          </a>
          <button className="secondary" onClick={jump}>
            К заданиям ↑
          </button>
        </div>
      </section>
      <section className="end-footer">
        <div>
          <p>
            Казак Никита Александрович
            <br />
            Университет «Дубна»
          </p>
          <div className="end-links">
            {tasks.map(([n, t, p]) => (
              <a href={link(p)} key={p}>
                {t} ↗
              </a>
            ))}
          </div>
        </div>
        <strong>W / ДУБНА</strong>
      </section>
      <a className="photo-strip" href="#/gallery" aria-label="Открыть галерею">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <img key={i} src={photo(i)} alt="" />
        ))}
        <span>В фотогалерею →</span>
      </a>
    </div>
  );
}
