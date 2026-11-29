import { useEffect, useRef } from 'react'
import useNearViewport from '../../lib/useNearViewport'
import { createDisposer, clamp } from '../../lib/dom'
import './gitLog.css'

const A = [['feat', 'added ink everywhere'], ['fix', 'it worked on my machine at 3am'], ['refactor', 'deleted the thing that worked'], ['fix', 'fixed the fix'], ['feat', 'one more animation, I promise'], ['chore', 'removed console.log (all 400)'], ['fix', 'centered the div']]
const B = [['docs', 'it is not a bug, it is a feature'], ['perf', 'made it fast, kept the lag'], ['style', 'moved it 1px'], ['feat', 'dark mode, because why not'], ['fix', 'typo'], ['merge', 'pray'], ['feat', 'shipped it anyway']]
const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(16).padStart(7, '0').slice(0, 7) }

/* the log is read by scrolling, it does not autoplay: row 1 slides left, row 2 right */
function init(sec) {
  const d = createDisposer()
  const rows = [...sec.querySelectorAll('.row')], cur = [0, 0], log = sec.querySelector('.log')
  d.loop(() => {
    const r = log.getBoundingClientRect(), q = clamp((innerHeight - r.top) / (innerHeight + r.height))
    rows.forEach((row, i) => {
      const span = Math.max(0, row.scrollWidth - innerWidth * .9), target = i ? -span + q * span : -q * span
      cur[i] += (target - cur[i]) * .08; row.style.transform = `translate3d(${cur[i].toFixed(1)}px,0,0)`
    })
  })
  return () => d.dispose()
}

const Commits = ({ list }) => list.map(([t, m]) => (
  <span key={t + m} style={{ display: 'contents' }}>
    <span className="c"><b>{hash(t + m)}</b><u>{t}</u><em>{m}</em></span><i className="dt" />
  </span>
))

export default function GitLog() {
  const ref = useRef(null)
  const near = useNearViewport(ref, '10% 0px')
  useEffect(() => (near ? init(ref.current) : undefined), [near])
  return (
    <div className="sec sec-git-log" ref={ref}>
      <section className="log" aria-label="Commit log">
        <div className="row r1"><Commits list={A} /></div>
        <div className="row r2"><Commits list={B} /></div>
      </section>
    </div>
  )
}
