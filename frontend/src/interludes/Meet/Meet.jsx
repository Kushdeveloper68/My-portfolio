import { Fragment, useEffect, useRef } from 'react'
import useNearViewport from '../../lib/useNearViewport'
import { createDisposer, clamp } from '../../lib/dom'
import './meet.css'

const LINES = [[['Enough'], ['about'], ['me.']], [['Your', 1], ['turn.', 1]]]

/* the sentence rises in word by word while two lines draw in from the edges; where they meet, a dot pulses */
function init(sec) {
  const d = createDisposer()
  const scene = sec.querySelector('.scene'), words = [...sec.querySelectorAll('.mw')]
  const [la, lb] = sec.querySelectorAll('.meet i'), dot = sec.querySelector('.meet b'), meet = sec.querySelector('.meet'), hint = sec.querySelector('.hint')
  d.loop(() => {
    const r = scene.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight))
    words.forEach((w, i) => {
      const q = clamp((p * 2.2 - i * .16) / .3)
      w.style.opacity = q.toFixed(3); w.style.transform = `translateY(${((1 - q) * 28).toFixed(1)}px)`
    })
    const lp = clamp((p - .12) / .62)
    la.style.transform = `scaleX(${lp.toFixed(4)})`; lb.style.transform = `scaleX(${lp.toFixed(4)})`
    const dp = clamp((lp - .985) / .015)
    dot.style.transform = `scale(${dp.toFixed(3)})`
    meet.classList.toggle('met', dp >= 1); hint.classList.toggle('on', dp >= 1)
  })
  return () => d.dispose()
}

export default function Meet() {
  const ref = useRef(null)
  const near = useNearViewport(ref, '10% 0px')
  useEffect(() => (near ? init(ref.current) : undefined), [near])
  return (
    <div className="sec sec-meet" ref={ref}>
      <section className="scene" aria-label="Enough about me. Your turn.">
        <div className="stage">
          <h2 className="say" aria-hidden="true">
            {LINES.map((line, li) => (
              <span className="ln" key={li}>
                {line.map(([w, em], i) => (
                  <Fragment key={w}><span className={'mw' + (em ? ' em' : '')}>{w}</span>{i < line.length - 1 ? ' ' : null}</Fragment>
                ))}
              </span>
            ))}
          </h2>
          <div className="meet" aria-hidden="true"><i /><i /><b /></div>
          <p className="hint" aria-hidden="true">Keep scrolling</p>
        </div>
      </section>
    </div>
  )
}
