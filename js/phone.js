/* phone.js: what makes the sites feel like an app in the hand.
   Gestures, tilt, vibration, pinned scenes that never shake, bottom sheets, type that fills its line, and a small 3D renderer. */
(() => {
'use strict';
const { $, $$, D, W, H, env, clamp, lerp } = App;

/* ---- small things */
App.buzz = p => { if (env.touch && !env.reduce) try { navigator.vibrate?.(p || 8); } catch { } };
const vel = App.vel = { v: 0, y: 0, p: 0 };
gsap.ticker.add((t, dt) => { const y = W.scrollY, n = clamp((y - vel.y) / Math.max(8, dt) / 3, -1, 1); vel.y = y; vel.v = Math.abs(y - vel.p) > innerHeight * 2 ? 0 : lerp(vel.v, n, .12); vel.p = y; });
App.ease = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
App.map = (x, a, b, c = 0, d = 1) => c + (d - c) * clamp((x - a) / (b - a));
App.loop = (el, fn, margin = '12%') => {                          /* runs only while the thing is on screen */
  let on = false; const f = (t, dt) => { if (on && !D.hidden) fn(t, dt); }, io = new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting; }, { rootMargin: margin + ' 0px' });
  io.observe(el); gsap.ticker.add(f); const stop = () => { io.disconnect(); gsap.ticker.remove(f); }; App.off?.push(stop); return stop;
};
App.seen = (el, fn, o = {}) => { const io = new IntersectionObserver(e => e.forEach(k => { if (k.isIntersecting) { fn(k.target); if (o.once !== false) io.unobserve(k.target); } else o.out?.(k.target); }), { rootMargin: o.margin || '0px 0px -18% 0px', threshold: o.at || 0 }); (el.forEach ? el : [el]).forEach(e => io.observe(e)); App.off?.push(() => io.disconnect()); };

/* ---- a pinned scene. The browser holds it (position: sticky), so it cannot shake when the address bar slides away */
App.stick = (st, len) => {
  const w = D.createElement('div'); w.className = 'stick'; st.before(w); w.append(st); st.classList.add('is-stuck');
  const size = () => { w.style.height = st.offsetHeight + len() + 'px'; }; size(); ScrollTrigger.addEventListener('refreshInit', size); App.off?.push(() => ScrollTrigger.removeEventListener('refreshInit', size));
  return { trigger: w, start: 'top top', end: () => '+=' + len(), invalidateOnRefresh: true };
};
/* scroll through a scene and get 0..1, smoothed a little so a thumb flick feels heavy, not nervous */
App.scene = (st, screens, fn, o = {}) => {
  let to = 0, now = -1; const len = () => innerHeight * (typeof screens === 'function' ? screens() : screens), s = App.stick(st, len);
  const t = ScrollTrigger.create({ ...s, onUpdate: q => { to = q.progress; }, onRefresh: q => { to = q.progress; if (now < 0) now = to; }, onToggle: o.toggle });
  App.loop(st, (time, dt) => { const k = env.reduce ? 1 : 1 - Math.pow(o.lag ?? .0016, dt / 1000); now = Math.abs(to - now) < .00004 ? to : lerp(now < 0 ? to : now, to, k); fn(now, dt, to); }, '0%');
  return { get p() { return now; }, st: t, go: p => App.scrollTo(t.start + (t.end - t.start) * p, { duration: 1.8 }) };
};

/* ---- tilt: which way the phone leans, or where the mouse is. Any holding angle becomes the middle after a moment. */
const T = App.tilt = { x: 0, y: 0, live: false, needs: typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function' };
let tx = 0, ty = 0, bx = null, by = 0;
const lean = e => { if (e.gamma == null) return; const g = clamp(e.gamma, -60, 60), b = clamp(e.beta, -80, 80); if (bx == null) { bx = g; by = b; } bx = lerp(bx, g, .012); by = lerp(by, b, .012); tx = clamp((g - bx) / 16, -1, 1); ty = clamp((b - by) / 16, -1, 1); T.live = true; };
if (env.touch && !env.reduce && !T.needs) addEventListener('deviceorientation', lean, { passive: true });
T.ask = async () => { if (T.needs && !T.live && !env.reduce) try { if (await DeviceOrientationEvent.requestPermission() === 'granted') addEventListener('deviceorientation', lean, { passive: true }); } catch { } };
gsap.ticker.add((t, dt) => { if (env.reduce) return; if (!env.touch) { tx = App.ptr.nx; ty = App.ptr.ny; } else if (!T.live) { tx = Math.sin(t * .5) * .35; ty = Math.cos(t * .37) * .25; } const k = 1 - Math.pow(.004, dt / 1000); T.x = lerp(T.x, tx, k); T.y = lerp(T.y, ty, k); });

/* ---- one finger, one gesture. axis x leaves up and down to the page, axis y leaves sideways to the page */
App.drag = (el, o) => {
  let id = null, x0, y0, px, py, t0, vx = 0, vy = 0, lock, moved; el.style.touchAction = o.axis === 'x' ? 'pan-y' : o.axis === 'y' ? 'pan-x' : 'none';
  const pack = e => ({ dx: e.clientX - x0, dy: e.clientY - y0, x: e.clientX, y: e.clientY, vx, vy, moved, e });
  const down = e => { if (id !== null || e.button > 0 || o.skip?.(e)) return; id = e.pointerId; x0 = px = e.clientX; y0 = py = e.clientY; t0 = e.timeStamp; vx = vy = 0; lock = o.axis === 'both'; moved = false; if (lock) { el.setPointerCapture?.(id); o.start?.(pack(e)); } o.press?.(pack(e)); };
  const move = e => {
    if (e.pointerId !== id) return; const dx = e.clientX - x0, dy = e.clientY - y0;
    if (!lock) { if (Math.hypot(dx, dy) < 6) return; if ((Math.abs(dx) > Math.abs(dy)) !== (o.axis === 'x')) { id = null; o.cancel?.(); return; } lock = true; try { el.setPointerCapture(id); } catch { } o.start?.(pack(e)); }
    if (Math.hypot(dx, dy) > 4) moved = true; const dt = Math.max(1, e.timeStamp - t0); vx = lerp(vx, (e.clientX - px) / dt, .45); vy = lerp(vy, (e.clientY - py) / dt, .45); px = e.clientX; py = e.clientY; t0 = e.timeStamp; o.move?.(pack(e));
  };
  const up = e => { if (e.pointerId !== id) return; if (e.timeStamp - t0 > 90) vx = vy = 0; const q = pack(e); id = null; if (e.type === 'pointercancel') o.cancel?.(q); if (lock) o.end?.(q); if (!moved) o.tap?.(q); };
  const stop = e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('click', stop, true); el.addEventListener('dragstart', e => e.preventDefault());
  return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('click', stop, true); };
};

/* ---- a row you swipe. Native scrolling does the physics; this only reports how far each card is from the middle */
App.row = (row, fn) => {
  const k = [...row.children]; let last = -1; const f = () => { const m = row.scrollLeft + row.clientWidth / 2; let best = 0, bd = 1e9; k.forEach((c, i) => { const d = (c.offsetLeft + c.offsetWidth / 2 - m) / c.offsetWidth; if (Math.abs(d) < bd) { bd = Math.abs(d); best = i; } fn.each?.(c, clamp(d, -2, 2), i); }); if (best !== last) { if (last >= 0) App.buzz(5); last = best; fn.change?.(best, k[best]); } };
  row.addEventListener('scroll', () => requestAnimationFrame(f), { passive: true }); f(); addEventListener('resize', f); App.off?.push(() => removeEventListener('resize', f));
  if (!env.touch) App.off?.push(App.drag(row, { axis: 'x', start() { row.style.scrollSnapType = 'none'; row._s = row.scrollLeft; }, move(q) { row.scrollLeft = row._s - q.dx; }, end(q) { gsap.to(row, { scrollLeft: row.scrollLeft - q.vx * 320, duration: .7, ease: 'power3.out', onComplete: () => { row.style.scrollSnapType = ''; } }); } }));
  return { go: i => row.scrollTo({ left: k[i].offsetLeft + k[i].offsetWidth / 2 - row.clientWidth / 2, behavior: env.reduce ? 'auto' : 'smooth' }), update: f };
};

/* ---- a sheet that comes up from the bottom and can be thrown back down */
App.sheet = (html, o = {}) => {
  const back = D.activeElement, s = D.createElement('div'); s.className = 'sheet ' + (o.cls || ''); s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.setAttribute('aria-label', o.label || 'Details');
  s.innerHTML = `<div class="sheet-back" data-close></div><div class="sheet-card" data-lenis-prevent><button class="sheet-grip" data-close aria-label="Close"><i></i></button><div class="sheet-in">${html}</div></div>`; D.body.append(s);
  const c = $('.sheet-card', s), b = $('.sheet-back', s); let gone = false; H.classList.add('has-sheet'); App.lenis?.stop();
  const wide = () => innerWidth > 820, off = () => wide() ? { x: '105%', y: 0 } : { x: 0, y: '105%' };
  const close = v => { if (gone) return; gone = true; H.classList.remove('has-sheet'); App.lenis?.start(); gsap.to(b, { opacity: 0, duration: .3 }); gsap.to(c, { ...off(), duration: env.reduce ? 0 : clamp(.42 - (v || 0) * .1, .2, .42), ease: 'power2.in', onComplete: () => { s.remove(); o.onclose?.(); } }); back?.focus?.({ preventScroll: true }); };
  gsap.fromTo(b, { opacity: 0 }, { opacity: 1, duration: .35 }); gsap.fromTo(c, off(), { x: 0, y: 0, duration: env.reduce ? 0 : .62, ease: 'expo.out' }); App.buzz(6);
  s.addEventListener('click', e => { if (e.target.closest('[data-close]')) close(); }); s.addEventListener('keydown', e => { if (e.key === 'Escape') close(); if (e.key === 'Tab') { const f = $$('a[href],button,input,select,textarea', c).filter(x => x.offsetParent); if (!f.length) return; if (e.shiftKey && D.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && D.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } } });
  App.drag($('.sheet-grip', s), { axis: 'y', move(q) { if (!wide()) gsap.set(c, { y: Math.max(q.dy, q.dy * .15) }); }, end(q) { if (!wide() && (q.dy > 110 || q.vy > .5)) close(q.vy); else gsap.to(c, { y: 0, duration: .4, ease: 'back.out(1.6)' }); } });
  c.tabIndex = -1; c.focus({ preventScroll: true }); o.open?.(c, close); return { el: c, close };
};

/* ---- type that fills its line. The font's own width axis does the work, so letters are drawn wider, never stretched */
App.fill = (el, o = {}) => {
  const lo = o.min || 50, hi = o.max || 150, L = $$('.ln', el); const f = () => { const cs = getComputedStyle(el), w = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); if (!(w > 0)) return; L.forEach(l => {
    const s = l.firstElementChild || l; l.style.whiteSpace = 'nowrap'; l.style.fontSize = ''; const base = parseFloat(getComputedStyle(l).fontSize), at = v => { s.style.fontStretch = v + '%'; return s.offsetWidth; };
    s.style.display = 'inline-block'; const a = at(lo), b = at(100), c = at(hi); let v = w <= b ? lo + (w - a) / Math.max(1, b - a) * (100 - lo) : 100 + (w - b) / Math.max(1, c - b) * (hi - 100); v = clamp(v, lo, hi); let got = at(+v.toFixed(1)); if (Math.abs(got - w) > 2) l.style.fontSize = Math.min(base * w / got * .998, typeof o.cap === 'function' ? o.cap() : o.cap || 1e9).toFixed(2) + 'px'; });
  }; f(); D.fonts?.ready.then(f); let W0 = innerWidth; const r = () => { if (innerWidth !== W0) { W0 = innerWidth; f(); } }; addEventListener('resize', r); App.off?.push(() => removeEventListener('resize', r)); return f;
};

/* ---- one line that must never be wider than the screen, whatever the client is called */
App.fitLine = (el, part = .92, once) => { const f = () => { el.style.fontSize = ''; const o = el.style.width; el.style.width = 'max-content'; const w = el.offsetWidth; el.style.width = o; const lim = Math.min(el.parentElement.clientWidth || innerWidth, D.documentElement.clientWidth) * part; if (w > lim) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * lim / w).toFixed(1) + 'px'; }; f(); if (once) return f; D.fonts?.ready.then(f); addEventListener('resize', f); App.off?.push(() => removeEventListener('resize', f)); return f; };

/* ---- 3D: a very small renderer for our own models */
const M = App.m4 = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2), k = 1 / (n - f); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * k, -1, 0, 0, 2 * f * n * k, 0]); },
  look(e, c, u = [0, 0, 1]) { const z = nrm(sub(e, c)), x = nrm(crs(u, z)), y = crs(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); },
  id: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
  move(x, y, z) { const m = M.id(); m[12] = x; m[13] = y; m[14] = z; return m; }, size(x, y = x, z = x) { const m = M.id(); m[0] = x; m[5] = y; m[10] = z; return m; },
  rot(ax, a) { const m = M.id(), c = Math.cos(a), s = Math.sin(a), [i, j] = ax === 'x' ? [1, 2] : ax === 'y' ? [2, 0] : [0, 1]; m[i * 5] = c; m[j * 5] = c; m[i * 4 + j] = s; m[j * 4 + i] = -s; return m; },
  to(m, p) { const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w, (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w, w]; }
};
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
class GL3 {
  constructor(cv, o = {}) {
    const gl = this.gl = cv.getContext('webgl', { alpha: o.alpha !== false, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) throw Error('WebGL is not available');
    this.cv = cv; this.k = Math.min(W.devicePixelRatio || 1, o.max || 2); this.units = 0; this.slow = 0; this.n = 0; gl.enable(gl.DEPTH_TEST); gl.getExtension('OES_standard_derivatives');
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(cv); this.size(); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.dead = true; cv.style.visibility = 'hidden'; });
  }
  size() { const w = Math.max(2, Math.round(this.cv.clientWidth * this.k)), h = Math.max(2, Math.round(this.cv.clientHeight * this.k)); if (w !== this.cv.width || h !== this.cv.height) { this.cv.width = w; this.cv.height = h; this.stale = true; } }
  prog(vs, fs) {
    const gl = this.gl, mk = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; }, p = gl.createProgram();
    gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, 'precision highp float;\n' + fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const u = {}, a = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const f = gl.getActiveUniform(p, i), n = f.name.replace('[0]', ''); u[n] = { l: gl.getUniformLocation(p, f.name), t: f.type }; } for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const f = gl.getActiveAttrib(p, i); a[f.name] = gl.getAttribLocation(p, f.name); }
    return { p, u, a };
  }
  mesh(at, idx) { const gl = this.gl, b = {}; for (const n in at) { const [data, size, type, norm] = at[n]; b[n] = { b: gl.createBuffer(), size, type: type || gl.FLOAT, norm: !!norm }; gl.bindBuffer(gl.ARRAY_BUFFER, b[n].b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); } const i = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); return { b, i, n: idx.length }; }
  tex(img, o = {}) { const gl = this.gl, t = { h: gl.createTexture(), i: 0 }; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.h); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !!o.flip); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.pre); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); const w = img.naturalWidth || img.videoWidth || img.width, h = img.naturalHeight || img.videoHeight || img.height, pot = !(w & (w - 1)) && !(h & (h - 1)) && o.mip; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, o.rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, pot ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (pot) gl.generateMipmap(gl.TEXTURE_2D); t.w = w; t.hh = h; return t; }
  draw(p, m, u = {}) {
    const gl = this.gl; let unit = 0; gl.useProgram(p.p); for (const n in p.a) { const b = m.b[n]; if (!b) continue; gl.bindBuffer(gl.ARRAY_BUFFER, b.b); gl.enableVertexAttribArray(p.a[n]); gl.vertexAttribPointer(p.a[n], b.size, b.type, b.norm, 0, 0); }
    for (const n in u) { const q = p.u[n], v = u[n]; if (!q || v == null) continue; switch (q.t) { case 5126: v.length ? gl.uniform1fv(q.l, v) : gl.uniform1f(q.l, v); break; case 35664: gl.uniform2fv(q.l, v); break; case 35665: gl.uniform3fv(q.l, v); break; case 35666: gl.uniform4fv(q.l, v); break; case 35675: gl.uniformMatrix3fv(q.l, false, v); break; case 35676: gl.uniformMatrix4fv(q.l, false, v); break; case 35678: gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.h); gl.uniform1i(q.l, unit++); break; default: gl.uniform1i(q.l, v); } }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); for (const n in p.a) gl.disableVertexAttribArray(p.a[n]);
  }
  up(t, src) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.h); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); return true; } catch { return false; } }   /* new picture into an old texture, for video */
  begin(dt) { const gl = this.gl; if (dt && ++this.n > 20) { this.slow = lerp(this.slow, dt, .06); if (this.slow > 27 && this.k > .8 && this.n > 70) { this.k *= .82; this.n = 0; this.slow = 0; this.size(); } } gl.viewport(0, 0, this.cv.width, this.cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
  kill() { this.ro.disconnect(); this.dead = true; this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}
App.gl3 = (cv, o) => { try { return new GL3(cv, o); } catch (e) { console.warn('3D skipped:', e.message); return null; } };
/* a shape turned on a lathe: [[radius, height], ...] with soft normals, and hard edges where a point is given twice */
App.lathe = (g, prof, seg = 96) => {
  const n = prof.length, P = [], N = [], T = [], I = [], nn = prof.map((p, i) => { const a = prof[i - 1] && (prof[i - 1][0] !== p[0] || prof[i - 1][1] !== p[1]) ? prof[i - 1] : p, b = prof[i + 1] && (prof[i + 1][0] !== p[0] || prof[i + 1][1] !== p[1]) ? prof[i + 1] : p, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; });
  let L = [0]; for (let i = 1; i < n; i++) L[i] = L[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]);
  for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < n; i++) { P.push(prof[i][0] * c, prof[i][0] * s, prof[i][1]); N.push(nn[i][0] * c, nn[i][0] * s, nn[i][1]); T.push(j / seg, L[i] / L[n - 1]); } }
  for (let j = 0; j < seg; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + n; I.push(a, b, b + 1, a, b + 1, a + 1); }
  return g.mesh({ aP: [new Float32Array(P), 3], aN: [new Float32Array(N), 3], aT: [new Float32Array(T), 2] }, new Uint16Array(I));
};
App.grid = (g, u, v) => { const P = [], I = []; for (let j = 0; j <= v; j++) for (let i = 0; i <= u; i++) P.push(i / u, j / v); for (let j = 0; j < v; j++) for (let i = 0; i < u; i++) { const a = j * (u + 1) + i, b = a + u + 1; I.push(a, a + 1, b + 1, a, b + 1, b); } return g.mesh({ aP: [new Float32Array(P), 2] }, new Uint16Array(I)); };
App.bin = u => fetch(u).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); });

/* ---- open now? Hours are [open, close] in 24 h numbers, several per day if you close in between */
App.openNow = hours => {
  const z = W.BRAND.tz || 'Asia/Kolkata'; let p; try { p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: z, weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).map(x => [x.type, x.value])); } catch { const n = new Date(); p = { weekday: n.toDateString().slice(0, 3), hour: n.getHours(), minute: n.getMinutes() }; }
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], d = days.indexOf(p.weekday), t = +p.hour % 24 + +p.minute / 60, day = i => hours[days[(i + 7) % 7]] || [];
  for (const [a, b] of day(d)) if (t >= a && t < b) return { open: true, until: b, now: t, day: d, soon: b - t < .75 };
  for (const [a] of day(d)) if (t < a) return { open: false, next: a, today: true, now: t, day: d };
  for (let i = 1; i < 8; i++) if (day(d + i).length) return { open: false, next: day(d + i)[0][0], on: days[(d + i) % 7], tomorrow: i === 1, now: t, day: d };
  return { open: false, now: t, day: d };
};
App.clock = h => { h = (h + 24) % 24; const m = Math.round(h % 1 * 60); return `${Math.floor(h) % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`; };
App.openText = s => s.open ? (s.soon ? `Open, closing at ${App.clock(s.until)}` : `Open now, until ${App.clock(s.until)}`) : s.next == null ? 'Closed' : `Closed now, opens ${s.today ? '' : s.tomorrow ? 'tomorrow ' : s.on + ' '}${s.today || s.tomorrow ? 'at ' : ''}${App.clock(s.next)}`;

/* ---- send a request: WhatsApp first, because that is how people book here */
App.request = lines => { const t = lines.filter(Boolean).join('\n'), c = W.BRAND.contact; return { text: t, wa: `https://wa.me/${App.digits(c.whatsapp)}?text=${encodeURIComponent(t)}`, mail: `mailto:${c.email}?subject=${encodeURIComponent(lines[0])}&body=${encodeURIComponent(t)}`, copy: async b => { let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch { const a = D.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; D.body.append(a); a.select(); try { ok = D.execCommand('copy'); } catch { } a.remove(); } if (b) { const o = b.textContent; b.textContent = ok ? 'Copied' : 'Select the text above to copy it'; setTimeout(() => { b.textContent = o; }, 2200); } } }; };
})();
