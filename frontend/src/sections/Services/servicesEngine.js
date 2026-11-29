import createFluid from '../../lib/createFluid'
import { createDisposer } from '../../lib/dom'

/* Services engine: a 12-screen sticky scroll timeline (intro, five services, closing quote) + the hero's ink.
   `sec` = section wrapper, `SV` = services data (exactly five). */
export default function initServices(sec, SV) {
  const disp = createDisposer()
  const $ = (id) => sec.querySelector('#' + id)
/* where each giant impression lands: x, y (fraction of screen), rotation */
  const SPOT   = [[.2,.2,-7],[.8,.27,5],[.24,.8,4],[.79,.78,-6],[.52,.06,-2.5]];
  const SPOT_M = [[.3,.12,-7],[.72,.3,6],[.3,.66,4],[.7,.86,-6],[.5,.04,-3]];

  const section = sec.querySelector('.services'), world = $('world');
  const intro = $('intro'), reel = $('reel');
  const printsEl = $('prints'), outro = $('outro');

  const rowEls = [...reel.querySelectorAll('.row')], descEls = [...reel.querySelectorAll('.desc')];
  const rows = rowEls.map((r,i) => {
    const descEl = descEls[i];
    const btn = r.querySelector('.name');
    const on = () => { if(done) hov = i; }, off = () => { if(hov === i) hov = -1; };
    disp.on(btn, 'pointerenter', on); disp.on(btn, 'pointerleave', off);
    disp.on(btn, 'focus', on); disp.on(btn, 'blur', off);
    disp.on(btn, 'click', () => { if(done) hov = hov === i ? -1 : i; });
    return { r, btn, d:descEl, w:r.querySelector('.w'), em:r.querySelector('em'), h:0, dh:0, open:0, hv:0 };
  });
  const prints = [...printsEl.querySelectorAll('.print')].map(el => ({ el, w:0, h:0 }));

  const words = [...outro.querySelectorAll('.wi')];
  const okick = $('okick'), omark = $('omark'), onote = $('onote');
  const cwrap = $('cwrap'), seal = $('seal'), cta = outro.querySelector('.cta-button');
  disp.on(cwrap, 'pointermove', e => {
    const r = cwrap.getBoundingClientRect();
    cta.style.setProperty('--px', (e.clientX - r.left) + 'px'); cta.style.setProperty('--py', (e.clientY - r.top) + 'px');
    cta.style.transform = `translate(${((e.clientX - r.left - r.width/2)*.18).toFixed(1)}px,${((e.clientY - r.top - r.height/2)*.3).toFixed(1)}px)`;
  });
  disp.on(cwrap, 'pointerleave', () => { cta.style.transform = ''; });

  /* ink: same liquid as the hero; text flips to white inside it (CSS, html.inkon) */
  const stageEl = section.querySelector('.stage');
  const fluid = createFluid();
  if(fluid){ world.insertBefore(fluid.canvas, intro); sec.classList.add('inkon'); }
  disp.add(() => { if(fluid){ fluid.dispose(); sec.classList.remove('inkon'); } });
  const RGB = fluid ? '224,223,220' : '18,18,18';
  const C = {x:0, y:0, tx:0, ty:0, ink:0};
  let active = false, lastMove = 0, lastCx = 0, lastCy = 0, lastLive = 0;
  const wake = (x,y) => { if(active) return; active = true; C.x = C.tx = lastCx = x; C.y = C.ty = lastCy = y; };
  const rest = () => { active = false; };
  disp.on(stageEl, 'pointermove', e => {
    if(e.pointerType === 'touch') return;
    const r = stageEl.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    lastMove = performance.now(); wake(x,y); C.tx = x; C.ty = y;
  }, {passive:true});
  disp.on(stageEl, 'pointerleave', rest);

  /* heading: split into letters so it can animate like the About heading */
  const pEl = intro.querySelector('p'), h2 = intro.querySelector('h2');
  const letters = [...h2.querySelectorAll('.ch')];
  const LH = letters.map(c => { const o = {v:0, t:0}; disp.on(c, 'pointerenter', () => o.t = 1); disp.on(c, 'pointerleave', () => o.t = 0); return o; });
  const T_START = performance.now(), easeOutC = t => 1 - Math.pow(1 - t, 3);

  const clamp = (v,a=0,b=1) => Math.min(b, Math.max(a, v));
  const mix = (a,b,t) => a + (b-a)*t;
  const smooth = (a,b,v) => { const t = clamp((v-a)/(b-a)); return t*t*(3-2*t); };
  const easeIn = t => t*t*t;
  const backOut = t => { const c = 1.70158; return 1 + (c+1)*Math.pow(t-1,3) + c*Math.pow(t-1,2); };

  /* timeline: intro, five holds, then the full list */
  const T0 = .1, SEG = .115, FIN = T0 + 5*SEG;                     // list holds to ~.81, closing quote runs OQ0 to OQ1
  const OQ0 = .845, OQ1 = .985;
  const moveA = i => T0 + i*SEG - .055, moveB = i => T0 + i*SEG + .03;
  const landAt = i => moveB(i) - .004;                              // stamp hits as the name settles

  let W, H, narrow, GAP;
  function measure(){
    W = innerWidth; H = innerHeight; narrow = W <= 760; GAP = narrow ? 26 : H*.035;
    rows.forEach(o => { o.h = o.r.offsetHeight; o.dh = o.d.offsetHeight + (narrow ? 26 : 36); });
    prints.forEach(p => { p.w = p.el.offsetWidth; p.h = p.el.offsetHeight; });
  }
  measure(); disp.on(window, 'resize', measure);
  document.fonts && document.fonts.ready.then(measure);

  let PS = 0, last = performance.now(), hov = -1, done = false;
  const target = () => { const r = section.getBoundingClientRect(); return clamp(-r.top / (section.offsetHeight - innerHeight)); };
  PS = target();

  function frame(now){
    const dt = Math.min(.05, (now - last)/1000); last = now;
    const T = target(); PS += (T - PS) * (1 - Math.pow(.0025, dt));
    if(Math.abs(T - PS) < 1e-5) PS = T;
    const P = PS, f = smooth(FIN + .005, FIN + .07, P);
    done = f > .97 && P < .81; if(!done) hov = -1;

    /* active index, continuous */
    let a = -1; for(let i=0;i<5;i++) a += smooth(moveA(i), moveB(i), P);
    a = mix(a, 2, f);

    /* shake on every landing */
    let sx = 0, sy = 0;
    for(let i=0;i<5;i++){ const k = (P - landAt(i))/.01; if(k > 0 && k < 1){ const m = (1-k)*(narrow ? 5 : 9); sx += Math.sin(k*40)*m; sy += Math.cos(k*31)*m*.55; } }
    { const k = (P - (OQ0 + (OQ1-OQ0)*.86))/.01; if(k > 0 && k < 1){ const m = (1-k)*(narrow ? 5 : 8); sx += Math.sin(k*40)*m; sy += Math.cos(k*31)*m*.55; } }
    world.style.transform = `translate(${sx.toFixed(2)}px,${sy.toFixed(2)}px)`;

    /* intro: letters rise in, the outline fills solid, then melts upward letter by letter (like the About heading) */
    const io = smooth(.03, .095, P), fillI = smooth(0, .05, P);
    const Ev = easeOutC(clamp((now - T_START - 200)/1600)), nL = letters.length;
    letters.forEach((c,i) => {
      const e = clamp(Ev*1.8 - (i/nL)*.8), k = clamp(io*1.7 - (i/nL)*.7), L = LH[i];
      L.v += (L.t - L.v) * (1 - Math.pow(.002, dt));
      c.style.opacity = (e*(1-k)).toFixed(3);
      c.style.translate = `0 ${(-k*46 + (1-e)*30 - L.v*6).toFixed(1)}px`;
      c.style.scale = `1 ${(1 + L.v*.1).toFixed(3)}`;
      c.style.filter = k > .001 ? `blur(${(k*6).toFixed(2)}px)` : '';
      c.style.color = `rgba(${RGB},${fillI.toFixed(3)})`;
      c.style.webkitTextStroke = `${(1.4*(1-fillI)).toFixed(2)}px rgba(${RGB},${(1-fillI).toFixed(3)})`;
    });
    pEl.style.opacity = (Ev * (1 - smooth(.02, .07, P))).toFixed(3);
    pEl.style.translate = `0 ${((1-Ev)*20).toFixed(1)}px`;
    intro.style.visibility = io > .999 ? 'hidden' : 'visible';

    /* ink follows the cursor */
    if(fluid){
      if(active && now - lastMove > 1600) rest();
      C.ink += ((active ? 1 : 0) - C.ink) * (1 - Math.pow(active ? .001 : .01, dt));
      const ease = 1 - Math.pow(.0015, dt);
      C.x += (C.tx - C.x) * ease; C.y += (C.ty - C.y) * ease;
      const dx = C.x - lastCx, dy = C.y - lastCy; lastCx = C.x; lastCy = C.y;
      const w = innerWidth, h = innerHeight, asp = w / h;
      const hx = C.x / w, hy = 1 - C.y / h, live = C.ink > .04;
      if(live) lastLive = now;
      if(live || now - lastLive < 2600){
        if(live){
          const rUV = clamp(Math.min(w,h) * .075, 36, 84) / h * fluid.params.headR, rad = rUV * rUV / 1.15;
          let fx = dx / w, fy = -dy / h;
          if(asp > 1) fy /= asp; else fx *= asp;
          fluid.splat(hx, hy, fx * fluid.params.force, fy * fluid.params.force, 1.7 * C.ink, rad, rad * fluid.params.velR);
        }
        fluid.step(Math.min(dt, 1/30), {head:[hx, hy], active:live, resting:!active});
        fluid.render(false);
      }
    }

    /* accordion reel */
    rows.forEach((o,i) => {
      const scrollOpen = clamp(1 - Math.abs(a - i)*1.6) * (1 - f);
      o.hv += ((hov === i ? 1 : 0) - o.hv) * (1 - Math.pow(.0005, dt));
      o.open = Math.max(scrollOpen, o.hv);
    });
    const pos = []; let acc = 0, base = 0;
    rows.forEach((o,i) => { pos.push(acc); acc += o.h + mix(GAP, GAP*.5, f) + o.open*o.dh; base += o.h + GAP*.5; });
    const ctr = i => pos[i] + rows[i].h/2;
    const ai = clamp(Math.floor(a), 0, 3), fr = clamp(a - ai, -1, 1.2);
    let c = a < 0 ? ctr(0) + a*(rows[0].h + GAP) : mix(ctr(ai), ctr(ai+1), fr);
    if(f > 0) c = mix(c, (base - GAP*.5)/2, f);      // centre the whole list at the end
    const axis = mix(narrow ? H*.4 : H*.43, H*.5, f);
    const enter = (1 - smooth(.04, .13, P)) * H*.5;

    rows.forEach((o,i) => {
      const y = axis + pos[i] - c + enter;
      const dist = Math.abs((y + o.h/2) - axis) / H;
      const vis = mix(clamp(1.05 - dist*2.1), 1, f) * smooth(.035, .1, P) * (1 - smooth(.81, .86, P));
      o.r.style.transform = `translateY(${y.toFixed(1)}px)`;
      o.r.style.opacity = vis.toFixed(3);
      o.btn.style.pointerEvents = vis > .6 ? 'auto' : 'none';
      const inkA = Math.max(smooth(.25, .95, o.open), f, o.hv);
      o.w.style.backgroundSize = `${(inkA*100).toFixed(1)}% 100%`;
      o.em.style.opacity = (.25 + .75*Math.max(clamp(o.open*1.4), f)).toFixed(3);
      const dk = smooth(.45, 1, o.open);
      o.d.style.opacity = dk.toFixed(3);
      o.d.style.transform = `translate(-50%,${(y + o.h + (narrow ? 14 : 20) + (1-dk)*16).toFixed(1)}px)`;
      o.d.style.filter = dk < 1 ? `blur(${((1-dk)*6).toFixed(2)}px)` : '';
    });

    /* giant stamps: slam, then stay as a pale impression in the paper */
    const SP = narrow ? SPOT_M : SPOT;
    prints.forEach((p,i) => {
      const s = clamp((P - (landAt(i) - .022))/.022), e = easeIn(s);
      const settle = smooth(landAt(i), landAt(i) + .05, P);
      const hv = rows[i].hv;
      let op = s <= 0 ? 0 : Math.min(1, s*2) * mix(.34, .085, settle);
      op = mix(op * mix(1, .75, f), .28, hv);
      const sc = mix(2.5, 1, e) * (1 + hv*.02);
      const [fx, fy, rot] = SP[i];
      p.el.style.opacity = op.toFixed(3);
      p.el.style.transform = `translate(${(W*fx - p.w/2).toFixed(1)}px,${(H*fy - p.h/2).toFixed(1)}px) rotate(${mix(rot*2.4, rot, e).toFixed(2)}deg) scale(${sc.toFixed(3)})`;
    });

    /* closing: quote lands word by word, seal stamps in, button rises */
    const q = clamp((P - OQ0)/(OQ1 - OQ0)), st = (a,b) => smooth(a,b,q);
    const ov = st(0,.06);
    outro.style.visibility = ov > .01 ? 'visible' : 'hidden';
    outro.style.pointerEvents = q > .55 ? 'auto' : 'none';
    okick.style.opacity = st(0,.12).toFixed(3); okick.style.setProperty('--l', st(0,.2).toFixed(3));
    const mk = st(0,.22);
    omark.style.opacity = (mk*.11).toFixed(3);
    omark.style.transform = `scale(${mix(2.4,1,easeIn(mk)).toFixed(3)}) rotate(${mix(-14,0,mk).toFixed(2)}deg)`;
    words.forEach((w,k) => { const p = st(.1 + k*.055, .32 + k*.055);
      w.style.transform = `translateY(${((1-p)*115).toFixed(1)}%) rotate(${((1-p)*7).toFixed(2)}deg)`; w.style.opacity = clamp(p*2).toFixed(3); });
    const nt = st(.6,.78); onote.style.opacity = nt.toFixed(3); onote.style.transform = `translateY(${((1-nt)*14).toFixed(1)}px)`;
    const cp = st(.68,.9);
    cwrap.style.opacity = clamp(cp*1.8).toFixed(3);
    cwrap.style.transform = `translateY(${((1-cp)*40).toFixed(1)}px) scale(${mix(.6,1,backOut(cp)).toFixed(3)})`;
    const ss = st(.8,.86);
    seal.style.opacity = Math.min(1, ss*3).toFixed(3);
    seal.style.transform = `rotate(${(now*.015 + mix(-35,0,easeIn(ss))).toFixed(2)}deg) scale(${mix(2.6,1,easeIn(ss)).toFixed(3)})`;

  }
  disp.loop(frame);
  return () => disp.dispose()
}
