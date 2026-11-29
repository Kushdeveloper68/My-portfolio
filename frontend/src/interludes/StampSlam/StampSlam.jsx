import { useEffect, useRef } from 'react'
import useNearViewport from '../../lib/useNearViewport'
import { createDisposer, clamp } from '../../lib/dom'
import './stampSlam.css'

const STAMPS = [
  { text: 'Shipped', x: '31%', y: '44%', r: '-7deg' },
  { text: 'Tested', x: '69%', y: '31%', r: '9deg', c: true },
  { text: 'Approved', x: '50%', y: '70%', r: '-3deg', acc: true },
]
const T = [.16, .46, .76]   /* scroll progress at which each stamp lands */

/* a stamp lands: slam, ring, and the whole stage shakes. Scrolling back lifts it again. */
function init(sec) {
  const d = createDisposer()
  const stage = sec.querySelector('.stage'), scene = sec.querySelector('.scene')
  const S = [...sec.querySelectorAll('.stamp')], R = [...sec.querySelectorAll('.ring')], on = [false, false, false]
  d.loop(() => {
    const r = scene.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight))
    T.forEach((t, i) => {
      const hit = p >= t
      if (hit && !on[i]) {
        on[i] = true; S[i].classList.remove('out'); S[i].classList.add('hit')
        R[i].classList.remove('go'); void R[i].offsetWidth; R[i].classList.add('go')
        stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake')
      } else if (!hit && on[i]) { on[i] = false; S[i].classList.remove('hit'); S[i].classList.add('out') }
    })
  })
  return () => d.dispose()
}

export default function StampSlam() {
  const ref = useRef(null)
  const near = useNearViewport(ref, '10% 0px')
  useEffect(() => (near ? init(ref.current) : undefined), [near])
  return (
    <div className="sec sec-stamp-slam" ref={ref}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id="rough-stamp">
          <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="5" />
        </filter>
      </svg>
      <section className="scene" aria-label="Shipped. Tested. Approved.">
        <div className="stage">
          {STAMPS.map((s) => (
            <span key={s.text} style={{ display: 'contents' }}>
              <i className="ring" style={{ '--x': s.x, '--y': s.y }} />
              <div className={'stamp' + (s.c ? ' c' : '') + (s.acc ? ' acc' : '')} style={{ '--x': s.x, '--y': s.y, '--r': s.r }}>{s.text}</div>
            </span>
          ))}
        </div>
      </section>
    </div>
  )
}
