import createFluid from '../../lib/createFluid'
import { createDisposer } from '../../lib/dom'

/* Projects engine: the liquid-ink circle that opens into a collage of six WebGL cards. `sec` = section wrapper. */
export default function initProjects(sec, projects) {
const disp = createDisposer()
const $ = (id) => sec.querySelector('#' + id)

  const PROJECTS = projects.map(p => ({ n:p.title, s:p.img }));

/* Collage layouts. Units: 1 = the circle's radius, circle centre = (0,0).
   [centreX, centreY, width, aspect (w/h), tilt in degrees]
   A few cards overlap the circle edge on purpose, so they tuck behind it. */
const LANDSCAPE = [
  [-2.80, -0.78, 2.35, 1.72, -8],
  [ 0.00, -1.10, 2.35, 1.72,  2],
  [ 2.80, -0.78, 2.35, 1.72,  8],
  [ 2.80,  0.45, 2.35, 1.72, -8],
  [ 0.00,  1.10, 2.35, 1.72, -2],
  [-2.80,  0.45, 2.35, 1.72,  8]
];
const PORTRAIT = [
  [-0.92, -3.05, 2.20, 1.58, -5],
  [ 0.92, -2.20, 2.20, 1.58,  5],
  [-0.96, -0.82, 2.15, 1.58,  5],
  [ 0.96,  0.55, 2.15, 1.58, -5],
  [-0.92,  2.10, 2.20, 1.58, -5],
  [ 0.92,  3.05, 2.20, 1.58,  5]
];
const TILT = 1;   /* preserve the slight collage tilts */

const PAL = [
  ['#efe9dd','#1f3a5f','#e4572e'],
  ['#101010','#f2efe8','#ff5a36'],
  ['#cfe3d4','#2e5e4e','#f3d27a'],
  ['#f3d9d0','#7a2e3a','#2b2b2b'],
  ['#dde3f0','#2a3dc4','#f2b134'],
  ['#f1f1ee','#2d2d2d','#8ab6a9']
];

/* generated artwork on a square canvas, so any card shape can crop it safely */
function makeArt(i){
  const S = 1000;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const x = c.getContext('2d');
  const [bg, fg, ac] = PAL[i];
  x.fillStyle = bg; x.fillRect(0,0,S,S);
  const kind = i % 4;
  if(kind === 0){
    x.fillStyle = fg; x.beginPath(); x.arc(560,500,300,0,Math.PI*2); x.fill();
    x.strokeStyle = ac; x.lineWidth = 4;
    for(let r=340;r<800;r+=38){ x.beginPath(); x.arc(560,500,r,0,Math.PI*2); x.stroke(); }
    x.fillStyle = ac; x.beginPath(); x.arc(300,330,64,0,Math.PI*2); x.fill();
  } else if(kind === 1){
    for(let k=0;k<12;k++){
      x.fillStyle = k%3===0 ? ac : fg;
      const h = 260 + ((k*97)%520);
      x.fillRect(70 + k*76, S-h, 46, h);
    }
  } else if(kind === 2){
    for(let r=0;r<8;r++) for(let q=0;q<8;q++){
      const hit = (r*q)%7===3;
      x.fillStyle = hit ? ac : fg;
      x.globalAlpha = hit ? 1 : .14 + ((r+q)%4)*.14;
      x.fillRect(28 + q*118, 28 + r*118, 100, 100);
    }
    x.globalAlpha = 1;
  } else {
    x.fillStyle = fg;
    x.beginPath(); x.moveTo(0,S); x.lineTo(0,320); x.lineTo(S,S); x.closePath(); x.fill();
    x.strokeStyle = ac; x.lineWidth = 18;
    x.beginPath(); x.arc(700,340,170,Math.PI*.1,Math.PI*1.4); x.stroke();
  }
  return c;
}

const VERT = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FRAG = `
precision mediump float;
varying vec2 v;
uniform sampler2D t;
uniform vec2 m;
uniform vec2 vel;
uniform vec2 cp;
uniform vec2 cov;
uniform float h;
uniform float time;
uniform float ct;
uniform float asp;
void main(){
  vec2 uv = v;
  vec2 A = vec2(asp, 1.);

  /* pointer-following liquid ripple */
  vec2 q = (uv - m) * A;
  float d = length(q);
  float rip = sin(d*38. - time*5.) * exp(-d*4.5) * h * .02;
  uv += normalize(q + 1e-5) / A * rip;

  /* gentle liquid wobble */
  uv += h * .010 * vec2(sin(uv.y*16. + time*1.8), cos(uv.x*16. + time*1.5));

  /* click shockwave */
  float age = time - ct;
  float rr = age * .75;
  vec2 cq = (uv - cp) * A;
  float cd = length(cq);
  float w = sin((cd - rr)*60.) * exp(-abs(cd - rr)*14.) * exp(-age*1.8) * step(0., age) * .035;
  uv += normalize(cq + 1e-5) / A * w;

  /* subtle zoom while hovered */
  uv = (uv - .5) / (1. + h*.07) + .5;

  /* original liquid-glass cursor lens from the first version */
  float R = .22;
  vec2 lq = (uv - m) * A;
  float f = length(lq) / R;
  float inside = (1. - smoothstep(.9, 1., f)) * h;
  float k = mix(1., .5 + .5*f*f, inside);
  vec2 off = uv - m;
  vec2 luv = m + off * k;
  float rim = smoothstep(.84, .96, f) * (1. - smoothstep(.96, 1., f)) * h;
  vec2 ca = off * .05 * inside * f;

  /* retain the new velocity-based RGB split inside the lens */
  vec2 sp = vel * .035 * h;
  vec2 sampleR = (luv + ca + sp - .5) * cov + .5;
  vec2 sampleG = (luv - .5) * cov + .5;
  vec2 sampleB = (luv - ca - sp - .5) * cov + .5;
  vec4 c;
  c.r = texture2D(t, sampleR).r;
  c.g = texture2D(t, sampleG).g;
  c.b = texture2D(t, sampleB).b;
  c.a = 1.;
  c.rgb += rim * .35 + inside * .04 + h * .12 * exp(-d*6.);
  gl_FragColor = c;
}`;

const stage = $('projStage');
const circle = $('circle');
const cards = [];

/* ---------- ink: the hero's liquid follows the cursor ---------- */
/* phones/tablets: no cursor, so no cursor ink and no per-card WebGL. Seven live GPU contexts plus full-size photo textures is what crashed mobile Chrome. */
const coarse = matchMedia('(pointer:coarse)').matches;
const fluid = coarse ? null : createFluid();
if(fluid){ stage.insertBefore(fluid.canvas, stage.firstChild); }
disp.add(() => { if(fluid) fluid.dispose(); });
const C = {x:0, y:0, tx:0, ty:0, ink:0};
let inkOn = false, lastMove = 0, lastCx = 0, lastCy = 0, lastLive = 0, lastT = performance.now();
disp.on(window, 'pointermove', e=>{
  if(e.pointerType === 'touch') return;
  lastMove = performance.now();
  const sr = stage.getBoundingClientRect(), px = e.clientX - sr.left, py = e.clientY - sr.top;
  if(!inkOn){ inkOn = true; C.x = C.tx = lastCx = px; C.y = C.ty = lastCy = py; }
  C.tx = px; C.ty = py;
}, {passive:true});
disp.on(document.documentElement, 'pointerleave', ()=>{ inkOn = false; });
disp.on(window, 'resize', ()=>{ if(fluid) fluid.resize(); });
function inkTick(now){
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  if(!fluid) return;
  if(inkOn && now - lastMove > 1600) inkOn = false;
  C.ink += ((inkOn ? 1 : 0) - C.ink) * (1 - Math.pow(inkOn ? .001 : .01, dt));
  const ease = 1 - Math.pow(.0015, dt);
  C.x += (C.tx - C.x) * ease; C.y += (C.ty - C.y) * ease;
  const dx = C.x - lastCx, dy = C.y - lastCy; lastCx = C.x; lastCy = C.y;
  const w = innerWidth, h = innerHeight, asp = w / h;
  const hx = C.x / w, hy = 1 - C.y / h, live = C.ink > .04;
  if(live) lastLive = now;
  if(live || now - lastLive < 2600){
    if(live){
      const rUV = Math.min(84, Math.max(36, Math.min(w, h) * .075)) / h * fluid.params.headR, rad = rUV * rUV / 1.15;
      let fx = dx / w, fy = -dy / h;
      if(asp > 1) fy /= asp; else fx *= asp;
      fluid.splat(hx, hy, fx * fluid.params.force, fy * fluid.params.force, 1.7 * C.ink, rad, rad * fluid.params.velR);
    }
    fluid.step(Math.min(dt, 1/30), {head:[hx, hy], active:live, resting:!inkOn});
    fluid.render(false);
  }
}


function compile(gl, type, src){
  const s = gl.createShader(type);
  gl.shaderSource(s, src); gl.compileShader(s);
  return s;
}

const downscale = (im, max = 1024)=>{
  const k = Math.min(1, max/Math.max(im.naturalWidth, im.naturalHeight)); if(k === 1) return im;
  const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth*k); c.height = Math.round(im.naturalHeight*k);
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c;
};
const cardEls = [...stage.querySelectorAll('.card')];
PROJECTS.forEach((p,i)=>{
  const el = cardEls[i];
  const cv = el.querySelector('canvas');
  const art = makeArt(i);
  const gl = coarse ? null : cv.getContext('webgl', {antialias:false});
  const card = {el, cv, gl, art, h:0, ht:0, mx:.5, my:.5, tx:.5, ty:.5, vx:0, vy:0, ct:-100, cpx:.5, cpy:.5, ta:1, dirty:true};

  if(!gl){
    /* plain 2D canvas: the photo, drawn once at a sensible size, cropped by the card with object-fit */
    cv.width = 1000; cv.height = 1000; cv.style.objectFit = 'cover';
    cv.getContext('2d').drawImage(art,0,0);
    const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = ()=>{
      const k = Math.min(1, 1000/Math.max(im.naturalWidth, im.naturalHeight));
      cv.width = Math.round(im.naturalWidth*k); cv.height = Math.round(im.naturalHeight*k);
      cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
    };
    im.src = `${p.s}`;
    cards.push(card);
    return;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog); gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);

  card.prog = prog; card.u = {};
  ['m','vel','cp','cov','h','time','ct','asp','t'].forEach(n=> card.u[n] = gl.getUniformLocation(prog, n));
  gl.uniform1i(card.u.t, 0);

  /* try a real photo, keep the generated art if the host blocks it */
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = ()=>{
    try{
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, downscale(img));   /* big photos would otherwise sit in GPU memory at full size */
      card.ta = img.naturalWidth / img.naturalHeight;
      card.dirty = true;
    }catch(e){ /* generated artwork stays */ }
  };
  img.src = `${p.s}`;

  const uvOf = e=>{
    const b = cv.getBoundingClientRect();
    return [(e.clientX - b.left)/b.width, 1 - (e.clientY - b.top)/b.height];
  };
  disp.on(el, 'pointerenter', e=>{ const [x,y] = uvOf(e); card.tx = card.mx = x; card.ty = card.my = y; card.ht = 1; });
  disp.on(el, 'pointermove', e=>{ const [x,y] = uvOf(e); card.tx = x; card.ty = y; card.ht = 1; });
  disp.on(el, 'pointerleave', ()=>{ card.ht = 0; });
  disp.on(el, 'pointerdown', e=>{
    const [x,y] = uvOf(e);
    card.cpx = x; card.cpy = y; card.ct = performance.now()/1000;
    card.tx = x; card.ty = y; card.ht = 1;
  });
  disp.on(el, 'pointerup', e=>{ if(e.pointerType !== 'mouse') setTimeout(()=> card.ht = 0, 700); });

  cards.push(card);
});

/* --- layout: scale the whole collage so it always fits, circle stays centred --- */
let U = 100, isOpen = false;

function fit(c){
  if(!c.gl) return;
  const d = Math.min(devicePixelRatio || 1, 2);
  c.cv.width = Math.max(2, Math.round(c.el.offsetWidth * d));
  c.cv.height = Math.max(2, Math.round(c.el.offsetHeight * d));
  c.dirty = true;
}

function layout(){
  const W = stage.clientWidth, H = stage.clientHeight;
  const L = (W / H < .95) ? PORTRAIT : LANDSCAPE;

  let maxX = 1, maxY = 1;
  L.forEach(([cx,cy,w,ar])=>{
    maxX = Math.max(maxX, Math.abs(cx) + w/2);
    maxY = Math.max(maxY, Math.abs(cy) + (w/ar)/2);
  });
  const m = 18;
  U = Math.min((W/2 - m) / maxX, (H/2 - m) / maxY);

  cards.forEach((c,i)=>{
    const [cx,cy,w,ar,tilt] = L[i];
    const pw = w*U, ph = (w/ar)*U;
    const px = W/2 + cx*U, py = H/2 + cy*U;
    c.el.style.width = pw + 'px';
    c.el.style.height = ph + 'px';
    c.el.style.left = (px - pw/2) + 'px';
    c.el.style.top = (py - ph/2) + 'px';
    c.el.style.setProperty('--tx', (-cx*U*.55) + 'px');
    c.el.style.setProperty('--ty', (-cy*U*.55) + 'px');
    c.el.style.setProperty('--rot', (tilt*TILT) + 'deg');
  });
  applyCircle();
  cards.forEach(fit);
}
function applyCircle(){
  const W = stage.clientWidth, H = stage.clientHeight;
  const closed = Math.min(W,H) * .72;
  stage.style.setProperty('--cd', (isOpen ? U*2 : closed) * 1.08 + 'px');
}
layout();
disp.on(window, 'resize', layout);

/* liquid ink circle: it ripples on open, and when the cursor leaves it is pulled out like taffy, pinches off a droplet, then flows back */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ptr = {x:-1e5, y:-1e5};
disp.on(window, 'pointermove', e=>{ if(e.pointerType !== 'touch'){ ptr.x = e.clientX; ptr.y = e.clientY; } }, {passive:true});
disp.on(document.documentElement, 'pointerleave', ()=>{ ptr.x = ptr.y = -1e5; });
const blobG = $('blobG'), bodyP = $('bodyP'), SVGNS = 'http://www.w3.org/2000/svg';
let pulseAt = -10, H = 0, Hv = 0, engaged = false, wasInside = false, cool = 0, lastW = performance.now(), gooOn = false;
const drops = [], EDGE_N = 160;
function spawnDrop(cx, cy, R, ang, size){
  const el = document.createElementNS(SVGNS, 'circle');
  blobG.appendChild(el);
  const rr = R * (.075 + .085 * size);
  drops.push({el, r:rr, x:cx + Math.cos(ang)*(R + H*.9), y:cy + Math.sin(ang)*(R + H*.9), vx:Math.cos(ang)*R*1.6, vy:Math.sin(ang)*R*1.6, life:0});
}
function wave(now){
  const t = now/1000, dt = Math.min(.05, (now - lastW)/1000); lastW = now;
  const b = circle.getBoundingClientRect();
  const cx = b.left + b.width/2, cy = b.top + b.height/2, R = b.width * .454;
  const dx = ptr.x - cx, dy = ptr.y - cy, pd = Math.hypot(dx, dy), pa = Math.atan2(dy, dx), valid = ptr.x > -1e4;
  const age = t - pulseAt, pulse = reduceMotion ? 0 : Math.exp(-age*1.5), k = reduceMotion ? 0 : 1 + pulse*1.6;

  if(!reduceMotion){
    /* leaving the circle starts the pull; coming back in cancels it */
    if(!valid){ engaged = false; wasInside = false; }
    else if(pd < R*1.02){ engaged = false; wasInside = true; }
    else if(wasInside){ engaged = true; wasInside = false; }
    const Ht = (engaged && pd < R*1.65) ? Math.min(R*.62, Math.max(0, (pd - R)*.8)) : 0;
    Hv += ((Ht - H)*190 - Hv*13) * dt; H += Hv*dt;
    if(H < -R*.08){ H = -R*.08; Hv = 0; }
    cool -= dt;
    if(engaged && pd >= R*1.65){                               /* stretched too far: the tip pinches off */
      if(cool <= 0){ spawnDrop(cx, cy, R, pa, Math.min(1, Math.max(.4, H/(R*.4)))); cool = .9; Hv -= R*2.4; }
      engaged = false;
    }
    for(let i = drops.length - 1; i >= 0; i--){
      const d = drops[i]; d.life += dt;
      let ax, ay;
      if(d.life < .5 && valid){ const m = Math.min(pd, R*1.9); ax = (cx + Math.cos(pa)*m - d.x)*30; ay = (cy + Math.sin(pa)*m - d.y)*30; }   /* follows the cursor for a moment */
      else { ax = (cx - d.x)*22; ay = (cy - d.y)*22; }                                                                                        /* then flows home */
      d.vx += (ax - d.vx*7)*dt; d.vy += (ay - d.vy*7)*dt; d.x += d.vx*dt; d.y += d.vy*dt;
      if(d.life > .5 && Math.hypot(d.x - cx, d.y - cy) < R*.92) d.r *= 1 - Math.min(1, 6*dt);   /* absorbed back into the body */
      if(d.r < 1.5 || d.life > 4){ d.el.remove(); drops.splice(i, 1); continue; }
      d.el.setAttribute('cx', d.x.toFixed(1)); d.el.setAttribute('cy', d.y.toFixed(1)); d.el.setAttribute('r', d.r.toFixed(1));
    }
  }

  /* body outline: living waves + the pulled tongue (it gets narrower as it stretches) */
  const sigma = .5 / (1 + Math.max(0, H)/R*2.2);
  let d = '';
  for(let i = 0; i < EDGE_N; i++){
    const a = i / EDGE_N * Math.PI * 2;
    const w = Math.sin(a*3 + t*.9) + .7*Math.sin(a*5 - t*1.25 + 1.7) + .45*Math.sin(a*8 + t*1.8 + .6) + .25*Math.sin(a*13 - t*2.5);
    const da = Math.atan2(Math.sin(a - pa), Math.cos(a - pa));
    const r = R*(1 + w*.0132*k) + pulse*R*.048*Math.sin(a*6 - age*12) + H*Math.exp(-(da*da)/(sigma*sigma));
    d += (i ? 'L' : 'M') + (cx + r*Math.cos(a)).toFixed(1) + ' ' + (cy + r*Math.sin(a)).toFixed(1);
  }
  bodyP.setAttribute('d', d + 'Z');
  const goo = drops.length > 0 || Math.abs(H) > 2;               /* the gooey merge is only needed while something is stretching */
  if(goo !== gooOn){ gooOn = goo; if(goo) blobG.setAttribute('filter', 'url(#goo)'); else blobG.removeAttribute('filter'); }
}

function frame(now){
  inkTick(now);
  wave(now);
  const time = now/1000;
  cards.forEach(c=>{
    if(!c.gl) return;
    c.h += (c.ht - c.h) * .09;
    const prevX = c.mx, prevY = c.my;
    c.mx += (c.tx - c.mx) * .15;
    c.my += (c.ty - c.my) * .15;
    c.vx += ((c.mx - prevX) * 6 - c.vx) * .2;
    c.vy += ((c.my - prevY) * 6 - c.vy) * .2;
    const waving = (time - c.ct) < 2.6;
    if(!(c.h > .002 || Math.abs(c.ht - c.h) > .002 || Math.abs(c.vx) > .002 || Math.abs(c.vy) > .002 || waving || c.dirty)) return;
    c.dirty = false;

    const gl = c.gl;
    const ca = c.cv.width / c.cv.height;
    const cov = ca > c.ta ? [1, c.ta/ca] : [ca/c.ta, 1];
    gl.viewport(0, 0, c.cv.width, c.cv.height);
    gl.useProgram(c.prog);
    gl.uniform2f(c.u.m, c.mx, c.my);
    gl.uniform2f(c.u.vel, c.vx, c.vy);
    gl.uniform2f(c.u.cp, c.cpx, c.cpy);
    gl.uniform2f(c.u.cov, cov[0], cov[1]);
    gl.uniform1f(c.u.h, c.h);
    gl.uniform1f(c.u.time, time);
    gl.uniform1f(c.u.ct, c.ct);
    gl.uniform1f(c.u.asp, ca);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  });
}
disp.loop(frame);

disp.add(() => {
  drops.forEach(dr => dr.el.remove()); drops.length = 0;
  stage.classList.remove('open');
  cards.forEach(c => {                       /* free the GPU context; a fresh canvas replaces the lost one for the next start */
    if(!c.gl) return;
    const lose = c.gl.getExtension('WEBGL_lose_context'); if(lose) lose.loseContext();
    c.cv.replaceWith(c.cv.cloneNode(false));
  });
});

/* open and close */
let openedAt = 0, lock = 0;
function setOpen(v){
  isOpen = v;
  stage.classList.toggle('open', v);
  applyCircle();
  circle.setAttribute('aria-label', v ? 'Close projects' : 'Show projects');
  pulseAt = performance.now()/1000;
  if(v) openedAt = performance.now();
  else lock = performance.now() + 900;
}
disp.on(circle, 'pointerenter', e=>{
  if(e.pointerType === 'mouse' && !isOpen && performance.now() > lock) setOpen(true);
});
disp.on(circle, 'click', ()=>{
  if(isOpen && performance.now() - openedAt < 700) return;   /* hover just opened it */
  setOpen(!isOpen);
});
disp.on(window, 'keydown', e=>{ if(e.key === 'Escape' && isOpen) setOpen(false); });

return () => disp.dispose()
}
