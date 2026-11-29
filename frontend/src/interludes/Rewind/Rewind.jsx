import { useEffect, useMemo, useRef } from 'react'
import { projects, journeyStartYear } from '../../data/portfolio'
import useNearViewport from '../../lib/useNearViewport'
import { createDisposer, clamp } from '../../lib/dom'
import './rewind.css'

const ROW = 0.9   /* em height of one year in the rolling window (matches the css) */

/* scroll rolls the year back from the newest project to where the journey began; the dot follows along the line */
function init(sec, n) {
  const d = createDisposer()
  const scene = sec.querySelector('.scene'), col = sec.querySelector('.yr ol')
  const fill = sec.querySelector('.fill'), dot = sec.querySelector('.dot'), ticks = [...sec.querySelectorAll('.tick')]
  d.loop(() => {
    const r = scene.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight))
    /* the year holds still, then rolls over quickly: it never sits half-way between two numbers */
    const t = p * (n - 1), i = Math.floor(t), f = clamp((t - i - .35) / .3), e = f * f * (3 - 2 * f)
    col.style.transform = `translate3d(0,${(-Math.min(n - 1, i + e) * ROW).toFixed(3)}em,0)`
    fill.style.transform = `scaleX(${p.toFixed(4)})`
    dot.style.left = `${((1 - p) * 100).toFixed(3)}%`
    ticks.forEach((t, i) => t.classList.toggle('on', (1 - p) * 100 <= (1 - i / (n - 1)) * 100 + .01))
  })
  return () => d.dispose()
}

export default function Rewind() {
  const ref = useRef(null)
  const near = useNearViewport(ref, '10% 0px')
  /* newest project year ... journey start year, newest first */
  const years = useMemo(() => {
    const top = Math.max(...projects.map((p) => Number(p.year)))
    return Array.from({ length: top - journeyStartYear + 1 }, (_, i) => top - i)
  }, [])
  useEffect(() => (near ? init(ref.current, years.length) : undefined), [near, years])
  return (
    <div className="sec sec-rewind" ref={ref}>
      <section className="scene" aria-label="Rewind: from the latest project back to where it started">
        <div className="stage">
          <p className="kick">Rewind</p>
          <div className="yr" aria-hidden="true">
            <ol>{years.map((y) => <li key={y}>{y}</li>)}</ol>
          </div>
          <div className="track" aria-hidden="true">
            <i className="fill" />
            {years.map((y, i) => (
              <span className="tick" key={y} style={{ left: `${(1 - i / (years.length - 1)) * 100}%` }}>{y}</span>
            ))}
            <b className="dot" />
          </div>
          <p className="cap">Now, <em>let’s see how it started.</em></p>
        </div>
      </section>
    </div>
  )
}
