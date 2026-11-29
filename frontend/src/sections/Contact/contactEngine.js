import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import createFluid from '../../lib/createFluid'
import { createDisposer } from '../../lib/dom'
import { getLenis } from '../../lib/smoothScroll'

/* Contact engine: the screen fills with ink, "Dear Kush," shrinks into a letter you fill in, then a word trail and
   the footer's hidden word. `sec` = section wrapper, `data` = contact data. Call inside a layout effect. */
export default function initContact(sec, data) {
const disp = createDisposer()
const $ = (id) => sec.querySelector('#' + id)
const ctx = gsap.context(() => {

  
/* ---------- edit these ---------- */
const FORMSPREE = data.formspreeUrl, SERVICES = data.needs, INK_MS = data.inkMs, REPLY = data.reply, WORDS = data.trailWords;

const raf = () => new Promise(r => requestAnimationFrame(r));
const stage = $('cStage'), dear = $('dear'), send = $('send'), column = $('column'), msg = $('msg'), sentence = $('cSentence'), footer = $('footer');
const fName = $('f-name'), fContact = $('f-contact'), fMsg = $('f-msg');
let done = false, filled = false;

/* ---------- the ink: the moment the screen arrives, two drops fall from the top corners by themselves and meet in the middle (GPU, same engine as the hero) ---------- */
let fluid = createFluid();
if(fluid) sec.insertBefore(fluid.canvas, sec.firstChild);
disp.add(() => { if(fluid) fluid.dispose(); });
let lastRecover = 0;
/* the browser can take a GPU context away (memory pressure on phones): build a fresh one and repaint the ink */
function recoverFluid(){
  const now = performance.now(); if(now - lastRecover < 1500) return; lastRecover = now;
  fluid.dispose(); fluid = createFluid();
  if(fluid){ sec.insertBefore(fluid.canvas, sec.firstChild); if(filled && !done) still(); }
  else if(filled) gsap.set(['#fbL', '#fbR'], {clipPath:i => `circle(${Math.hypot(innerWidth, innerHeight)*1.05}px at ${i ? 100 : 0}% 0%)`});
}
let holdInk = false, simUntil = 0;
const sim = (now, dt) => { if(!fluid || now > simUntil) return; fluid.step(Math.min(dt, 1/30), {head:[.5,.5], active:false, resting:!holdInk, hold:holdInk}); fluid.render(false); };
const still = () => { fluid.fill(1.75); fluid.step(1/60, {head:[.5,.5], active:false, resting:false, hold:true}); fluid.render(false); };
const THIN = .5, OPEN = 1.8, JOIN_MS = (THIN + OPEN)*1000;
async function inkIn(){                                    /* the hero's tear played backwards: the two halves of the screen close together and join */
  filled = true;
  if(!fluid){ const R = Math.hypot(innerWidth, innerHeight)*1.05; await Promise.all([gsap.to('#fbL', {clipPath:`circle(${R}px at 0% 0%)`, duration:1.7, ease:'power2.inOut'}), gsap.to('#fbR', {clipPath:`circle(${R}px at 100% 0%)`, duration:1.7, ease:'power2.inOut'})]); return; }
  holdInk = true; simUntil = Infinity;
  fluid.erase(.5, .5, 100, 1, 0, 0);                         /* start from clean paper whatever the sheet looked like before */
  const t0 = performance.now(), lerp = (a, b, t) => a + (b - a)*t, cl = (v, a, b) => Math.min(b, Math.max(a, v));
  let u = 0;
  while(u < THIN + OPEN){
    u = (performance.now() - t0)/1000;
    const time = THIN + OPEN - Math.min(u, THIN + OPEN);   /* the hero's clock, running backwards */
    if(time >= THIN){
      const b = cl((time - THIN)/OPEN, 0, 1), snap = 1 - Math.pow(1 - Math.min(1, b/.08), 3), grow = Math.pow(cl((b - .08)/.92, 0, 1), 1.6), R = (.22*snap + .78*grow)*1.5;
      fluid.cover(.5, .5, Math.pow(R/.78, 2) + .0004, 1, time, 1);
    } else { const a = time/THIN; fluid.cover(.5, .5, lerp(.003, .02, a), a*a*.8, time, 0); }
    await raf();
  }
  still(); holdInk = false; simUntil = performance.now() + 600;
}
async function inkOut(){                                   /* the same tear the hero opens with: the sheet thins, breaks, and opens from the middle */
  filled = false;
  if(!fluid){ await Promise.all([gsap.to('#fbL', {clipPath:'circle(0px at 0% 0%)', duration:1, ease:'power2.inOut'}), gsap.to('#fbR', {clipPath:'circle(0px at 100% 0%)', duration:1, ease:'power2.inOut'})]); return; }
  holdInk = true; simUntil = Infinity;
  const t0 = performance.now(), lerp = (a, b, t) => a + (b - a)*t; let time = 0;
  const STEP = 1000/60; let acc = STEP, prev = t0;
  while(time < THIN + OPEN){
    const nt = performance.now(); acc = Math.min(acc + (nt - prev), STEP*3); prev = nt; time = (nt - t0)/1000;
    for(; acc >= STEP; acc -= STEP){
    if(time < THIN){ const a = time/THIN; fluid.erase(.5, .5, lerp(.003, .02, a), a*a*.8, time, 0); }
    else { const b = Math.min(1, Math.max(0, (time - THIN)/OPEN)), snap = 1 - Math.pow(1 - Math.min(1, b/.08), 3), grow = Math.pow(Math.min(1, Math.max(0, (b - .08)/.92)), 1.6), R = (.22*snap + .78*grow)*1.5;
      fluid.erase(.5, .5, Math.pow(R/.78, 2) + .0004, 1, time, 1); fluid.radial(.5, .5, R*1.05, .045 + R*.05, 70*(1 - b*.5), time); }
    }
    await raf();
  }
  fluid.erase(.5, .5, 100, 1, 0, 0); fluid.render(false); holdInk = false; simUntil = performance.now() + 600;
}

/* ---------- the letter ---------- */
const roller = $('roller'), rl = $('rl'); 
let si = 0, rw = [];
function measureRoller(){ const m = document.createElement('span'); m.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:inherit;letter-spacing:inherit;font-variation-settings:inherit'; roller.appendChild(m); rw = SERVICES.map(s => { m.textContent = s; return m.getBoundingClientRect().width + 6; }); m.remove(); gsap.set(roller, {width:rw[si]}); gsap.set(rl, {y:-si*roller.offsetHeight}); }
function go(d){ si = (si + d + SERVICES.length) % SERVICES.length; gsap.to(rl, {y:-si*roller.offsetHeight, duration:.65, ease:'power3.inOut'}); gsap.to(roller, {width:rw[si], duration:.65, ease:'power3.inOut'}); }
disp.on(roller, 'click', () => go(1));
disp.on(roller, 'keydown', e => { if(e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === ' '){ e.preventDefault(); go(1); } if(e.key === 'ArrowUp' || e.key === 'ArrowLeft'){ e.preventDefault(); go(-1); } });
const meas = document.createElement('span'); meas.style.cssText = 'position:fixed;top:0;left:0;visibility:hidden;pointer-events:none;white-space:pre';   /* fixed + pinned to the top: it must never add height below the footer */ sec.appendChild(meas); disp.add(() => meas.remove());
function fit(el){ const cs = getComputedStyle(el); meas.style.font = cs.font; meas.style.letterSpacing = cs.letterSpacing; meas.textContent = el.value || el.placeholder; el.style.width = Math.min(meas.getBoundingClientRect().width + 8, column.clientWidth) + 'px'; }
[fName, fContact].forEach(el => disp.on(el, 'input', () => fit(el)));
const grow = () => { fMsg.style.height = 'auto'; fMsg.style.height = fMsg.scrollHeight + 'px'; }; disp.on(fMsg, 'input', grow);
let kind = 'email'; const flip = $('flip');
disp.on(fContact, 'input', () => { const v = fContact.value.trim(), k = v && /^[+\d][\d\s().-]*$/.test(v) ? 'phone' : 'email'; if(k === kind) return; kind = k; fContact.placeholder = k === 'phone' ? '+91 98765 43210' : 'you@mail.com'; gsap.fromTo(flip, {yPercent:80, opacity:0}, {yPercent:0, opacity:1, duration:.5, ease:'power3.out'}); flip.textContent = k; });
const words = [...sentence.querySelectorAll('.w')];

/* the message that will replace "Dear Kush", split into letters so each can pop */
const big = $('big'), uline = $('uline');

/* buttons: ink fills from the cursor, and they lean toward you */
sec.querySelectorAll('.btn').forEach(b => {
  disp.on(b, 'pointermove', e => { const r = b.getBoundingClientRect(); b.style.setProperty('--px', (e.clientX - r.left) + 'px'); b.style.setProperty('--py', (e.clientY - r.top) + 'px'); if(e.pointerType !== 'touch') b.style.translate = `${((e.clientX - r.left - r.width/2)*.14).toFixed(1)}px ${((e.clientY - r.top - r.height/2)*.2).toFixed(1)}px`; });
  disp.on(b, 'pointerleave', () => { b.style.translate = ''; });
});

/* ---------- everything below is driven by the scroll ---------- */
const d1 = {x:0, y:0, s:1};
function calc(){
  gsap.set(dear, {x:0, y:0, scale:1, xPercent:-50, yPercent:-50});
  const ph = $('ph'), r = ph.getBoundingClientRect(), s = stage.getBoundingClientRect();
  d1.s = parseFloat(getComputedStyle(ph).fontSize)/parseFloat(getComputedStyle(dear).fontSize);
  d1.x = r.left + r.width/2 - (s.left + s.width/2); d1.y = r.top + r.height/2 - (s.top + s.height/2);
}
const END = () => '+=' + innerHeight*2.6;
const letterTl = gsap.timeline({scrollTrigger:{trigger:$('contactPin'), start:'top top', end:END, scrub:.5, invalidateOnRefresh:true}});
gsap.set(dear, {xPercent:-50, yPercent:-50});
letterTl.fromTo(dear, {x:0, y:0, scale:1}, {x:() => { calc(); return d1.x; }, y:() => d1.y, scale:() => d1.s, duration:2, ease:'power3.inOut'}, 0)    /* Dear Kush shrinks and slides to the left as you scroll */
  .fromTo(words, {opacity:0, y:26}, {opacity:1, y:0, stagger:{amount:1.4}, duration:.5, ease:'power2.out'}, 1.1)                                     /* the paragraph writes itself in */
  .fromTo(fMsg, {opacity:0, y:20}, {opacity:1, y:0, duration:.5}, 3.0)
  .fromTo('#sendrow', {opacity:0, y:24, scale:.7}, {opacity:1, y:0, scale:1, duration:.6, ease:'back.out(2)'}, 3.4)
  .to({}, {duration:.3}, 4.0);
/* while the screen is closing and "Dear Kush" is arriving, the page must not scroll: otherwise the paragraph scrolls in before the heading */
let locked = false, joining = false, lockTimer = 0;   /* joining: the screen is closing, ignore the scroll correction below that looks like leaving backwards */
const stop = (e) => { if(locked && e.cancelable) e.preventDefault(); };
const stopKeys = (e) => { if(locked && [' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) e.preventDefault(); };
disp.on(window, 'wheel', stop, {passive:false}); disp.on(window, 'touchmove', stop, {passive:false}); disp.on(window, 'keydown', stopKeys);
function lockScroll(ms){ locked = true; const l = getLenis(); if(l) l.stop(); clearTimeout(lockTimer); lockTimer = setTimeout(unlockScroll, ms); }   /* the timer is only a safety net */
function unlockScroll(){ locked = false; joining = false; clearTimeout(lockTimer); const l = getLenis(); if(l) l.start(); }
disp.add(() => { clearTimeout(lockTimer); if(locked) unlockScroll(); });
const showIntro = () => gsap.fromTo(dear, {opacity:0, filter:'blur(14px)'}, {opacity:1, filter:'blur(0px)', duration:1.3, ease:'power3.out', clearProps:'filter'});   /* Dear Kush rises out of the ink, in the middle */
const pinST = ScrollTrigger.create({trigger:$('contactPin'), start:'top top', end:END, pin:true, invalidateOnRefresh:true,   /* no anticipatePin: it made fast scrolls count as 'entered' hundreds of px early */
 
  onEnter:() => { if(!filled){
    joining = true; const l = getLenis(); if(l) l.scrollTo(pinST.start, {immediate:true, force:true}); else window.scrollTo(0, pinST.start); lockScroll(JOIN_MS + 3500);           /* land exactly on the pin start, then hold still */
    inkIn(); setTimeout(showIntro, JOIN_MS*.8); setTimeout(unlockScroll, JOIN_MS*.8 + 1300);
  } },
  onLeaveBack:() => { if(filled && !joining){ inkOut(); gsap.to(dear, {opacity:0, duration:.3}); } },
  onRefresh:self => { if(self.progress > 0 && !filled){ filled = true; if(fluid) still(); else gsap.set(['#fbL', '#fbR'], {clipPath:i => `circle(${Math.hypot(innerWidth, innerHeight)*1.05}px at ${i ? 100 : 0}% 0%)`}); gsap.set(dear, {opacity:1}); } },
  onUpdate:self => stage.classList.toggle('live', self.progress > .95 && !done)});
disp.on(window, 'resize', () => { if(fluid){ fluid.resize(); if(filled) still(); } });

/* ---------- send ---------- */
function validate(){
  const bad = []; if(!fName.value.trim()) bad.push(fName);
  const c = fContact.value.trim(); if(!(/^\S+@\S+\.\S+$/.test(c) || /^[+\d][\d\s().-]{6,}$/.test(c))) bad.push(fContact);
  if(!fMsg.value.trim()) bad.push(fMsg);
  bad.forEach(el => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }); if(bad.length) bad[0].focus(); return !bad.length;
}
async function post(){
  if(FORMSPREE.includes('YOUR_FORM_ID')){ console.warn('Set FORMSPREE to your endpoint. Simulating a successful send.'); await new Promise(r => setTimeout(r, 900)); return true; }
  try{ const r = await fetch(FORMSPREE, {method:'POST', headers:{'Content-Type':'application/json', Accept:'application/json'}, body:JSON.stringify({name:fName.value.trim(), contact:fContact.value.trim(), service:SERVICES[si], message:fMsg.value.trim(), _gotcha:sec.querySelector('[name=_gotcha]').value})}); return r.ok; }catch(e){ return false; }
}
let sending = false;
disp.on(send, 'click', async () => {
  if(sending || done || !validate()) return; sending = true; msg.textContent = '';
  const okP = post(), arr = send.querySelector('.arr'), lab = send.querySelector('.lab'), w0 = send.offsetWidth, h0 = send.offsetHeight;
  gsap.set(send, {width:w0, height:h0});
  await gsap.timeline().to(arr, {x:90, y:-90, opacity:0, duration:.45, ease:'power3.in'}, 0).to(lab, {opacity:0, duration:.2}, 0).to(send, {width:18, height:18, paddingLeft:0, paddingRight:0, paddingTop:0, paddingBottom:0, duration:.55, ease:'back.in(2)'}, .12);
  if(!(await okP)){ gsap.to(send, {width:w0, height:h0, paddingLeft:28, paddingRight:8, paddingTop:8, paddingBottom:8, duration:.6, ease:'back.out(2)'}); gsap.to(lab, {opacity:1, duration:.3, delay:.35}); gsap.fromTo(arr, {x:-40, y:40, opacity:0}, {x:0, y:0, opacity:1, duration:.5, delay:.35}); msg.textContent = 'That did not go through. Please try again.'; sending = false; return; }
  farewell();
});
function farewell(){
  done = true; stage.classList.remove('live'); letterTl.progress(1); letterTl.scrollTrigger.kill(false, true); letterTl.kill();   /* freeze it exactly as it is: no revert */
  const r = send.getBoundingClientRect(), ring = document.createElement('div'); ring.className = 'ring'; ring.style.left = r.left + r.width/2 - 18 + 'px'; ring.style.top = r.top + r.height/2 - 18 + 'px'; sec.appendChild(ring);
  const ews = [...big.querySelectorAll('.ew')], ULEN = uline.getTotalLength();
  gsap.set('#done', {visibility:'visible'}); gsap.set(ews, {opacity:0}); gsap.set(uline, {strokeDasharray:ULEN, strokeDashoffset:ULEN}); gsap.set('#sub', {opacity:0});
  const t = gsap.timeline({onComplete:() => ring.remove()});
  t.to(send, {opacity:0, duration:.2}, .05).fromTo(ring, {scale:.3, opacity:1}, {scale:4, opacity:0, duration:.9, ease:'power2.out'}, .05)
   .to(words, {opacity:0, y:-14, stagger:{amount:.7}, duration:1, ease:'power1.inOut'}, 0)         /* the paragraph fades away gently */
   .to([fMsg, msg], {opacity:0, duration:.9, ease:'power1.inOut'}, .1)
   .to(dear, {x:0, y:0, scale:1, duration:2.4, ease:'power3.inOut'}, .7)                                                /* Dear Kush slowly drifts back to the middle */
   .to(dear, {opacity:0, filter:'blur(14px)', duration:1, ease:'power2.inOut'}, 3.6)                                    /* and melts into the reply */
   .fromTo(ews, {x:i => (i % 2 ? 1 : -1)*150, opacity:0, filter:'blur(10px)'}, {x:0, opacity:1, filter:'blur(0px)', duration:1.1, ease:'power3.out', stagger:.13}, 3.5)   /* words arrive from alternating sides */
   .to(uline, {strokeDashoffset:0, duration:1.2, ease:'power2.inOut'}, 4.5)                                             /* and a hand-drawn line underlines it */
   .fromTo('#sub', {opacity:0, y:14}, {opacity:1, y:0, duration:1, ease:'power3.out'}, 5);
}

/* ---------- words follow the cursor everywhere that is free ---------- */
let wi = 0, tx = null, ty = 0, acc = 0, lastW = 0; const trail = $('trail');
disp.on(window, 'pointermove', e => {
  if(e.pointerType === 'touch' || !filled) return;
  const cr = $('contactPin').getBoundingClientRect(), fr = footer.getBoundingClientRect(), c = column.getBoundingClientRect(), x = e.clientX, y = e.clientY;
  const inContact = y > cr.top && y < cr.bottom && !(x > c.left - 14 && x < c.right + 14 && y > c.top - 14 && y < c.bottom + 14);
  const inFooter = y > fr.top && y < fr.bottom - innerWidth*.2;
  const free = (inContact || inFooter) && !(e.target.closest && e.target.closest('.btn,.soc,.copy'));
  if(!free){ tx = null; return; }
  if(tx !== null) acc += Math.hypot(x - tx, y - ty); tx = x; ty = y;
  const now = performance.now(); if(acc > 85 && now - lastW > 90){ acc = 0; lastW = now; spawnWord(x, y); }
}, {passive:true});
function spawnWord(x, y){
  const el = document.createElement('span'); el.className = 'tw'; el.textContent = WORDS[wi++ % WORDS.length]; el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.fontSize = (26 + Math.random()*40) + 'px'; trail.appendChild(el);
  gsap.set(el, {xPercent:-50, yPercent:-50});
  gsap.timeline({onComplete:() => el.remove()}).fromTo(el, {opacity:0, scale:.7, rotation:(Math.random() - .5)*14, filter:'blur(8px)', y:12}, {opacity:.95, scale:1, filter:'blur(0px)', y:0, duration:.4, ease:'power3.out'}).to(el, {opacity:0, y:-26, filter:'blur(6px)', duration:.9, ease:'power2.in'}, '+=.35');
}

/* ---------- footer ---------- */
const resume = $('resume');
disp.on(resume, 'click', () => {                 /* the download starts; the button plays its own little show */
  const arr = resume.querySelector('.arr i:first-child'), bar = resume.querySelector('.bar'), sp = resume.querySelectorAll('.lab span');
  sp.forEach(s => s.textContent = 'Saved');
  gsap.timeline({onComplete:() => { sp.forEach(s => s.textContent = 'Resume'); gsap.set(arr, {clearProps:'transform,opacity'}); }}).fromTo(bar, {scaleX:0}, {scaleX:1, duration:.9, ease:'power2.inOut'}, 0).to(arr, {y:26, opacity:0, duration:.3, ease:'power2.in'}, 0).set(arr, {y:-26}, .32).to(arr, {y:0, opacity:1, duration:.6, ease:'bounce.out'}, .9).to(bar, {opacity:0, duration:.4}, 1.2).set(bar, {scaleX:0, opacity:1}, 1.7).to({}, {duration:.4}, 1.8);
});
gsap.fromTo('.soc li', {opacity:0, x:40}, {opacity:1, x:0, stagger:.1, duration:.9, ease:'power3.out', scrollTrigger:{trigger:footer, start:'top 70%'}});
gsap.fromTo('#resume', {opacity:0, y:-24}, {opacity:1, y:0, duration:.9, ease:'power3.out', scrollTrigger:{trigger:footer, start:'top 70%'}});

/* a giant word hides in the ink at the bottom; the cursor uncovers it wherever it passes */
const cv = $('creative'), cx = cv.getContext('2d'), mc = document.createElement('canvas'), mx = mc.getContext('2d'), tc = document.createElement('canvas'), tx2 = tc.getContext('2d');
let fp = {x:0, y:0, in:false, px:null, py:null}, fVisible = false;
function sizeFooter(){
  const w = cv.width = mc.width = tc.width = footer.clientWidth, h = cv.height = mc.height = tc.height = footer.clientHeight;
  tx2.clearRect(0, 0, w, h); tx2.font = 'italic 400 100px "Instrument Serif", serif'; const m = tx2.measureText('Creative'), fs = w*.94*100/m.width;
  tx2.font = `italic 400 ${fs}px "Instrument Serif", serif`; tx2.fillStyle = 'rgba(242,241,238,.94)'; tx2.textBaseline = 'alphabetic'; tx2.fillText('Creative', (w - m.width*fs/100)/2, h - fs*.06);
}
disp.on(footer, 'pointermove', e => { const r = footer.getBoundingClientRect(); fp.x = e.clientX - r.left; fp.y = e.clientY - r.top; fp.in = true; });
disp.on(footer, 'pointerleave', () => { fp.in = false; fp.px = null; });
const footIO = new IntersectionObserver(e => { fVisible = e[0].isIntersecting; });
footIO.observe(footer); disp.add(() => footIO.disconnect());
function drawFooter(){
  if(!fVisible) return;
  mx.globalCompositeOperation = 'destination-out'; mx.fillStyle = 'rgba(0,0,0,.045)'; mx.fillRect(0, 0, mc.width, mc.height); mx.globalCompositeOperation = 'source-over';
  if(fp.in){
    const x0 = fp.px === null ? fp.x : fp.px, y0 = fp.py === null ? fp.y : fp.py, n = Math.max(1, Math.ceil(Math.hypot(fp.x - x0, fp.y - y0)/16));
    for(let i = 1; i <= n; i++){ const x = x0 + (fp.x - x0)*i/n, y = y0 + (fp.y - y0)*i/n, g = mx.createRadialGradient(x, y, 0, x, y, 150); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)'); mx.fillStyle = g; mx.fillRect(x - 150, y - 150, 300, 300); }
    fp.px = fp.x; fp.py = fp.y;
  }
  cx.globalCompositeOperation = 'source-over'; cx.clearRect(0, 0, cv.width, cv.height); cx.drawImage(tc, 0, 0); cx.globalCompositeOperation = 'destination-in'; cx.drawImage(mc, 0, 0); cx.globalCompositeOperation = 'source-over';
}
let lastT = performance.now();
disp.loop(function frame(now){ const dt = Math.min(.05, (now - lastT)/1000); lastT = now; if(fluid && fluid.lost) recoverFluid(); sim(now, dt); drawFooter(); });   /* this loop is what steps and draws the ink */
document.fonts.ready.then(() => { measureRoller(); fit(fName); fit(fContact); grow(); sizeFooter(); disp.on(window, 'resize', () => { measureRoller(); fit(fName); fit(fContact); grow(); sizeFooter(); }); ScrollTrigger.refresh(); });
})
disp.add(() => ctx.revert())
return () => disp.dispose()
}
