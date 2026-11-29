import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import createFluid from '../../lib/createFluid'
import { createDisposer } from '../../lib/dom'

/* Journey engine: a pinned scroll story. Each chapter's heading is poured out of ink (GPU fluid sim) and
   photographs grow out of the cursor. `sec` = section wrapper, `chapters` = data. Call inside a layout effect. */
export default function initJourney(sec, chapters) {
const disp = createDisposer()
const $ = (id) => sec.querySelector('#' + id)
let dead = false
disp.add(() => { dead = true })

  
const CH = chapters;
const N = CH.length;
const stage = $('jStage'), cap = $('cap'), idx = $('idx'), dot = $('dot'), fb = $('fb');
let shown = -1, want = 0, phase = 'idle', pt = 0, formP = 0, info = null, simOn = true;
/* ---------- ink: the hero's liquid follows the cursor ---------- */
let fluid = createFluid();
if(fluid){ stage.insertBefore(fluid.canvas, dot); sec.classList.add('inkon'); }
disp.add(() => { if(fluid){ fluid.dispose(); sec.classList.remove('inkon'); } });
let lastRecover = 0;
/* the browser can take a GPU context away (memory pressure on phones): build a fresh one and re-pour the heading */
function recoverFluid(){
  const now = performance.now(); if(now - lastRecover < 1500) return; lastRecover = now;
  fluid.dispose(); fluid = createFluid();
  if(fluid){ stage.insertBefore(fluid.canvas, dot); fluid.params.pull = INK.pull; fluid.params.force = INK.force; }
  else { sec.classList.remove('inkon'); fb.style.display = 'grid'; }
  if(shown > -1) begin(shown);
}
const C = {x:0, y:0, tx:0, ty:0, ink:0};
let inkOn = false, lastMove = 0, lastCx = 0, lastCy = 0, lastLive = 0, lastT = performance.now();
disp.on(window, 'pointermove', e=>{
  if(e.pointerType === 'touch') return;
  lastMove = performance.now();
  const sr = stage.getBoundingClientRect(), px = e.clientX - sr.left, py = e.clientY - sr.top;
  /* no ink tail behind the cursor any more: only the heading is made of ink (inkOn is never switched on) */
  C.tx = e.clientX - sr.left; C.ty = e.clientY - sr.top;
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
  if(simOn){
    if(live){
      const rUV = Math.min(84, Math.max(36, Math.min(w, h) * .075)) / h * fluid.params.headR, rad = rUV * rUV / 1.15;
      let fx = dx / w, fy = -dy / h;
      if(asp > 1) fy /= asp; else fx *= asp;
      fluid.splat(hx, hy, fx * fluid.params.force, fy * fluid.params.force, INK.amount * C.ink, rad, rad * fluid.params.velR);
    }
    beforeStep(Math.min(dt, 1/30));
    fluid.step(Math.min(dt, 1/30), {head:[hx, hy], active:live, resting:!inkOn});
    fluid.render(false);
  }
}

/* ink strength while the cursor moves: lower numbers = less ink dragged out of the heading */
const INK = {pull:55, force:1400, refill:3.5, amount:1.3};   /* was pull 240, force 2200, refill 8, amount 1.7 */
if(fluid){ fluid.params.pull = INK.pull; fluid.params.force = INK.force; }
if(!fluid){ fb.style.display = 'grid'; }

/* ---------- photographs: they appear wherever the cursor goes, grow out of their corners as ragged ink, then dissolve as ink ---------- */
const KINDS = ['laptop','site','proj','term','app'];
function art(kind, seed){
  const W = 640, H = 800, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); let q = seed*9301 + 49297; const rnd = () => (q = (q*9301 + 49297) % 233280) / 233280;
  const bg = {laptop:70, term:50, site:190, proj:130, app:100}[kind];
  g.fillStyle = `rgb(${bg},${bg},${bg})`; g.fillRect(0,0,W,H);
  for(let k = 0; k < 14; k++){ const v = 40 + rnd()*190; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(rnd()*W*.9, rnd()*H*.9, 60 + rnd()*300, 14 + rnd()*(kind === 'term' ? 16 : 120)); }
  const im = g.getImageData(0,0,W,H), d = im.data;
  for(let k = 0; k < d.length; k += 4){ const v = Math.min(225, Math.max(8, d[k] + (rnd() - .5)*40)); d[k] = d[k+1] = d[k+2] = v; }
  g.putImageData(im,0,0); return c.toDataURL('image/jpeg', .8);
}
const imgCache = {}, pools = {};
const loadImg = src => new Promise(res => { if(imgCache[src]) return res(imgCache[src]); const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => res(imgCache[src] = im); im.onerror = () => res(null); im.src = src; });
const pc = $('pics'), g2 = pc.getContext('webgl2', {alpha:true, premultipliedAlpha:true, antialias:false});
let pool = [], quads = [], picI = Math.floor(Math.random()*9), pU = null;
const DPR = Math.min(devicePixelRatio || 1, 1.5);
function sizePics(){ pc.width = Math.round(innerWidth*DPR); pc.height = Math.round(innerHeight*DPR); }
if(g2){
  sizePics(); disp.on(window, 'resize', sizePics);
  const sh = (t, s) => { const o = g2.createShader(t); g2.shaderSource(o, s); g2.compileShader(o); return o; };
  const vs = sh(g2.VERTEX_SHADER, `#version 300 es
    in vec2 aPos; uniform vec2 uRes,uC,uS; uniform float uR; out vec2 vUv;
    void main(){ vUv=aPos*.5+.5; vec2 p=aPos*.5*uS; float c=cos(uR),s=sin(uR); p=vec2(c*p.x-s*p.y,s*p.x+c*p.y)+uC; vec2 z=p/uRes*2.-1.; gl_Position=vec4(z.x,-z.y,0.,1.); }`);
  const fs = sh(g2.FRAGMENT_SHADER, `#version 300 es
    precision highp float; in vec2 vUv; out vec4 o;
    uniform sampler2D uTex; uniform float uP,uQ,uSeed,uAsp; uniform vec2 uCrop;
    float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=p*2.03+17.; a*=.5; } return s; }
    void main(){
      vec2 q=vec2(vUv.x*uAsp,vUv.y);
      float ce=distance(abs(vUv-.5)*2.,vec2(1.))/1.4142;                 /* 0 in the corners, 1 in the middle */
      float f=ce*.62+(fbm(q*4.+uSeed)-.5)*.62;
      float T=mix(-.4,1.15,uP);                                           /* the photograph is eaten into existence, corners first */
      float rev=1.-smoothstep(T-.05,T,f);
      float band=smoothstep(T-.2,T-.03,f)*rev;                            /* ragged black ink along the advancing edge */
      float d=fbm(q*5.+uSeed*2.3+9.);
      float Tq=mix(-.1,1.1,uQ);
      float alive=smoothstep(Tq,Tq+.07,d);                                /* then it dissolves speck by speck */
      float band2=(1.-smoothstep(Tq+.07,Tq+.3,d))*alive;
      vec3 img=texture(uTex,(vUv-.5)*uCrop+.5).rgb;
      float l=dot(img,vec3(.3,.59,.11)); img=vec3(l*.78+.18)+(h(vUv*900.)-.5)*.07;
      vec3 col=mix(img,vec3(.05),clamp(band*.9+band2*.9,0.,1.));
      float A=rev*alive; o=vec4(col*A,A); }`);
  const pg = g2.createProgram(); g2.attachShader(pg, vs); g2.attachShader(pg, fs); g2.bindAttribLocation(pg, 0, 'aPos'); g2.linkProgram(pg);
  g2.useProgram(pg);
  pU = {}; ['uRes','uC','uS','uR','uTex','uP','uQ','uSeed','uAsp','uCrop'].forEach(n => pU[n] = g2.getUniformLocation(pg, n));
  const qb = g2.createBuffer(); g2.bindBuffer(g2.ARRAY_BUFFER, qb); g2.bufferData(g2.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), g2.STATIC_DRAW);
  g2.enableVertexAttribArray(0); g2.vertexAttribPointer(0, 2, g2.FLOAT, false, 0, 0);
  g2.enable(g2.BLEND); g2.blendFunc(g2.ONE, g2.ONE_MINUS_SRC_ALPHA);
}
function mkTex(img){
  const t = g2.createTexture(); g2.bindTexture(g2.TEXTURE_2D, t);
  g2.texParameteri(g2.TEXTURE_2D, g2.TEXTURE_MIN_FILTER, g2.LINEAR); g2.texParameteri(g2.TEXTURE_2D, g2.TEXTURE_MAG_FILTER, g2.LINEAR);
  g2.texParameteri(g2.TEXTURE_2D, g2.TEXTURE_WRAP_S, g2.CLAMP_TO_EDGE); g2.texParameteri(g2.TEXTURE_2D, g2.TEXTURE_WRAP_T, g2.CLAMP_TO_EDGE);
  g2.texImage2D(g2.TEXTURE_2D, 0, g2.RGBA, g2.RGBA, g2.UNSIGNED_BYTE, img); return t;
}
async function loadPool(ci){
  if(!g2) return; if(pools[ci]){ pool = pools[ci]; return; }
  const out = [];
  for(const u of CH[ci].imgs || []){ const im = await loadImg(u); if(im){ try{ out.push({tex:mkTex(im), ia:im.width/im.height}); }catch(e){} } }
  if(!out.length) for(let k = 0; k < 6; k++){ const im = new Image(); im.src = art(KINDS[(k + ci)%5], k + ci*7 + 5); await new Promise(r => im.onload = r); out.push({tex:mkTex(im), ia:im.width/im.height}); }
  pools[ci] = pool = out;
}
function spawn(x, y, s){
  if(!g2 || !simOn || !pool.length || quads.length > 9) return;
  const it = pool[(picI++) % pool.length], base = Math.min(innerWidth, innerHeight)*(.24 + Math.random()*.2)*(s || 1), ar = .7 + Math.random()*.75, h = base*(.95 + Math.random()*.35);
  quads.push({it, x, y, w:h*ar, h, rot:(Math.random() - .5)*.16, t:0, seed:Math.random()*50, vx:(Math.random() - .5)*16, vy:(Math.random() - .5)*16});
}
const ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2, cl = v => Math.max(0, Math.min(1, v));
function drawPics(dt){
  if(!g2) return;
  g2.viewport(0, 0, pc.width, pc.height); g2.clearColor(0,0,0,0); g2.clear(g2.COLOR_BUFFER_BIT);
  g2.uniform2f(pU.uRes, innerWidth, innerHeight);
  for(let i = quads.length - 1; i >= 0; i--){ quads[i].t += dt; if(quads[i].t > 2.7) quads.splice(i, 1); }
  quads.forEach(q => {
    q.x += q.vx*dt; q.y += q.vy*dt; const sc = 1 + .05*q.t, ra = q.w/q.h, ia = q.it.ia;
    g2.bindTexture(g2.TEXTURE_2D, q.it.tex); g2.uniform1i(pU.uTex, 0);
    g2.uniform2f(pU.uC, q.x, q.y); g2.uniform2f(pU.uS, q.w*sc, q.h*sc); g2.uniform1f(pU.uR, q.rot);
    g2.uniform1f(pU.uP, ease(cl(q.t/1))); g2.uniform1f(pU.uQ, ease(cl((q.t - 1.45)/1.2))); g2.uniform1f(pU.uSeed, q.seed); g2.uniform1f(pU.uAsp, ra);
    g2.uniform2f(pU.uCrop, ia > ra ? ra/ia : 1, ia > ra ? 1 : ia/ra);
    g2.drawArrays(g2.TRIANGLE_STRIP, 0, 4);
  });
}
/* cursor: every ~150px of travel, a photograph starts growing out of its corners right where you are */
let lx = null, ly = 0, acc = 0, lastSpawn = 0, idleT = 2;
disp.on(window, 'pointermove', e => {
  if(e.pointerType === 'touch') return;
  const now = performance.now(); lastMove = now;
  if(lx !== null) acc += Math.hypot(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY;
  if(acc > 150 && now - lastSpawn > 140){ acc = 0; lastSpawn = now; const sr = stage.getBoundingClientRect(); spawn(e.clientX - sr.left, e.clientY - sr.top); }
}, {passive:true});
function burst(){ [[.2,.34],[.82,.62],[.72,.22],[.28,.7]].forEach(([fx, fy], k) => setTimeout(() => spawn(fx*innerWidth, fy*innerHeight, 1.15), k*320)); }

/* ---------- the heading, drawn as a mask that the ink sim pours itself into ---------- */
const mc = document.createElement('canvas');
function makeMask(c){
  const Wc = 1024, Hc = Math.round(1024*innerHeight/innerWidth); mc.width = Wc; mc.height = Hc;
  const x = mc.getContext('2d'), sans = c.f === 'sans', fam = sans ? '900 100px "Mona Sans", sans-serif' : 'italic 400 100px "Instrument Serif", serif';
  const L = c.lines.map(s => sans ? s.toUpperCase() : s), lhf = sans ? .88 : .98;
  x.clearRect(0,0,Wc,Hc); x.font = fam; if('letterSpacing' in x) x.letterSpacing = sans ? '-3px' : '-2px';
  const ms = L.map(s => x.measureText(s)), ws = ms.map(m => m.width), asc = Math.max(...ms.map(m => m.actualBoundingBoxAscent)), desc = Math.max(...ms.map(m => m.actualBoundingBoxDescent));
  const fs = Math.min(Wc*.8*100/(Math.max(...ws) + 14), Hc*.64*100/(100*lhf*(L.length - 1) + asc + desc)), k = fs/100, lh = fs*lhf;
  x.font = fam.replace('100px', fs + 'px'); if('letterSpacing' in x) x.letterSpacing = (sans ? -.03 : -.02)*fs + 'px'; x.fillStyle = '#fff';
  const shift = fs*.07, y0 = Hc*.5 - (L.length - 1)*lh/2 + (asc - desc)*k/2 - Hc*.02; let last = null;
  L.forEach((s, j) => { const w = ws[j]*k, xx = (Wc - w)/2 - shift, yy = y0 + j*lh; x.fillText(s, xx, yy); last = {xx, w, yy}; });
  const r = fs*(sans ? .06 : .045), sc = innerWidth/Wc;
  return {dx:(last.xx + last.w + fs*.05 + r)*sc, dy:(last.yy - r)*sc, dr:r*sc, cx:Wc/2*sc, cy:(Hc*.48)*sc, w:Math.max(...ws)*k*sc, h:(lh*(L.length - 1) + (asc + desc)*k)*sc};
}
function begin(i){
  shown = i; info = makeMask(CH[i]);
  if(fluid){ fluid.setMask(mc); phase = 'form'; formP = 0; }
  gsap.set(dot, {left:info.dx, top:info.dy, width:info.dr*2, height:info.dr*2, xPercent:-50, yPercent:-50});
  cap.textContent = CH[i].t; idx.textContent = String(i + 1).padStart(2,'0') + ' / ' + String(N).padStart(2,'0');
  gsap.fromTo([cap, idx], {opacity:0, y:10}, {opacity:1, y:0, duration:.9, delay:.5, ease:'power3.out', stagger:.08});
  loadPool(i).then(() => setTimeout(burst, 900));
  if(!fluid){ phase = 'idle'; fb.className = 'fb ' + CH[i].f; fb.innerHTML = CH[i].lines.join('<br>'); gsap.fromTo(fb, {opacity:0, filter:'blur(18px)'}, {opacity:1, filter:'blur(0px)', duration:1, ease:'power2.out'}); gsap.fromTo(dot, {scale:0}, {scale:1, duration:.6, delay:.6, ease:'back.out(3)'}); }
}
function dissolve(){
  phase = 'dissolve'; pt = 0;
  gsap.to(dot, {scale:0, duration:.35}); gsap.to([cap, idx], {opacity:0, y:-8, duration:.4});
  if(!fluid){ gsap.to(fb, {opacity:0, filter:'blur(18px)', duration:.5, onComplete:() => begin(want)}); phase = 'fb'; }
}

/* runs once per frame, right before the ink sim steps */
function beforeStep(dt){
  const p = fluid.params;
  p.dissLive = p.dissRest = phase === 'dissolve' ? 3.2 : (phase === 'form' ? 1.4 : 1.6);
  if(phase === 'dissolve'){
    pt += dt;
    for(let j = 0; j < 8; j++){                        /* the old heading is stirred away in a whirl */
      const x = info.cx + (Math.random() - .5)*info.w, y = info.cy + (Math.random() - .5)*info.h;
      const a = Math.atan2(y - info.cy, x - info.cx) + 1.57, mag = 55 + Math.random()*40, rUV = 120/innerHeight*p.headR, rad = rUV*rUV/1.15*p.velR;
      fluid.splat(x/innerWidth, 1 - y/innerHeight, Math.cos(a)*mag, -Math.sin(a)*mag, 0, 1e-5, rad);
    }
    if(pt > 1) begin(want);
  } else if(phase === 'form'){
    formP = Math.min(1, formP + dt/1.3);                /* specks first, then they pool into the heading */
    fluid.inject(Math.min(1, formP*1.12), 10, dt);
    if(formP >= 1){ phase = 'hold'; gsap.fromTo(dot, {scale:0}, {scale:1, duration:.7, ease:'back.out(3)'}); }
  } else if(phase === 'hold'){
    fluid.inject(1, INK.refill, dt);                             /* if the cursor shoves the ink away, the heading slowly pulls itself back */
  }
  if((phase === 'hold' || phase === 'form') && want !== shown) dissolve();
}

const st = ScrollTrigger.create({trigger:$('journeyPin'), start:'top top', end:() => '+=' + innerHeight*N*.9, pin:true, onUpdate:self => {
  want = Math.min(N - 1, Math.floor(self.progress*N*.999));
  if(!fluid && want !== shown && phase !== 'fb') dissolve();
  if(!fluid || phase === 'dissolve') return;
  const v = self.getVelocity();                          /* scrolling pushes the ink along */
  if(Math.abs(v) > 250){ for(let j = 0; j < 3; j++) fluid.splat(Math.random(), .3 + Math.random()*.4, 0, Math.max(-70, Math.min(70, v/80)), 0, 1e-5, .03); }
}});
disp.add(() => st.kill(true));
const simIO = new IntersectionObserver(e => { simOn = e[0].isIntersecting; });
simIO.observe(sec); disp.add(() => simIO.disconnect());
disp.on(window, 'resize', () => { if(fluid) fluid.resize(); if(shown > -1) begin(shown); });

let prevT = performance.now();
Promise.all([document.fonts.load('italic 400 100px "Instrument Serif"'), document.fonts.load('900 100px "Mona Sans"')]).then(() => document.fonts.ready).then(() => {
  if(dead) return;
  begin(0);
  disp.loop(function loop(now){
    const dt = Math.min(.05, (now - prevT)/1000); prevT = now;
    if(!simOn) return;
    if(fluid && fluid.lost) recoverFluid();
    if(fluid) inkTick(now);
    drawPics(dt);
    idleT -= dt; if(idleT <= 0){ idleT = 3; if(performance.now() - lastMove > 2200 && pool.length && phase !== 'dissolve') spawn(innerWidth*(.15 + Math.random()*.7), innerHeight*(.2 + Math.random()*.6)); }   /* touch screens and idle cursors: memories still surface */
  });
});

disp.add(() => {
  gsap.killTweensOf([dot, cap, idx, fb])
  if(g2){ const lose = g2.getExtension('WEBGL_lose_context'); if(lose) lose.loseContext(); }
})
return () => disp.dispose()
}
