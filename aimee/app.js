{
  const T = THREE, $ = id => document.getElementById(id), stage = $('stage'), cv = $('gl');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); } catch (e) { stage.insertAdjacentHTML('beforeend', '<p id="msg">This browser cannot draw the experience. Please open it in Chrome or Safari.<br>contact@aimeeaziz.com</p>'); throw e; }
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene = new T.Scene(), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; scene.add(quad);
  const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const blank = new T.DataTexture(new Uint8Array([40, 28, 22, 255]), 1, 1); blank.needsUpdate = true; const mid = new T.DataTexture(new Uint8Array([115, 115, 115, 255]), 1, 1); mid.needsUpdate = true;
  const G = { uT: { value: 0 }, uA: { value: .46 } }, v2 = (x = 0, y = 0) => new T.Vector2(x, y), v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), v4 = (x = 0, y = 0, z = 0, w = 0) => new T.Vector4(x, y, z, w);
  const mat = (fs, u) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false, uniforms: { ...G, ...Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])) } });

  // ---- photos
  const cache = {}, loader = new T.TextureLoader();
  // photos travel in one file per project (p/water1.json) and one of first photos per element (p/water.json)
  const packs = {}, home = {}, pack = n => packs[n] || (packs[n] = fetch(`p/${n}.json`).then(r => r.ok ? r.json() : Promise.reject(r.status)).catch(() => { delete packs[n]; return {}; }));
  const url = src => home[src] ? pack(home[src]).then(o => o[src] || src) : Promise.resolve(src);
  const tex = src => cache[src] || (cache[src] = url(src).then(u => new Promise(ok => loader.load(u, t => { const gl2 = R.capabilities.isWebGL2; t.generateMipmaps = gl2; t.minFilter = gl2 ? T.LinearMipmapLinearFilter : T.LinearFilter; t.asp = t.image.width / t.image.height; ok(t); }, undefined, () => { blank.asp = 1; ok(blank); }))));
  const drop = src => { if (cache[src]) { cache[src].then(t => t !== blank && t.dispose()); delete cache[src]; } };
  for (const k in ELEMENTS) for (const p of ELEMENTS[k].projects) p.shots = p.r.split(' ').map(s => { const [a, b] = s.split('<'); return { id: a, b }; });
  for (const k in ELEMENTS) ELEMENTS[k].projects.forEach((p, i) => p.shots.forEach((s, j) => { home[`i/${s.id}.jpg`] = (p.p0 ? s.id === p.p0 : !j) ? k : k + i; home[`d/${s.id}.jpg`] = k + i; if (s.b) home[`i/${s.b}.jpg`] = k + i; }));

  const M = {
    room: mat(GLSL.room, { uSteel: blank, uRoom: blank, uLines: blank, uDraw: 0, uFill: 0, uMenu: 0, uHear: 0, uEnd: 0, uVeil: 1, uHot: v4() }),
    water: mat(GLSL.water, { t0: blank, t1: blank, t2: blank, t3: blank, t4: blank, uD: ELEMENTS.water.projects.map(p => v3(...p.at)), uAs: [1, 1, 1, 1, 1], uR: Array.from({ length: 6 }, () => v3(0, 0, 99)) }),
    earth: mat(GLSL.earth, { t0: blank, t1: blank, t2: blank, t3: blank, uMask: blank, uStill: blank, uB: ELEMENTS.earth.projects.map(p => v4(...p.box)), uAs: [1, 1, 1, 1], uW: [0, 0, 0, 0], uPan: v2() }),
    fire: mat(GLSL.fire, { t0: blank, t1: blank, t2: blank, t3: blank, uMask: blank, uB: ELEMENTS.fire.projects.map(p => v4(...p.box)), uAs: [1, 1, 1, 1], uW: [0, 0, 0, 0], uLean: 0 }),
    air: mat(GLSL.air, { t0: blank, t1: blank, t2: blank, t3: blank, uMask: blank, uB: ELEMENTS.air.projects.map(p => v4(...p.box)), uW: [0, 0, 0, 0], uAs: [1, 1, 1, 1], uWd: 0 }),
    reel: mat(GLSL.reel, { i0: blank, i1: blank, i2: blank, z0: mid, z1: mid, z2: mid, uBef: blank, uOn: v3(), uTa: v3(1, 1, 1), uK: 0, uS: 0, uV: 0, uHold: 0, uHs: 0, uBa: 1, uBf: .5, uFx: v3(.5, .5, .5), uHp: v2(.5, .5), uBg: v3() }),
    pass: mat(GLSL.pass, { a: blank, b: blank, uTr: blank, k: 0, uMode: 0, uG: v4(), uG2: v2() })
  };
  M.room.uniforms.uVid = { value: blank }; for (const k in ELEMENTS) { M[k].uniforms.uVid = { value: blank }; M[k].uniforms.uIn = { value: 0 }; M[k].uniforms.uTwo = { value: blank }; }
  const U = (m, k) => M[m].uniforms[k];
  const FIRST = Promise.all(['steel', 'room', 'lines'].map((n, i) => tex(`${n}.jpg`).then(t => { U('room', ['uSteel', 'uRoom', 'uLines'][i]).value = t; })));
  const covers = {};
  // the moving element pictures (v/*.mp4, with a still of each to stand in until the film runs or if a phone refuses it)
  const films = {}, still = {};
  const film = k => films[k] || (films[k] = fetch(`v/${k}.mp4`).then(r => r.ok ? r.blob() : Promise.reject(r.status)).then(b => {
    const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.src = URL.createObjectURL(b); const t = new T.VideoTexture(v); t.minFilter = T.LinearFilter;
    v.addEventListener('playing', () => { setTimeout(() => { if (!v.paused) U(k, 'uVid').value = t; }, 120); }); if (roll === k) v.play().catch(() => {}); return v; }).catch(() => { delete films[k]; return null; }));
  // the passages from the room into an element (t/<element>.mp4) and back (t/<element>r.mp4)
  const ways = {}, way = n => ways[n] || (ways[n] = fetch(`t/${n}.mp4`).then(r => r.ok ? r.blob() : Promise.reject(r.status)).then(b => new Promise((ok, no) => {
    const v = document.createElement('video'); v.muted = v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = URL.createObjectURL(b); const t = new T.VideoTexture(v); t.minFilter = T.LinearFilter;
    v.oncanplaythrough = () => { v.oncanplaythrough = null; ok({ v, t }); }; v.onerror = no; v.load(); setTimeout(no, 9000); })).then(w => (ways[n].w = w)).catch(() => { delete ways[n]; return null; }));
  let roll = null; const play = k => { if (roll && roll !== k && films[roll]) films[roll].then(v => v && v.pause()); roll = k; if (k) film(k).then(v => { if (v && roll === k && !calm) v.play().catch(() => {}); }); };
  const loadEl = k => covers[k] || (setTimeout(() => pack(k), 1500), covers[k] = Promise.all([tex(`v/${k}.jpg`).then(t => { still[k] = t; if (U(k, 'uStill')) U(k, 'uStill').value = t; if (U(k, 'uVid').value === blank) U(k, 'uVid').value = t; }), ...(U(k, 'uMask') ? [tex(`v/${k}3.jpg`).then(t => { U(k, 'uMask').value = t; })] : []), ...(ELEMENTS[k].split ? [tex(`v/${k}2.jpg`).then(t => { U(k, 'uTwo').value = t; })] : []), ...ELEMENTS[k].projects.map((p, i) => tex(p.c || `i/${p.shots[0].id}.jpg`).then(t => { U(k, 't' + i).value = t; U(k, 'uAs').value[i] = t.asp || 1; }))]));

  // ---- size
  let tx = [], looks = [];
  let SW = 0, SH = 0, ratio = Math.min(devicePixelRatio || 1, 2), rtA, rtB;
  function size() {
    // the visible area between the browser's own bars; phones always fill it, larger windows get a phone-shaped stage
    const vv = window.visualViewport, vw = Math.round(vv && vv.scale === 1 ? vv.width : innerWidth), vh = Math.round(vv && vv.scale === 1 ? vv.height : innerHeight), framed = vw > 560 || vw / vh > .85; SH = framed ? Math.min(vh - 24, 980) : vh; SW = framed ? Math.round(SH * .4618) : vw;
    stage.style.width = SW + 'px'; stage.style.height = SH + 'px'; stage.classList.toggle('framed', framed); stage.style.top = framed ? Math.max(0, (vh - SH) / 2) + 'px' : 0; stage.style.setProperty('--u', Math.min(SW / 100, SH / 190) + 'px'); R.setPixelRatio(ratio); R.setSize(SW, SH, false); G.uA.value = SW / SH;
    const w = Math.round(SW * ratio), h = Math.round(SH * ratio), o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }; rtA && rtA.dispose(); rtB && rtB.dispose(); rtA = new T.WebGLRenderTarget(w, h, o); rtB = new T.WebGLRenderTarget(w, h, o);
  }
  let again = 0; const resized = () => { cancelAnimationFrame(again); again = requestAnimationFrame(() => { size(); if (tx.length) texts(); if (ready) draw(); }); }; addEventListener('resize', resized); if (window.visualViewport) visualViewport.addEventListener('resize', resized);

  size();
  // ---- state
  let view = 'invite', veil = 1, ending = 0, el = null, proj = null, st = 0, rush = 0, menu = 0, pass = null, busy = false, now = 0;
  const reel = { s: 0, v: 0, max: 0, hold: 0, holding: false, drag: false, page: 0 };
  const water = { off: ELEMENTS.water.projects.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 })), ring: 0, last: 0 }; let pan = 0, panV = 0, wind = 0, windV = 0, inn = 0, opened = null, hot = -1, leanX = 0;
  const PP = 1.18, bands = (k = 'earth') => { const [z, cx, cy] = ELEMENTS[k].zoom || [1, 0, 0]; return ELEMENTS[k].projects.map(p => { const f = (x, y) => onPlate((x - cx) / z + cx, (y - cy) / z + cy), [x0, y0] = f(p.box[0], p.box[1]), [x1, y1] = f(p.box[2], p.box[3]); return [x0, y0, x1, y1]; }); };
  const toScreen = (x, y) => { const A = G.uA.value, a = .4618; return a > A ? [(x - .4) * a / A + .4, y] : [x, (y - .9) * A / a + .9]; };

  // a point on a 9:16 picture that fills the screen, and how much it is enlarged across
  const onPlate = (x, y) => { const A = G.uA.value, a = .5625; return a > A ? [(x - .5) * a / A + .5, y, a / A] : [x, y, Math.pow(a / A, .5)]; };

  // ---- words of the opening
  const HAND = c => `<span class="fg ${c}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L6 14V4a2 2 0 0 1 4 0v5.5M10 10V9a2 2 0 0 1 4 0v1M14 10a2 2 0 0 1 4 0v1"/></svg></span>`; $('up').innerHTML = HAND('rise');
  const line = $('line'), show = (id, on) => $(id).classList.toggle('gone', !on); let beat = -1, bars = ($('bars').innerHTML = STORY.map(() => '<i></i>').join(''), [...$('bars').children]);
  const END = STORY[STORY.length - 1][1];
  function story(dt) {
    if (rush) { st = Math.min(rush, st + dt * 5.5); if (st >= rush) rush = 0; } else st += dt;
    const b = STORY.findIndex(s => st >= s[0] + .35 && st < s[1] - .45);
    if (b !== beat) { beat = b; if (b >= 0) { line.className = STORY[b][3] || ''; line.innerHTML = STORY[b][2].split(' ').map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' '); } else line.classList.add('off'); }
    bars.forEach((e, i) => e.style.setProperty('--p', clamp((st - STORY[i][0]) / (STORY[i][1] - STORY[i][0]))));
    if (st >= END) enterRoom();
  }
  const next = () => { if (view !== 'story' || rush) return; const s = STORY.find(q => st < q[1] - .1); rush = s ? s[1] : END; };
  $('up').onclick = next;
  // the first screen waits; the story starts only when the viewer accepts
  $('go').innerHTML = HAND('rise') + 'Swipe up to begin the journey';
  const begin = () => { if (view !== 'invite' || !ready) return; view = 'story'; st = 0; show('inv', false); setTimeout(() => $('inv').remove(), 1500); $('go').tabIndex = -1; setTimeout(() => { if (view === 'story') { show('bars', true); show('up', true); } }, 900); };
  $('go').onclick = e => { if (!e.detail) begin(); };
  function enterRoom() { view = 'room'; st = END; line.classList.add('off'); show('bars', false); show('up', false); labels('room'); }

  // ---- the ending: reached from the room at any time, and back again
  $('meet').innerHTML = HAND('rise') + 'Meet Aimée';
  // the sunrise river from Water runs under the ending
  const river = () => { const put = () => { U('room', 'uVid').value = U('water', 'uVid').value; }; loadEl('water').then(put); play('water'); let n = 0; const t = setInterval(() => { put(); if (++n > 40 || view !== 'out') clearInterval(t); }, 250); };
  function outro() { if (busy || view !== 'room') return; view = 'out'; labels(null); show('out', true); setTimeout(() => { $('out').inert = view !== 'out'; }, 750); river(); show('back', true); $('back').setAttribute('aria-label', 'Back to the room'); }
  $('meet').onclick = e => { if (!e.detail) outro(); };
  // On her own site the call and mail links open the phone and mail apps directly. Inside a viewer that frames the page they can be
  // blocked, so there a small sheet offers every way through: the app itself, a web route, and copying.
  const TEL = '+971504860348', MAIL = 'contact@aimeeaziz.com', SUBJ = 'Hello Aim\u00e9e', framed = self !== top;
  const WAYS = {
    call: ['+971 50 486 0348', [['Open phone', `tel:${TEL}`], ['WhatsApp', `https://wa.me/${TEL.slice(1)}`], ['Copy number', null, '+971 50 486 0348']]],
    mail: [MAIL, [['Open mail app', `mailto:${MAIL}?subject=${encodeURIComponent(SUBJ)}`], ['Write in Gmail', `https://mail.google.com/mail/?view=cm&fs=1&to=${MAIL}&su=${encodeURIComponent(SUBJ)}`], ['Copy address', null, MAIL]]]
  };
  function sheet(k) {
    const s = $('sheet'); show('sheet', !!k); s.inert = !k; if (!k) return; s.innerHTML = `<b>${WAYS[k][0]}</b>`;
    WAYS[k][1].forEach(([t, href, copy], i) => { const a = document.createElement(href ? 'a' : 'button'); a.textContent = t; a.style.setProperty('--i', i); if (href) a.href = href; else { a.type = 'button'; a.onclick = () => { const done = ok => { a.textContent = ok ? 'Copied' : copy; setTimeout(() => { a.textContent = t; }, 1600); }; if (navigator.clipboard) navigator.clipboard.writeText(copy).then(() => done(1), () => done(0)); else done(0); }; } s.append(a); });
  }
  $('out').addEventListener('click', e => { const a = e.target.closest('a[data-way]'); if (a && framed) { e.preventDefault(); sheet(a.dataset.way); } });
  // the portrait leans a little towards the finger
  stage.addEventListener('pointermove', e => { if (view !== 'out') return; const r = stage.getBoundingClientRect(); $('out').style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3)); $('out').style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3)); });

  // ---- labels that can be touched
  const L = $('labels'); let tags = [];
  function labels(kind) {
    show('meet', kind === 'room');
    const old = [...L.children]; old.forEach(o => { o.classList.add('gone'); setTimeout(() => o.remove(), 500); }); tags = [];
    const items = kind === 'room' ? Object.keys(ELEMENTS).map(k => ({ t: ELEMENTS[k].name, go: () => openEl(k) })) : kind ? ELEMENTS[kind].projects.map((p, i) => ({ t: kind === 'fire' ? p.n.replace(' ', '\n') : p.n, go: () => openProj(i) })) : [];
    items.forEach((it, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'nm gone' + (kind === 'room' ? ' big' : ' one'); b.textContent = it.t; b.act = it.go; b.onclick = e => { if (!e.detail) it.go(); }; L.append(b); tags.push(b); setTimeout(() => b.classList.remove('gone'), 60 + i * 110); });
    tags.kind = kind; place();
  }
  function spots(kind) {
    if (kind === 'room') return [[.38, .55], [.17, .80], [.49, .745], [.72, .44]].map(p => toScreen(...p));
    if (kind === 'water') return U('water', 'uD').value.map(d => [clamp(d.x, .26, .74), d.y + d.z * G.uA.value * .84]);
    if (kind === 'earth') return bands().map((b, i) => [b[0] + (b[2] - b[0]) * .53, b[1] + (b[3] - b[1]) * .80]);
    if (kind === 'fire') return bands('fire').map(b => [(b[0] + b[2]) / 2, b[1] + (b[3] - b[1]) * .86]);
    if (kind === 'air') return bands('air').map(b => [(b[0] + b[2]) / 2 + wind * -.05, b[1] + (b[3] - b[1]) * .82]);
    return kind ? ELEMENTS[kind].projects.map(p => p.at) : [];
  }
  function place() { const p = spots(tags.kind); tags.forEach((b, i) => { b.style.transform = `translate(${clamp(p[i][0] * SW, b.offsetWidth / 2 + 2, SW - b.offsetWidth / 2 - 2)}px,${clamp(p[i][1] * SH, 70, SH - b.offsetHeight / 2 - (tags.kind === 'room' ? 84 : 6))}px) translate(-50%,-50%)`; }); }

  // ---- moving between places
  const MODE = { water: 0, earth: 1, fire: 2, air: 3 };
  async function run(o) {
    // o.way names a filmed passage; if it has not arrived yet, or the phone will not play it, the drawn one is used
    let w = null; if (o.way && !calm) { way(o.way); w = ways[o.way] && (ways[o.way].w || await Promise.race([ways[o.way], new Promise(r => setTimeout(r, 900, null))])); if (w) { try { w.v.currentTime = 0; await w.v.play(); } catch (e) { w = null; } } }
    return new Promise(ok => { if (w) { M.pass.uniforms.uTr.value = w.t; pass = { ...o, mode: 8, g2: [o.rev ? 1 : 0, 0], rev: 0, d: w.v.duration, film: w.v, t: 0, ok }; } else pass = { ...o, t: 0, ok }; });
  }
  async function openEl(k) {
    if (busy || view !== 'room') return; busy = true; labels(null); await loadEl(k); el = k; inn = 0; play(k); const sp = toScreen(...ELEMENTS[k].spot);
    await run({ a: 'room', b: k, mode: MODE[k], g: [sp[0], sp[1] / G.uA.value, 0, 0], g2: [0, 0], d: k === 'air' ? 2.3 : 1.8, way: k });
    view = 'el'; await new Promise(r => { opened = r; }); busy = false; labels(k); show('back', true); $('back').setAttribute('aria-label', 'Back to the room');
  }
  function origin(i) {
    if (el === 'water') { const d = U('water', 'uD').value[i]; return [4, [d.x, d.y, d.z, 0], [0, 0]]; }
    if (el === 'earth') { const b = bands()[i]; return [5, [b[1], b[3], i + 1, 0], [0, 0]]; }
    if (el === 'fire') { const b = bands('fire')[i]; return [6, [(b[0] + b[2]) / 2, b[1], b[2] - b[0], b[3] - b[1]], [0, 0]]; }
    const c = bands('air')[i]; return [7, [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2, (c[2] - c[0]) * .62, (c[3] - c[1]) * .62], [0, i]];
  }
  async function openProj(i) {
    if (busy || view !== 'el') return; busy = true; labels(null); show('back', false); proj = ELEMENTS[el].projects[i]; proj.i = i; Object.assign(reel, { s: 0, v: 0, hold: 0, holding: false });
    reel.max = (proj.shots.length - 1) * PP; reel.page = 0; proj.shots.forEach(s => { s.fx = .5; s.fv = 0; s.used = 0; }); U('reel', 'uBg').value.set(...ELEMENTS[el].tint); await need(0); need(1);
    const [mode, g, g2] = origin(i); proj.o = { mode, g, g2 }; await run({ a: el, b: 'reel', mode, g, g2, d: 1.35 });
    view = 'reel'; busy = false; texts(); show('back', true); $('back').setAttribute('aria-label', ELEMENTS[el].back);
  }
  function leave() { const keep = new Set(Object.values(ELEMENTS).flatMap(e => e.projects.map(p => `i/${p.shots[0].id}.jpg`))); for (const s of proj.shots) { [`i/${s.id}.jpg`, `d/${s.id}.jpg`, s.b && `i/${s.b}.jpg`].forEach(f => f && !keep.has(f) && drop(f)); s.t = s.z = s.bt = null; s.p = null; } proj = null; }
  // from the end of a reel straight home: the element drains away and the room is there again
  async function home2() {
    if (busy || view !== 'reel') return; busy = true; clearTexts(); reel.hold = 0; reel.holding = false; show('back', false); const sp = toScreen(...ELEMENTS[el].spot);
    await run({ a: 'room', b: 'reel', mode: MODE[el], g: [sp[0], sp[1] / G.uA.value, 0, 0], g2: [0, 0], d: 1.7, rev: 1, way: el + 'r' }); leave(); view = 'room'; el = null; play(null); busy = false; labels('room');
  }
  async function back() {
    if (busy) return;
    if (view === 'out') { view = 'room'; sheet(null); play(null); show('out', false); $('out').inert = true; show('back', false); labels('room'); return; }
    if (view === 'reel') { busy = true; clearTexts(); reel.hold = 0; reel.holding = false; show('back', false); await run({ a: el, b: 'reel', ...proj.o, d: 1.05, rev: 1 }); leave(); view = 'el'; busy = false; labels(el); show('back', true); $('back').setAttribute('aria-label', 'Back to the room'); }
    else if (view === 'el') { busy = true; labels(null); show('back', false); const sp = toScreen(...ELEMENTS[el].spot); await run({ a: 'room', b: el, mode: MODE[el], g: [sp[0], sp[1] / G.uA.value, 0, 0], g2: [0, 0], d: 1.3, rev: 1, way: el + 'r' }); view = 'room'; el = null; play(null); busy = false; labels('room'); }
  }
  $('back').onclick = back;

  // ---- the reel
  function need(k) { const s = proj && proj.shots[k]; if (!s) return Promise.resolve(); if (s.b && !s.bt) tex(`i/${s.b}.jpg`).then(t => { s.bt = t; }); return s.p || (s.p = Promise.all([tex(`i/${s.id}.jpg`).then(t => { s.t = t; }), tex(`d/${s.id}.jpg`).then(t => { s.z = t; })])); }
  const TX = $('texts');
  function texts() {
    TX.innerHTML = ''; tx = []; const add = (y, html, c = '') => { const p = document.createElement('div'); p.className = 'tx ' + c; p.innerHTML = html; TX.append(p); tx.push([p, y]); };
    const hint = t => `<span class="hint">${HAND('press')}${t || 'Hold to see it before'}</span>`, look = k => `<span class="hint look" data-k="${k}">${HAND('slide')}${k ? '' : 'Slide to see more'}</span>`, on = {}; proj.l.forEach(l => { on[l[0]] = l; });
    const end = `<button type="button" id="again" class="hint">${HAND('rise')}Swipe up to step back into the room</button>`; $('bars').innerHTML = proj.shots.map(() => '<i></i>').join(''); bars = [...$('bars').children]; show('bars', true);
    proj.shots.forEach((s, k) => { const l = on[k], h = look(k) + (s.b ? hint(l && l[2]) : '') + (k === proj.shots.length - 1 ? end : ''); if (!k) add(k * PP, `${proj.n}<small>${proj.f}</small>${l && l[1] ? `<small>${l[1]}</small>` : ''}${h}`, 't'); else add(k * PP, `${l ? l[1] : ''}${h}`); });
    $('again').onclick = e => { if (!e.detail) home2(); }; tx.forEach(t => { t[1] += 1 - (t[0].offsetHeight + SH * .055) / SH; }); looks = [...TX.querySelectorAll('.look')]; const used = proj.shots.map(q => q.used); looks.forEach((h, i) => used[i] && h.classList.add('used')); move();
  }
  const at = () => clamp(Math.round(reel.s / PP), 0, proj.shots.length - 1), under = () => proj.shots[at()];
  const turn = d => { const n = reel.page + d; if (n >= proj.shots.length) return home2(); if (n < 0) return back(); reel.page = n; };
  const clearTexts = () => { TX.innerHTML = ''; tx = []; show('bars', false); };
  function move() { for (const [p, y] of tx) { const q = y - reel.s; p.style.transform = `translateY(${(q * SH).toFixed(1)}px)`; p.style.opacity = reel.hold > .15 ? 0 : clamp(ss(.04, .16, q) * (1 - ss(.86, 1, q))); p.style.visibility = q < -.4 || q > 1.1 ? 'hidden' : ''; } }
  function holdAt(x, y) { const i = at(), s = proj.shots[i]; if (!s.b || !s.bt) return; U('reel', 'uBef').value = s.bt; U('reel', 'uBa').value = s.bt.asp || 1; U('reel', 'uHs').value = i; U('reel', 'uBf').value = s.fx; U('reel', 'uHp').value.set(x, y); reel.holding = true; }

  // ---- fingers
  let P = null, holdT = 0;
  const loc = e => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  const ring = (x, y) => { const r = U('water', 'uR').value[water.ring++ % 6]; r.set(x, y / G.uA.value, 0); };
  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('#back,#up,#out a,#sheet')) return; const [x, y] = loc(e); P = { x, y, x0: x, y0: y, t: performance.now(), lt: performance.now(), v: 0, vx: 0, far: 0, id: e.pointerId, tag: e.target.closest('.nm'), end: e.target.closest('#again'), meet: e.target.closest('#meet') }; try { stage.setPointerCapture(e.pointerId); } catch (_) {}
    if (view === 'reel') { reel.drag = true; reel.v = 0; P.shot = under(); P.s0 = reel.s; P.shot.fv = 0; clearTimeout(holdT); holdT = setTimeout(() => { if (P && P.far < .02) holdAt(P.x, P.y); }, 260); }
    if (view === 'el') { if (el === 'water') ring(x, y); hot = hit(x, y); }
  });
  stage.addEventListener('pointermove', e => {
    const [x, y] = loc(e); if (view === 'el' && el === 'fire') leanX = x; if (!P || P.id !== e.pointerId) return; const n = performance.now(), dt = Math.max(1, n - P.lt) / 1000, dx = x - P.x, dy = y - P.y; P.far = Math.max(P.far, Math.hypot((x - P.x0) * G.uA.value, y - P.y0)); P.v = P.v * .6 + dy / dt * .4; P.vx = P.vx * .6 + dx / dt * .4;
    if (P.far > .012 && !P.axis) P.axis = Math.abs(x - P.x0) * G.uA.value > Math.abs(y - P.y0) ? 'x' : 'y';
    if (view === 'reel' && !reel.holding && P.axis === 'x' && P.shot) { const s = P.shot, ba = G.uA.value * .95, r = s.t ? ba / s.t.asp : .5, g = r / Math.max(.12, 1 - r); s.fx = clamp(s.fx - dx * g, .03, .97); s.fv = -P.vx * g; const h = looks[proj.shots.indexOf(s)]; if (h) h.classList.add('used'); s.used = 1; }
    if (view === 'reel' && !reel.holding && P.axis === 'y') { const d = clamp(P.y0 - y, -1, 1) * PP, ns = P.s0 + d; reel.s = ns < 0 ? ns * .35 : ns > reel.max ? reel.max + (ns - reel.max) * .35 : ns; }
    if (view === 'el') { if (el === 'water') { if (n - water.last > 90) { ring(x, y); water.last = n; } U('water', 'uD').value.forEach((d, i) => { const q = Math.hypot(d.x - x, (d.y - y) / G.uA.value); if (q < .34) { water.off[i].vx += dx * 5 * (1 - q / .34); water.off[i].vy += dy * 5 * (1 - q / .34); } }); } if (el === 'earth') panV += dx * 3.4; if (el === 'air') windV += dx * 9; }
    P.x = x; P.y = y; P.lt = n;
  });
  const up = e => {
    if (!P || P.id !== e.pointerId) return; const p = P, dt = performance.now() - p.t, dy = p.y - p.y0; P = null; clearTimeout(holdT); hot = -1; const wasHold = reel.holding; reel.holding = false; reel.drag = false; if (e.type === 'pointercancel') return;
    const tap = p.far < .018 && dt < 450;
    if (view === 'invite') { if (dy < -.04 || tap) begin(); }
    else if (view === 'story') { if (dy < -.05 || tap && p.y > .8) next(); }
    else if (view === 'out') { if (!$('sheet').classList.contains('gone')) sheet(null); else if (dy > .07) back(); }
    else if (view === 'room') { if (dy < -.07 || tap && p.meet) outro(); else if (tap || p.tag && p.far < .04) { const i = p.tag ? tags.indexOf(p.tag) : near('room', p.x, p.y, .2); if (tags[i]) tags[i].act(); } }
    else if (view === 'el') { if (p.far < .025) { const i = p.tag ? tags.indexOf(p.tag) : hit(p.x, p.y); if (tags[i]) tags[i].act(); } else if (dy > .16 && p.v > 1.1) back(); }
    else if (view === 'reel' && !wasHold) { if (p.axis === 'x') return; if (p.shot) p.shot.fv = 0; if (tap && p.end) return home2(); if (p.axis === 'y') { if (dy < -.09 || dy < -.02 && p.v < -.45) turn(1); else if (dy > .09 || dy > .02 && p.v > .45) turn(-1); } }
  };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up); stage.addEventListener('contextmenu', e => e.preventDefault());
  const near = (k, x, y, m) => { let b = -1, d = m; spots(k).forEach((s, i) => { const q = Math.hypot(s[0] - x, (s[1] - y) / G.uA.value); if (q < d) { d = q; b = i; } }); return b; };
  function hit(x, y) {
    if (el === 'earth') return bands().findIndex(b => y > b[1] - .03 && y < b[3] + .05);
    if (el === 'water') return U('water', 'uD').value.findIndex(d => Math.hypot(d.x - x, (d.y - y) / G.uA.value) < d.z * 1.05);
    if (el === 'air') return bands('air').findIndex(b => x > b[0] && x < b[2] && y > b[1] && y < b[3] + .04);
    return bands('fire').findIndex(b => x > b[0] - .05 && x < b[2] + .05 && y > b[1] - .02 && y < b[3] + .06);
  }
  let wheelT = 0;
  stage.addEventListener('wheel', e => { e.preventDefault(); const n = performance.now(); if (view === 'reel') { const s = under(); if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { s.fx = clamp(s.fx + e.deltaX / SW * .7, .03, .97); return; } if (Math.abs(e.deltaY) > 12 && n - wheelT > 620) { wheelT = n; turn(e.deltaY > 0 ? 1 : -1); } } else if (view === 'invite' && e.deltaY > 8) { wheelT = n; begin(); } else if (view === 'story' && e.deltaY > 8 && n - wheelT > 700) { wheelT = n; next(); } else if (view === 'room' && e.deltaY > 12 && n - wheelT > 900) { wheelT = n; outro(); } else if (view === 'out' && e.deltaY < -12 && n - wheelT > 900) { wheelT = n; back(); } }, { passive: false });
  addEventListener('keydown', e => { if (e.key === 'Escape') back(); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const d = e.key === 'ArrowDown' ? 1 : -1; if (view === 'reel') { e.preventDefault(); turn(d); } else if (view === 'invite') begin(); else if (view === 'story') next(); else if (view === 'room' && d > 0) outro(); else if (view === 'out' && d < 0) back(); } });

  // ---- one frame
  const paint = (m, target) => { quad.material = M[m]; R.setRenderTarget(target || null); R.render(scene, cam); };
  function step(dt) {
    G.uT.value = now * (calm ? .3 : 1);
    if (view !== 'invite') veil = Math.max(0, veil - dt / 1.5); U('room', 'uVeil').value = veil * veil * (3 - 2 * veil);
    if (view === 'story') { if (veil < .45) story(dt); } menu += ((view === 'room' || pass && pass.a === 'room' ? 1 : 0) - menu) * (1 - Math.exp(-dt * 2.4));
    ending += ((view === 'out' ? 1 : 0) - ending) * (1 - Math.exp(-dt * (view === 'out' ? 2.1 : 3.6))); if (ending < .004) ending = 0; U('room', 'uEnd').value = ending; U('room', 'uHear').value = clamp((st - 3.9) / 3.5) % 1; U('room', 'uDraw').value = 1.15 * ss(7.3, 9.9, st); U('room', 'uFill').value = .44 * ss(9.3, 11.4, st) + .78 * ss(10.9, 13.4, st); U('room', 'uMenu').value = view === 'story' || view === 'invite' ? 0 : menu;
    // the element is seen on its own first, then it opens into its projects
    if (el && view === 'el' && inn < 2) { inn = Math.min(2, inn + dt * 1.25); if (inn > 1.3 && opened) { opened(); opened = null; } } if (el) U(el, 'uIn').value = inn;
    U('water', 'uR').value.forEach(r => { r.z += dt; });
    if (el === 'water') ELEMENTS.water.projects.forEach((p, i) => { const o = water.off[i], d = U('water', 'uD').value[i]; o.vx += (-o.x * 5 - o.vx * 2.2) * dt; o.vy += (-o.y * 5 - o.vy * 2.2) * dt; o.x = clamp(o.x + o.vx * dt, -.16, .16); o.y = clamp(o.y + o.vy * dt, -.09, .09); const [cx, cy, cs] = onPlate(p.at[0], p.at[1]); d.set(cx, cy, p.at[2] * cs * (1 + .012 * Math.sin(now * .9 + i))); });
    if (el === 'earth') { panV += (-pan * 3 - panV * 2.6) * dt; pan = clamp(pan + panV * dt, -.45, .45); U('earth', 'uPan').value.x = pan; const w = U('earth', 'uW').value; w.forEach((g, i) => { w[i] = g + ((hot === i ? 1 : 0) - g) * (1 - Math.exp(-dt * 7)); }); }
    if (el === 'fire') { const w = U('fire', 'uW').value, u = U('fire', 'uLean'); u.value += ((leanX ? leanX - .5 : 0) + Math.sin(now * .3) * .15 - u.value) * (1 - Math.exp(-dt * 3)); [0, 1, 2, 3].forEach(i => { w[i] += ((hot === i ? 1 : 0) - w[i]) * (1 - Math.exp(-dt * 7)); }); }
    windV += (-wind * 9 - windV * 1.5) * dt; wind = clamp(wind + windV * dt, -.7, .7); U('air', 'uWd').value = wind;
    if (el === 'air') { const w = U('air', 'uW').value; w.forEach((g, i) => { w[i] = g + ((hot === i ? 1 : 0) - g) * (1 - Math.exp(-dt * 7)); }); }
    if (proj) {
      if (!reel.drag && view === 'reel') { const f = reel.page * PP - reel.s; reel.v += (f * 170 - reel.v * 26) * Math.min(dt, .03); reel.s += reel.v * Math.min(dt, .03); if (Math.abs(f) < .0006 && Math.abs(reel.v) < .01) { reel.s = reel.page * PP; reel.v = 0; } }
      if (view === 'reel') bars.forEach((b, i) => b.style.setProperty('--p', clamp(reel.s / PP - i + 1)));
      proj.shots.forEach(s => { if (!s.fv || P && P.shot === s) return; s.fx = clamp(s.fx + s.fv * dt, .03, .97); s.fv *= Math.exp(-dt * 4); if (Math.abs(s.fv) < .002) s.fv = 0; });
      const n = proj.shots.length, k = clamp(Math.floor((reel.s - 1.18) / PP) + 1, 0, n - 1), on = U('reel', 'uOn').value, ta = U('reel', 'uTa').value; U('reel', 'uK').value = k; U('reel', 'uS').value = reel.s; const vel = clamp((P && reel.drag ? -P.v : reel.v) * .22, -1, 1); U('reel', 'uV').value += (vel - U('reel', 'uV').value) * (1 - Math.exp(-dt * 6));
      [0, 1, 2].forEach(j => { const s = proj.shots[k + j]; if (s) need(k + j); const ok = s && s.t && s.z; on.setComponent(j, ok ? 1 : 0); U('reel', 'i' + j).value = ok ? s.t : blank; U('reel', 'z' + j).value = ok ? s.z : mid; ta.setComponent(j, ok ? s.t.asp || 1 : 1); U('reel', 'uFx').value.setComponent(j, s ? s.fx : .5); }); need(k + 3);
      reel.hold += ((reel.holding ? 1 : 0) - reel.hold) * (1 - Math.exp(-dt * (reel.holding ? 4.5 : 7))); if (reel.hold < .004) reel.hold = 0; U('reel', 'uHold').value = reel.hold; move();
    }
    place();
  }
  function draw() {
    if (pass) { paint(pass.a, rtA); paint(pass.b, rtB); const t = clamp(pass.t / pass.d), e = pass.film ? t : t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, u = M.pass.uniforms; u.a.value = rtA.texture; u.b.value = rtB.texture; u.k.value = pass.rev ? 1 - e : e; u.uMode.value = pass.mode; u.uG.value.set(...pass.g); u.uG2.value.set(...pass.g2); paint('pass'); }
    else paint(view === 'invite' || view === 'story' || view === 'room' || view === 'out' ? 'room' : view === 'el' ? el : 'reel');
  }
  let was = 0, slow = 0, cnt = 0, ready = false;
  function advance(dt) { now += dt; step(dt); if (pass) { if (pass.film) { pass.age = (pass.age || 0) + dt; pass.t = pass.film.ended || pass.age > pass.d + 1.5 ? pass.d : Math.min(pass.film.currentTime, pass.d - .001); } else pass.t += dt; if (pass.t >= pass.d) { const q = pass; draw(); pass = null; q.ok(); return; } } draw(); }
  const tick = t => {
    requestAnimationFrame(tick); const raw = (t - was) / 1000; was = t; if (!ready || document.hidden || window.HALT) return; advance(Math.min(.05, raw));
    if (raw < .3) { slow = slow * .95 + raw * .05; if (++cnt > 90 && slow > .030 && ratio > .8) { ratio = Math.max(.8, ratio * .78); cnt = 0; size(); draw(); } }
  };
  FIRST.then(() => { ready = true; (async () => { for (const k in ELEMENTS) await loadEl(k); for (const k in ELEMENTS) await way(k); for (const k in ELEMENTS) { await film(k); await way(k + 'r'); } })(); });
  requestAnimationFrame(t => { was = t; tick(t); });
  addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && view === 'reel') under(.5).fv = d * 1.4; });
  window.APP = { advance, get proj() { return proj; }, openEl, openProj, back, get view() { return view; }, get reel() { return reel; }, begin, set st(v) { st = v; }, holdAt };
}
