/* leaf3d.js: a meal served on a banana leaf, on a red-oxide floor, drawn live. One photo, cut into its ten dishes. */
(() => {
'use strict';
const { D, W, env, clamp, lerp, ease, map, loadImg } = App, M = App.m4;
const NS = `float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
uniform vec4 uSun;uniform vec3 uSc;
/* a window with bars, thrown across the floor by the sun. uSun = where it lands, which way it leans, how strong */
float win(vec2 p,float s){p-=uSun.xy;float c=cos(uSun.z),d=sin(uSun.z);p=vec2(c*p.x+d*p.y,-d*p.x+c*p.y);p.x+=p.y*.34;vec2 g=p*vec2(2.9,1.75),i=floor(g),f=fract(g);float b=smoothstep(.05,.05+s,f.x)*(1.-smoothstep(.95-s,.95,f.x))*smoothstep(.04,.04+s,f.y)*(1.-smoothstep(.96-s,.96,f.y));return b*step(abs(i.x+.5),2.1)*step(abs(i.y+.5),1.6)*uSun.w;}`;
/* ---- the floor: oxide red, polished by feet, with a painted border and white powder kolam in the aisles */
const FLV = `attribute vec2 aP;uniform mat4 uV;uniform vec3 uC;varying vec2 w;void main(){w=uC.xy+(aP-.5)*uC.z;gl_Position=uV*vec4(w,0.,1.);}`;
const FLF = `varying vec2 w;${NS}uniform sampler2D tK;uniform float uK,uDim,uFz;uniform vec2 uE;uniform vec3 uFog,uB;
void main(){vec2 p=w;float d=length(p-uE)*uFz;float n=fb(p*1.6),q=ns(p*24.)*.55+ns(p*67.)*.45;vec3 c=mix(uB*vec3(.77,.64,.545),uB*vec3(1.15,1.14,1.04),n);c*=.94+.12*q*smoothstep(9.,2.,d);c*=1.-.22*smoothstep(.55,.72,fb(p*.63+3.7));
 float y=mod(p.y+.09,1.9)-.95;float ln=smoothstep(.011,.007,abs(abs(y)-.335))*.75+smoothstep(.0045,.0025,abs(abs(y)-.372))*.6;c=mix(c,vec3(.11,.035,.03),ln*smoothstep(11.,3.,d));
 vec2 k=vec2(fract(p.x*.5),.5-y/.60);if(k.y>0.&&k.y<1.){vec3 t=texture2D(tK,k).rgb;float a=t.r*step(t.g+.004,uK)*(.80+.35*q);c=mix(c,vec3(.99,.95,.90),min(1.,a)*.90*smoothstep(12.,4.,d));}
 float l=win(p,.12);c*=1.+l*vec3(.40,.44,.40);c+=uSc*l*vec3(.060,.034,.014);float sh=smoothstep(.0,1.,fb(p*vec2(.5,2.4)+1.));c+=vec3(.16,.07,.05)*sh*.35;c*=uDim;c=mix(c,uFog,smoothstep(3.5,15.,d));gl_FragColor=vec4(min(c,vec3(1.)),1.);}`;
/* ---- shadows and dishes are flat cards that lie on the leaf, or hang above it for a moment */
const QV = `attribute vec2 aP;uniform mat4 uV;uniform vec3 uP;uniform vec2 uS;uniform float uA;uniform vec4 uU;varying vec2 u,q,w;void main(){q=aP-.5;float c=cos(uA),s=sin(uA);vec2 r=mat2(c,s,-s,c)*(q*uS);w=uP.xy+r;u=uU.xy+vec2(aP.x,1.-aP.y)*uU.zw;gl_Position=uV*vec4(w,uP.z,1.);}`;
const QF = `varying vec2 u,q,w;uniform sampler2D tA;uniform float uG,uH,uO,uZ;${NS}
void main(){vec4 c=texture2D(tA,u);float a=c.a;if(uG<1.){float d=length(q*2.)*.86+(ns(q*8.+uZ)*.5+ns(q*26.+uZ)*.26-.38)*.55;a*=smoothstep(uG*1.55,uG*1.55-.13,d);}a*=uO;vec3 k=c.rgb;float l=win(w,.12);k*=.93;k+=l*.46*uSc*k*(1.-k*.86);k*=1.+uH*.10;gl_FragColor=vec4(min(k,vec3(1.))*a,a);}`;
const SF = `varying vec2 u,q,w;uniform sampler2D tH;uniform float uO;uniform vec3 uT;void main(){float a=texture2D(tH,u).r*uO;gl_FragColor=vec4(uT*a,a);}`;
/* ---- the leaf: a sheet that unrolls, ripples a little, and folds along its rib */
const LV = `attribute vec2 aP;uniform mat4 uV;uniform float uR,uF,uW;varying vec2 u,w;varying vec3 n;
vec3 at(vec2 a){vec3 p=vec3(a-.5,0.);float e=abs(p.y+.085);p.z=.012*sin(p.x*17.+p.y*4.)*e*e*9.+.010*smoothstep(.22,.46,e);
 /* fold: everything above the rib goes over in an arc */
 if(uF>0.){float t=p.y+.075,r=.020,f=uF*3.02;if(t>0.){float g=min(t/r,f),k=t-r*g;float y=r*sin(g)+k*cos(g),z=r*(1.-cos(g))+k*sin(g);p.z=z+p.z*cos(f);p.y=-.075+y;}}
 /* roll: what has not opened yet stays wound up */
 if(uR<1.){float x=mix(-.56,.62,uR),d=p.x-x;if(d>0.){float R=.050*(1.-.10*min(d/.31,3.)),g=d/R;p.x=x+sin(g)*R;p.z+=R*(1.-cos(g));}}
 return p;}
void main(){vec3 p=at(aP),b=at(aP+vec2(.004,0.)),c=at(aP+vec2(0.,.004));n=normalize(cross(b-p,c-p));u=vec2(aP.x,1.-aP.y);w=p.xy;gl_Position=uV*vec4(p,1.);}`;
const LF = `varying vec2 u,w;varying vec3 n;uniform sampler2D tL;uniform vec3 uEye;uniform float uWet,uFr;uniform vec2 uTl;${NS}
float L(vec2 p){return dot(texture2D(tL,p).rgb,vec3(.3,.59,.11));}
void main(){vec4 t=texture2D(tL,u);if(t.a<.04)discard;vec3 c=t.rgb;float l0=dot(c,vec3(.3,.59,.11));vec3 N=normalize(n);bool bk=N.z<0.;if(bk)N=-N;vec3 G=vec3(l0-L(u+vec2(.0013,0.)),L(u+vec2(0.,.0013))-l0,0.);N=normalize(N+G*1.9);
 if(bk){float v=.5+.5*sin((u.x*150.+abs(u.y-.585)*38.));c=mix(vec3(.50,.62,.27),vec3(.66,.76,.40),smoothstep(.12,.55,l0)*.7+.12*v);c=mix(c,vec3(.80,.86,.58),smoothstep(.020,.010,abs(u.y-.585)));}
 vec3 li=normalize(vec3(-.42+uTl.x*.5,.55+uTl.y*.4,.72));float d=max(dot(N,li),0.);c*=.60+.58*d;vec3 V=normalize(uEye-vec3(w,0.)),H=normalize(li+V);float s=pow(max(dot(N,H),0.),26.)*.20+pow(max(dot(N,H),0.),90.)*.22*uWet;c+=vec3(.95,1.,.86)*s*(bk?.35:1.);float k=win(w,.14);c*=1.+k*.44*uSc;c+=uSc*vec3(.05,.07,.01)*k;gl_FragColor=vec4(min(c,vec3(1.))*t.a,t.a);}`;
/* ---- water: every drop is a small lens over the leaf */
const DV = `attribute vec4 aS;uniform mat4 uV;uniform float uPx;varying vec2 c;varying float r,s;void main(){c=aS.xy;r=aS.z;s=aS.w;gl_Position=uV*vec4(aS.xy,.004,1.);gl_PointSize=r<.0004?0.:2.8*r*uPx/gl_Position.w;}`;
const DF = `varying vec2 c;varying float r,s;uniform sampler2D tL;uniform vec4 uRU;${NS}
void main(){vec2 p=(gl_PointCoord*2.-1.)*1.4;float an=atan(p.y,p.x),e=1.+.09*sin(an*2.+s*6.3)+.06*sin(an*3.+s*21.);float d=length(p)/e;vec2 sp=p-vec2(.17,.24);float sh=(1.-smoothstep(.62,1.10,length(sp)/e))*.55;if(d>1.){gl_FragColor=vec4(0.,.03,0.,1.)*sh;return;}
 float z=sqrt(1.-d*d);vec2 o=(uRU.xy*p.x-uRU.zw*p.y)*r;vec2 uv=vec2(c.x+.5,.5-c.y)+vec2(o.x,-o.y)*(-1.5+1.1*(1.-z));vec3 k=texture2D(tL,uv).rgb;k=k*1.06+.02;float lit=dot(p/e,vec2(.55,.72));k*=.70+.75*smoothstep(-.55,.95,lit);k+=vec3(.20,.26,.10)*smoothstep(.45,1.,lit)*(1.-smoothstep(.90,1.,d));k*=1.-.45*smoothstep(.84,1.,d);
 vec2 g=(p-vec2(-.34,-.42))*vec2(1.,1.25);k+=smoothstep(.27,.13,max(abs(g.x),abs(g.y)))*.95;k+=smoothstep(.10,.03,length(p-vec2(.40,.44)))*.35;float a=1.-smoothstep(.95,1.,d);gl_FragColor=vec4(min(k,vec3(1.))*a,a)+vec4(0.,.03,0.,1.)*sh*(1.-a);}`;
/* ---- steam */
const TF = `varying vec2 u,q,w;uniform float uTm,uO;${NS}uniform vec4 uRU;void main(){vec2 p=vec2(dot(q,uRU.xy),dot(q,uRU.zw))*2.;float r=length(q*2.);vec2 v=p*vec2(2.1,1.15)-vec2(0.,uTm*.42);v.x+=fb(v*1.3+uTm*.1)*1.5;float f=fb(v*1.6+4.);float a=smoothstep(.50,.80,f)*smoothstep(1.,.15,r)*uO;gl_FragColor=vec4(vec3(1.)*a,a);}`;
/* ---- the rest of the row */
const RV = `attribute vec2 aP;attribute vec3 aO;uniform mat4 uV;uniform vec2 uB,uS;uniform vec4 uU;uniform float uN,uZ,uFz;varying vec2 u,w;varying float d,k;uniform vec3 uEye;void main(){float g=clamp(uN-aO.z,0.,1.);g=g*g*(3.-2.*g);k=g;float hd=fract(sin(aO.z*12.9898)*43758.5453);float ra=(hd-.5)*.17,cc=cos(ra),ss=sin(ra);vec2 p=mat2(cc,ss,-ss,cc)*((aP-.5)*uS*mix(.55,1.,g))+vec2(fract(hd*7.)-.5,fract(hd*13.)-.5)*.05;w=aO.xy+p+uB;u=uU.xy+vec2(aP.x,1.-aP.y)*uU.zw;d=length(aO.xy-uEye.xy)*uFz;vec4 v=uV*vec4(w,uZ+(1.-g)*.5,1.);gl_Position=g<=0.?vec4(2.,2.,2.,1.):v;}`;
const RF = `varying vec2 u,w;varying float d,k;uniform sampler2D tA;uniform vec3 uFog;uniform float uDim;${NS}void main(){vec4 c=texture2D(tA,u);float f=smoothstep(3.5,15.,d);vec3 g=c.rgb*.95;g+=win(w,.14)*.42*uSc*g*(1.-g*.8);g*=uDim;g=mix(g,uFog,f);float a=c.a*k;gl_FragColor=vec4(min(g,vec3(1.))*a,a);}`;
const RS = `varying vec2 u,w;varying float d,k;uniform sampler2D tA;void main(){float a=texture2D(tA,u).r*.55*k*(1.-smoothstep(3.5,13.,d));gl_FragColor=vec4(.10*a,.01*a,0.,a);}`;

const KIND = { salt: 'heap', carrot: 'heap', beet: 'heap', kootu: 'wet', appalam: 'drop', vadai1: 'drop', vadai2: 'drop', bowl: 'drop', rice: 'heap', sambar: 'wet' }, ORDER = Object.keys(KIND);
const bounce = x => { if (x < .36) return 1 - Math.pow(1 - x / .36, 0) * 0 - Math.pow(1 - x / .36, 1.7); const a = (x - .36) / .64; return 1 - Math.abs(Math.sin(a * Math.PI * 2)) * .10 * Math.pow(1 - a, 2.2); };
App.table = async (cv, o = {}) => {
  if (env.reduce) return null; const g = App.gl3(cv, { alpha: false, max: env.small ? 2 : 1.75 }); if (!g) return null; const gl = g.gl; let meta, L, A, S, F, K;
  try {
    const [m, l, a, s, f] = await Promise.all([fetch('media/leaf/meta.json').then(r => r.json()), ...['leaf', 'dishes', 'shadow', 'meal'].map(n => loadImg(`media/leaf/${n}.webp`))]); if (g.dead) return null; meta = m;
    L = g.tex(l, { mip: true }); A = g.tex(a, { mip: true }); S = g.tex(s, { mip: true }); F = g.tex(f, { mip: true }); K = g.tex(App.kolamStrip(1024, 512), { mip: true, rep: true });
  } catch (e) { console.warn('Leaf skipped:', e.message); g.kill(); return null; }
  let pF, pQ, pS, pL, pD, pT, pR, pRS; try { pF = g.prog(FLV, FLF); pQ = g.prog(QV, QF); pS = g.prog(QV, SF); pL = g.prog(LV, LF); pD = g.prog(DV, DF); pT = g.prog(QV, TF); pR = g.prog(RV, RF); pRS = g.prog(RV, RS); } catch (e) { console.warn('Leaf skipped:', e.message); g.kill(); return null; }
  const quad = App.grid(g, 1, 1), sheet = App.grid(g, 150, 60);
  /* places in the hall, nearest first, so the row can fill up in order */
  const seats = []; for (let j = -2; j <= 5; j++) for (let i = -16; i <= 16; i++) if (i || j) seats.push([i * 1.14, j * 1.9, Math.hypot(i, j * 2.2)]); seats.sort((a, b) => a[2] - b[2]); const row = (() => { const P = [], O = [], I = []; seats.forEach((s, n) => { for (const c of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push(...c); O.push(s[0], s[1], n); } const b = n * 4; I.push(b, b + 1, b + 2, b, b + 2, b + 3); }); return g.mesh({ aP: [new Float32Array(P), 2], aO: [new Float32Array(O), 3] }, new Uint16Array(I)); })();
  /* drops */
  const nD = env.small ? 120 : 190, dr = Array.from({ length: nD }, (_, i) => { const r = .0032 + Math.pow(Math.random(), 3.2) * .0165; return { x: (Math.random() - .5) * .84, y: -.075 + (Math.random() - .5) * .62, r, vx: 0, vy: 0, s: Math.random(), at: i / nD, k: 0 }; }), dA = new Float32Array(nD * 4), dm = g.mesh({ aS: [dA, 4] }, new Uint16Array([...Array(nD).keys()]));
  let t = 0; const base = App.rgb(getComputedStyle(D.documentElement).getPropertyValue('--bg').trim() || '#8E2B1D'), st = { x: 0, y: -.08, h: .62, roll: env.small ? Math.PI / 2 : 0, pitch: 0, open: 0, fold: 0, wet: 0, gone: 0, row: 0, kolam: 1, dim: 1, sun: [-.1, .1, .5, .8], sc: [1, .93, .78], serve: {}, steam: 0, haze: 1, base, fog: base.map((v, i) => v * [.54, .43, .40][i]), ...o.st }, q = {}, c = { ...st }; ORDER.forEach(n => { q[n] = st.serve[n] ? 1 : 0; }); let V, eye, R = [1, 0, 0, 1], px = 1; const sh = [.012, -.016];
  const card = (n, z = 0, s = 1, a = 0) => { const m = meta[n]; return { uV: V, uP: [m.p[0], m.p[1], z], uS: [m.s[0] * s, m.s[1] * s], uA: a, uU: m.u }; };
  const api = {
    g, st, meta, q, seats: seats.length + 1,
    /* where a point of the leaf is on the screen */
    at(x, y, z = 0) { const v = M.to(V, [x, y, z]); return [(v[0] * .5 + .5) * cv.clientWidth, (.5 - v[1] * .5) * cv.clientHeight]; },
    /* a finger on the screen, in leaf units */
    under(X, Y) { const w = cv.clientWidth, h = cv.clientHeight, k = c.h / h, a = (X - w / 2) * k, b = (h / 2 - Y) * k; return [c.x + R[0] * a + R[2] * b, c.y + R[1] * a + R[3] * b]; },
    push(x, y, f = 1) { for (const d of dr) { const dx = d.x - x, dy = d.y - y, l = Math.hypot(dx, dy); if (l < .055) { const k = (1 - l / .055) * .55 * f; d.vx += dx / (l || 1) * k; d.vy += dy / (l || 1) * k; } } },
    frame(dt) {
      if (g.dead) return; dt = Math.min(dt, 50); const s = dt / 1000; t += s; const w = cv.clientWidth, h = cv.clientHeight, f = .52, a = w / Math.max(1, h); Object.assign(c, { x: st.x, y: st.y, h: st.h, roll: st.roll, pitch: st.pitch });
      const dist = c.h / 2 / Math.tan(f / 2), up = [-Math.sin(c.roll), Math.cos(c.roll), 0], ri = [up[1], -up[0], 0], pt = c.pitch + App.tilt.y * .045, sd = App.tilt.x * .055; R = [ri[0], ri[1], up[0], up[1]]; eye = [0, 1, 2].map(i => [c.x, c.y, 0][i] + dist * ((i === 2 ? Math.cos(pt) : 0) - Math.sin(pt) * up[i] + sd * ri[i])); const P = M.persp(f, a, .04, 90); if (st.shift) { P[8] = -st.shift[0]; P[9] = -st.shift[1]; } V = M.mul(P, M.look(eye, [c.x, c.y, 0], up)); px = cv.height / 2 / Math.tan(f / 2);
      g.begin(dt); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const sun = { uSun: st.sun, uSc: st.sc };
      g.draw(pF, quad, { uV: V, uC: [c.x, c.y, 46], uE: [eye[0], eye[1]], uK: st.kolam, uDim: st.dim, uFog: st.fog, uB: st.base, uFz: st.haze, tK: K, ...sun });
      if (st.row > .01) { const n = Math.min(seats.length, st.row), H = meta.leaf; g.draw(pRS, row, { uV: V, uB: [sh[0] * 1.6, sh[1] * 1.6], uS: H.g, uU: H.h, uN: n, uZ: 0, uFz: st.haze, uEye: eye, tA: S }); g.draw(pR, row, { uV: V, uB: [0, 0], uS: [1, 1], uU: [0, 0, 1, 1], uN: n, uZ: .001, uFz: st.haze, uEye: eye, uFog: st.fog, uDim: st.dim, tA: F, ...sun }); }
      if (st.open > .002) {
        const H = meta.leaf, op = clamp(st.open); if (st.fold < .02 && op > .98) g.draw(pS, quad, { uV: V, uP: [sh[0] * 1.5, sh[1] * 1.5, 0], uS: H.g, uA: 0, uU: H.h, uO: .60, uT: [.10, .01, 0], tH: S }); else if (op <= .98) { const x = lerp(-.56, .62, op), k = x + .5; if (k > .02) g.draw(pS, quad, { uV: V, uP: [-.5 + k / 2 + sh[0], sh[1] * 1.5, 0], uS: [k * H.g[0], H.g[1]], uA: 0, uU: [H.h[0], H.h[1], H.h[2] * clamp(k), H.h[3]], uO: .6, uT: [.10, .01, 0], tH: S }); } else g.draw(pS, quad, { uV: V, uP: [sh[0] * 1.5, lerp(0, -.27, clamp(st.fold * 1.6)) + sh[1] * 2, 0], uS: [H.g[0], H.g[1] * lerp(1, .56, clamp(st.fold * 1.6))], uA: 0, uU: H.h, uO: .6, uT: [.10, .01, 0], tH: S });
        gl.enable(gl.DEPTH_TEST); g.draw(pL, sheet, { uV: V, uR: op, uF: st.fold, uW: t, uEye: eye, uWet: st.wet, uFr: 1, uTl: [App.tilt.x, App.tilt.y], tL: L, ...sun }); gl.disable(gl.DEPTH_TEST);
      }
      /* water */
      if (st.wet > .01) {
        const B = pD.a.aS; dr.forEach((d, i) => { const on = st.wet > d.at && (st.gone < .01 || st.gone < .02 + (Math.min(d.x, .44) + .5) * .9) ? 1 : 0; d.k = lerp(d.k, on, 1 - Math.pow(on ? .0004 : .012, s)); if (st.gone > .01 && !on) d.vx += 1.6 * s; const big = d.r > .009 ? 1 : .35; d.vx += (R[0] * App.tilt.x - R[2] * App.tilt.y) * .020 * big * s; d.vy += (R[1] * App.tilt.x - R[3] * App.tilt.y) * .020 * big * s; const fr = Math.pow(.03, s); d.vx *= fr; d.vy *= fr; d.x += d.vx * s; d.y += d.vy * s; dA.set([d.x, d.y, d.r * d.k * (1 + clamp(Math.hypot(d.vx, d.vy) * 3, 0, .4)), d.s], i * 4); });
        const pr = pD; gl.useProgram(pr.p); gl.bindBuffer(gl.ARRAY_BUFFER, dm.b.aS.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dA); gl.enableVertexAttribArray(B); gl.vertexAttribPointer(B, 4, gl.FLOAT, false, 0, 0); gl.uniformMatrix4fv(pr.u.uV.l, false, V); gl.uniform1f(pr.u.uPx.l, px); gl.uniform4fv(pr.u.uRU.l, R); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, L.h); gl.uniform1i(pr.u.tL.l, 0); gl.drawArrays(gl.POINTS, 0, nD); gl.disableVertexAttribArray(B);
      }
      /* the meal */
      for (const n of ORDER) {
        const on = st.serve[n] ? 1 : 0, kd = KIND[n]; q[n] = clamp(q[n] + (on ? s / (kd === 'drop' ? .85 : n === 'rice' ? 1.25 : .9) : -s / .3)); const v = q[n]; if (v <= 0) continue; const m = meta[n]; let z = 0, sc = 1, an = 0, gr = 1, al = 1;
        if (kd === 'drop') { const b = bounce(v); z = (1 - b) * .55; sc = 1; an = (1 - ease(0, .45, v)) * (n === 'vadai2' ? -.9 : .6); al = clamp(v * 9); } else { gr = Math.pow(ease(0, 1, v), .62); if (gr > .985) gr = 1; sc = lerp(.90, 1, 1 - Math.pow(1 - v, 3)) + Math.sin(v * Math.PI) * .035; }
        const soak = n === 'sambar', so = kd === 'drop' ? .62 * clamp(1 - z * 1.7) * al : (soak ? .42 : .50) * gr; g.draw(pS, quad, { uV: V, uP: [m.p[0] + sh[0] * (.7 + z * 7), m.p[1] + sh[1] * (.7 + z * 7), 0], uS: [m.s[0] * m.g[0] * sc * (1 + z * .5), m.s[1] * m.g[1] * sc * (1 + z * .5)], uA: an, uU: m.h, uO: so * (gr < 1 ? gr : 1), uT: soak ? [.26, .11, .01] : [.02, .035, 0], tH: S });
        g.draw(pQ, quad, { ...card(n, z, sc, an), uG: gr, uH: z, uO: al, uZ: m.p[0] * 40, tA: A, ...sun });
      }
      const he = q.rice * st.steam; if (he > .02) g.draw(pT, quad, { uV: V, uP: [meta.rice.p[0], meta.rice.p[1], .06], uS: [.72, .72], uA: 0, uU: [0, 0, 1, 1], uTm: t, uO: .34 * he, uRU: R });
      api.each?.(api);
    }
  };
  App.off?.push(() => g.kill()); return api;
};

/* ---- kolam: one line that loops round every dot and comes home. Doors between neighbouring dots are opened at random, but mirrored, so it always looks meant. */
App.kolam = (nx, ny, seed = 1, open = .62) => {
  let s = (seed * 7919 + 13) % 2147483647; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, E = {}, key = (x, y, d) => `${x},${y},${d}`, set = (x, y, d, v) => { E[key(x, y, d)] = v; };
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) for (const d of [0, 1]) { const X = Math.min(x, nx - 1 - x - (d === 0 ? 1 : 0)), Y = Math.min(y, ny - 1 - y - (d === 1 ? 1 : 0)), k = 'r' + key(X, Y, d); if (!(k in E)) E[k] = rnd() < open; const inside = d === 0 ? x < nx - 1 : y < ny - 1; set(x, y, d, inside && E[k]); }
  const V = [[1, 0], [0, 1], [-1, 0], [0, -1]], door = (x, y, d) => d === 0 ? E[key(x, y, 0)] : d === 1 ? E[key(x, y, 1)] : d === 2 ? x > 0 && E[key(x - 1, y, 0)] : y > 0 && E[key(x, y - 1, 1)], seen = new Set(), loops = [], r = .33, q = Math.SQRT1_2;
  const node = (x, y, d, cw) => { const v = V[d], p = [-v[1], v[0]], o = door(x, y, d); return o ? { x: x + v[0] * .5, y: y + v[1] * .5, tx: (v[0] + (cw ? -p[0] : p[0])) * q, ty: (v[1] + (cw ? -p[1] : p[1])) * q } : { x: x + v[0] * r, y: y + v[1] * r, tx: cw ? -p[0] : p[0], ty: cw ? -p[1] : p[1] }; };
  const enter = (x, y, d, cw) => { const v = V[d], p = [-v[1], v[0]]; return { x: x + v[0] * .5, y: y + v[1] * .5, tx: (-v[0] + (cw ? -p[0] : p[0])) * q, ty: (-v[1] + (cw ? -p[1] : p[1])) * q }; };
  for (let Y = 0; Y < ny; Y++) for (let X = 0; X < nx; X++) for (let D0 = 0; D0 < 4; D0++) {
    if (seen.has(`${X},${Y},${D0}`)) continue; let x = X, y = Y, d = D0, cw = false, a = door(x, y, d) ? enter(x, y, d, false) : node(x, y, d, false), g = 0; const path = [];
    /* an arc is named by the side it starts from when you go anticlockwise */
    while (g++ < 4000) { const arc = cw ? (d + 3) % 4 : d, id = `${x},${y},${arc}`; if (seen.has(id)) break; seen.add(id); const to = cw ? (d + 3) % 4 : (d + 1) % 4, b = node(x, y, to, cw); path.push([a, b]); if (door(x, y, to)) { x += V[to][0]; y += V[to][1]; d = (to + 2) % 4; cw = !cw; a = b; } else { d = to; a = b; } }
    if (path.length) loops.push(path);
  }
  const k = .30, bez = L => L.map(([a, b]) => { const l = Math.hypot(b.x - a.x, b.y - a.y) * .56 + .03; return [a.x, a.y, a.x + a.tx * l, a.y + a.ty * l, b.x - b.tx * l, b.y - b.ty * l, b.x, b.y]; }); const curves = loops.map(bez).sort((a, b) => b.length - a.length);
  return { nx, ny, loops: curves, path: curves.map(L => 'M' + (L[0][0] * 100).toFixed(1) + ' ' + (L[0][1] * 100).toFixed(1) + L.map(c => `C${c.slice(2).map(v => (v * 100).toFixed(1)).join(' ')}`).join('') + 'Z') };   /* a hundred units to a dot: browsers measure tiny curves badly */
};
/* of many possible kolams, the one with the fewest lines. One is best */
App.kolamBest = (nx, ny, seed = 1, tries = 46) => { let b; for (let i = 0; i < tries; i++) { const K = App.kolam(nx, ny, seed + i * 3, .60 + (i % 5) * .05), n = K.loops.length + K.loops.filter(l => l.length < 5).length * 3; if (!b || n < b.n) { b = K; b.n = n; } if (n === 1) break; } return b; };
/* the border on the floor: white powder, and in the green channel the order in which it was poured */
App.kolamStrip = (w, h) => {
  const c = D.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.lineCap = x.lineJoin = 'round'; const n = 2, cw = w / n;
  for (let i = 0; i < n; i++) { const K = App.kolamBest(7, 5, i ? 23 : 8), s = Math.min(cw / 7.6, h / 5.6), ox = i * cw + cw / 2 - 3 * s, oy = h / 2 - 2 * s; let tot = K.loops.reduce((a, l) => a + l.length, 0), k = 0; for (const L of K.loops) for (const b of L) { const o = Math.round((i + k++ / tot) / n * 245) + 4; for (let j = 0; j < 3; j++) { x.strokeStyle = `rgba(255,${o},0,${j ? .55 : 1})`; x.lineWidth = s * (j ? .13 : .085); const e = () => (Math.random() - .5) * s * .03; x.beginPath(); x.moveTo(ox + b[0] * s, oy + b[1] * s); x.bezierCurveTo(ox + b[2] * s + e(), oy + b[3] * s + e(), ox + b[4] * s + e(), oy + b[5] * s + e(), ox + b[6] * s, oy + b[7] * s); x.stroke(); } }
    for (let a = 0; a < 7; a++) for (let b = 0; b < 5; b++) { x.fillStyle = `rgb(255,${Math.round(i / n * 245) + 2},0)`; x.beginPath(); x.arc(ox + a * s, oy + b * s, s * .085, 0, 7); x.fill(); } }
  return c;
};
})();
