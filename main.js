/* Go Fitness · Los Patios — interacción, 3D del hero y animaciones */
'use strict';

/* ===== DATOS DEL GIMNASIO (edita aquí) ===== */
const GYM = {
  nombre: 'Go Fitness',
  whatsapp: '573178171123',            // público: teléfono de la ficha de Google (cuenta WhatsApp Business)
  mensaje: 'Hola, vi una propuesta de página web de Go Fitness y quiero preguntar por los planes y el horario.',
  mapa: 'https://www.google.com/maps?q=7.8338545,-72.5019391',
  instagram: 'https://www.instagram.com/gofitnesspatios/',
};

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.remove('no-js');
if (reduced) document.documentElement.classList.add('motion-off');

/* ---- enlaces de WhatsApp ---- */
const waUrl = `https://wa.me/${GYM.whatsapp}?text=${encodeURIComponent(GYM.mensaje)}`;
document.querySelectorAll('[data-wa]').forEach(a => { a.href = waUrl; a.target = '_blank'; a.rel = 'noopener'; });
document.querySelectorAll('[data-map]').forEach(a => { a.href = GYM.mapa; a.target = '_blank'; a.rel = 'noopener'; });
document.querySelectorAll('[data-ig]').forEach(a => { a.href = GYM.instagram; a.target = '_blank'; a.rel = 'noopener'; });

/* ---- navegación ---- */
const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('solid', window.scrollY > 40);
onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
const burger = document.getElementById('burger'), menu = document.getElementById('menu');
burger.addEventListener('click', () => { const open = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; });
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { menu.classList.remove('open'); document.body.style.overflow = ''; }));

/* ---- animaciones de scroll (GSAP) ---- */
(function anim() {
  if (!window.gsap || reduced) { document.querySelectorAll('.reveal').forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; }); return; }
  gsap.registerPlugin(ScrollTrigger);
  document.querySelectorAll('.reveal').forEach(el => {
    gsap.to(el, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  document.querySelectorAll('.zona img').forEach(img => {
    gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement, scrub: true, start: 'top bottom', end: 'bottom top' } });
  });
})();

/* ---- 3D del hero: mancuerna en Three.js (sin modelos externos) ---- */
(function hero3d() {
  const holder = document.getElementById('hero-3d');
  if (!holder || !window.THREE) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  holder.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
  camera.position.set(0, 0.2, 9);

  // entorno de estudio procedural (para los reflejos del metal)
  const env = document.createElement('canvas'); env.width = 512; env.height = 256;
  const g = env.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 256); grad.addColorStop(0, '#3a3d44'); grad.addColorStop(.45, '#0d0e11'); grad.addColorStop(.5, '#f2ece2'); grad.addColorStop(.56, '#1a1b1f'); grad.addColorStop(1, '#040405');
  g.fillStyle = grad; g.fillRect(0, 0, 512, 256);
  g.fillStyle = 'rgba(255,61,46,.55)'; g.fillRect(380, 60, 90, 24); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(60, 30, 160, 12);
  const envTex = new THREE.CanvasTexture(env); envTex.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromEquirectangular(envTex).texture;

  const steel = new THREE.MeshStandardMaterial({ color: 0xc9ccd2, metalness: .95, roughness: .28 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x151517, metalness: .1, roughness: .55 });
  const red = new THREE.MeshStandardMaterial({ color: 0xff3d2e, metalness: .3, roughness: .35, emissive: 0x4a0c07, emissiveIntensity: .6 });
  const group = new THREE.Group(); scene.add(group);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 4.6, 32), steel); bar.rotation.z = Math.PI / 2; group.add(bar);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(.105, .105, 1.5, 32), new THREE.MeshStandardMaterial({ color: 0x8e9299, metalness: .9, roughness: .5 })); grip.rotation.z = Math.PI / 2; group.add(grip);
  const plate = (x, r, w) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 48), rubber); p.rotation.z = Math.PI / 2; p.position.x = x; group.add(p); const ring = new THREE.Mesh(new THREE.TorusGeometry(r * .78, .035, 12, 64), red); ring.rotation.y = Math.PI / 2; ring.position.x = x + (x > 0 ? w / 2 + .001 : -w / 2 - .001); group.add(ring); const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * .32, r * .32, w + .06, 32), steel); hub.rotation.z = Math.PI / 2; hub.position.x = x; group.add(hub); };
  [[1.55, .95, .32], [1.92, .82, .28], [-1.55, .95, .32], [-1.92, .82, .28]].forEach(([x, r, w]) => plate(x, r, w));
  const collar = (x) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .16, 24), steel); c.rotation.z = Math.PI / 2; c.position.x = x; group.add(c); };
  collar(1.2); collar(-1.2); collar(2.2); collar(-2.2);
  group.rotation.set(.35, -.6, .22);
  group.position.set(2.4, .4, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x1a0c0a, .5));
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(3, 5, 6); scene.add(key);
  const rim = new THREE.PointLight(0xff3d2e, 2.2, 20); rim.position.set(-4, -2, 3); scene.add(rim);
  const rim2 = new THREE.PointLight(0xff8a3d, 1.2, 20); rim2.position.set(5, 3, -4); scene.add(rim2);

  // partículas de tiza
  const pts = new THREE.BufferGeometry(); const N = 260; const arr = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { arr[i * 3] = (Math.random() - .5) * 16; arr[i * 3 + 1] = (Math.random() - .5) * 9; arr[i * 3 + 2] = (Math.random() - .5) * 6 - 1; }
  pts.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const dust = new THREE.Points(pts, new THREE.PointsMaterial({ color: 0xffd9c9, size: .035, transparent: true, opacity: .55 })); scene.add(dust);

  const target = { x: 0, y: 0 }; let visible = true, baseY = .4;
  const resize = () => { const w = holder.clientWidth, h = holder.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); const half = 2.58 * camera.aspect;
    if (w <= 1000) { baseY = 1.4; group.scale.setScalar(Math.min(.42, half * .34)); group.position.set(0, baseY, 0); }
    else { baseY = .4; group.scale.setScalar(Math.min(.6, half * .14)); group.position.set(half * .64, baseY, 0); } };
  resize(); window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (e) => { target.x = (e.clientX / window.innerWidth - .5); target.y = (e.clientY / window.innerHeight - .5); }, { passive: true });
  if ('IntersectionObserver' in window) new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(holder);
  const clock = new THREE.Clock();
  const frame = () => {
    requestAnimationFrame(frame);
    if (!visible) return;
    const t = clock.getElapsedTime();
    if (!reduced) { group.rotation.y += .0045 + (target.x * .35 - group.rotation.y + -.6) * .0 ; group.rotation.x = .35 + Math.sin(t * .6) * .06 + target.y * .25; group.rotation.z = .22 + target.x * .18; group.position.y += (baseY + Math.sin(t * .9) * .1 - group.position.y) * .05; dust.rotation.y = t * .02; }
    renderer.render(scene, camera);
  };
  if (reduced) { renderer.render(scene, camera); } else frame();
})();
