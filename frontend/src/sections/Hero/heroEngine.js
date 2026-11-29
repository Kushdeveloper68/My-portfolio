import gsap from 'gsap'
import createFluid from '../../lib/createFluid'
import { createDisposer } from '../../lib/dom'

/* Hero engine: split headline, glitch laptop, liquid ink, loader tear. `sec` = the hero wrapper, `nav` = the global header. */
export default function initHero(sec, nav) {
      const d = createDisposer();
      const root = document.documentElement;
      const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
      const $ = id => sec.querySelector('#' + id);
      const h1 = $('h');

      const chars = [...h1.querySelectorAll('.ch')];
      const masks = chars.map(c => c.parentElement);
      const pills = [...h1.querySelectorAll('.pill')];
      const enter = [nav, h1, sec.querySelector('.foot')];
      const navLinks = [...nav.querySelectorAll('a')];
      const q = sel => [...sec.querySelectorAll(sel)];
      const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

      /* ---------- 2. the laptop: drawn in code, so it can show live product screens ---------- */
      const TW = 640, TH = 480;
      const SX = 82, SY = 42, SW = 476, SH = 276;           /* the screen inside the lid */
      const PAPER = '#fbfaf7', INK = '#121212';
      const MONO = 'ui-monospace,"SF Mono",Menlo,Consolas,monospace';
      const SANS = '"Mona Sans",system-ui,sans-serif';
      const ease3 = x => { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); };

      const mk = () => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; return c; };
      const frameC = mk(), texC = mk();
      const fc = frameC.getContext('2d'), tc = texC.getContext('2d');

      function rr(c, x, y, w, h, r) {
        r = Math.max(0, Math.min(r, w / 2, h / 2));
        c.beginPath(); c.moveTo(x + r, y);
        c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
        c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
      }
      (function drawFrame() {
        fc.fillStyle = 'rgba(0,0,0,.14)';
        fc.beginPath(); fc.ellipse(320, 436, 250, 13, 0, 0, 7); fc.fill();
        rr(fc, 60, 18, 520, 328, 24); fc.fillStyle = PAPER; fc.fill(); fc.lineWidth = 6; fc.strokeStyle = INK; fc.stroke();
        rr(fc, SX, SY, SW, SH, 10); fc.fillStyle = INK; fc.fill();
        rr(fc, 22, 352, 596, 34, 14); fc.fillStyle = PAPER; fc.fill(); fc.stroke();
        rr(fc, 262, 352, 116, 13, 6); fc.fillStyle = INK; fc.fill();
        fc.beginPath(); fc.arc(320, 30, 3.2, 0, 7); fc.fillStyle = INK; fc.fill();
      })();

      const chip = (c, label) => {
        rr(c, SW - 92, 10, 76, 24, 12); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke();
        c.fillStyle = '#fff'; c.font = '700 12px ' + MONO; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(label, SW - 54, 23); c.textAlign = 'left';
      };

      /* scene 1: UI, a landing page draws itself */
      function sceneUI(c, p) {
        const e = (a, b) => ease3((p - a) / (b - a));
        c.fillStyle = '#fff';
        [0, 1, 2].forEach(i => { c.globalAlpha = .9; c.beginPath(); c.arc(20 + i * 14, 22, 4, 0, 7); c.fill(); });
        rr(c, 70, 12, 230, 20, 10); c.globalAlpha = .55; c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke();
        c.globalAlpha = .7; c.font = '11px ' + MONO; c.textBaseline = 'middle'; c.fillText('yourproduct.app', 84, 23);
        c.globalAlpha = 1; chip(c, 'UI');
        rr(c, 34, 62, 250 * e(0, .35), 26, 13); c.fill();
        rr(c, 34, 98, 168 * e(.12, .47), 26, 13); c.fill();
        [220, 190, 130].forEach((w, i) => { c.globalAlpha = .55; rr(c, 34, 146 + i * 16, w * e(.3 + .06 * i, .6 + .06 * i), 6, 3); c.fill(); });
        c.globalAlpha = 1;
        rr(c, 34, 204, 104 * e(.55, .8), 30, 15); c.fill();
        rr(c, 150, 204, 104 * e(.62, .87), 30, 15); c.lineWidth = 2; c.stroke();
        /* picture block with a tiny landscape */
        c.save(); c.globalAlpha = e(.2, .6);
        rr(c, 300, 60, 150, 108, 10); c.lineWidth = 2; c.stroke(); c.clip();
        c.beginPath(); c.moveTo(300, 168); c.lineTo(352, 104); c.lineTo(388, 140); c.lineTo(414, 112); c.lineTo(450, 168); c.closePath(); c.fill();
        c.beginPath(); c.arc(416, 86, 13, 0, 7); c.fill();
        c.restore();
        [0, 1, 2].forEach(i => { c.globalAlpha = e(.5 + .05 * i, .8 + .05 * i); rr(c, 300 + i * 52, 186, 44, 18, 9); c.lineWidth = 1.5; c.stroke(); });
        c.globalAlpha = 1;
      }
      /* scene 2: API, a deploy types itself */
      const LINES = ['$ npm run ship', '> build        1.2s', '> tests        48 ok', 'POST /api/orders  201', '\u2713 live in 3 regions'];
      function sceneAPI(c, p, t) {
        c.fillStyle = '#fff'; c.textBaseline = 'middle';
        [0, 1, 2].forEach(i => { c.globalAlpha = .9; c.beginPath(); c.arc(20 + i * 14, 22, 4, 0, 7); c.fill(); });
        c.globalAlpha = 1; chip(c, 'API');
        const total = LINES.join('').length;
        let left = Math.floor(clamp(p * 1.15, 0, 1) * total), lastY = 0, lastW = 0;
        c.font = '700 21px ' + MONO;
        LINES.forEach((ln, i) => {
          const n = Math.max(0, Math.min(ln.length, left)); left -= ln.length;
          const txt = ln.slice(0, n);
          const y = 70 + i * 40;
          c.globalAlpha = i === 4 ? 1 : (i === 0 ? 1 : .78);
          c.fillText(txt, 30, y);
          if (n > 0 && n <= ln.length) { lastY = y; lastW = c.measureText(txt).width; }
        });
        c.globalAlpha = 1;
        if (Math.floor(t * 2) % 2 === 0) { c.fillRect(30 + lastW + 6, lastY - 11, 12, 22); }
      }
      /* scene 3: DATA, numbers settle and bars grow */
      const BARS = [96, 88, 92, 70, 64, 52, 44, 38, 30];
      function sceneData(c, p) {
        const e = (a, b) => ease3((p - a) / (b - a));
        c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.textBaseline = 'alphabetic';
        c.globalAlpha = 1; chip(c, 'DATA');
        c.globalAlpha = .6; c.font = '13px ' + MONO; c.fillText('p95 latency', 30, 58);
        c.globalAlpha = 1; c.font = '700 50px ' + SANS;
        const ms = Math.round(480 - (480 - 118) * e(0, .7));
        c.fillText(ms + 'ms', 30, 112);
        BARS.forEach((v, i) => {
          const h = v * 1.15 * e(.1 + i * .05, .5 + i * .05);
          c.globalAlpha = i === BARS.length - 1 ? 1 : .8;
          rr(c, 30 + i * 31, 248 - h, 19, h, 3); c.fill();
        });
        c.globalAlpha = .35; c.fillRect(30, 250, 276, 2);
        c.globalAlpha = .25; c.lineWidth = 10; c.beginPath(); c.arc(392, 164, 50, 0, Math.PI * 2); c.stroke();
        c.globalAlpha = 1; c.lineCap = 'round';
        c.beginPath(); c.arc(392, 164, 50, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * .999 * e(.2, .85)); c.stroke();
        c.lineCap = 'butt'; c.textAlign = 'center';
        c.font = '700 21px ' + SANS; c.fillText('99.9%', 392, 171);
        c.globalAlpha = .6; c.font = '11px ' + MONO; c.fillText('uptime', 392, 232); c.textAlign = 'left';
        c.globalAlpha = 1;
      }
      const SCENES = [sceneUI, sceneAPI, sceneData];
      const SC = 3.4;

      function drawTexture(t) {
        tc.clearRect(0, 0, TW, TH);
        tc.drawImage(frameC, 0, 0);
        const idx = Math.floor(t / SC) % 3, local = t % SC, p = clamp(local / 1.5, 0, 1);
        tc.save(); tc.translate(SX, SY); rr(tc, 0, 0, SW, SH, 10); tc.clip();
        SCENES[idx](tc, p, t);
        for (let i = 0; i < 3; i++) { tc.globalAlpha = 1; tc.fillStyle = i === idx ? '#fff' : 'rgba(255,255,255,.3)'; tc.beginPath(); tc.arc(SW / 2 - 14 + i * 14, SH - 10, 3, 0, 7); tc.fill(); }
        tc.restore();
        /* a glitch on every scene change: it opens fast and settles */
        const sg = local < .55 ? Math.exp(-local * 6) * .9 : (local > SC - .28 ? ((local - (SC - .28)) / .28) * .7 : 0);
        return sg;
      }

      /* ---------- the glitch shader: slice shift, mosaic that melts toward the bottom, colour split ---------- */
      const objC = $('obj');
      const gl = objC.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
      let o2d = null, glU = null, texture = null;
      if (gl) {
        const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
        const FRAG = `
precision mediump float;
varying vec2 v;
uniform sampler2D t;
uniform vec2 vel;
uniform float g, time;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
void main(){
  vec2 uv = v;
  float k = g;
  float bot = smoothstep(.38, 1., 1. - uv.y);
  float band = floor(uv.y * 26.);
  float n = h(vec2(band, floor(time * 16.)));
  uv.x += (n - .5) * .09 * step(.66 - .26*k, n) * k;
  float blocks = mix(400., 38., clamp(k*1.1, 0., 1.) * bot);
  uv = floor(uv * blocks + .5) / blocks;
  uv.y = mix(uv.y, floor(uv.y*7.)/7. + h(vec2(floor(uv.x*40.), floor(time*10.))) * .06, k * bot * .6);
  vec2 s = vel * .0011 * k + vec2(.0028 * k, 0.);
  vec4 c0 = texture2D(t, uv);
  vec4 c1 = texture2D(t, uv + s);
  vec4 c2 = texture2D(t, uv - s);
  float a = max(c0.a, max(c1.a, c2.a));
  vec3 col = vec3(c1.r, c0.g, c2.b);
  vec3 rb = .5 + .5 * vec3(sin(uv.x*14. + time*4.), sin(uv.x*14. + time*4. + 2.1), sin(uv.x*14. + time*4. + 4.2));
  col += k * .22 * bot * rb * c0.a * .5;
  gl_FragColor = vec4(col * a, a);
}`;
        const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
        const prog = gl.createProgram();
        gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
        gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
        gl.linkProgram(prog); gl.useProgram(prog);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, 'p');
        gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        glU = {};['vel', 'g', 'time', 't'].forEach(n => glU[n] = gl.getUniformLocation(prog, n));
        gl.uniform1i(glU.t, 0);
        gl.clearColor(0, 0, 0, 0);
      } else {
        o2d = objC.getContext('2d');
      }
      function drawObject(t, g, vx, vy) {
        if (gl) {
          gl.viewport(0, 0, objC.width, objC.height);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texC);
          gl.uniform2f(glU.vel, vx, -vy);
          gl.uniform1f(glU.g, g);
          gl.uniform1f(glU.time, t);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        } else {
          o2d.clearRect(0, 0, objC.width, objC.height);
          o2d.drawImage(texC, 0, 0, objC.width, objC.height);
        }
      }

      /* where the laptop sits and how big it is */
      const art = $('art');
      let objW = 380, objH = 285;
      const hasObj = () => art.offsetWidth > 0;
      const restPos = () => { const r = art.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
      function layoutObj() {
        const r = art.getBoundingClientRect();
        objW = Math.max(180, Math.min(420, r.width * .92, (r.height * .95) / .75));
        objH = objW * .75;
        const d = Math.min(devicePixelRatio || 1, 2);
        objC.width = Math.round(objW * d); objC.height = Math.round(objH * d);
        objC.style.width = objW + 'px'; objC.style.height = objH + 'px';
      }
      layoutObj();

      const O = { x: 0, y: 0, s: 1, ink: 0, burst: 0 };
      { const r = restPos(); O.x = r.x; O.y = r.y; }
      const placeObj = (bob, rot, sx, sy) => {
        objC.style.transform = 'translate3d(' + (O.x - objW / 2).toFixed(1) + 'px,' + (O.y - objH / 2 + bob).toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')';
      };


      let visible = true;
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '10% 0px' });
      io.observe(sec); d.add(() => io.disconnect());

      const mm = gsap.matchMedia();
      d.add(() => mm.revert());

      /* ---------- 3. full motion: entrance, ink, the laptop that follows the cursor ---------- */
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.set(chars, { yPercent: 118 });
        gsap.set(enter, { autoAlpha: 1 });

        let textReady = false, objReady = false;
        const tl = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' }, onComplete: () => { textReady = true; h1.classList.add('open'); } });
        tl.to(chars, { yPercent: 0, duration: 1.25, stagger: .02 }, .1)
          .from(pills, { width: 0, marginLeft: 0, marginRight: 0, duration: 1.5, ease: 'expo.inOut', clearProps: 'width,marginLeft,marginRight' }, .45)
          .from(pills.map(p => p.firstElementChild), { scale: 1.6, duration: 1.8, ease: 'expo.out', clearProps: 'transform' }, .45)
          .from(navLinks, { autoAlpha: 0, y: -10, duration: .8, stagger: .07, clearProps: 'transform' }, .25)
          .from(q('.lead, .cta > *'), { autoAlpha: 0, y: 16, duration: .9, stagger: .09, clearProps: 'transform' }, .9)
          .from(q('.icons li'), { autoAlpha: 0, y: 16, duration: .8, stagger: .06, clearProps: 'transform' }, 1.05)
          .from(q('.social-l'), { autoAlpha: 0, duration: .8 }, 1.05);

        /* ---- the ink: soft blobs are summed on a small canvas, then thresholded into one liquid shape ---- */
        const fluid = createFluid(), useFluid = !!fluid;
        if (fluid) sec.insertBefore(fluid.canvas, sec.firstChild);
        root.dataset.ink = useFluid ? 'fluid' : 'canvas';
        const inkC = $('ink');
        const ictx = inkC.getContext('2d');
        const dens = document.createElement('canvas');
        const dctx = dens.getContext('2d', { willReadFrequently: true });
        const K = .46;
        let IW = 0, IH = 0, outImg = null, out32 = null, inkDirty = false;
        function sizeInk() {
          IW = Math.ceil(innerWidth * K); IH = Math.ceil(innerHeight * K);
          dens.width = inkC.width = IW; dens.height = inkC.height = IH;
          outImg = ictx.createImageData(IW, IH); out32 = new Uint32Array(outImg.data.buffer);
        }
        sizeInk();
        const sprite = document.createElement('canvas'); sprite.width = sprite.height = 128;
        {
          const sc = sprite.getContext('2d'); const gr = sc.createRadialGradient(64, 64, 0, 64, 64, 64);
          gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.86)'); gr.addColorStop(.6, 'rgba(255,255,255,.46)'); gr.addColorStop(.85, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
          sc.fillStyle = gr; sc.fillRect(0, 0, 128, 128);
        }

        const pts = [];
        const baseR = () => clamp(objW * .2, 34, 96);
        const rnd = (a, b) => a + Math.random() * (b - a);
        const drop = (x, y, r, vx, vy, d, m) => { if (pts.length < 560) pts.push({ x, y, r, vx, vy, d, m: m || .93 }); };

        function stepInk(dtk, drying) {
          for (let i = pts.length - 1; i >= 0; i--) {
            const p = pts[i];
            p.x += p.vx * dtk; p.y += p.vy * dtk;
            const damp = Math.pow(p.m, dtk); p.vx *= damp; p.vy *= damp;
            p.r *= Math.pow(drying ? Math.min(p.d, .955) : p.d, dtk);
            if (p.r < 2.6) pts.splice(i, 1);
          }
        }
        function renderInk() {
          const head = O.ink > .03;
          if (!pts.length && !head) {
            if (inkDirty) { ictx.clearRect(0, 0, IW, IH); inkDirty = false; }
            return;
          }
          inkDirty = true;
          dctx.globalCompositeOperation = 'source-over';
          dctx.fillStyle = '#000'; dctx.fillRect(0, 0, IW, IH);
          dctx.globalCompositeOperation = 'lighter';
          for (let i = 0; i < pts.length; i++) {
            const p = pts[i], s = p.r * 2.6 * K;
            dctx.drawImage(sprite, p.x * K - s / 2, p.y * K - s / 2, s, s);
          }
          if (head) {
            const tt = performance.now() / 1000, hs = baseR() * O.ink;
            const blob = (ox, oy, m) => { const q = hs * m * 2.6 * K; dctx.drawImage(sprite, (O.x + ox) * K - q / 2, (O.y + oy) * K - q / 2, q, q); };
            blob(0, 0, 2.2);
            blob(Math.cos(tt * 1.9) * hs * .7, Math.sin(tt * 1.5) * hs * .55, 1.5);
            blob(Math.cos(tt * 1.3 + 2.1) * hs * .8, Math.sin(tt * 1.7 + 1) * hs * .65, 1.35);
            for (let i = 1; i < M - 1; i++) {                                       /* the tail, filled in between the nodes */
              const a = chain[i], b = chain[i + 1];
              const ra = a.r * O.ink, rb = b.r * O.ink;
              const dist = Math.hypot(a.x - b.x, a.y - b.y);
              const steps = Math.max(1, Math.ceil(dist / (Math.max(ra, rb, 6) * .55)));
              for (let k = 0; k < steps; k++) {
                const f = k / steps, r = ra + (rb - ra) * f, q = r * 2.6 * K * 1.15;
                dctx.drawImage(sprite, (a.x + (b.x - a.x) * f) * K - q / 2, (a.y + (b.y - a.y) * f) * K - q / 2, q, q);
              }
            }
          }
          const id = dctx.getImageData(0, 0, IW, IH).data;
          for (let i = 0, j = 0; i < out32.length; i++, j += 4) {
            const d = id[j];
            const a = d < 108 ? 0 : (d > 148 ? 255 : ((d - 108) * 6.4) | 0);
            out32[i] = (a << 24) | 0x0b0b0b;
          }
          ictx.putImageData(outImg, 0, 0);
        }
        /* ---- the rubber tail: nodes joined by springs. It stretches, thins, snaps back, and tears when pulled too far ---- */
        const M = 20;
        const chain = Array.from({ length: M }, () => ({ x: O.x, y: O.y, vx: 0, vy: 0, r: 0 }));
        function stepChain(dtk) {
          if (O.ink < .03) { chain.forEach(n => { n.x = O.x; n.y = O.y; n.vx = n.vy = 0; }); return; }
          const br = baseR(), D = Math.pow(.74, dtk);
          chain[0].x = O.x; chain[0].y = O.y;
          for (let i = 1; i < M; i++) {
            const a = chain[i - 1], b = chain[i];
            b.vx += (a.x - b.x) * .22 * dtk; b.vy += (a.y - b.y) * .22 * dtk;
            b.vx *= D; b.vy *= D;
            b.x += b.vx * dtk; b.y += b.vy * dtk;
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            const thin = clamp(1.25 - d / (br * 2.6), .3, 1);            /* stretched rubber gets thinner */
            b.r = br * (.22 + .98 * Math.pow(1 - i / M, 1.1)) * thin;
            if (i > 3 && d > br * 3.1 && Math.random() < .35) {             /* past its limit it tears and snaps back */
              drop(b.x, b.y, b.r * .95, b.vx * .5, b.vy * .5, .978);
              b.x = a.x - (a.x - b.x) * .12; b.y = a.y - (a.y - b.y) * .12;
              b.vx *= .15; b.vy *= .15;
            }
          }
        }
        const splash = (x, y) => {
          if (useFluid) {
            const W = innerWidth, H = innerHeight, asp = W / H, r = baseR() / H;
            for (let i = 0; i < 8; i++) {
              const a = Math.random() * Math.PI * 2, f = rnd(10, 26), d = rnd(.2, .75) * r * 2;
              const px = x / W + Math.cos(a) * d / asp, py = 1 - y / H + Math.sin(a) * d, rr = Math.pow(r * rnd(.28, .5), 2) / 1.1;
              fluid.splat(px, py, Math.cos(a) * f, Math.sin(a) * f, 1.6, rr, rr * 2);
            }
            return;
          }
          for (let i = 0; i < 40; i++) {
            const a = Math.random() * Math.PI * 2, sp = rnd(5, 16);
            drop(x, y, rnd(9, 24) * objW / 420 * 1.5, Math.cos(a) * sp, Math.sin(a) * sp, .982, .962);
          }
        };

        /* ---- following, resting, intro ---- */
        let loaderBusy = root.classList.contains('loading');
        let following = false, introTw = null, lastMove = 0;
        const qx = gsap.quickTo(O, 'x', { duration: .7, ease: 'power3' });
        const qy = gsap.quickTo(O, 'y', { duration: .7, ease: 'power3' });

        function goHome() {
          following = false;
          const r = restPos();
          gsap.to(O, { x: r.x, y: r.y, duration: 1.5, ease: 'elastic.out(1,.55)', overwrite: 'auto' });
          gsap.to(O, { ink: 0, duration: 1.1, ease: 'power2.in', overwrite: 'auto' });
          gsap.to(O, { s: 1, duration: 1.3, ease: 'elastic.out(1,.6)', overwrite: 'auto' });
        }
        function startFollow() {
          if (introTw) { introTw.kill(); introTw = null; }
          objReady = true; following = true;
          gsap.to(O, { ink: 1, duration: .9, ease: 'power3.out', overwrite: 'auto' });
          gsap.to(O, { s: .76, duration: .9, ease: 'elastic.out(1,.5)', overwrite: 'auto' });
        }
        const onMove = e => {
          if (loaderBusy || !visible || !hasObj()) return;
          lastMove = performance.now();
          if (!following) startFollow();
          qx(e.clientX); qy(e.clientY);
        };
        const onDown = e => {
          if (loaderBusy || !visible || !hasObj() || e.target.closest('a,button')) return;
          lastMove = performance.now();
          if (!following) startFollow();
          qx(e.clientX); qy(e.clientY);
          splash(e.clientX, e.clientY);
          gsap.fromTo(O, { s: .62, burst: 1 }, { s: .76, burst: 0, duration: .9, ease: 'elastic.out(1,.4)' });
        };
        const onLeave = () => { if (following) setTimeout(() => { if (performance.now() - lastMove > 250) goHome(); }, 300); };
        addEventListener('pointermove', onMove, { passive: true });
        addEventListener('pointerdown', onDown);
        document.addEventListener('mouseleave', onLeave);

        let lastOx = O.x, lastOy = O.y, smSp = 0, vxs = 0, vys = 0;
        /* intro: the laptop falls in from above with a glitch, and lands in its place */
        gsap.set(objC, { autoAlpha: 0 });
        const dropIn = () => {
          if (!hasObj()) return;
          const r = restPos();
          O.x = r.x; O.y = -objH; lastOx = O.x; lastOy = O.y; smSp = vxs = vys = 0;
          gsap.set(objC, { autoAlpha: 1 });
          gsap.fromTo(O, { burst: 1 }, { burst: 0, duration: 1.5, ease: 'power2.out' });
          introTw = gsap.to(O, { y: r.y, duration: 1.25, ease: 'bounce.out', onComplete() { introTw = null; objReady = true; } });
        };

        /* ---- one ticker drives the ink, the laptop and its glitch ---- */
        let T = 0, lastT = performance.now(), slowFrames = 0, degraded = false;
        let rot = 0, bobAmt = 0;
        const tick = () => {
          if (!hasObj()) return;
          const now = performance.now(), dtms = Math.min(50, now - lastT); lastT = now;
          const dtk = dtms / 16.67; T += dtms / 1000;
          if (loaderBusy) return;
          if (!visible) { if (following) goHome(); return; }
          if (useFluid && !degraded) { slowFrames = dtms > 34 ? slowFrames + 1 : Math.max(0, slowFrames - 2); if (slowFrames > 60) { degraded = true; fluid.degrade(); } }

          if (following && now - lastMove > 2400) goHome();

          const dx = O.x - lastOx, dy = O.y - lastOy, sp = Math.hypot(dx, dy);
          lastOx = O.x; lastOy = O.y;
          vxs += (dx - vxs) * .25; vys += (dy - vys) * .25; smSp += (sp - smSp) * .2;

          if (useFluid) {
            const W = innerWidth, H = innerHeight, asp = W / H;
            const hx = O.x / W, hy = 1 - O.y / H, live = O.ink > .04;
            if (live) {
              const rUV = baseR() / H * fluid.params.headR, rad = rUV * rUV / 1.15;
              let fx = dx / W, fy = -dy / H;
              if (asp > 1) fy /= asp; else fx *= asp;
              fluid.splat(hx, hy, fx * fluid.params.force, fy * fluid.params.force, 1.7 * O.ink, rad, rad * fluid.params.velR);
            }
            fluid.step(Math.min(dtms / 1000, 1 / 30), { head: [hx, hy], active: live, resting: !following && !introTw });
            fluid.render();
          } else {
            /* ink is left along the path the laptop travels */
            if (O.ink > .04 && sp > 1.2) {
              const br = baseR(), steps = Math.min(12, Math.ceil(sp / (br * .45)));
              for (let k = 1; k <= steps; k++) {
                const f = k / steps;
                drop(lastOx - dx * (1 - f), lastOy - dy * (1 - f), br * rnd(.45, .8), dx * .1 + rnd(-1, 1), dy * .1 + rnd(-1, 1), .984);
              }
              if (sp > 26) {
                const nx = -dy / sp, ny = dx / sp, side = Math.random() < .5 ? -1 : 1;
                drop(O.x, O.y, rnd(5, 12) * objW / 420 * 1.4, nx * side * rnd(3, 7), ny * side * rnd(3, 7), .968);
              }
            }
            stepInk(dtk, !following && !introTw);
            stepChain(dtk);
            renderInk();
          }

          const targetRot = clamp(vxs * .55, -16, 16);
          rot += (targetRot - rot) * .18;
          const stretch = 1 + Math.min(.08, smSp * .003);
          bobAmt += (((following || introTw) ? 0 : 1) - bobAmt) * .05;
          const bob = Math.sin(T * 1.6) * 5 * bobAmt;
          placeObj(bob, rot, O.s * stretch, O.s / stretch);

          const sg = drawTexture(T);
          const g = clamp(Math.max(smSp / 40 * .8, O.burst * .75, sg * .8), 0, .85);
          drawObject(T, g, clamp(vxs, -26, 26), clamp(vys, -26, 26));
        };
        gsap.ticker.add(tick);

        const onResize = () => {
          if (useFluid) fluid.resize();
          layoutObj(); sizeInk();
          if (!following && !introTw) { const r = restPos(); O.x = r.x; O.y = r.y; }
        };
        addEventListener('resize', onResize);

        /* ---------- the loader: a counter on black, then the black sheet thins, breaks and tears open ---------- */
        const loaderEl = $('loader');
        const numEl = $('ldNum');
        const capEls = [...loaderEl.querySelectorAll('.ld-cap span')];
        const lerp = (a, b, t) => a + (b - a) * t;

        if (!loaderBusy) {
          loaderEl.classList.remove('live'); numEl.classList.remove('live');
          gsap.delayedCall(.3, () => { tl.play(); gsap.delayedCall(.55, dropIn); });
        } else {
          const t0 = performance.now(), MIN_MS = 2400, MAX_MS = 6000, HOLD = 320, THIN = .55, OPEN = 2.3;
          const done = { fonts: false, img: false, fluid: true };
          const S = { t: 0 };
          let skipped = false, phase = 'count', shown = 0, holdAt = 0, lastL = t0;

          /* real milestones; none of them can hang the loader */
          const showNum = () => { if (done.fonts) return; done.fonts = true; gsap.to(numEl, { opacity: 1, duration: .5 }); };
          (document.fonts ? document.fonts.ready : Promise.resolve()).then(showNum);
          setTimeout(showNum, 900);
          const pillImg = h1.querySelector('.pill img');
          const imgOk = () => { done.img = true; };
          if (!pillImg || pillImg.complete) imgOk(); else { pillImg.addEventListener('load', imgOk); pillImg.addEventListener('error', imgOk); }
          setTimeout(imgOk, 3500);

          /* the whole screen becomes one black sheet of liquid */
          if (useFluid) {
            fluid.canvas.style.zIndex = 100;
            fluid.fill(1.7); fluid.render(true);
            loaderEl.style.background = 'transparent';
          }

          const skip = () => { if (phase === 'count') skipped = true; };
          d.on(window, 'pointerdown', skip); d.on(window, 'keydown', skip);

          function tearFrame(time) {
            if (time < THIN) {                                         /* the sheet is stretched thin at the centre */
              const a = time / THIN;
              fluid.erase(.5, .5, lerp(.003, .02, a), a * a * .8, time, 0);
            } else {                                                 /* it breaks: a sudden hole, then the tear speeds up */
              const b = clamp((time - THIN) / OPEN, 0, 1);
              const snap = 1 - Math.pow(1 - Math.min(1, b / .08), 3);
              const grow = Math.pow(clamp((b - .08) / .92, 0, 1), 1.6);
              const R = (.22 * snap + .78 * grow) * 1.5;
              fluid.erase(.5, .5, Math.pow(R / .78, 2) + .0004, 1, time, 1);
              fluid.radial(.5, .5, R * 1.05, .045 + R * .05, 70 * (1 - b * .5), time);
            }
          }
          function startTear() {
            phase = 'tear';
            loaderEl.classList.add('live'); numEl.classList.add('live');
            root.classList.remove('loading');                        /* the page now waits underneath the sheet */
            gsap.to(numEl, { scale: 1.35, opacity: 0, duration: .6, ease: 'power2.in' });
            gsap.to(capEls, { opacity: 0, duration: .3 });
            gsap.to(S, { t: THIN + OPEN, duration: THIN + OPEN, ease: 'none', onComplete: endTear });
            gsap.delayedCall(THIN + .15, () => tl.play());            /* the headline rises as the hole opens */
            gsap.delayedCall(THIN + .65, dropIn);                    /* and the laptop falls in */
            if (!useFluid) {
              loaderEl.classList.add('mask');
              gsap.fromTo(loaderEl, { '--r': 0 }, { '--r': Math.hypot(innerWidth, innerHeight) / 2 + 40, duration: OPEN + .2, delay: THIN * .6, ease: 'power3.inOut' });
            }
          }
          function endTear() {
            phase = 'done';
            if (useFluid) { fluid.erase(.5, .5, 100, 1, 0, 0); fluid.render(true); fluid.canvas.style.zIndex = ''; if (!fine) fluid.degrade(); }
            gsap.ticker.remove(loaderTick);
            loaderEl.classList.remove('live'); numEl.classList.remove('live');
            loaderBusy = false;
            try { sessionStorage.setItem('kush-portfolio-seen', '1'); } catch (e) { }
          }
          function loaderTick() {
            const now = performance.now(), dt = Math.min(.05, (now - lastL) / 1000), el = now - t0; lastL = now;
            if (phase === 'count') {
              const real = (done.fonts ? 40 : 0) + (done.img ? 35 : 0) + (done.fluid ? 25 : 0);
              const cap = Math.min(100, el / MIN_MS * 100);
              const target = (skipped || el > MAX_MS) ? 100 : Math.min(real, cap);
              shown += (target - shown) * (1 - Math.pow(.002, dt));
              if (target >= 100 && shown > 99.2) shown = 100;
              numEl.textContent = String(Math.min(100, Math.round(shown))).padStart(2, '0');
              numEl.style.setProperty('--lw', (125 - 45 * shown / 100).toFixed(1));
              capEls.forEach((c, i) => c.classList.toggle('on', shown >= (i + 1) * 33.3));
              if (shown >= 100) { phase = 'hold'; holdAt = now; }
            } else if (phase === 'hold' && now - holdAt > HOLD) {
              startTear();
            }
            if (useFluid) {
              if (phase === 'tear') tearFrame(S.t);
              fluid.step(dt || 1 / 60, { head: [.5, .5], active: false, resting: false, hold: true });
              fluid.render(phase !== 'tear' || S.t < THIN);
            }
          }
          gsap.ticker.add(loaderTick);
          d.add(() => gsap.ticker.remove(loaderTick));
        }

        /* ---- the headline widens near the pointer: Mona Sans has a width axis ---- */
        let removeWidth = () => { };
        if (fine) {
          const BASE = 88, PEAK = 116;
          const setW = chars.map(c => gsap.quickTo(c, '--w', { duration: .55, ease: 'power3.out' }));
          const EL = { duration: 1.1, ease: 'elastic.out(1,.55)' };
          const setX = chars.map(c => gsap.quickTo(c, 'x', EL)), setY = chars.map(c => gsap.quickTo(c, 'y', EL));
          const setSk = chars.map(c => gsap.quickTo(c, 'skewX', EL)), setSy = chars.map(c => gsap.quickTo(c, 'scaleY', EL));
          const lastX = chars.map(() => 0), lastY = chars.map(() => 0), lastK = chars.map(() => 0);
          let px = -9999, py = -9999, dirty = false, pushed = false;
          const mv = e => { px = e.clientX; py = e.clientY; dirty = true; };
          const out = () => { px = py = -9999; dirty = true; };
          addEventListener('pointermove', mv, { passive: true });
          document.addEventListener('mouseleave', out);
          const wtick = () => {
            if (!textReady || !visible) return;
            const headOn = O.ink > .08;
            if (!dirty && !headOn && !pushed) return;
            dirty = false;
            const R = Math.max(170, innerWidth * .15);
            const hx = O.x, hy = O.y, PR = baseR() * 3.4;
            const rects = masks.map(m => m.getBoundingClientRect());      /* all reads first */
            let any = false;
            rects.forEach((r, i) => {
              const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
              setW[i](BASE + (PEAK - BASE) * Math.exp(-Math.pow(Math.hypot(px - cx, py - cy) / R, 2)));
              let ox = 0, oy = 0, kk = 0;
              if (headOn) {
                const ddx = cx - hx, ddy = cy - hy, dist = Math.hypot(ddx, ddy) || 1;
                if (dist < PR) { kk = Math.pow(1 - dist / PR, 2) * O.ink; ox = ddx / dist * kk * 28; oy = ddy / dist * kk * 28; any = true; }
              }
              if (Math.abs(ox - lastX[i]) > .35 || Math.abs(oy - lastY[i]) > .35 || Math.abs(kk - lastK[i]) > .02 || (!kk && (lastX[i] || lastY[i] || lastK[i]))) {
                setX[i](ox); setY[i](oy);
                setSk[i](clamp(vxs * 1.2, -24, 24) * kk);                          /* letters lean with the flow */
                setSy[i](1 + clamp(Math.hypot(vxs, vys) * .02, 0, .42) * kk);       /* and stretch with it */
                lastX[i] = ox; lastY[i] = oy; lastK[i] = kk;
              }
            });
            pushed = any;
          };
          gsap.ticker.add(wtick);
          removeWidth = () => {
            gsap.ticker.remove(wtick);
            removeEventListener('pointermove', mv);
            document.removeEventListener('mouseleave', out);
          };
        }

        return () => {
          removeWidth();
          if (useFluid) fluid.dispose();
          gsap.ticker.remove(tick);
          removeEventListener('pointermove', onMove);
          removeEventListener('pointerdown', onDown);
          removeEventListener('resize', onResize);
          document.removeEventListener('mouseleave', onLeave);
        };
      });

      /* ---------- 4. reduced motion: everything rests, the laptop shows its first screen ---------- */
      mm.add('(prefers-reduced-motion: reduce)', () => {
        root.classList.remove('loading');
        gsap.set(enter, { autoAlpha: 1 });
        gsap.set(objC, { autoAlpha: 1 });
        const r = restPos(); O.x = r.x; O.y = r.y;
        drawTexture(1.4);
        drawObject(1.4, 0, 0, 0);
        placeObj(0, 0, 1, 1);
        const onResize = () => { layoutObj(); const q = restPos(); O.x = q.x; O.y = q.y; drawObject(1.4, 0, 0, 0); placeObj(0, 0, 1, 1); };
        addEventListener('resize', onResize);
        return () => removeEventListener('resize', onResize);
      });

      return () => d.dispose();
}
