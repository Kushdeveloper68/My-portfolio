import createFluid from '../../lib/createFluid'
import { createDisposer } from '../../lib/dom'

/* Skills engine: accordion columns + the hero's ink (text flips to white inside it). `sec` = section wrapper. */
export default function initSkills(sec) {
  const d = createDisposer()
  const panels = [...sec.querySelectorAll('.panels .p')]
  let active = -1, intent
  const mobile = matchMedia('(max-width:800px)')

  /* on phones the rows above collapse while a row opens; keep the tapped row still on screen instead of letting the page jump */
  function pin(el, ms) {
    const y0 = el.getBoundingClientRect().top, end = performance.now() + ms
    ;(function f() {
      const dy = el.getBoundingClientRect().top - y0
      if (Math.abs(dy) > .5) scrollBy(0, dy)
      if (performance.now() < end) requestAnimationFrame(f)
    })()
  }
  function activate(i) {
    if (i === active) return
    if (mobile.matches && active > -1) pin(panels[i], 900)
    active = i
    panels.forEach((p, k) => { const on = k === i; p.classList.toggle('on', on); p.setAttribute('aria-expanded', on) })
  }
  panels.forEach((p, i) => {
    /* a short pause before opening on hover, so sweeping the cursor across does not thrash the columns */
    d.on(p, 'mouseenter', () => { if (!matchMedia('(hover:hover)').matches) return; clearTimeout(intent); intent = setTimeout(() => activate(i), 70) })
    d.on(p, 'mouseleave', () => clearTimeout(intent))
    d.on(p, 'click', () => activate(i))
    d.on(p, 'focus', () => activate(i))
    d.on(p, 'keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); panels[(i + 1) % panels.length].focus() }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); panels[(i - 1 + panels.length) % panels.length].focus() }
    })
  })
  activate(active > -1 ? active : 0)
  d.add(() => clearTimeout(intent))

  /* ---------- ink: the hero's liquid follows the cursor ---------- */
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches   /* no ink or blend on touch screens: lighter and glitch-free */
  const fluid = fine ? createFluid() : null
  if (fluid) { sec.insertBefore(fluid.canvas, sec.firstChild); sec.classList.add('inkon') }
  const C = { x: 0, y: 0, tx: 0, ty: 0, ink: 0 }
  let inkOn = false, lastMove = 0, lastCx = 0, lastCy = 0, lastLive = 0, lastT = performance.now()
  d.on(window, 'pointermove', (e) => {
    if (e.pointerType === 'touch') return
    lastMove = performance.now()
    if (!inkOn) { inkOn = true; C.x = C.tx = lastCx = e.clientX; C.y = C.ty = lastCy = e.clientY }
    C.tx = e.clientX; C.ty = e.clientY
  }, { passive: true })
  d.on(document.documentElement, 'pointerleave', () => { inkOn = false })
  d.on(window, 'resize', () => { if (fluid) fluid.resize() })
  function inkTick(now) {
    const dt = Math.min(.05, (now - lastT) / 1000); lastT = now
    if (!fluid) return
    if (inkOn && now - lastMove > 1600) inkOn = false
    C.ink += ((inkOn ? 1 : 0) - C.ink) * (1 - Math.pow(inkOn ? .001 : .01, dt))
    const ease = 1 - Math.pow(.0015, dt)
    C.x += (C.tx - C.x) * ease; C.y += (C.ty - C.y) * ease
    const dx = C.x - lastCx, dy = C.y - lastCy; lastCx = C.x; lastCy = C.y
    const w = innerWidth, h = innerHeight, asp = w / h
    const hx = C.x / w, hy = 1 - C.y / h, live = C.ink > .04
    if (live) lastLive = now
    if (live || now - lastLive < 2600) {
      if (live) {
        const rUV = Math.min(84, Math.max(36, Math.min(w, h) * .075)) / h * fluid.params.headR, rad = rUV * rUV / 1.15
        let fx = dx / w, fy = -dy / h
        if (asp > 1) fy /= asp; else fx *= asp
        fluid.splat(hx, hy, fx * fluid.params.force, fy * fluid.params.force, 1.7 * C.ink, rad, rad * fluid.params.velR)
      }
      fluid.step(Math.min(dt, 1 / 30), { head: [hx, hy], active: live, resting: !inkOn })
      fluid.render(false)
    }
  }
  d.loop(inkTick)
  d.add(() => { if (fluid) { fluid.dispose(); sec.classList.remove('inkon') } })

  return () => d.dispose()
}
