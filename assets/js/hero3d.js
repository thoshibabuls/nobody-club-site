/* v10.6 Home hero: a small room after dark, in three.js (self-hosted, loaded only here, after the page has painted).
   Your pointer (or finger) is the spotlight. The light finds the tools of each craft and names them.
   Type your name and the headline answers you, and every bulb on the wire comes on.
   Realism pass (audit 23): real worn floorboards and painted brick (Poly Haven, CC0), a raised stage with an edge,
   every object grounded by a soft contact shadow, true-scale props, a beam that fades like light in air,
   dust only where the light is, small bulbs whose glow comes from the lens (bloom), not from stickers.
   Reduced motion, Save-Data or no WebGL: a still, lit stage drawn in CSS, and the name still works. */
const host = document.querySelector('.stage3d');
const hero = document.querySelector('.hero5');
const nameIn = document.getElementById('nm-i');
const nameOut = document.querySelector('.nm-o');
let flash = () => {}, chalk = () => {}, lookAtBoard = () => {}, aimCraft = () => {};
const joinAs = document.querySelector('[data-join-as]');
/* v11.3: pick your thing and the followspot finds it on stage; add your name and it goes on tonight's list.
   Both travel to the Join form. */
const picks = [...document.querySelectorAll('.pick3d .pk')];
const st = { name: '', craft: null };
const sync = () => {
  const c = st.craft, line = (st.name || (c ? 'you' : '')) + (c ? ' · ' + c.dataset.craft.toLowerCase() : '');
  if (nameOut) nameOut.textContent = st.name ? `, ${st.name}` : '';
  chalk(line);
  if (!joinAs) return;
  /* the main button follows your pick: "Join as a poet", with the interest ticked on the form */
  const q = new URLSearchParams(); if (st.name) q.set('name', st.name); if (c) q.set('want', c.dataset.want.toLowerCase().replace(/\s+/g, '-'));
  joinAs.href = 'join/index.html' + (q.toString() ? '?' + q : '');
  joinAs.textContent = c ? 'Join as ' + c.dataset.as : 'Join the club';
  joinAs.classList.toggle('picked', !!c);
};
picks.forEach(btn => btn.addEventListener('click', () => {
  const on = st.craft !== btn; st.craft = on ? btn : null;
  picks.forEach(x => x.setAttribute('aria-pressed', String(on && x === btn)));
  if (on) aimCraft(btn.dataset.craft);
  sync();
}));
picks.forEach(x => x.setAttribute('aria-pressed', 'false'));
if (nameIn) {
  nameIn.addEventListener('input', () => {
    st.name = nameIn.value.replace(/\s+/g, ' ').trim().slice(0, 24);
    if (st.name) { flash(); if (!st.craft) lookAtBoard(); }
    sync();
  });
  nameIn.form && nameIn.form.addEventListener('submit', e => e.preventDefault());
}

/* v11.8: the house curtain. The hero is pinned while you scroll the first stretch of the page, and that scroll
   pulls the curtain open frame by frame (scroll back up and it closes again, until it has fully opened once).
   "Raise the curtain" plays the same move at film pace. A timecode counts the frames, 24 to the second.
   When it is open the pin lets go without moving the view, the headline comes up, and the show starts.
   The curtain is velvet in the 3D room once the stage is lit; until then (or with no WebGL) CSS drapes stand in. */
const root = document.documentElement, pin = document.querySelector('.hero-pin');
const tcEl = document.querySelector('[data-tc]'), tcLab = document.querySelector('[data-tc-label]');
let showStart = () => {}, stageLit = false, curtainUp = false;
const cur = { p: 0, goal: 0, auto: -1, done: false, last: performance.now() };
const pinned = () => root.classList.contains('pin3d');
const pinPx = () => (pin && hero ? Math.max(1, pin.offsetHeight - hero.offsetHeight) : 1);
const scrollP = () => (pinned() ? Math.min(1, Math.max(0, scrollY / pinPx())) : 1);
const setUi = v => {
  if (hero) hero.style.setProperty('--cp', v.toFixed(3));
  if (tcEl) { const f = Math.round(v * 72); tcEl.textContent = '00:00:' + String(Math.floor(f / 24)).padStart(2, '0') + ':' + String(f % 24).padStart(2, '0'); }
};
const finishCurtain = () => {
  if (cur.done) return;
  cur.done = true; curtainUp = true; cur.p = cur.goal = 1; setUi(1);
  if (pinned()) { const extra = pinPx(), y = scrollY; root.classList.remove('pin3d'); scrollTo(0, Math.max(0, y - extra)); }
  root.classList.add('shown');
  if (tcLab) tcLab.textContent = 'Reel 1 · Action';
  if (stageLit) setTimeout(() => showStart(), 250);
};
const raise = () => { if (cur.auto < 0 && !cur.done) cur.auto = performance.now(); };
document.querySelectorAll('[data-raise]').forEach(btn => btn.addEventListener('click', raise));
const easeIO = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const stepCurtain = () => {
  if (cur.done) return;
  const now = performance.now(), dt = Math.min(0.05, (now - cur.last) / 1000); cur.last = now;
  const auto = cur.auto >= 0 ? easeIO(Math.min(1, (now - cur.auto) / 2800)) : 0;
  cur.goal = Math.max(scrollP(), auto);
  cur.p += (cur.goal - cur.p) * (1 - Math.exp(-dt * 7));
  if (cur.p > 0.995 && cur.goal >= 1) { finishCurtain(); return; }
  setUi(cur.p);
  requestAnimationFrame(stepCurtain);
};
if (pinned()) requestAnimationFrame(stepCurtain); else finishCurtain();

const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const conn = navigator.connection || {};
if (host && !rm && !conn.saveData) {
  const go = () => start().catch(() => { host.classList.add('static'); });
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 300));
  if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
} else if (host) { host.classList.add('static'); finishCurtain(); }

async function start() {
  const THREE = await import('three');
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const small = matchMedia('(max-width: 767.98px)').matches;
  const weak = (navigator.hardwareConcurrency || 4) <= 2;

  const renderer = new THREE.WebGLRenderer({ antialias: !small, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.shadowMap.enabled = !weak;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0907);
  scene.fog = new THREE.Fog(0x0b0907, 12, 26);
  const camera = new THREE.PerspectiveCamera(small ? 46 : 32, 1, 0.1, 60);
  const camBase = new THREE.Vector3(0, small ? 2.0 : 1.75, small ? 11.5 : 11);
  const look = new THREE.Vector3(0, small ? 1.6 : 1.45, 0);
  camera.position.copy(camBase);

  /* materials from real surfaces: diffuse is colour (sRGB), normal and ARM are data */
  const tl = new THREE.TextureLoader();
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const tex = (name, rx, ry, color) => { const t = tl.load(`assets/img/stage/${name}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = aniso; if (color) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const surface = (id, rx, ry, tint, nScale = 1) => { const arm = tex(`${id}_arm`, rx, ry); return new THREE.MeshStandardMaterial({ map: tex(`${id}_diff`, rx, ry, true), normalMap: tex(`${id}_nor_gl`, rx, ry), normalScale: new THREE.Vector2(nScale, nScale), aoMap: arm, roughnessMap: arm, roughness: 1, metalness: 0, color: tint }); };

  const STAGE = 0.32; /* the stage is raised; the audience chairs stand on the hall floor */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), surface('wood_floor_worn', 13, 8, 0x8a7a68));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const boards = surface('wood_floor_worn', 4.2, 1.6, 0xb59a7c);
  const side = new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.9 });
  const stage = new THREE.Mesh(new THREE.BoxGeometry(12.6, STAGE, 4.8), [side, side, boards, boards, new THREE.MeshStandardMaterial({ color: 0x24180f, roughness: 0.85 }), boards]);
  stage.position.set(0, STAGE / 2, -0.3); stage.receiveShadow = true; stage.castShadow = true; scene.add(stage);
  const nosing = new THREE.Mesh(new THREE.BoxGeometry(12.7, 0.04, 0.08), new THREE.MeshStandardMaterial({ color: 0x3a2818, roughness: 0.6 }));
  nosing.position.set(0, STAGE - 0.01, 2.1); scene.add(nosing);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), surface('painted_worn_brick', 17, 6, 0x6e5d4f, 1.4));
  wall.position.set(0, 7, -2.75); wall.receiveShadow = true; scene.add(wall);

  /* light: a dim warm room, one followspot you hold, the bulbs spilling onto the bricks */
  scene.add(new THREE.HemisphereLight(0x4a3a2c, 0x0a0806, 0.22));
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture; scene.environmentIntensity = 0.08; room.dispose(); pmrem.dispose();
  const spill = [-4.5, 0, 4.5].map(x => { const l = new THREE.PointLight(0xffb066, 2.6, 6, 2); l.position.set(x, 4.2, -1.6); scene.add(l); return l; });

  const spot = new THREE.SpotLight(0xffdcae, 1150, 34, 0.24, 0.85, 1.6);
  spot.position.set(0.6, 9.2, 6.5); spot.castShadow = !weak;
  spot.shadow.mapSize.set(small ? 512 : 1024, small ? 512 : 1024); spot.shadow.bias = -0.0002; spot.shadow.normalBias = 0.02; spot.shadow.focus = 0.9;
  const target = new THREE.Object3D(); target.position.set(0, STAGE, 0); scene.add(target); spot.target = target; scene.add(spot);

  /* the beam: light scattered by the air. Brightest at the lamp, thinning as it travels, soft at its rim */
  const beamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uCol: { value: new THREE.Color(0xffd6a0) }, uOp: { value: 0.34 } },
    vertexShader: 'varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY = uv.y; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uCol; uniform float uOp; varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float rim = pow(abs(dot(normalize(vN), normalize(vV))), 2.2); float along = 0.18 + 0.82 * vY * vY; gl_FragColor = vec4(uCol * rim * along * uOp, 1.0); }'
  });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 64, 1, true), beamMat); cone.renderOrder = 2; scene.add(cone);

  /* soft contact shadows: every object touches the ground */
  const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.72)'); g.addColorStop(0.55, 'rgba(0,0,0,.32)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false });
  const blob = (x, z, sx, sz, y = STAGE) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), blobMat); m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.003, z); scene.add(m); return m; };

  /* props: sit each one on its surface by its real bounding box, so nothing floats or sinks */
  const box = new THREE.Box3();
  const shadowed = m => m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const loader = new GLTFLoader();
  const props = [];
  const prop = (craft, href, x, z, h) => { const g = new THREE.Group(); g.position.set(x, STAGE, z); g.userData = { craft, href, h }; scene.add(g); props.push(g); return g; };
  /* `on` is the height of the surface above the stage (or above the hall floor, for things added to the scene) */
  const model = (url, parent, { s = 1, ry = 0, x = 0, z = 0, on = 0, done } = {}) => loader.load(url, gl => {
    const m = gl.scene; shadowed(m); m.scale.setScalar(s); m.rotation.y = ry; m.position.set(x, 0, z); parent.add(m);
    parent.updateMatrixWorld(true); box.setFromObject(m);
    const base = parent === scene ? 0 : parent.position.y;
    m.position.y += base + on - box.min.y; done && done(m);
  });

  /* Stand up: a real mic stand at true height, its cable lying across the boards */
  const chrome = new THREE.MeshStandardMaterial({ color: 0xb8b4ae, roughness: 0.22, metalness: 1 });
  const matte = new THREE.MeshStandardMaterial({ color: 0x141312, roughness: 0.55, metalness: 0.4 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x0c0c0c, roughness: 0.8 });
  const part = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
  const mic = prop('Stand up', 'directory/index.html', -3.2, 0.7, 1.9);
  mic.add(part(new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.15, 0), new THREE.Vector2(0.155, 0.012), new THREE.Vector2(0.12, 0.03), new THREE.Vector2(0.03, 0.045), new THREE.Vector2(0, 0.05)], 40), matte));
  mic.add(part(new THREE.CylinderGeometry(0.011, 0.011, 1.0, 16), chrome, 0, 0.53));
  mic.add(part(new THREE.CylinderGeometry(0.018, 0.018, 0.06, 20), matte, 0, 1.04));
  mic.add(part(new THREE.CylinderGeometry(0.008, 0.008, 0.48, 14), chrome, 0, 1.3));
  const head = new THREE.Group(); head.position.set(0, 1.54, 0.02); head.rotation.x = 0.55; mic.add(head);
  head.add(part(new THREE.CylinderGeometry(0.02, 0.014, 0.15, 24), matte, 0, 0.05));
  head.add(part(new THREE.SphereGeometry(0.03, 24, 16), new THREE.MeshStandardMaterial({ color: 0x5a5856, roughness: 0.5, metalness: 0.9 }), 0, 0.15));
  const cable = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 1.5, 0.05), new THREE.Vector3(0.03, 1.1, 0.05), new THREE.Vector3(0.05, 0.4, 0.06), new THREE.Vector3(0.1, 0.02, 0.2), new THREE.Vector3(0.6, 0.012, 0.55), new THREE.Vector3(1.3, 0.012, 0.35), new THREE.Vector3(2.2, 0.012, 0.9)]);
  mic.add(part(new THREE.TubeGeometry(cable, 80, 0.006, 6), rubber));
  blob(-3.2, 0.7, 0.55, 0.55);

  /* Open mic: a chalkboard with tonight's list, one line still empty */
  const board = prop('Open mic', 'experience/index.html', -1.95, -1.55, 1.75);
  model('assets/models/standing_chalkboard_01/standing_chalkboard_01.gltf', board, { s: 1.05, ry: 0.32, done: m => {
    /* v11.1: line 4 of tonight's list is yours. The board's picture is mirrored on the model, so we write mirrored. */
    let mat = null; m.traverse(o => { if (o.isMesh && /board/.test(o.material.name)) mat = o.material; });
    const img = mat && mat.map && mat.map.image; if (!img) return;
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.flipY = mat.map.flipY; tx.anisotropy = aniso;
    const hand = document.fonts && document.fonts.load ? document.fonts.load('600 34px Caveat').catch(() => {}) : Promise.resolve();
    /* The board shows its picture turned half a circle, so build the board upright (U), then turn it for the model. */
    const u = document.createElement('canvas'); u.width = u.height = 512; const ux = u.getContext('2d');
    chalk = v => hand.then(() => {
      ux.save(); ux.translate(512, 0); ux.scale(-1, 1); ux.drawImage(img, 0, 0, 512, 512); ux.restore();
      /* only the right part of the picture lands on the board's face: letter tonight's list there */
      ux.fillStyle = 'rgb(47,47,47)'; ux.fillRect(250, 118, 230, 236);
      ux.font = '600 30px Caveat, "Segoe Print", cursive'; ux.fillStyle = 'rgba(232,230,220,.9)'; ux.shadowColor = 'rgba(232,230,220,.35)'; ux.shadowBlur = 2;
      ux.fillText('tonight, 8 pm', 262, 150);
      ux.fillRect(262, 160, 150, 2);
      ['1. Meera', '2. Arjun', '3. Sana'].forEach((l, i) => ux.fillText(l, 262, 204 + i * 42));
      if (v) {
        ux.font = '700 34px Caveat, "Segoe Print", cursive'; ux.fillStyle = 'rgba(250,236,170,.98)';
        let t = '4. ' + v; while (ux.measureText(t).width > 205 && t.length > 6) t = t.slice(0, -1);
        ux.fillText(t + (t === '4. ' + v ? '' : '…'), 262, 334);
      } else ux.fillText('4. ____ you?', 262, 330);
      ux.shadowBlur = 0;
      x.save(); x.translate(512, 512); x.rotate(Math.PI); x.drawImage(u, 0, 0); x.restore();
      mat.map = tx; tx.needsUpdate = true; mat.needsUpdate = true;
    });
    chalk('');
    sync();
  } }); blob(-1.95, -1.55, 1.3, 1.0);

  /* Poetry: a painted stool */
  const stool = prop('Poetry', 'directory/index.html', -5.0, -0.5, 1.0);
  model('assets/models/painted_wooden_stool/painted_wooden_stool.gltf', stool, { s: 1.15, ry: 0.5, done: m => { box.setFromObject(m); model('assets/models/binder_notebook/binder_notebook.gltf', stool, { s: 1, ry: 0.9, on: box.max.y - STAGE }); } }); blob(-5.0, -0.5, 0.75, 0.75);

  /* Film: an 8mm projector on a wooden crate, pointed at you */
  const film = prop('Film', 'watch/index.html', 3.2, 0.35, 1.25);
  model('assets/models/wooden_crate_02/wooden_crate_02.gltf', film, { s: 1, ry: 1.45, done: () => { model('assets/models/filmstrip_projector_8mm/filmstrip_projector_8mm.gltf', film, { s: 1.45, ry: -2.6, x: -0.18, on: 0.44 }); model('assets/models/vintage_video_camera/vintage_video_camera.gltf', film, { s: 1, ry: -2.3, x: 0.42, z: 0.05, on: 0.44 }); } });
  blob(3.2, 0.35, 1.5, 0.9);

  /* Music: an old painted wooden chair with a cassette player on its seat */
  const music = prop('Music', 'directory/index.html', 4.55, -0.75, 1.25);
  model('assets/models/painted_wooden_chair_02/painted_wooden_chair_02.gltf', music, { s: 1, ry: -0.5, done: m => { box.setFromObject(m); const seat = (box.max.y - STAGE) * 0.52; model('assets/models/portable_cassette_player/portable_cassette_player.gltf', music, { s: 1.6, ry: -0.2, z: 0.03, on: seat }); } });
  blob(4.55, -0.75, 0.9, 0.9);

  /* v11.6: worn painted wooden chairs on the hall floor, turned to the stage, none quite in line; one has a
     handwritten card taped to its back, kept for you */
  const seats = small ? [-3.0, 3.0] : [-4.9, -3.85, -2.8, 2.8, 3.85, 4.9];
  loader.load('assets/models/painted_wooden_chair_02/painted_wooden_chair_02.gltf', gl => {
    seats.forEach((x, k) => { const z = 3.4 + (k % 2) * 0.22 + Math.sin(k * 3.1) * 0.06; const c = gl.scene.clone(true); shadowed(c); c.position.set(x, 0, z); c.rotation.y = Math.PI + Math.sin(k * 7.3) * 0.16; scene.add(c); blob(x, z, 0.9, 0.9, 0); });
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160; const g = cv.getContext('2d');
    g.fillStyle = '#f4eedf'; g.fillRect(0, 0, 256, 160); g.fillStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < 9; i++) g.fillRect(0, 18 + i * 16, 256, 1);
    g.fillStyle = '#1d1a14'; g.font = '600 46px Caveat, "Segoe Print", cursive'; g.textAlign = 'center'; g.fillText('Reserved', 128, 70); g.fillStyle = '#c2410c'; g.font = '700 54px Caveat, "Segoe Print", cursive'; g.fillText('for you', 128, 128);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = aniso;
    const hold = small ? 1 : 3, cx = seats[hold], cz = 3.4 + (hold % 2) * 0.22 + Math.sin(hold * 3.1) * 0.06;
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.19), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85 }));
    card.position.set(cx, 0.72, cz + 0.2); card.rotation.set(-0.12, Math.sin(hold * 7.3) * 0.16, 0.06); card.castShadow = true; scene.add(card);
    if (document.fonts && document.fonts.load) document.fonts.load('700 54px Caveat').then(() => { g.fillStyle = '#f4eedf'; g.fillRect(0, 0, 256, 160); g.fillStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < 9; i++) g.fillRect(0, 18 + i * 16, 256, 1); g.fillStyle = '#1d1a14'; g.font = '600 46px Caveat'; g.fillText('Reserved', 128, 70); g.fillStyle = '#c2410c'; g.font = '700 54px Caveat'; g.fillText('for you', 128, 128); tx.needsUpdate = true; }).catch(() => {});
  });

  /* a brass diya at the front edge, its flame a small living light */
  const flame = new THREE.PointLight(0xff9a3c, 2.4, 4, 2); flame.position.set(1.25, STAGE + 0.36, 1.75); scene.add(flame);
  model('assets/models/brass_diya_lantern/brass_diya_lantern.gltf', scene, { s: 1.35, x: 1.25, z: 1.75, on: STAGE }); blob(1.25, 1.75, 0.35, 0.35);
  if (!small) { model('assets/models/tea_set_01/tea_set_01.gltf', scene, { s: 0.9, ry: 0.4, x: 2.05, z: 1.62, on: STAGE }); blob(2.05, 1.62, 0.5, 0.4); }
  const homes = props.map(p => p.position.clone());

  /* the string of bulbs above the stage: small and warm; the glow is the lens, not a sticker */
  /* v11: a real festoon, not a row of perfect dots: the wire scallops between four hooks, the bulbs sit a little
     unevenly on short drops, each one a slightly different warmth and brightness, and one has died. Seeded, so
     every visit looks the same. */
  const bulbs = [], N = small ? 14 : 22, wire = [];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const bulbGeo = new THREE.SphereGeometry(0.042, 14, 10);
  const dropGeo = new THREE.CylinderGeometry(0.004, 0.004, 1, 4);
  const cordMat = new THREE.MeshStandardMaterial({ color: 0x15110d, roughness: 0.7 });
  const top = small ? 6.7 : 4.95, sagAt = t => top - Math.abs(Math.sin(t * Math.PI * 3)) * 0.34 - Math.sin(t * Math.PI) * 0.12;
  for (let i = 0; i <= 120; i++) { const t = i / 120; wire.push(new THREE.Vector3(-6.6 + t * 13.2, sagAt(t) + 0.06, -1.9 + Math.sin(t * 9) * 0.04)); }
  const warm = [0xffa244, 0xffb257, 0xffbe6a, 0xffaa50];
  for (let i = 0; i < N; i++) {
    const t = Math.min(1, Math.max(0, (i + (rnd() - 0.5) * 0.35) / (N - 1)));
    const x = -6.6 + t * 13.2, drop = 0.07 + rnd() * 0.07, y = sagAt(t) + 0.06 - drop, z = -1.9 + Math.sin(t * 9) * 0.04;
    const cord = new THREE.Mesh(dropGeo, cordMat); cord.scale.y = drop; cord.position.set(x, y + drop / 2, z); scene.add(cord);
    const base = 0.72 + rnd() * 0.42, dead = i === (small ? 9 : 15);
    const b = new THREE.Mesh(bulbGeo, new THREE.MeshStandardMaterial({ color: 0xfff0d0, emissive: warm[i % warm.length], emissiveIntensity: dead ? 0.04 : 3 * base }));
    b.position.set(x, y, z); b.rotation.z = (rnd() - 0.5) * 0.3; scene.add(b);
    bulbs.push({ b, phase: rnd() * Math.PI * 2, base, dead });
  }
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wire), 240, 0.006, 5), cordMat));

  /* dust: only where the light is, a few motes turning slowly in the beam */
  const D = small ? 70 : 140, dpos = new Float32Array(D * 3), motes = [];
  for (let i = 0; i < D; i++) { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.9; motes.push({ ox: Math.cos(a) * r, oz: Math.sin(a) * r, h: Math.random(), sp: 0.3 + Math.random() * 0.7, ph: Math.random() * 6.28 }); }
  const dgeo = new THREE.BufferGeometry(); dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  const dust = new THREE.Points(dgeo, new THREE.PointsMaterial({ color: 0xffe6c0, size: 0.018, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
  dust.frustumCulled = false; scene.add(dust);

  /* labels: the craft the light is on */
  const tag = document.createElement('a'); tag.className = 'tag3d'; tag.tabIndex = -1; tag.setAttribute('aria-hidden', 'true'); host.append(tag);

  /* pointer: aim the light; idle: the operator lets it wander slowly */
  const ndc = new THREE.Vector2();
  const aim = new THREE.Vector3(0, STAGE, 0.2), par = { x: 0, y: 0 }, vel = new THREE.Vector3();
  let lastMove = -1e9, lit = null, burst = 0;
  const onMove = (cx, cy) => {
    const r = host.getBoundingClientRect(); if (cy < r.top || cy > r.bottom) return;
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    par.x = ndc.x; par.y = ndc.y;
    /* the operator's hand: left and right sweep the stage, up and down push the light upstage or bring it to the edge */
    aim.set(THREE.MathUtils.clamp(ndc.x * 6.2, -5.8, 5.8), STAGE, THREE.MathUtils.clamp(0.1 - ndc.y * 1.9, -2.1, 1.9)); lastMove = performance.now();
  };
  hero.addEventListener('pointermove', e => onMove(e.clientX, e.clientY), { passive: true });
  hero.addEventListener('pointerdown', e => onMove(e.clientX, e.clientY), { passive: true });
  flash = () => { burst = Math.max(burst, 0.3); lastMove = performance.now(); };
  lookAtBoard = () => { aim.set(-1.95, STAGE, -1.2); lastMove = performance.now(); };
  aimCraft = c => { const pr = props.find(x => x.userData.craft === c); if (!pr) return; aim.set(pr.position.x, STAGE, pr.position.z + 0.2); lastMove = performance.now(); burst = Math.max(burst, 0.25); };

  /* the film finish (desktop): bloom only on what is truly bright, still grain, a soft vignette, then the colour pass */
  let composer = null;
  if (!small && !weak) {
    const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { FilmPass }, { ShaderPass }, { VignetteShader }, { OutputPass }] = await Promise.all([
      import('three/addons/postprocessing/EffectComposer.js'), import('three/addons/postprocessing/RenderPass.js'), import('three/addons/postprocessing/UnrealBloomPass.js'),
      import('three/addons/postprocessing/FilmPass.js'), import('three/addons/postprocessing/ShaderPass.js'), import('three/addons/shaders/VignetteShader.js'), import('three/addons/postprocessing/OutputPass.js')]);
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(host.clientWidth, host.clientHeight), 0.55, 0.35, 0.9));
    composer.addPass(new FilmPass(0.18, false));
    const vig = new ShaderPass(VignetteShader); vig.uniforms.offset.value = 1.0; vig.uniforms.darkness.value = 1.05; composer.addPass(vig);
    composer.addPass(new OutputPass());
  }
  const resize = () => { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); if (composer) composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(host); resize();

  let running = true;
  new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) loop(); }, { threshold: 0.01 }).observe(host);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && running) loop(); });

  /* v11.8: the house curtain, in velvet. Two drapes on a track just in front of the stage edge. Opening, the top
     leads and the hem trails, the cloth bunches into deeper folds towards the sides, and at the end each drape is
     pinched by a tie-back. Footlights light it while it is closed. */
  const velvet = new THREE.MeshPhysicalMaterial({ color: 0x6a0a12, roughness: 0.8, sheen: 1, sheenColor: new THREE.Color(0xff5a5a), sheenRoughness: 0.5, side: THREE.DoubleSide });
  const CT = 5.9, CZ2 = 2.34, HW = 6.95, SX = small ? 44 : 76, SY = small ? 20 : 30, FOLDS = small ? 14 : 22;
  const drape = side => {
    const g = new THREE.PlaneGeometry(HW, CT, SX, SY), pos = g.attributes.position, n = pos.count;
    const uv = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { uv[i * 2] = pos.getX(i) / HW + 0.5; uv[i * 2 + 1] = pos.getY(i) / CT + 0.5; }
    if (side > 0) for (let i = 0; i < n; i++) uv[i * 2] = 1 - uv[i * 2]; /* u: 0 at the outer edge, 1 at the middle */
    const m = new THREE.Mesh(g, velvet); m.castShadow = true; m.receiveShadow = true; m.position.z = CZ2; scene.add(m);
    return { m, pos, uv, side, n };
  };
  const drapes = [drape(-1), drape(1)];
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const hang = p => {
    drapes.forEach(({ m, pos, uv, side, n }) => {
      for (let i = 0; i < n; i++) {
        const u = uv[i * 2], v = uv[i * 2 + 1];
        const o = Math.min(1, Math.max(0, p * (1.12 - 0.2 * (1 - v)))); /* the track pulls the top first */
        const tie = ss(0.72, 1, p) * Math.exp(-Math.pow((v - 0.34) / 0.14, 2)); /* the tie-back pinch */
        const keep = (1 - o * 0.87) * (1 - tie * 0.45);
        const xo = u * HW * keep;
        const amp = 0.05 + 0.2 * o + tie * 0.1;
        const z = Math.sin(u * FOLDS * Math.PI * 2 + side) * amp * (0.75 + 0.25 * v) + (1 - v) * 0.06 * Math.sin(p * Math.PI);
        const lift = (1 - v) * 0.18 * Math.sin(p * Math.PI) * u; /* the hem swings up a little as it travels */
        pos.setXYZ(i, side < 0 ? -HW + xo : HW - xo, v * CT + lift, z);
      }
      pos.needsUpdate = true; m.geometry.computeVertexNormals();
      m.visible = p < 0.999 || true;
    });
  };
  /* the pelmet across the top, with a gold fringe */
  const pel = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2 + 0.4, 0.75, 120, 1), velvet);
  { const pp = pel.geometry.attributes.position; for (let i = 0; i < pp.count; i++) pp.setZ(i, Math.sin(pp.getX(i) * 9) * 0.05); pel.geometry.computeVertexNormals(); }
  pel.position.set(0, CT - 0.3, CZ2 + 0.08); scene.add(pel);
  const fr = document.createElement('canvas'); fr.width = 256; fr.height = 32; { const g = fr.getContext('2d'); for (let x = 0; x < 256; x += 4) { g.fillStyle = x % 8 ? '#b88a2a' : '#f1cf72'; g.fillRect(x, 0, 2, 32); } }
  const frTex = new THREE.CanvasTexture(fr); frTex.colorSpace = THREE.SRGBColorSpace; frTex.wrapS = THREE.RepeatWrapping; frTex.repeat.set(20, 1);
  const fringe = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2 + 0.4, 0.14), new THREE.MeshStandardMaterial({ map: frTex, metalness: 0.7, roughness: 0.35, transparent: true }));
  fringe.position.set(0, CT - 0.73, CZ2 + 0.1); scene.add(fringe);
  /* footlights along the stage edge, warm on the cloth */
  const foot = [-3.6, 0, 3.6].map(x => { const l = new THREE.PointLight(0xffa64a, 5, 5, 2); l.position.set(x, STAGE + 0.15, CZ2 + 0.7); scene.add(l); return l; });
  hang(cur.p);

  /* v11.5: the show starts. A red carpet rolls down the middle of the boards, and the light visits each craft once. */
  const carpetMat = new THREE.MeshStandardMaterial({ color: 0x7a0c14, roughness: 0.9 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.35, metalness: 0.85 });
  const CW = 1.1, CL = 4.2, CZ = 2.06;
  const carpet = new THREE.Group(); carpet.position.set(0, STAGE + 0.004, CZ); scene.add(carpet);
  const runM = new THREE.Mesh(new THREE.PlaneGeometry(CW, CL), carpetMat); runM.rotation.x = -Math.PI / 2; runM.position.z = -CL / 2; runM.receiveShadow = true; carpet.add(runM);
  [-1, 1].forEach(k => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.035, CL), trimMat); m.rotation.x = -Math.PI / 2; m.position.set(k * (CW / 2 - 0.07), 0.001, -CL / 2); carpet.add(m); });
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, CW, 28), carpetMat); roll.rotation.z = Math.PI / 2; roll.castShadow = true; scene.add(roll);
  let carpetT = cur.done ? 9 : -1;
  const setCarpet = e => { carpet.scale.z = Math.max(0.001, e); const r = 0.1 * (1 - e) + 0.012; roll.scale.set(r, 1, r); roll.position.set(0, STAGE + r, CZ - CL * e); roll.visible = e < 0.999; };
  setCarpet(carpetT > 1 ? 1 : 0);
  let touched = false;
  ['pointerdown', 'keydown', 'wheel'].forEach(ev => addEventListener(ev, () => { touched = true; }, { once: true, passive: true }));
  const tour = () => {
    const chips = [...document.querySelectorAll('.pick3d .pk')];
    let i = 0;
    const step = () => {
      chips.forEach(c => c.classList.remove('tour'));
      if (touched || i >= chips.length) return;
      aimCraft(chips[i].dataset.craft); chips[i].classList.add('tour'); i++;
      setTimeout(step, 950);
    };
    setTimeout(step, 600);
  };
  showStart = () => { carpetT = 0; tour(); };

  const clock = new THREE.Clock(); const up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), tmp = new THREE.Vector3();
  let raf = 0, first = true;
  function loop() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function frame() {
      if (!running || document.hidden) return;
      const dt = Math.min(clock.getDelta() || 0.016, 0.05), t = clock.elapsedTime;
      hang(cur.p); foot.forEach(l => { l.intensity = 5 * (1 - cur.p * 0.85); });
      if (carpetT >= 0 && carpetT <= 1.7) { carpetT += dt; const k = Math.min(1, carpetT / 1.6); setCarpet(1 - Math.pow(1 - k, 3)); }
      if (!cur.done) aim.set(Math.sin(t * 0.5) * 0.6, STAGE, 2.2 - cur.p * 2.0);
      else if (performance.now() - lastMove > 3500) aim.set(Math.sin(t * 0.27) * 4.6, STAGE, Math.sin(t * 0.19) * 0.9 - 0.1);
      /* a person on the light: it follows with weight, overshoots a touch and settles */
      vel.x += (aim.x - target.position.x) * 24 * dt; vel.z += (aim.z - target.position.z) * 24 * dt;
      vel.multiplyScalar(Math.pow(0.02, dt)); target.position.addScaledVector(vel, dt);
      flame.intensity = 2.0 + Math.sin(t * 13.1) * 0.2 + Math.sin(t * 7.3 + 1.1) * 0.3 + (Math.random() - 0.5) * 0.35;
      /* the beam follows the light */
      dir.subVectors(target.position, spot.position); const len = dir.length();
      const house = cur.done ? 1 : 0.2 + 0.8 * cur.p; /* a softer light on the closed cloth */
      spot.angle = 0.24 + burst * 0.16; spot.intensity = (1150 + burst * 600) * house; beamMat.uniforms.uOp.value = (0.34 + burst * 0.12) * (0.5 + 0.5 * house);
      const rad = Math.tan(spot.angle) * len;
      cone.scale.set(rad, len, rad); cone.position.copy(spot.position).addScaledVector(dir, 0.5);
      cone.quaternion.setFromUnitVectors(up, tmp.copy(dir).normalize().negate());
      /* held by hand: a slow breath and a little drift, never perfectly still; it leans a little with the pointer */
      const hx = Math.sin(t * 0.61) * 0.05 + Math.sin(t * 1.37 + 0.4) * 0.02, hy = Math.sin(t * 0.83 + 1.2) * 0.03 + Math.sin(t * 1.9) * 0.01;
      camera.position.x += ((camBase.x + par.x * 0.6 + hx) - camera.position.x) * 0.05;
      camera.position.y += ((camBase.y + par.y * 0.25 + hy) - camera.position.y) * 0.05;
      /* v11.1: scrolling walks you up to the stage: the camera dollies in and settles lower, the room warms */
      const sp = cur.done ? Math.min(1, Math.max(0, scrollY / Math.max(1, hero.offsetHeight * 0.9))) : 0;
      camera.position.z += ((camBase.z - sp * 2.6) - camera.position.z) * 0.08;
      camera.position.y += (-sp * 0.35) * 0.08;
      camera.lookAt(look);
      /* which craft is in the light */
      let best = null, bd = 0.9;
      props.forEach((p, i) => { const d = Math.hypot(p.position.x - target.position.x, p.position.z - target.position.z); if (d < bd) { bd = d; best = p; } p.position.y = homes[i].y; });
      if (best !== lit) { lit = best; tag.classList.toggle('on', !!lit); if (lit) { tag.textContent = lit.userData.craft; tag.href = lit.userData.href; } }
      if (lit) { tmp.copy(lit.position); tmp.y += lit.userData.h; tmp.project(camera); tag.style.transform = `translate(${(tmp.x * 0.5 + 0.5) * host.clientWidth}px, ${(-tmp.y * 0.5 + 0.5) * host.clientHeight}px) translate(-50%, -100%)`; }
      /* bulbs breathe a little; your name lights them all; one old bulb is tired */
      bulbs.forEach(({ b, phase, base, dead }, i) => {
        if (dead) { b.material.emissiveIntensity = 0.04 + burst * 0.4; return; }
        let k = 2.7 * base + Math.sin(t * 0.7 + phase) * 0.06 + burst * 4;
        if (i === 6 && Math.sin(t * 2.3) + Math.sin(t * 5.1) > 1.55 && Math.random() < 0.5) k *= 0.25;
        b.material.emissiveIntensity = k; });
      spill.forEach((l, i) => { l.intensity = 2.6 + burst * 8 + Math.sin(t * 1.1 + i) * 0.4; });
      burst = Math.max(0, burst - dt * 0.6);
      /* dust turns slowly inside the cone and thins near its rim */
      const a = dgeo.attributes.position.array;
      for (let i = 0; i < D; i++) { const m = motes[i]; m.h += dt * 0.006 * m.sp; if (m.h > 1) m.h -= 1;
        const f = 0.12 + m.h * 0.86, wob = Math.sin(t * 0.4 * m.sp + m.ph) * 0.08;
        a[i * 3] = spot.position.x + dir.x * f + (m.ox + wob) * rad * f;
        a[i * 3 + 1] = spot.position.y + dir.y * f;
        a[i * 3 + 2] = spot.position.z + dir.z * f + (m.oz - wob) * rad * f; }
      dgeo.attributes.position.needsUpdate = true;
      if (composer) composer.render(dt); else renderer.render(scene, camera);
      if (first) { first = false; host.classList.add('ready'); hero && hero.classList.add('cur3d'); stageLit = true; if (curtainUp && carpetT < 0) setTimeout(() => showStart(), 300); }
      raf = requestAnimationFrame(frame);
    });
  }
  loop();
}
