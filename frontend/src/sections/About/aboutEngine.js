import gsap from "gsap";
import Matter from "matter-js";
import createFluid from "../../lib/createFluid";
import { createDisposer } from "../../lib/dom";

/* About engine: scroll-driven typography (heading melts, DEVELOPER scatters and lands in the paragraph),
   falling desk objects (Matter.js) and the ink that reveals the paragraph. `sec` = section wrapper. */
export default function initAbout(sec, { portrait }) {
  const d = createDisposer();
  const root = sec;
  let dead = false;
  d.add(() => {
    dead = true;
  });
  const $ = (id) => sec.querySelector("#" + id);
  const ctx = gsap.context(() => {
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const rand = (a, b) => a + Math.random() * (b - a);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
    /* GSAP enhances hover, fluid and physics. Matter.js is optional; a failed Matter CDN
     must never stop the core scroll-driven typography sequence. */
    const about = $("aboutRoot"),
      stage = $("aboutStage");
    const desk = $("desk"),
      sentence = $("aboutSentence"),
      para = $("para");
    const developerWord = $("developerWord");

    /* ---------- 1. the heading: letters, live words with a pill that opens on hover ---------- */
    const letters = [...sentence.querySelectorAll(".ch")];
    letters.forEach((c) => {
      c._a = !!c.closest(".em");
    }); /* "ship." keeps the accent colour everywhere */

    const ART = {
      sketch:
        '<path d="M8 32 C20 6 32 40 48 22 S74 8 92 26"/><circle cx="92" cy="26" r="2.4"/>',
      product:
        '<rect x="10" y="6" width="80" height="34" rx="5"/><path d="M10 15 H90"/><path d="M18 24 H46"/><path d="M18 31 H36"/><rect x="56" y="22" width="26" height="12" rx="3"/>',
      team: '<circle cx="34" cy="23" r="13"/><circle cx="50" cy="23" r="13"/><circle cx="66" cy="23" r="13"/>',
      ship: '<path d="M8 24 L90 8 L62 38 L50 27 Z"/><path d="M50 27 L90 8"/>',
    };
    let hf = 0; /* heading fade, 0 = fully shown */
    const EL = { duration: 1.1, ease: "elastic.out(1,.55)" };
    const lives = [...sentence.querySelectorAll(".live")].map((el) => {
      const pill = document.createElement("i");
      pill.className = "pill";
      pill.innerHTML =
        '<svg viewBox="0 0 100 46" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
        ART[el.dataset.k] +
        "</svg>";
      el.appendChild(pill);
      d.add(() => pill.remove());
      const shapes = [...pill.querySelectorAll("svg > *")];
      shapes.forEach((s) => {
        const L = s.getTotalLength();
        s.style.strokeDasharray = L;
        s.style.strokeDashoffset = L;
      });
      const tl = gsap
        .timeline({ paused: true })
        .to(
          pill,
          {
            width: "1.5em",
            marginLeft: ".1em",
            duration: 0.7,
            ease: "expo.out",
          },
          0,
        )
        .to(
          shapes,
          {
            strokeDashoffset: 0,
            duration: 0.9,
            ease: "power2.out",
            stagger: 0.1,
          },
          0.1,
        );
      const lets = [...el.querySelectorAll(".ch")];
      const sw = lets.map((c) => gsap.quickTo(c, "--w", EL)),
        sy = lets.map((c) => gsap.quickTo(c, "scaleY", EL));
      const on = () => {
        if (hf > 0.5) return;
        tl.timeScale(1).play();
        sw.forEach((f) => f(124));
        sy.forEach((f) => f(1.08));
      };
      const off = () => {
        tl.timeScale(1.6).reverse();
        sw.forEach((f) => f(88));
        sy.forEach((f) => f(1));
      };
      d.on(el, "pointerenter", on);
      d.on(el, "pointerleave", off);
      return { el, tl, on, off };
    });
    let userMoved = false;
    d.on(
      window,
      "pointermove",
      () => {
        userMoved = true;
      },
      { once: true },
    );
    const hintCall = gsap.delayedCall(2.6, () => {
      /* a gentle hint that the words are alive */
      if (userMoved || hf > 0.05) return;
      lives[0].on();
      gsap.delayedCall(1.3, () => {
        if (!userMoved && !dead) lives[0].off();
      });
    });
    d.add(() => hintCall.kill());

    /* ---------- 2. paragraph targets: each empty slot is a measured landing point ---------- */
    const copyWords = [...para.querySelectorAll(".copy-word")];
    const slots = [...para.querySelectorAll(".slot")];
    const devLetters = [...sec.querySelectorAll(".dev-letter")];
    const landing = devLetters.map((letter, i) => ({ letter, slot: slots[i] }));
    if (slots.length !== 9 || devLetters.length !== 9)
      console.error(
        "About animation expected 9 source letters and 9 target slots.",
      );

    /* ---------- 3. the falling desk (physics) ---------- */
    /* ---------- 3. falling desk objects (optional Matter.js enhancement) ---------- */
    let dropFrame = () => {},
      resizeDesk = () => {};
    {
      const {
        Engine,
        Runner,
        Bodies,
        Body,
        Composite,
        Mouse,
        MouseConstraint,
        Events,
      } = Matter;
      const engine = Engine.create();
      engine.gravity.y = 1.1;
      let W = stage.clientWidth,
        H = stage.clientHeight,
        floor,
        wl,
        wr;
      function walls() {
        W = stage.clientWidth;
        H = stage.clientHeight;
        Composite.remove(engine.world, [floor, wl, wr].filter(Boolean));
        floor = Bodies.rectangle(W / 2, H + 60, W * 3, 120, {
          isStatic: true,
          friction: 0.9,
        });
        wl = Bodies.rectangle(-60, H / 2, 120, H * 6, { isStatic: true });
        wr = Bodies.rectangle(W + 60, H / 2, 120, H * 6, { isStatic: true });
        Composite.add(engine.world, [floor, wl, wr]);
      }
      walls();
      resizeDesk = walls;

      const LINE = "#8f8e89",
        FILL = "#f6f5f2";
      const uri = (w, h, inner) =>
        "data:image/svg+xml;utf8," +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
            w +
            " " +
            h +
            '" width="' +
            w +
            '" height="' +
            h +
            '" fill="' +
            FILL +
            '" stroke="' +
            LINE +
            '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' +
            inner +
            "</svg>",
        );
      let rings = "";
      for (let y = 28; y <= 172; y += 24)
        rings += '<circle cx="14" cy="' + y + '" r="5"/>';
      let keys = "";
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 10; c++)
          keys +=
            '<rect x="' +
            (22 + c * 23.5) +
            '" y="' +
            (20 + r * 17) +
            '" width="18" height="12" rx="2" fill="none"/>';
      const ITEMS = [
        {
          w: 220,
          h: 150,
          svg: '<rect x="34" y="8" width="152" height="100" rx="8"/><rect x="46" y="20" width="128" height="76" rx="3" fill="none"/><rect x="8" y="112" width="204" height="18" rx="9"/><path d="M92 116 H128" fill="none"/>',
        },
        {
          w: 270,
          h: 100,
          svg:
            '<rect x="8" y="10" width="254" height="80" rx="10"/>' +
            keys +
            '<rect x="70" y="68" width="130" height="12" rx="3" fill="none"/>',
        },
        {
          w: 150,
          h: 200,
          svg:
            '<rect x="14" y="8" width="126" height="184" rx="10"/>' +
            rings +
            '<path d="M44 60 H112 M44 84 H112 M44 108 H92" fill="none"/>',
        },
        {
          w: 130,
          h: 130,
          svg: '<path d="M28 48 H92 V78 a32 32 0 0 1 -64 0 Z"/><path d="M92 56 H100 a14 14 0 0 1 0 28 H90" fill="none"/><ellipse cx="60" cy="116" rx="50" ry="8"/><path d="M48 36 c-7 -9 7 -15 0 -26 M68 36 c-7 -9 7 -15 0 -26" fill="none"/>',
        },
        {
          w: 180,
          h: 160,
          svg: '<path d="M30 112 V84 a60 60 0 0 1 120 0 V112" fill="none"/><rect x="16" y="98" width="30" height="54" rx="13"/><rect x="134" y="98" width="30" height="54" rx="13"/>',
        },
        {
          w: 180,
          h: 130,
          svg: '<rect x="10" y="30" width="160" height="90" rx="12"/><rect x="62" y="14" width="48" height="22" rx="6"/><circle cx="90" cy="76" r="28"/><circle cx="90" cy="76" r="13" fill="none"/><circle cx="144" cy="50" r="4"/>',
        },
        {
          w: 120,
          h: 180,
          svg: '<path d="M60 124 C40 94 40 64 60 32 C80 64 80 94 60 124 Z"/><path d="M60 112 C30 104 20 84 24 60 C48 68 58 90 60 112 Z"/><path d="M60 112 C90 104 100 84 96 60 C72 68 62 90 60 112 Z"/><path d="M30 124 H90 L82 172 H38 Z"/>',
        },
        {
          w: 90,
          h: 160,
          svg: '<rect x="10" y="6" width="70" height="148" rx="14"/><path d="M36 17 H54" fill="none"/><rect x="18" y="28" width="54" height="104" rx="4" fill="none"/><path d="M38 143 H52" fill="none"/>',
        },
        {
          w: 130,
          h: 130,
          svg: '<path d="M12 12 H118 V88 L88 118 H12 Z"/><path d="M118 88 H88 V118" fill="none"/><path d="M28 44 H98 M28 64 H98 M28 84 H64" fill="none"/>',
        },
        {
          w: 230,
          h: 30,
          svg: '<path d="M8 15 L34 3 H212 V27 H34 Z"/><path d="M34 3 V27 M196 3 V27 M8 15 H20" fill="none"/>',
        },
        {
          w: 190,
          h: 140,
          html: '<div class="fr"><svg viewBox="0 0 160 110" fill="none" stroke="#8f8e89" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="118" cy="30" r="12"/><path d="M6 100 L52 46 L80 78 L100 58 L154 100 Z"/></svg></div>',
        },
      ];
      /* the photograph: replace the src with your own picture, it is shown in black and white */
      const ADMIN = {
        w: 200,
        h: 262,
        html:
          '<div class="fr"><img src="' +
          portrait +
          '" alt="" onerror="this.onerror=null;this.src=\'https://picsum.photos/seed/portrait-admin/420/540?grayscale\'"></div>',
      };

      const items = [];
      function spawn(spec, x) {
        if (dead) return;
        const sc = clamp(innerWidth / 1440, 0.5, 1),
          w = spec.w * sc,
          h = spec.h * sc;
        const el = document.createElement("div");
        el.className = "it";
        el.style.width = w + "px";
        el.style.height = h + "px";
        el.innerHTML =
          spec.html ||
          '<img src="' +
            uri(spec.w, spec.h, spec.svg) +
            '" alt="" draggable="false">';
        desk.appendChild(el);
        const body = Bodies.rectangle(
          x,
          -h - rand(0, 160),
          w * 0.94,
          h * 0.94,
          {
            restitution: 0.3,
            friction: 0.6,
            frictionAir: 0.004,
            density: 0.0012,
            angle: rand(-0.7, 0.7),
            chamfer: { radius: Math.min(w, h) * 0.08 },
          },
        );
        Body.setAngularVelocity(body, rand(-0.04, 0.04));
        Composite.add(engine.world, body);
        items.push({ el, body, w, h });
      }
      Events.on(engine, "afterUpdate", () => {
        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i],
            p = it.body.position;
          if (p.y > H + 900) {
            Composite.remove(engine.world, it.body);
            it.el.remove();
            items.splice(i, 1);
            continue;
          }
          it.el.style.transform =
            "translate(" +
            (p.x - it.w / 2).toFixed(1) +
            "px," +
            (p.y - it.h / 2).toFixed(1) +
            "px) rotate(" +
            it.body.angle.toFixed(3) +
            "rad)";
        }
      });
      const runner = Runner.create();
      Runner.run(runner, engine);
      d.add(() => {
        Runner.stop(runner);
        Engine.clear(engine);
        items.forEach((it) => it.el.remove());
        items.length = 0;
      });
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
        ITEMS.forEach((spec, i) =>
          setTimeout(() => spawn(spec, rand(W * 0.1, W * 0.9)), 500 + i * 230),
        );
      });
      let frameDropped = false;
      dropFrame = () => {
        if (frameDropped) return;
        frameDropped = true;
        spawn(ADMIN, W * 0.74);
      };

      if (fine) {
        /* pick things up and throw them (not on touch: it would block scrolling) */
        const mouse = Mouse.create(stage);
        mouse.element.removeEventListener("mousewheel", mouse.mousewheel);
        mouse.element.removeEventListener("DOMMouseScroll", mouse.mousewheel);
        Composite.add(
          engine.world,
          MouseConstraint.create(engine, {
            mouse,
            constraint: {
              stiffness: 0.18,
              damping: 0.1,
              render: { visible: false },
            },
          }),
        );
        d.add(() => {
          const el = mouse.element;
          [
            "mousemove",
            "mousedown",
            "mouseup",
            "touchmove",
            "touchstart",
            "touchend",
          ].forEach((t) =>
            el.removeEventListener(
              t,
              mouse[
                t
                  .replace("touch", "mouse")
                  .replace("mousestart", "mousedown")
                  .replace("mouseend", "mouseup")
              ],
            ),
          );
        });
      }
    }

    /* ---------- 4. the ink that reveals the paragraph ---------- */
    const fluid = createFluid();
    if (fluid) stage.insertBefore(fluid.canvas, sentence);
    else root.classList.add("noink");
    if (fluid) root.classList.add("inkon");
    d.add(() => {
      if (fluid) fluid.dispose();
      root.classList.remove("inkon", "noink");
    });
    const RGB = fluid
      ? "224,223,220"
      : "18,18,18"; /* difference-blend source colour (paper minus ink) */
    const baseR = () =>
      clamp(Math.min(stage.clientWidth, stage.clientHeight) * 0.075, 36, 84);
    const C = { x: 0, y: 0, tx: 0, ty: 0, ink: 0 };
    let active = false,
      lastMove = 0,
      lastCx = 0,
      lastCy = 0,
      sweepTw = null,
      swept = false,
      lastLive = 0;
    const wake = (x, y) => {
      if (active) return;
      active = true;
      C.x = C.tx = x;
      C.y = C.ty = y;
      lastCx = x;
      lastCy = y;
      gsap.to(C, {
        ink: 1,
        duration: 0.7,
        ease: "power3.out",
        overwrite: "auto",
      });
    };
    const rest = () => {
      if (!active) return;
      active = false;
      gsap.to(C, { ink: 0, duration: 1, ease: "power2.in", overwrite: "auto" });
    };
    d.on(
      stage,
      "pointermove",
      (e) => {
        if (sweepTw) {
          sweepTw.kill();
          sweepTw = null;
        }
        const r = stage.getBoundingClientRect(),
          x = e.clientX - r.left,
          y = e.clientY - r.top;
        lastMove = performance.now();
        wake(x, y);
        C.tx = x;
        C.ty = y;
      },
      { passive: true },
    );
    d.on(stage, "pointerleave", rest);

    /* once, so people learn the trick: the ink writes across the paragraph by itself */
    function hint() {
      if (!fluid || swept) return;
      swept = true;
      const pr = para.getBoundingClientRect(),
        sr = stage.getBoundingClientRect();
      const x0 = pr.left - sr.left,
        y0 = pr.top - sr.top,
        prog = { t: 0 };
      wake(x0, y0 + pr.height * 0.1);
      C.tx = x0;
      C.ty = y0 + pr.height * 0.1;
      sweepTw = gsap.to(prog, {
        t: 1,
        duration: 2.6,
        ease: "power1.inOut",
        onUpdate() {
          C.tx =
            x0 +
            pr.width *
              (0.5 + 0.46 * Math.sin(prog.t * Math.PI * 3 - Math.PI / 2));
          C.ty = y0 + pr.height * (0.08 + 0.84 * prog.t);
          lastMove = performance.now();
        },
        onComplete() {
          sweepTw = null;
        },
      });
    }

    /* ---------- 5. one ticker: a smoothed scroll value drives the whole sequence ----------
     0.00-0.23  heading fills, then melts upward letter by letter
     0.21-0.41  DEVELOPER rises in as an outline, breathes apart and fills solid
     0.41-0.55  the letters scatter across the whole canvas
     0.44-0.64  the paragraph blurs in word by word, with empty underlined slots
     0.60-1.00  one by one, each letter glides home into its slot as you scroll */
    const E = { v: 0 };
    gsap.to(E, { v: 1, duration: 1.6, ease: "power3.out", delay: 0.2 });
    const smooth = (a, b, v) => {
      const x = clamp((v - a) / (b - a));
      return x * x * (3 - 2 * x);
    };
    const easeIO = (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);
    const mix = (a, b, t) => a + (b - a) * t;
    /* where each glyph rests while scattered: [x, y] as a fraction of the stage, and a tilt in degrees.
     Kept to the edges so the paragraph in the middle stays readable. */
    const SCATTER = [
      [0.12, 0.19, -18],
      [0.85, 0.16, 14],
      [0.27, 0.85, 11],
      [0.74, 0.83, -13],
      [0.07, 0.52, 22],
      [0.93, 0.47, -20],
      [0.47, 0.09, -8],
      [0.57, 0.92, 16],
      [0.19, 0.38, -26],
    ];
    const SCATTER_M = [
      [0.16, 0.12, -18],
      [0.84, 0.12, 14],
      [0.22, 0.9, 11],
      [0.78, 0.88, -13],
      [0.1, 0.28, 22],
      [0.9, 0.26, -20],
      [0.5, 0.06, -8],
      [0.5, 0.95, 16],
      [0.12, 0.75, -26],
    ];
    let geo = null;
    function measure() {
      const sr = stage.getBoundingClientRect();
      const keepL = devLetters.map((l) => l.style.transform),
        keepW = copyWords.map((w) => w.style.transform);
      devLetters.forEach((l) => (l.style.transform = "none"));
      copyWords.forEach((w) => (w.style.transform = "none"));
      const devFont = parseFloat(getComputedStyle(developerWord).fontSize);
      const paraFont = parseFloat(getComputedStyle(para).fontSize);
      geo = landing.map(({ letter, slot }) => {
        const a = letter.getBoundingClientRect(),
          b = slot.getBoundingClientRect();
        return {
          ax: a.left + a.width / 2 - sr.left,
          ay: a.top + a.height / 2 - sr.top,
          dx: b.left + b.width / 2 - (a.left + a.width / 2),
          dy: b.top + b.height / 2 - (a.top + a.height / 2),
        };
      });
      geo.scale = paraFont / devFont;
      devLetters.forEach((l, i) => (l.style.transform = keepL[i]));
      copyWords.forEach((w, i) => (w.style.transform = keepW[i]));
    }
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
      geo = null;
    });

    let PS = 0,
      last = performance.now();
    const aboutTick = () => {
      const now = performance.now(),
        dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!geo) measure();
      const W = stage.clientWidth,
        H = stage.clientHeight,
        narrow = W < 700;

      const r = about.getBoundingClientRect(),
        max = Math.max(1, about.offsetHeight - innerHeight);
      const target = clamp(-r.top / max);
      PS +=
        (target - PS) *
        (1 - Math.pow(0.003, dt)); /* soft, inertial follow of the scroll */
      if (Math.abs(target - PS) < 0.0002) PS = target;
      /* the first 78% of the scroll plays the story, the last part rebuilds DEVELOPER */
      const P = clamp(PS / 0.78);
      const back = clamp((PS - 0.8) / 0.18);

      /* 1) the heading: outline fills to solid, then melts upward letter by letter */
      const fill = smooth(0.01, 0.09, P);
      hf = smooth(0.07, 0.23, P);
      const n = letters.length;
      letters.forEach((c, i) => {
        const e = clamp(E.v * 1.8 - (i / n) * 0.8);
        const k = clamp(hf * 1.7 - (i / n) * 0.7);
        c.style.opacity = (e * (1 - k)).toFixed(3);
        c.style.translate = "0 " + (-k * 46 + (1 - e) * 30).toFixed(1) + "px";
        c.style.filter = k > 0.001 ? `blur(${(k * 6).toFixed(2)}px)` : "";
        const rgb = c._a ? "196,68,31" : RGB;
        c.style.color = `rgba(${rgb},${fill.toFixed(3)})`;
        c.style.webkitTextStroke = `${(1.25 * (1 - fill)).toFixed(2)}px rgba(${rgb},${(1 - fill).toFixed(3)})`;
      });
      sentence.style.visibility = hf > 0.999 ? "hidden" : "visible";
      sentence.style.pointerEvents = hf > 0.5 ? "none" : "";

      /* 2) DEVELOPER, 3) the scatter, 5) the journey home */
      const fan = smooth(0.31, 0.41, P);
      const devFill = smooth(0.32, 0.4, P);
      const scatter = easeIO(clamp((P - 0.41) / 0.14));
      const SC = narrow ? SCATTER_M : SCATTER;
      landing.forEach(({ letter, slot }, i) => {
        const g = geo[i],
          c = i - 4,
          alt = i % 2 ? 1 : -1;
        const intro = easeOut(
          clamp(clamp((P - 0.21) / 0.11) * 1.6 - (i / 9) * 0.6),
        );

        /* kinetic-style breathing: the glyphs fan apart a little before they fly */
        let x = c * fan * clamp(W * 0.012, 6, 16);
        let y = alt * fan * (i % 3) * 7 + (1 - intro) * 70;
        let rot = alt * fan * (i % 2 ? 5 : 3);
        let s = 0.94 + intro * 0.06;

        /* scatter to a resting spot on the canvas, with a slow scroll-driven float */
        const [fx, fy, fr] = SC[i];
        const fl = scatter * Math.sin(P * 26 + i * 1.7) * 9,
          fl2 = scatter * Math.cos(P * 22 + i * 2.3) * 7;
        x = mix(x, fx * W - g.ax, scatter) + fl;
        y = mix(y, fy * H - g.ay, scatter) + fl2;
        rot = mix(rot, fr, scatter);
        s = mix(s, narrow ? 0.55 : 0.42, scatter);

        /* travel home along a soft arc, one letter after another */
        const start = 0.6 + i * 0.033,
          t = clamp((P - start) / 0.13),
          te = easeIO(t);
        if (te > 0) {
          const tx = g.dx,
            ty = g.dy;
          const cx = (x + tx) / 2 + alt * W * 0.05,
            cy = Math.min(y, ty) - H * 0.1;
          const u = te,
            v = 1 - u;
          x = v * v * x + 2 * v * u * cx + u * u * tx;
          y = v * v * y + 2 * v * u * cy + u * u * ty;
          rot = mix(rot, 0, te);
          s = mix(s, geo.scale, te);
        }
        const land = smooth(0.8, 1, t);
        let op = intro * (1 - land),
          slotOn = land;

        /* 6) keep scrolling: each glyph lifts out of its word and flies back to rebuild DEVELOPER */
        const rb = easeIO(clamp((back - i * 0.045) / 0.6));
        if (rb > 0) {
          const sx = g.dx,
            sy = g.dy;
          const cx = sx * 0.5 - alt * W * 0.06,
            cy = Math.min(sy, 0) - H * (0.14 + (i % 3) * 0.03);
          const u = rb,
            v = 1 - u;
          x = v * v * sx + 2 * v * u * cx;
          y = v * v * sy + 2 * v * u * cy;
          rot = alt * Math.sin(rb * Math.PI) * 14;
          s = mix(geo.scale, 1, rb);
          const lift = smooth(0, 0.12, rb);
          op = lift;
          slotOn = 1 - lift;
        }
        letter.style.opacity = op.toFixed(3);
        letter.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(3)})`;
        letter.style.color = `rgba(${RGB},${devFill.toFixed(3)})`;
        letter.style.webkitTextStroke = `${(1.35 * (1 - devFill)).toFixed(2)}px rgba(${RGB},${(0.52 * (1 - devFill)).toFixed(3)})`;
        slot.style.color = `rgba(${RGB},${slotOn.toFixed(3)})`;
        slot.classList.toggle("filled", slotOn > 0.5);
        slot
          .closest(".target-word")
          .style.setProperty(
            "--u",
            (slotOn * (1 - smooth(0.3, 1, back))).toFixed(3),
          );
      });

      /* 4) the paragraph surfaces word by word: blur, lift and settle */
      const reveal = clamp((P - 0.44) / 0.2);
      const paraOut = smooth(
        0.3,
        0.95,
        back,
      ); /* the sentence sinks away once the glyphs leave */
      copyWords.forEach((w, i) => {
        const k = easeOut(clamp((reveal - i * 0.018) * 1.65));
        const o = easeIO(clamp((paraOut - (i / copyWords.length) * 0.4) / 0.6));
        const vis = k * (1 - o);
        w.style.opacity = vis.toFixed(3);
        w.style.filter =
          vis < 0.999 ? `blur(${((1 - vis) * 8).toFixed(2)}px)` : "none";
        w.style.transform = `translate3d(0,${((1 - k) * 24 + o * 26).toFixed(1)}px,0) scale(${(0.96 + k * 0.04 - o * 0.03).toFixed(3)})`;
      });

      if (P > 0.5) dropFrame();

      /* the ink follows the cursor */
      if (active && now - lastMove > 1600) rest();
      if (fluid) {
        const ease = 1 - Math.pow(0.0015, dt);
        C.x += (C.tx - C.x) * ease;
        C.y += (C.ty - C.y) * ease;
        const dx = C.x - lastCx,
          dy = C.y - lastCy;
        lastCx = C.x;
        lastCy = C.y;
        const w = stage.clientWidth,
          h = stage.clientHeight,
          asp = w / h;
        const hx = C.x / w,
          hy = 1 - C.y / h,
          live = C.ink > 0.04;
        if (live) lastLive = now;
        if (live || now - lastLive < 2600) {
          if (live) {
            const rUV = (baseR() / h) * fluid.params.headR,
              rad = (rUV * rUV) / 1.15;
            let fx = dx / w,
              fy = -dy / h;
            if (asp > 1) fy /= asp;
            else fx *= asp;
            fluid.splat(
              hx,
              hy,
              fx * fluid.params.force,
              fy * fluid.params.force,
              1.7 * C.ink,
              rad,
              rad * fluid.params.velR,
            );
          }
          fluid.step(Math.min(dt, 1 / 30), {
            head: [hx, hy],
            active: live,
            resting: !active,
          });
          fluid.render(false);
        }
      }
    };
    gsap.ticker.add(aboutTick);
    d.add(() => gsap.ticker.remove(aboutTick));

    d.on(window, "resize", () => {
      try {
        resizeDesk();
      } catch (e) {
        console.warn(e);
      }
      if (fluid) fluid.resize();
      geo = null;
    });
  });
  d.add(() => ctx.revert());
  return () => d.dispose();
}
