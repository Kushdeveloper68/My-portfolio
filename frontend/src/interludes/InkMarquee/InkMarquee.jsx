import { useEffect, useRef } from 'react'
import useNearViewport from '../../lib/useNearViewport'
import { createDisposer, clamp } from '../../lib/dom'
import './inkMarquee.css'

const WORDS = ['Design', 'Code', 'Motion', 'Ship', 'Detail', 'Craft']

/* two rows of big words: scroll speed drives them, scrolling up reverses them, hovering a row slows it down */
function init(sec) {
  const d = createDisposer()
  const rows = [{ el: sec.querySelector('.row.a'), x: 0, s: 1 }, { el: sec.querySelector('.row.b'), x: 0, s: -1 }]
  let last = scrollY, vel = 0, dir = 1, dirT = 1, hov = 1, hovT = 1
  rows.forEach((r) => {
    r.trk = r.el.firstElementChild
    d.on(r.el, 'pointerenter', () => { hovT = .2 })
    d.on(r.el, 'pointerleave', () => { hovT = 1 })
  })
  d.loop(() => {
    const dy = scrollY - last; last = scrollY; vel += (dy - vel) * .12
    if (vel > .4) dirT = 1; else if (vel < -.4) dirT = -1
    dir += (dirT - dir) * .06; hov += (hovT - hov) * .08
    const sk = clamp(-vel * .35, -14, 14), sp = 1.1 + Math.min(Math.abs(vel), 60) * .55
    rows.forEach((r) => {
      const W = r.trk.scrollWidth / 2
      r.x += r.s * dir * hov * sp; r.x = ((r.x % W) + W) % W
      r.trk.style.transform = `translate3d(${-r.x}px,0,0) skewX(${sk}deg)`
    })
  })
  return () => d.dispose()
}

const Run = () => WORDS.map((w) => (
  <span key={w} style={{ display: 'contents' }}><span className="wd">{w}</span><i className="dt" /></span>
))

export default function InkMarquee() {
  const ref = useRef(null)
  const near = useNearViewport(ref, '10% 0px')
  useEffect(() => (near ? init(ref.current) : undefined), [near])
  return (
    <div className="sec sec-ink-marquee" ref={ref}>
      <section className="mq" aria-label="Design, Code, Motion, Ship, Detail, Craft">
        {['a', 'b'].map((k) => (
          <div className={'row ' + k} key={k} aria-hidden="true">
            <div className="trk"><Run /><Run /><Run /><Run /></div>
          </div>
        ))}
      </section>
    </div>
  )
}
