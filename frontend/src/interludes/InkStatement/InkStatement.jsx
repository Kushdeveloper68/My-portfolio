import { useEffect, useRef } from 'react'
import useNearViewport from '../../lib/useNearViewport'
import { createDisposer, clamp } from '../../lib/dom'
import './inkStatement.css'

/* *stars* mark the words that turn into accent italic */
const TEXT = 'I build things that *feel alive*. Clean on the surface, *careful* underneath, and never finished until they *move*.'

function parse() {
  let inKey = false
  return TEXT.split(' ').map((t) => {
    let k = inKey
    if (t.startsWith('*')) { k = true; inKey = true; t = t.slice(1) }
    if (/\*[.,]?$/.test(t)) { k = true; t = t.replace('*', ''); inKey = false }
    return { t, k }
  })
}
const WORDS = parse()
const mix = (t) => { const a = [18, 18, 18], b = [196, 68, 31]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})` }

/* each word is inked as the scroll reaches it; the cursor lights the ghost words nearby */
function init(sec) {
  const d = createDisposer()
  const sp = sec.querySelector('.sp')
  const ws = [...sec.querySelectorAll('.w')]
  let mx = -1e4, my = -1e4
  d.on(window, 'pointermove', (e) => { mx = e.clientX; my = e.clientY }, { passive: true })
  d.loop(() => {
    const r = sp.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight))
    ws.forEach((w, i) => {
      const t = i / (ws.length - 1), q = clamp((p * 1.2 - t * .85) / .15)
      const b = w.getBoundingClientRect()
      const lamp = clamp(1 - Math.hypot(mx - (b.left + b.width / 2), my - (b.top + b.height / 2)) / 180)
      w.style.opacity = Math.max(.1 + .9 * q, .1 + lamp * .6).toFixed(3)
      w.style.transform = `translateY(${((1 - q) * 12).toFixed(1)}px)`
      if (w.classList.contains('k')) w.style.color = mix(q)
    })
  })
  return () => d.dispose()
}

export default function InkStatement() {
  const ref = useRef(null)
  const near = useNearViewport(ref, '10% 0px')
  useEffect(() => (near ? init(ref.current) : undefined), [near])
  return (
    <div className="sec sec-ink-statement" ref={ref}>
      <section className="sp">
        <div className="sticky">
          <p id="st" aria-label={TEXT.replace(/\*/g, '')}>
            {WORDS.map((w, i) => (
              <span key={i} aria-hidden="true">
                <span className={'w' + (w.k ? ' k' : '')}>{w.t}</span>{i < WORDS.length - 1 ? ' ' : null}
              </span>
            ))}
          </p>
        </div>
      </section>
    </div>
  )
}
