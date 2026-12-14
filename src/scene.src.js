import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const $ = (id) => document.getElementById(id);
const mobile = matchMedia('(max-width:820px)').matches;
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

function start() {
  const el = $('gl'), story = $('story');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: el, antialias: !mobile, powerPreference: 'high-performance' });
  } catch (e) { document.body.classList.add('nogl'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  // cielo: degradé vertical de atardecer violeta
  const sky = document.createElement('canvas'); sky.width = 4; sky.height = 256;
  const sg = sky.getContext('2d'), gr = sg.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#07070d'); gr.addColorStop(.55, '#1a1440'); gr.addColorStop(.85, '#4a3380'); gr.addColorStop(1, '#8d6ab5');
  sg.fillStyle = gr; sg.fillRect(0, 0, 4, 256);
  const skyTex = new THREE.CanvasTexture(sky); skyTex.colorSpace = THREE.SRGBColorSpace;
  scene.background = skyTex;
  scene.fog = new THREE.Fog(0x2a2150, 45, 130);

  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 250);

  /* texturas por canvas */
  const tex = (draw, rx = 1, ry = 1) => {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    draw(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  const noise = (g, col, amp) => {
    g.fillStyle = col; g.fillRect(0, 0, 512, 512);
    const d = g.getImageData(0, 0, 512, 512);
    for (let i = 0; i < d.data.length; i += 4) { const v = (Math.random() - .5) * amp; d.data[i] += v; d.data[i + 1] += v; d.data[i + 2] += v; }
    g.putImageData(d, 0, 0);
  };
  const concTex = tex((g) => { noise(g, '#9b9ca2', 26); g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < 512; y += 128) g.fillRect(0, y, 512, 3); }, 4, 2);
  const asphaltTex = tex((g) => noise(g, '#26262e', 30), 30, 10);

  const M = {
    conc: new THREE.MeshStandardMaterial({ map: concTex, color: 0x8a8b9c, roughness: .92 }),
    concDark: new THREE.MeshStandardMaterial({ map: concTex, color: 0x4a4b54, roughness: .9 }),
    asphalt: new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 1 }),
    black: new THREE.MeshStandardMaterial({ color: 0x0b0b10, roughness: .38, metalness: .75 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xd2d4da, roughness: .2, metalness: 1 }),
    floor: new THREE.MeshStandardMaterial({ color: 0x2b2a33, roughness: .25, metalness: .15 }),
    glow: new THREE.MeshBasicMaterial({ color: 0x8b5cff }),
    warm: new THREE.MeshBasicMaterial({ color: 0xffd9a0 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xbfd0ff, roughness: .03, metalness: 0, transparent: true, opacity: .2, envMapIntensity: 2.2, depthWrite: false, side: THREE.DoubleSide }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x1b2a22, roughness: 1, flatShading: true }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 1 }),
  };

  const root = new THREE.Group(); scene.add(root);
  const box = (w, h, d, mat, x, y, z, parent = root, shadow = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m;
  };

  /* suelo */
  const street = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), M.asphalt);
  street.rotation.x = -Math.PI / 2; street.position.y = 0; street.receiveShadow = true; scene.add(street);
  box(60, .22, 6.2, M.conc, 0, .11, 12.6, root, false);  // vereda
  box(60, .22, 9.6, M.conc, 0, .11, 4.8, root, false);   // patio
  box(60, .3, .3, M.concDark, 0, .15, 15.8, root, false); // cordón

  /* fachada: paños de pared alrededor de los vanos */
  const T = .4;
  box(16, 2.8, T, M.concDark, 0, 4.2, 0);                      // banda superior
  box(1.0, 2.8, T, M.conc, -7.5, 1.4, 0);                      // pilar izq
  box(1.6, 2.8, T, M.conc, -1.8, 1.4, 0);                      // pilar entre portón y puerta
  box(1.4, 2.8, T, M.conc, .9, 1.4, 0);                        // pilar entre puerta y ventana
  box(3.6, 2.8, T, M.conc, 6.2, 1.4, 0);                       // pilar der
  box(4.4, .2, T, M.concDark, -4.8, 2.7, 0);                   // dintel portón
  box(1.2, .4, T, M.concDark, -.4, 2.6, 0);                    // dintel puerta
  box(2.8, 1.0, T, M.conc, 3.0, .5, 0);                        // parapeto ventana
  box(2.8, .4, T, M.concDark, 3.0, 2.6, 0);                    // dintel ventana
  box(16.6, .35, 1.3, M.concDark, 0, 5.75, .35);               // cornisa
  box(16, .05, .06, M.glow, 0, 2.77, .22, root, false);        // LED violeta bajo la banda
  box(16, .05, .06, M.glow, 0, 5.55, .22, root, false);

  /* cartel */
  const sc = document.createElement('canvas'); sc.width = 2048; sc.height = 300;
  const sx = sc.getContext('2d'); sx.fillStyle = '#0a0a11'; sx.fillRect(0, 0, 2048, 300);
  sx.fillStyle = '#8b5cff'; sx.fillRect(70, 70, 160, 160);
  sx.fillStyle = '#fff'; sx.font = '800 120px Helvetica,Arial,sans-serif'; sx.textBaseline = 'middle'; sx.fillText('PA', 100, 152);
  sx.font = '700 118px Helvetica,Arial,sans-serif'; sx.fillText('PORTOMANÍA', 290, 120);
  sx.fillStyle = '#8b5cff'; sx.font = '700 66px Helvetica,Arial,sans-serif'; sx.fillText('A B E R T U R A S', 296, 226);
  const sTex = new THREE.CanvasTexture(sc); sTex.colorSpace = THREE.SRGBColorSpace; sTex.anisotropy = 4;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.05), new THREE.MeshBasicMaterial({ map: sTex }));
  sign.position.set(0, 4.2, .21); root.add(sign);

  /* interior visible (portón, puerta, ventana) */
  box(5, .02, 7, M.floor, -4.8, .03, -3.5, root, false);
  box(5, 3, .1, M.concDark, -4.8, 1.5, -7, root, false);
  box(4.4, .08, .08, M.warm, -4.8, 2.6, -6.9, root, false);
  const pl1 = new THREE.PointLight(0xffd29a, 22, 14, 1.6); pl1.position.set(-4.8, 2.3, -2.5); scene.add(pl1);
  box(1.4, .02, 4, M.floor, -.4, .03, -2, root, false);
  box(1.4, 3, .1, M.warm, -.4, 1.5, -4, root, false);
  const pl2 = new THREE.PointLight(0xffd29a, 10, 8, 1.6); pl2.position.set(-.4, 2, -1.5); scene.add(pl2);
  box(3, 1.5, .05, M.warm, 3, 1.7, -.5, root, false);
  const pl3 = new THREE.PointLight(0xffd29a, 0, 8, 1.6); pl3.position.set(3, 1.8, -1); scene.add(pl3);

  /* portón levadizo: lamas horizontales negras con filetes de aluminio */
  const porton = new THREE.Group(); porton.position.set(-4.8, 0, -.12); root.add(porton);
  const lamas = 20, lh = 2.6 / lamas;
  for (let i = 0; i < lamas; i++) {
    box(4.38, lh - .018, .07, M.black, 0, lh * (i + .5), 0, porton);
    if (i === 4 || i === 10 || i === 16) box(4.38, .03, .075, M.steel, 0, lh * (i + 1), 0, porton, false);
  }
  box(.8, .08, .09, M.steel, 1.4, 1.1, .06, porton, false); // manija
  // guía lateral
  box(.06, 2.7, .16, M.black, -2.22, 1.35, 0); box(.06, 2.7, .16, M.black, 2.22, 1.35, 0);

  /* puerta de entrada: pivote en la bisagra */
  const hinge = new THREE.Group(); hinge.position.set(-1.0, 0, .02); root.add(hinge);
  box(1.18, 2.35, .07, M.black, .6, 1.18, 0, hinge);
  box(.09, 1.5, .08, new THREE.MeshBasicMaterial({ color: 0xcfe0ff }), .25, 1.5, .01, hinge, false);   // ranura de vidrio
  const bar = box(.045, 1.0, .045, M.steel, 1.02, 1.1, .08, hinge, false);
  box(.04, .04, .1, M.steel, 1.02, .68, .05, hinge, false); box(.04, .04, .1, M.steel, 1.02, 1.52, .05, hinge, false);
  box(.05, 2.45, .15, M.black, -1.03, 1.22, 0); box(.05, 2.45, .15, M.black, .23, 1.22, 0); box(1.3, .05, .15, M.black, -.4, 2.4, 0);

  /* ventana con reja de tubo */
  box(2.8, .06, .12, M.black, 3, 1.03, .08); box(2.8, .06, .12, M.black, 3, 2.37, .08);
  box(.06, 1.4, .12, M.black, 1.63, 1.7, .08); box(.06, 1.4, .12, M.black, 4.37, 1.7, .08); box(.05, 1.34, .1, M.black, 3, 1.7, .05);
  const wg = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.32), M.glass); wg.position.set(3, 1.7, .02); wg.renderOrder = 2; root.add(wg);
  for (let i = 0; i < 6; i++) box(2.72, .035, .035, M.black, 3, 1.14 + i * .22, .17);
  box(.05, 1.4, .05, M.black, 1.7, 1.7, .17); box(.05, 1.4, .05, M.black, 4.3, 1.7, .17);

  /* reja perimetral (instanciada) + portón peatonal que gira */
  const FZ = 9.2, FH = 1.55;
  const bars = [];
  for (let x = -12; x <= 12; x += .14) if (x < -1.55 || x > -.05) bars.push(x);
  const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(.035, FH, .035), M.black, bars.length);
  const d = new THREE.Object3D();
  bars.forEach((x, i) => { d.position.set(x, FH / 2 + .22, FZ); d.updateMatrix(); inst.setMatrixAt(i, d.matrix); });
  inst.castShadow = true; root.add(inst);
  box(10.5, .06, .06, M.black, -6.8, FH + .2, FZ); box(10.5, .06, .06, M.black, 6.8, FH + .2, FZ);
  box(10.5, .06, .06, M.black, -6.8, .5, FZ); box(10.5, .06, .06, M.black, 6.8, .5, FZ);
  box(1.6, .06, .06, M.black, -12.8, FH + .2, FZ);
  [-1.6, 0].forEach((x) => box(.12, FH + .3, .12, M.black, x, (FH + .3) / 2 + .2, FZ, root));
  const gate = new THREE.Group(); gate.position.set(-1.5, .22, FZ); root.add(gate);
  box(1.4, .06, .06, M.black, .7, FH, 0, gate); box(1.4, .06, .06, M.black, .7, .3, 0, gate);
  box(.06, FH, .06, M.black, 0, FH / 2, 0, gate); box(.06, FH, .06, M.black, 1.4, FH / 2, 0, gate);
  for (let i = 1; i < 10; i++) box(.03, FH, .03, M.black, i * .14, FH / 2, 0, gate, false);
  box(.5, .04, .04, M.steel, .35, FH * .5, .05, gate, false);

  /* poste de luz */
  box(.14, 5.2, .14, M.black, 10.5, 2.6, 13.5);
  box(1.2, .1, .14, M.black, 10, 5.2, 13.5);
  box(.5, .08, .3, M.warm, 9.55, 5.12, 13.5, root, false);
  const lp = new THREE.PointLight(0xffd9a0, 40, 22, 1.5); lp.position.set(9.6, 4.9, 13.5); scene.add(lp);

  /* árboles low-poly */
  const tree = (x, z, s) => {
    const g = new THREE.Group();
    const t = new THREE.Mesh(new THREE.BoxGeometry(.25 * s, 2.2 * s, .25 * s), M.trunk); t.position.y = 1.1 * s; t.castShadow = true; g.add(t);
    [[0, 3.1, 0, 1.4], [.7, 2.5, .3, 1], [-.6, 2.7, -.3, 1.1]].forEach(([a, b, c, r]) => {
      const l = new THREE.Mesh(new THREE.BoxGeometry(r * 1.6 * s, r * 1.4 * s, r * 1.6 * s), M.leaf);
      l.position.set(a * s, b * s, c * s); l.rotation.y = a + c; l.castShadow = true; g.add(l);
    });
    g.position.set(x, .22, z); root.add(g);
  };
  tree(-14, 13, 1.3); tree(15, 12.5, 1.2); tree(-20, 5, 1.1); tree(21, 6, 1.4);

  /* luces */
  scene.add(new THREE.HemisphereLight(0x9aa8ff, 0x201a30, .55));
  const sun = new THREE.DirectionalLight(0xffc9a0, 1.6);
  sun.position.set(22, 16, 28); sun.target.position.set(0, 2, 2); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 18, bottom: -16, near: 1, far: 100 });
  sun.shadow.bias = -4e-4; sun.shadow.normalBias = .03;
  const fill = new THREE.DirectionalLight(0x7a8cff, .7); fill.position.set(-20, 10, 18); scene.add(fill);
  const wash = new THREE.PointLight(0x8b5cff, 28, 16, 1.6); wash.position.set(0, 3.6, 2); scene.add(wash);

  /* recorrido de cámara */
  const W = [
    { p: 0,   pos: [24, 7.2, 32],   tgt: [0, 3, 0] },
    { p: .16, pos: [-3.5, 2.4, 8.0], tgt: [-4.8, 1.4, 0] },
    { p: .34, pos: [-4.7, 1.7, 6.2],  tgt: [-4.8, 1.2, -3] },
    { p: .5,  pos: [-.2, 1.7, 6.0],   tgt: [-.4, 1.25, 0] },
    { p: .64, pos: [3.1, 1.8, 6.0],   tgt: [3, 1.6, 0] },
    { p: .76, pos: [-.7, 1.9, 10.6],  tgt: [-1, 1.4, 0] },
    { p: .88, pos: [-7, 3.6, 21],    tgt: [0, 2.4, 3] },
    { p: 1,   pos: [-20, 8.5, 30],  tgt: [0, 3.2, 0] },
  ];
  if (innerWidth / innerHeight < 1) W.forEach((w, i) => { if (i > 0 && i < 5) w.pos = w.pos.map((v, k) => w.tgt[k] + (v - w.tgt[k]) * 1.2); });
  const cp = new THREE.CatmullRomCurve3(W.map((w) => new THREE.Vector3(...w.pos)), false, 'centripetal');
  const ct = new THREE.CatmullRomCurve3(W.map((w) => new THREE.Vector3(...w.tgt)), false, 'centripetal');
  const stops = W.map((w) => w.p);
  const remap = (p) => { let i = 0; while (i < stops.length - 2 && p > stops[i + 1]) i++; const r = (p - stops[i]) / (stops[i + 1] - stops[i]); const s = r * r * (3 - 2 * r); return (i + Math.max(0, Math.min(1, s * .6 + r * .4))) / (stops.length - 1); };
  const seg = (p, a, b) => { const t = Math.max(0, Math.min(1, (p - a) / (b - a))); return t * t * (3 - 2 * t); };

  const words = [[.08, .36, 'Portones'], [.38, .58, 'Puertas'], [.58, .7, 'Ventanas'], [.72, .94, 'Rejas']];
  const hudW = $('hudWord'), hudN = $('hudNum'), hudB = $('hudBar'), intro = $('intro'), cue = $('cue');

  let target = 0, cur = 0, vis = true, ready = false, lastW = -1;
  const onScroll = () => { const r = story.getBoundingClientRect(); target = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight))); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll(); cur = target;
  let mx = 0, my = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  new IntersectionObserver((e) => { vis = e[0].isIntersecting; }, { rootMargin: '100px' }).observe(story);

  const resize = () => {
    const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.fov = w / h < 1 ? 62 : 42; cam.updateProjectionMatrix();
  };
  addEventListener('resize', resize); resize();

  const P = new THREE.Vector3(), Tg = new THREE.Vector3();
  const loop = (t) => {
    requestAnimationFrame(loop);
    if (!vis) return;
    cur += (target - cur) * (reduce ? 1 : .07);
    const s = remap(cur);
    cp.getPoint(s, P); ct.getPoint(s, Tg);
    const bob = reduce ? 0 : Math.sin(t / 3000) * .2;
    cam.position.set(P.x + mx * 1.2 + bob, P.y - my * .5, P.z);
    cam.lookAt(Tg.x + mx * .6, Tg.y - my * .25, Tg.z);

    porton.position.y = seg(cur, .12, .32) * 2.62;                 // sube dentro de la banda
    hinge.rotation.y = -seg(cur, .4, .56) * 1.3;                   // puerta abre hacia afuera
    const wl = seg(cur, .54, .66); pl3.intensity = wl * 14; wg.material.opacity = .2 - wl * .08;
    gate.rotation.y = -seg(cur, .6, .73) * 1.25;                   // portón de la reja

    renderer.render(scene, cam);
    if (!ready) { ready = true; document.body.classList.add('glready'); }
    const wi = words.findIndex((w) => cur >= w[0] && cur < w[1]);
    if (wi !== lastW) {
      lastW = wi; hudW.classList.remove('on');
      setTimeout(() => { if (lastW === wi) { hudW.textContent = wi >= 0 ? words[wi][2] : ''; hudN.textContent = wi >= 0 ? '0' + (wi + 1) : ''; if (wi >= 0) hudW.classList.add('on'); } }, 180);
    }
    hudB.style.transform = `scaleX(${cur})`;
    intro.style.opacity = Math.max(0, 1 - cur / .07); cue.style.opacity = Math.max(0, 1 - cur / .03);
  };
  requestAnimationFrame(loop);
}
document.readyState === 'complete' ? start() : addEventListener('load', start);
